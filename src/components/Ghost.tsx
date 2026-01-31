import React from 'react';
import { Ghost as GhostType } from '../types/game';
import { CELL_SIZE } from '../constants/maze';

interface GhostProps {
  ghost: GhostType;
  frightenedTimer: number;
}

export const Ghost: React.FC<GhostProps> = ({ ghost, frightenedTimer }) => {
  const cx = ghost.position.x * CELL_SIZE + CELL_SIZE / 2;
  const cy = ghost.position.y * CELL_SIZE + CELL_SIZE / 2;
  const size = CELL_SIZE - 2;
  
  const isFrightened = ghost.mode === 'frightened';
  const isFlashing = isFrightened && frightenedTimer < 2000;
  const isEaten = ghost.mode === 'eaten';
  
  const color = isEaten 
    ? 'transparent' 
    : isFrightened 
      ? (isFlashing && Math.floor(frightenedTimer / 200) % 2 === 0 ? '#FFFFFF' : '#2121DE')
      : ghost.color;
  
  // Ghost body path
  const topY = cy - size / 2;
  const bottomY = cy + size / 2;
  const leftX = cx - size / 2;
  const rightX = cx + size / 2;
  
  const waveHeight = 3;
  const waves = 3;
  const waveWidth = size / waves;
  
  let bottomPath = `L ${rightX} ${bottomY}`;
  for (let i = waves; i >= 0; i--) {
    const x = leftX + i * waveWidth;
    const y = i % 2 === 0 ? bottomY : bottomY - waveHeight;
    bottomPath += ` L ${x} ${y}`;
  }
  
  const pathData = `
    M ${leftX} ${bottomY - waveHeight}
    L ${leftX} ${cy}
    Q ${leftX} ${topY} ${cx} ${topY}
    Q ${rightX} ${topY} ${rightX} ${cy}
    L ${rightX} ${bottomY - waveHeight}
    ${bottomPath}
    Z
  `;
  
  const eyeOffsetX = size / 5;
  const eyeY = cy - size / 6;
  const eyeRadius = size / 6;
  const pupilRadius = eyeRadius / 2;
  
  // Pupil direction based on ghost direction
  let pupilOffsetX = 0;
  let pupilOffsetY = 0;
  const pupilMove = 1.5;
  
  switch (ghost.direction) {
    case 'up': pupilOffsetY = -pupilMove; break;
    case 'down': pupilOffsetY = pupilMove; break;
    case 'left': pupilOffsetX = -pupilMove; break;
    case 'right': pupilOffsetX = pupilMove; break;
  }
  
  return (
    <g>
      {/* Ghost body */}
      {!isEaten && (
        <path
          d={pathData}
          fill={color}
          style={{
            filter: `drop-shadow(0 0 3px ${color})`,
          }}
        />
      )}
      
      {/* Eyes */}
      {!isFrightened || isEaten ? (
        <>
          {/* Left eye */}
          <ellipse
            cx={cx - eyeOffsetX}
            cy={eyeY}
            rx={eyeRadius}
            ry={eyeRadius * 1.2}
            fill="white"
          />
          <circle
            cx={cx - eyeOffsetX + pupilOffsetX}
            cy={eyeY + pupilOffsetY}
            r={pupilRadius}
            fill="#2121DE"
          />
          
          {/* Right eye */}
          <ellipse
            cx={cx + eyeOffsetX}
            cy={eyeY}
            rx={eyeRadius}
            ry={eyeRadius * 1.2}
            fill="white"
          />
          <circle
            cx={cx + eyeOffsetX + pupilOffsetX}
            cy={eyeY + pupilOffsetY}
            r={pupilRadius}
            fill="#2121DE"
          />
        </>
      ) : (
        <>
          {/* Frightened eyes - simple white lines */}
          <line
            x1={cx - eyeOffsetX - 2}
            y1={eyeY}
            x2={cx - eyeOffsetX + 2}
            y2={eyeY}
            stroke={isFlashing && Math.floor(frightenedTimer / 200) % 2 === 0 ? '#2121DE' : 'white'}
            strokeWidth="2"
          />
          <line
            x1={cx + eyeOffsetX - 2}
            y1={eyeY}
            x2={cx + eyeOffsetX + 2}
            y2={eyeY}
            stroke={isFlashing && Math.floor(frightenedTimer / 200) % 2 === 0 ? '#2121DE' : 'white'}
            strokeWidth="2"
          />
          {/* Wavy mouth */}
          <path
            d={`M ${cx - size/4} ${cy + size/6} Q ${cx - size/8} ${cy + size/4} ${cx} ${cy + size/6} Q ${cx + size/8} ${cy + size/12} ${cx + size/4} ${cy + size/6}`}
            stroke={isFlashing && Math.floor(frightenedTimer / 200) % 2 === 0 ? '#2121DE' : 'white'}
            strokeWidth="1.5"
            fill="none"
          />
        </>
      )}
    </g>
  );
};
