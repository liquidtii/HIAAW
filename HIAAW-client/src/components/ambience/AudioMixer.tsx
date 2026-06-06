'use client';

import { Volume2, VolumeOff } from 'lucide-react';

export default function AudioMixer({ volume = 70, onVolumeChange }: { volume?: number; onVolumeChange?: (vol: number) => void }) {
  return (
    <div className="fixed bottom-6 left-6 bg-black/50 backdrop-blur-sm rounded-lg p-4 w-48 text-white z-10">
      <div className="flex items-center gap-3">
        {volume > 0 ? <Volume2 size={20} /> : <VolumeOff size={20} />}
        <input
          type="range"
          min="0"
          max="100"
          value={volume}
          onChange={(e) => onVolumeChange?.(Number(e.target.value))}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-white"
        />
        <span className="text-sm font-medium w-8 text-right">{volume}</span>
      </div>
    </div>
  );
}
