import React, { useState } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { ActiveSession } from './components/ActiveSession';
import { AppSettings } from './types';

function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  return (
    <div className="antialiased text-slate-200">
      {!settings ? (
        <SetupScreen onStart={setSettings} />
      ) : (
        <ActiveSession settings={settings} onExit={() => setSettings(null)} />
      )}
    </div>
  );
}

export default App;
