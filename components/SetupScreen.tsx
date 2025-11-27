import React, { useState } from 'react';
import { AppSettings, PersonalityType, AVAILABLE_VOICES, LANGUAGES } from '../types';
import { Heart, Mic, Globe, User, Sparkles } from 'lucide-react';

interface SetupScreenProps {
  onStart: (settings: AppSettings) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStart }) => {
  const [settings, setSettings] = useState<AppSettings>({
    userName: '',
    aiName: 'Amara',
    voiceName: 'Kore',
    personality: PersonalityType.SHY,
    language: 'English'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (settings.userName.trim()) {
      onStart(settings);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-black p-6">
      <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <Heart className="w-12 h-12 text-pink-500 mx-auto mb-4 fill-pink-500 animate-pulse" />
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-purple-400 brand-font">
            Create Your Companion
          </h1>
          <p className="text-gray-400 mt-2 text-sm font-light">Design the perfect voice for your heart.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* User Name */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <User size={14} /> Your Name
            </label>
            <input 
              type="text" 
              required
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors"
              placeholder="How should I call you?"
              value={settings.userName}
              onChange={e => setSettings({...settings, userName: e.target.value})}
            />
          </div>

          {/* AI Name */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sparkles size={14} /> Companion's Name
            </label>
            <input 
              type="text" 
              required
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors"
              value={settings.aiName}
              onChange={e => setSettings({...settings, aiName: e.target.value})}
            />
          </div>

          {/* Personality */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Heart size={14} /> Personality
            </label>
            <div className="grid grid-cols-1 gap-2">
              {Object.values(PersonalityType).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setSettings({...settings, personality: p})}
                  className={`px-4 py-2 rounded-lg text-left text-sm transition-all ${
                    settings.personality === p 
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg' 
                    : 'bg-black/20 text-gray-400 hover:bg-white/5'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selection */}
          <div>
             <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Mic size={14} /> Voice
            </label>
            <select 
              value={settings.voiceName}
              onChange={e => setSettings({...settings, voiceName: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors appearance-none"
            >
              {AVAILABLE_VOICES.map(v => (
                <option key={v.id} value={v.id} className="bg-slate-900">
                  {v.name} ({v.gender}) - {v.desc}
                </option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div>
             <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Globe size={14} /> Language
            </label>
            <select 
              value={settings.language}
              onChange={e => setSettings({...settings, language: e.target.value})}
              className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition-colors appearance-none"
            >
              {LANGUAGES.map(l => (
                <option key={l} value={l} className="bg-slate-900">{l}</option>
              ))}
            </select>
          </div>

          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-pink-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Awaken {settings.aiName || 'Companion'}
          </button>

        </form>
      </div>
    </div>
  );
};
