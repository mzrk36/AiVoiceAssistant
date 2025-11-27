export interface AppSettings {
  userName: string;
  aiName: string;
  voiceName: string; // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
  personality: PersonalityType;
  language: string;
}

export enum PersonalityType {
  SHY = 'Shy & Sweet',
  BOLD = 'Bold & Flirtatious',
  POETIC = 'Poetic & Romantic',
  MYSTERIOUS = 'Mysterious & Alluring',
  HUMOROUS = 'Playful & Funny'
}

export enum InteractionMode {
  FLIRT = 'Flirt Mode',
  DIRECT = 'Direct Romantic'
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Male' | 'Female' | 'Androgynous';
  desc: string;
}

export const AVAILABLE_VOICES: VoiceOption[] = [
  { id: 'Kore', name: 'Kore', gender: 'Female', desc: 'Soothing, Gentle' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'Male', desc: 'Deep, Resonant' },
  { id: 'Puck', name: 'Puck', gender: 'Androgynous', desc: 'Playful, Light' },
  { id: 'Charon', name: 'Charon', gender: 'Male', desc: 'Deep, Authoritative' },
  { id: 'Zephyr', name: 'Zephyr', gender: 'Female', desc: 'Calm, Earthy' },
];

export const LANGUAGES = [
  'English', 'French', 'German', 'Italian', 'Chinese', 'Hindi', 'Japanese', 'Spanish', 'Portuguese'
];
