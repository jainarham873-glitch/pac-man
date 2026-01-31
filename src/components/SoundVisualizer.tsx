import React, { useEffect, useState } from 'react';

interface SoundVisualizerProps {
  type: 'chomp' | 'power' | 'ghost' | 'fruit' | 'death' | null;
  intensity: number;
}

export const SoundVisualizer: React.FC<SoundVisualizerProps> = ({ type, intensity }) => {
  const [tick, setTick] = useState(0);
  
  useEffect(() => {
    if (intensity > 0) {
      const interval = setInterval(() => setTick(t => t + 1), 50);
      return () => clearInterval(interval);
    }
  }, [intensity > 0]);
  
  if (!type || intensity <= 0) return null;
  
  const getColor = () => {
    switch (type) {
      case 'chomp': return '#FFFF00';
      case 'power': return '#00FFFF';
      case 'ghost': return '#2121DE';
      case 'fruit': return '#FF6B6B';
      case 'death': return '#FF0000';
      default: return '#FFFFFF';
    }
  };
  
  const getLabel = () => {
    switch (type) {
      case 'chomp': return '♪';
      case 'power': return '⚡';
      case 'ghost': return '👻';
      case 'fruit': return '🎵';
      case 'death': return '💀';
      default: return '';
    }
  };
  
  const bars = 7;
  const color = getColor();
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-lg" style={{ opacity: intensity, transform: `scale(${1 + intensity * 0.2})` }}>
        {getLabel()}
      </span>
      <div className="flex items-end gap-0.5 h-6">
        {Array.from({ length: bars }).map((_, i) => {
          const phase = (tick * 0.3 + i * 0.8);
          const height = Math.max(3, (Math.sin(phase) + 1) * 10 * intensity);
          return (
            <div
              key={i}
              className="w-1 rounded-full"
              style={{
                backgroundColor: color,
                height: `${height}px`,
                opacity: intensity,
                boxShadow: `0 0 6px ${color}`,
                transition: 'height 0.05s ease-out',
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
