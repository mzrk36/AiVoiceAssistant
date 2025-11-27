import React, { useState } from 'react';
import { AppSettings, InteractionMode } from '../types';
import { useGeminiLive } from '../hooks/useGeminiLive';
import { Visualizer } from './Visualizer';
import { Phone, PhoneOff, Settings2, Heart, Flame, MicOff, Mic } from 'lucide-react';

interface ActiveSessionProps {
  settings: AppSettings;
  onExit: () => void;
}

export const ActiveSession: React.FC<ActiveSessionProps> = ({ settings, onExit }) => {
  const [mode, setMode] = useState<InteractionMode>(InteractionMode.FLIRT);
  const [isMuted, setIsMuted] = useState(false);
  const { isConnected, isSpeaking, userSpeaking, error, connect, disconnect } = useGeminiLive({ settings, mode });

  const toggleMode = () => {
    setMode(prev => prev === InteractionMode.FLIRT ? InteractionMode.DIRECT : InteractionMode.FLIRT);
  };

  return (
    <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-[#13071e] to-black text-white flex flex-col items-center justify-between p-6 overflow-hidden">
      
      {/* Header */}
      <div className="w-full flex justify-between items-center z-10">
        <button onClick={onExit} className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
            <Settings2 className="w-5 h-5 text-gray-300" />
        </button>
        <div className="text-center">
            <h2 className="text-xl font-bold brand-font tracking-widest text-pink-200">{settings.aiName.toUpperCase()}</h2>
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-gray-400 mt-1">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`}></span>
                {isConnected ? 'ONLINE' : 'OFFLINE'}
            </div>
        </div>
        <div className="w-10"></div> {/* Spacer */}
      </div>

      {/* Main Visualizer Area */}
      <div className="flex-1 flex flex-col items-center justify-center w-full relative">
        
        {/* Background Ambient Glow */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-[100px] transition-all duration-1000 ${
            mode === InteractionMode.DIRECT ? 'bg-red-900/40' : 'bg-pink-900/30'
        }`}></div>

        <div className="flex flex-col gap-12 items-center z-10">
            {/* AI Visualizer */}
            <Visualizer 
                isActive={isSpeaking} 
                color={mode === InteractionMode.DIRECT ? '#ef4444' : '#d946ef'} 
                label={settings.aiName}
            />
            
            {/* User Visualizer */}
            <Visualizer 
                isActive={userSpeaking} 
                color="#60a5fa" 
                label={settings.userName} 
            />
        </div>

        {error && (
            <div className="absolute bottom-32 bg-red-900/80 border border-red-500/50 text-red-200 px-6 py-3 rounded-lg backdrop-blur-md max-w-sm text-center text-sm">
                {error}
            </div>
        )}
      </div>

      {/* Controls */}
      <div className="w-full max-w-md z-10 space-y-6">
        
        {/* Mode Switcher */}
        {isConnected && (
            <div className="flex justify-center">
                <button 
                    onClick={toggleMode}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full border transition-all duration-300 ${
                        mode === InteractionMode.DIRECT 
                        ? 'bg-red-950/50 border-red-500/50 text-red-200 shadow-[0_0_20px_rgba(220,38,38,0.3)]' 
                        : 'bg-pink-950/50 border-pink-500/50 text-pink-200'
                    }`}
                >
                    {mode === InteractionMode.DIRECT ? <Flame size={18} /> : <Heart size={18} />}
                    <span className="font-semibold text-sm uppercase tracking-wider">{mode}</span>
                </button>
            </div>
        )}

        {/* Main Action Bar */}
        <div className="flex items-center justify-center gap-6">
            
            {/* Mute Button (Only visual here as raw stream is processed, logic in real app would stop sending buffer) */}
            <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-4 rounded-full transition-all ${isMuted ? 'bg-gray-700 text-gray-400' : 'bg-white/10 text-white hover:bg-white/20'}`}
                disabled={!isConnected}
            >
                {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>

            {/* Connect / Disconnect */}
            {!isConnected ? (
                <button 
                    onClick={connect}
                    className="p-6 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 shadow-[0_0_30px_rgba(34,197,94,0.4)] hover:shadow-[0_0_50px_rgba(34,197,94,0.6)] hover:scale-105 transition-all text-white"
                >
                    <Phone size={32} fill="currentColor" />
                </button>
            ) : (
                <button 
                    onClick={disconnect}
                    className="p-6 rounded-full bg-gradient-to-r from-red-500 to-rose-600 shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_50px_rgba(239,68,68,0.6)] hover:scale-105 transition-all text-white"
                >
                    <PhoneOff size={32} fill="currentColor" />
                </button>
            )}
        </div>
        
        <p className="text-center text-xs text-gray-500">
            {isConnected ? 'Tap the red phone to end session' : 'Tap the green phone to start'}
        </p>
      </div>
    </div>
  );
};
