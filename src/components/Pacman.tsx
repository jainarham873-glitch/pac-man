import React from 'react';
import { Direction, Position } from '../types/game';
import { CELL_SIZE } from '../constants/maze';

interface PacmanProps {
  position: Position;
  direction: Direction;
  mouthOpen: boolean;
}

export const Pacman: React.FC<PacmanProps> = ({ position, direction, mouthOpen }) => {
  const cx = position.x * CELL_SIZE + CELL_SIZE / 2;
  const cy = position.y * CELL_SIZE + CELL_SIZE / 2;
  const radius = CELL_SIZE / 2 - 1;
  
  const getRotation = () => {
    switch (direction) {
      case 'up': return -90;
      case 'down': return 90;
      case 'left': return 180;
      case 'right': return 0;
      default: return 0;
    }
  };
  
  const mouthAngle = mouthOpen ? 45 : 5;
  
  // Create pac-man shape using arc
  const startAngle = mouthAngle * (Math.PI / 180);
  const endAngle = (360 - mouthAngle) * (Math.PI / 180);
  
  const x1 = cx + radius * Math.cos(startAngle);
  const y1 = cy + radius * Math.sin(startAngle);
  const x2 = cx + radius * Math.cos(endAngle);
  const y2 = cy + radius * Math.sin(endAngle);
  
  const pathData = `
    M ${cx} ${cy}
    L ${x1} ${y1}
    A ${radius} ${radius} 0 1 1 ${x2} ${y2}
    Z
  `;
  
  return (
    <g transform={`rotate(${getRotation()}, ${cx}, ${cy})`}>
      <path
        d={pathData}
        fill="#FFFF00"
        style={{
          filter: 'drop-shadow(0 0 4px #FFFF00)',
        }}
      />
    </g>
  );
};
