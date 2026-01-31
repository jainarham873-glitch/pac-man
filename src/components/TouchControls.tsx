import React, { useRef, useCallback } from 'react';
import { Direction } from '../types/game';

interface TouchControlsProps {
  onDirectionChange: (direction: Direction) => void;
  onAction: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({ onDirectionChange, onAction }) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);
  
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    
    const minSwipeDistance = 30;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    if (absX < minSwipeDistance && absY < minSwipeDistance) {
      // Tap - action button
      return;
    }
    
    if (absX > absY) {
      // Horizontal swipe
      onDirectionChange(deltaX > 0 ? 'right' : 'left');
    } else {
      // Vertical swipe
      onDirectionChange(deltaY > 0 ? 'down' : 'up');
    }
    
    touchStartRef.current = null;
  }, [onDirectionChange]);
  
  const buttonClass = "w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gray-800/90 border-2 border-gray-600 flex items-center justify-center text-2xl sm:text-3xl text-white active:bg-gray-600 active:scale-95 transition-all select-none touch-manipulation";
  
  return (
    <div className="flex flex-col items-center gap-4 mt-4">
      {/* Swipe area hint */}
      <div 
        className="hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      />
      
      {/* D-Pad Controls */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2">
        {/* Top row - Up button */}
        <div />
        <button 
          className={buttonClass}
          onClick={() => onDirectionChange('up')}
          onTouchStart={(e) => {
            e.preventDefault();
            onDirectionChange('up');
          }}
          aria-label="Up"
        >
          ▲
        </button>
        <div />
        
        {/* Middle row - Left, Action, Right */}
        <button 
          className={buttonClass}
          onClick={() => onDirectionChange('left')}
          onTouchStart={(e) => {
            e.preventDefault();
            onDirectionChange('left');
          }}
          aria-label="Left"
        >
          ◀
        </button>
        <button 
          className={`${buttonClass} bg-yellow-600/80 border-yellow-500`}
          onClick={onAction}
          onTouchStart={(e) => {
            e.preventDefault();
            onAction();
          }}
          aria-label="Start/Pause"
        >
          ●
        </button>
        <button 
          className={buttonClass}
          onClick={() => onDirectionChange('right')}
          onTouchStart={(e) => {
            e.preventDefault();
            onDirectionChange('right');
          }}
          aria-label="Right"
        >
          ▶
        </button>
        
        {/* Bottom row - Down button */}
        <div />
        <button 
          className={buttonClass}
          onClick={() => onDirectionChange('down')}
          onTouchStart={(e) => {
            e.preventDefault();
            onDirectionChange('down');
          }}
          aria-label="Down"
        >
          ▼
        </button>
        <div />
      </div>
      
      {/* Alternative horizontal layout for landscape */}
      <div className="text-xs text-gray-500 text-center font-mono mt-2">
        Swipe on game or use D-pad
      </div>
    </div>
  );
};
