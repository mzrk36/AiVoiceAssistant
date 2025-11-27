import React from 'react';

interface VisualizerProps {
  isActive: boolean;
  color: string;
  label?: string;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isActive, color, label }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className={`relative flex items-center justify-center w-32 h-32 rounded-full transition-all duration-300 border-4 ${isActive ? 'scale-110' : 'scale-100'}`}
           style={{ borderColor: color, boxShadow: isActive ? `0 0 30px ${color}` : 'none' }}>
        
        {/* Core */}
        <div className={`w-24 h-24 rounded-full opacity-80 transition-all duration-100`}
             style={{ backgroundColor: color }}></div>

        {/* Pulse Ring 1 */}
        {isActive && (
            <div className="absolute w-full h-full rounded-full animate-ping opacity-20"
                style={{ backgroundColor: color }}></div>
        )}
      </div>
      {label && <span className="text-gray-400 font-light tracking-widest text-sm uppercase">{label}</span>}
    </div>
  );
};
