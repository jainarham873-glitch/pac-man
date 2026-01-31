import React, { useRef, useCallback, useState, useEffect } from 'react';
import { useGameEngine } from '../hooks/useGameEngine';
import { Maze } from './Maze';
import { Pacman } from './Pacman';
import { Ghost } from './Ghost';
import { GameUI } from './GameUI';
import { TouchControls } from './TouchControls';
import { CELL_SIZE, MAZE_WIDTH, MAZE_HEIGHT } from '../constants/maze';
import { Direction } from '../types/game';

export const Game: React.FC = () => {
  const { state, setDirection, handleAction } = useGameEngine();
  const animationRef = useRef<number>(0);
  const [, forceUpdate] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  
  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Force re-render for animations
  useEffect(() => {
    const animate = () => {
      forceUpdate(n => n + 1);
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);
  
  // Calculate responsive game size
  const baseWidth = MAZE_WIDTH * CELL_SIZE;
  const baseHeight = MAZE_HEIGHT * CELL_SIZE;
  
  // Swipe handling on the game canvas
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);
  
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault(); // Prevent scrolling while playing
  }, []);
  
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    
    const minSwipeDistance = 20;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    
    if (absX < minSwipeDistance && absY < minSwipeDistance) {
      // Tap - if game not playing, start it
      if (state.gameStatus !== 'playing') {
        handleAction();
      }
      touchStartRef.current = null;
      return;
    }
    
    let direction: Direction = null;
    if (absX > absY) {
      direction = deltaX > 0 ? 'right' : 'left';
    } else {
      direction = deltaY > 0 ? 'down' : 'up';
    }
    
    if (direction) {
      setDirection(direction);
    }
    
    touchStartRef.current = null;
  }, [state.gameStatus, handleAction, setDirection]);
  
  // Save high score
  useEffect(() => {
    const currentHigh = parseInt(localStorage.getItem('pacman-highscore') || '0');
    if (state.score > currentHigh) {
      localStorage.setItem('pacman-highscore', state.score.toString());
    }
  }, [state.score]);
  
  return (
    <div className="flex flex-col items-center gap-3 sm:gap-6 p-2 sm:p-4 w-full max-w-lg mx-auto select-none">
      <h1 className="text-2xl sm:text-4xl font-bold text-yellow-400 font-mono tracking-wider"
        style={{ textShadow: '0 0 10px #FFFF00, 0 0 20px #FFB800' }}>
        PAC-MAN
      </h1>
      
      <GameUI state={state} />
      
      {/* Game Canvas with touch support */}
      <div 
        className="relative border-2 sm:border-4 border-blue-600 rounded-lg overflow-hidden touch-none"
        style={{ 
          boxShadow: '0 0 20px #2929ab, inset 0 0 20px rgba(0,0,0,0.5)',
          maxWidth: '100%',
          aspectRatio: `${baseWidth}/${baseHeight}`,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <svg 
          viewBox={`0 0 ${baseWidth} ${baseHeight}`}
          className="w-full h-full block"
          style={{ backgroundColor: '#000' }}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Maze */}
          <Maze dots={state.dots} powerPellets={state.powerPellets} />
          
          {/* Fruit */}
          {state.fruit && (
            <text
              x={state.fruit.position.x * CELL_SIZE + CELL_SIZE / 2}
              y={state.fruit.position.y * CELL_SIZE + CELL_SIZE / 2 + 4}
              textAnchor="middle"
              fontSize="14"
              style={{ filter: 'drop-shadow(0 0 4px #FF6B6B)' }}
            >
              {state.fruit.type}
            </text>
          )}
          
          {/* Ghosts */}
          {state.ghosts.map(ghost => (
            <Ghost 
              key={ghost.id} 
              ghost={ghost} 
              frightenedTimer={state.frightendTimer}
            />
          ))}
          
          {/* Pac-Man */}
          <Pacman
            position={state.pacman.position}
            direction={state.pacman.direction}
            mouthOpen={state.pacman.mouthOpen}
          />
        </svg>
        
        {/* Overlay for game states */}
        {state.gameStatus !== 'playing' && (
          <div 
            className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2 sm:gap-4 p-4"
            onTouchEnd={(e) => {
              e.stopPropagation();
              handleAction();
            }}
          >
            {state.gameStatus === 'ready' && (
              <>
                <div className="text-xl sm:text-3xl font-bold text-yellow-400 font-mono animate-pulse">
                  READY!
                </div>
                <div className="text-sm sm:text-lg text-white font-mono text-center">
                  {isMobile ? 'Tap to start' : 'Press SPACE or ENTER to start'}
                </div>
                <div className="text-xs sm:text-sm text-gray-400 font-mono mt-2 sm:mt-4 text-center">
                  {isMobile ? 'Swipe or use D-pad to move' : 'Use Arrow Keys or WASD to move'}
                </div>
              </>
            )}
            
            {state.gameStatus === 'paused' && (
              <>
                <div className="text-xl sm:text-3xl font-bold text-cyan-400 font-mono">
                  PAUSED
                </div>
                <div className="text-sm sm:text-lg text-white font-mono text-center">
                  {isMobile ? 'Tap to continue' : 'Press SPACE to continue'}
                </div>
              </>
            )}
            
            {state.gameStatus === 'gameover' && (
              <>
                <div className="text-2xl sm:text-4xl font-bold text-red-500 font-mono animate-pulse">
                  GAME OVER
                </div>
                <div className="text-lg sm:text-2xl text-yellow-400 font-mono">
                  Score: {state.score}
                </div>
                <div className="text-sm sm:text-lg text-white font-mono mt-2 sm:mt-4 text-center">
                  {isMobile ? 'Tap to play again' : 'Press SPACE to play again'}
                </div>
              </>
            )}
            
            {state.gameStatus === 'won' && (
              <>
                <div className="text-2xl sm:text-4xl font-bold text-green-400 font-mono animate-pulse text-center">
                  LEVEL COMPLETE!
                </div>
                <div className="text-lg sm:text-2xl text-yellow-400 font-mono">
                  Score: {state.score}
                </div>
                <div className="text-sm sm:text-lg text-white font-mono mt-2 sm:mt-4 text-center">
                  {isMobile ? 'Tap for next level' : 'Press SPACE for next level'}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      
      {/* Mobile Touch Controls */}
      {isMobile && (
        <TouchControls 
          onDirectionChange={setDirection}
          onAction={handleAction}
        />
      )}
      
      {/* Desktop Controls hint */}
      {!isMobile && (
        <div className="flex gap-8 text-gray-400 text-sm font-mono">
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">↑↓←→</kbd>
            <span>or</span>
            <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">WASD</kbd>
            <span>Move</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">SPACE</kbd>
            <span>Pause</span>
          </div>
        </div>
      )}
      
      {/* Legend - hidden on very small screens */}
      <div className="hidden sm:flex gap-4 sm:gap-6 text-xs font-mono flex-wrap justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" style={{ boxShadow: '0 0 4px #FF0000' }}></div>
          <span className="text-red-400">Blinky</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-pink-300" style={{ boxShadow: '0 0 4px #FFB8FF' }}></div>
          <span className="text-pink-300">Pinky</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400" style={{ boxShadow: '0 0 4px #00FFFF' }}></div>
          <span className="text-cyan-400">Inky</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange-400" style={{ boxShadow: '0 0 4px #FFB852' }}></div>
          <span className="text-orange-400">Clyde</span>
        </div>
      </div>
    </div>
  );
};
