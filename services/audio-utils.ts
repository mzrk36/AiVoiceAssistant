/**
 * Converts a base64 string to a Uint8Array.
 */
export function base64ToBytes(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const length = binaryString.length;
  const bytes = new Uint8Array(length);
  for (let i = 0; i < length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Converts a Float32Array (audio buffer data) to a base64 encoded PCM string.
 * It also handles downsampling if necessary, though this simple version assumes
 * we are processing chunks appropriate for the 16kHz requirement in the calling code.
 */
export function float32To16BitPCMBase64(float32Arr: Float32Array): string {
  const int16Arr = new Int16Array(float32Arr.length);
  for (let i = 0; i < float32Arr.length; i++) {
    // Clamp between -1 and 1
    const s = Math.max(-1, Math.min(1, float32Arr[i]));
    // Scale to 16-bit integer range
    int16Arr[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  
  let binary = '';
  const bytes = new Uint8Array(int16Arr.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decodes raw PCM byte data into an AudioBuffer.
 */
export function pcmToAudioBuffer(
  pcmData: Uint8Array,
  audioContext: AudioContext,
  sampleRate: number = 24000
): AudioBuffer {
  // Convert Uint8Array (bytes) to Int16Array
  const int16Data = new Int16Array(pcmData.buffer, pcmData.byteOffset, pcmData.byteLength / 2);
  const float32Data = new Float32Array(int16Data.length);
  
  // Convert Int16 to Float32 (-1.0 to 1.0)
  for (let i = 0; i < int16Data.length; i++) {
    float32Data[i] = int16Data[i] / 32768.0;
  }

  const buffer = audioContext.createBuffer(1, float32Data.length, sampleRate);
  buffer.getChannelData(0).set(float32Data);
  return buffer;
}
