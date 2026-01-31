import React from 'react';
import { SoundVisualizer } from './SoundVisualizer';
import { GameState } from '../types/game';

interface GameUIProps {
  state: GameState;
}

export const GameUI: React.FC<GameUIProps> = ({ state }) => {
  return (
    <div className="flex flex-col gap-2 sm:gap-4 w-full">
      {/* Score and Level */}
      <div className="flex justify-between items-center text-white font-mono px-1">
        <div className="flex flex-col">
          <span className="text-[10px] sm:text-xs text-gray-400">SCORE</span>
          <span className="text-lg sm:text-2xl font-bold text-yellow-400">{state.score.toString().padStart(6, '0')}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] sm:text-xs text-gray-400">LEVEL</span>
          <span className="text-lg sm:text-2xl font-bold text-cyan-400">{state.level}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] sm:text-xs text-gray-400">HIGH</span>
          <span className="text-lg sm:text-2xl font-bold text-pink-400">
            {Math.max(state.score, parseInt(localStorage.getItem('pacman-highscore') || '0')).toString().padStart(6, '0')}
          </span>
        </div>
      </div>
      
      {/* Lives and Sound Viz */}
      <div className="flex items-center gap-2 px-1">
        <span className="text-[10px] sm:text-xs text-gray-400 font-mono">LIVES:</span>
        <div className="flex gap-0.5 sm:gap-1">
          {Array.from({ length: state.lives }).map((_, i) => (
            <svg key={i} className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 20 20">
              <path
                d="M 10 10 L 18 7 A 8 8 0 1 0 18 13 Z"
                fill="#FFFF00"
                style={{ filter: 'drop-shadow(0 0 2px #FFFF00)' }}
              />
            </svg>
          ))}
        </div>
        
        {/* Sound Visualization */}
        <div className="ml-auto">
          <SoundVisualizer 
            type={state.soundVisualization.type} 
            intensity={state.soundVisualization.intensity} 
          />
        </div>
      </div>
      
      {/* Frightened Timer */}
      {state.frightendTimer > 0 && (
        <div className="flex items-center gap-2 px-1">
          <span className="text-[10px] sm:text-xs text-cyan-400 font-mono">⚡</span>
          <div className="flex-1 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-cyan-400 transition-all duration-100"
              style={{ 
                width: `${(state.frightendTimer / 8000) * 100}%`,
                boxShadow: '0 0 8px #00FFFF',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
