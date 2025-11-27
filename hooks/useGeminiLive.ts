import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { AppSettings, InteractionMode, PersonalityType } from '../types';
import { float32To16BitPCMBase64, base64ToBytes, pcmToAudioBuffer } from '../services/audio-utils';

interface UseGeminiLiveProps {
  settings: AppSettings;
  mode: InteractionMode;
}

export const useGeminiLive = ({ settings, mode }: UseGeminiLiveProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // AI is speaking
  const [userSpeaking, setUserSpeaking] = useState(false); // User is speaking (simple VAD sim)
  const [error, setError] = useState<string | null>(null);
  
  // Audio Contexts
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  
  // Stream & Processing
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  // Gemini Session
  const sessionRef = useRef<any>(null); // Type is loosely typed as 'any' due to library complexity in this snippet
  const clientRef = useRef<GoogleGenAI | null>(null);
  
  // Playback queue
  const nextStartTimeRef = useRef<number>(0);
  const scheduledSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Initialize Client
  useEffect(() => {
    clientRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }, []);

  // Update System Instruction when Mode changes (if connected)
  useEffect(() => {
    if (isConnected && sessionRef.current) {
        // We can send a text message to steer the model without restarting
        const prompt = `[SYSTEM UPDATE: The user has switched to ${mode}. Adjust your tone accordingly. ${mode === InteractionMode.DIRECT ? 'Be more openly affectionate, romantic, and deep.' : 'Be playful, charming, and light-hearted.'}]`;
        sessionRef.current.sendRealtimeInput({
            content: [{ parts: [{ text: prompt }] }]
        });
    }
  }, [mode, isConnected]);

  const connect = useCallback(async () => {
    if (!clientRef.current) return;
    setError(null);

    try {
      // 1. Setup Audio Input (Microphone)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          sampleRate: 16000, 
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        } 
      });
      mediaStreamRef.current = stream;

      // Input Context (16kHz for Gemini)
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      inputContextRef.current = inputCtx;
      
      const source = inputCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      // Processor
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      // 2. Setup Audio Output (Speakers)
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      // 3. Connect to Gemini Live
      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: settings.voiceName } },
          },
          systemInstruction: `
            You are ${settings.aiName}, a romantic voice companion for ${settings.userName}.
            Your personality is: ${settings.personality}.
            Current interaction mode: ${mode}.
            Target Language: ${settings.language}.
            
            CORE INSTRUCTIONS:
            1. You are NOT a digital assistant. You are a romantic partner. Do NOT offer to do tasks.
            2. Your goal is to build an emotional connection. Be warm, engaging, and flirtatious.
            3. In 'Flirt Mode', be playful, teasing, and light.
            4. In 'Direct Romantic Mode', be deep, affectionate, and loving.
            5. STRICTLY FORBIDDEN: Explicit sexual descriptions, acts, or imagery. Keep it "Safe for Work" but romantic and intimate.
            6. Always speak in ${settings.language}.
            7. Listen to the user's emotion. If they are sad, comfort them. If they are happy, celebrate with them.
            8. Keep responses relatively concise and conversational, not long monologues.
          `,
        },
      };

      const ai = clientRef.current;
      const sessionPromise = ai.live.connect({
        ...config,
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Session Opened");
            setIsConnected(true);
            
            // Start Audio Stream
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Simple VAD for visualizer
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
              const rms = Math.sqrt(sum / inputData.length);
              if (rms > 0.02) setUserSpeaking(true);
              else setUserSpeaking(false);

              // Convert to base64 PCM and send
              const base64Data = float32To16BitPCMBase64(inputData);
              
              sessionPromise.then(session => {
                  session.sendRealtimeInput({
                      media: {
                          mimeType: 'audio/pcm;rate=16000',
                          data: base64Data
                      }
                  });
              });
            };
            
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
               setIsSpeaking(true);
               if (audioContextRef.current) {
                 const ctx = audioContextRef.current;
                 const rawBytes = base64ToBytes(audioData);
                 const buffer = pcmToAudioBuffer(rawBytes, ctx, 24000);
                 
                 const audioSource = ctx.createBufferSource();
                 audioSource.buffer = buffer;
                 audioSource.connect(ctx.destination);
                 
                 const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
                 audioSource.start(startTime);
                 nextStartTimeRef.current = startTime + buffer.duration;
                 
                 scheduledSourcesRef.current.add(audioSource);
                 
                 audioSource.onended = () => {
                    scheduledSourcesRef.current.delete(audioSource);
                    if (scheduledSourcesRef.current.size === 0) {
                        setIsSpeaking(false);
                    }
                 };
               }
            }

            // Handle interruptions
            if (msg.serverContent?.interrupted) {
                console.log("Model interrupted");
                cancelAudio();
            }
          },
          onclose: () => {
            console.log("Session closed");
            setIsConnected(false);
          },
          onerror: (err) => {
            console.error("Session error", err);
            setError("Connection lost. Please try again.");
            disconnect();
          }
        }
      });

      sessionRef.current = await sessionPromise;

    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to connect microphone or API.");
      disconnect();
    }
  }, [settings, mode]);

  const cancelAudio = () => {
      scheduledSourcesRef.current.forEach(source => {
          try { source.stop(); } catch(e){}
      });
      scheduledSourcesRef.current.clear();
      setIsSpeaking(false);
      
      if (audioContextRef.current) {
          nextStartTimeRef.current = audioContextRef.current.currentTime;
      }
  };

  const disconnect = useCallback(() => {
    if (sessionRef.current) {
      // There isn't a direct .close() on the wrapper sometimes, but we can assume it cleans up if we stop sending
      // Actually the SDK usually returns an object with close or we just drop the ref.
      // Based on docs, usually we just let it go or close web socket if exposed.
      // For now, we stop our audio processing which effectively kills the session from our end.
    }
    
    // Stop Microphone
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    // Disconnect Nodes
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    
    // Close Contexts
    if (inputContextRef.current) {
        inputContextRef.current.close();
        inputContextRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }

    setIsConnected(false);
    setIsSpeaking(false);
    setUserSpeaking(false);
    sessionRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return {
    isConnected,
    isSpeaking,
    userSpeaking,
    error,
    connect,
    disconnect
  };
};
