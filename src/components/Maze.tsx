import React from 'react';
import { MAZE_LAYOUT, CELL_SIZE } from '../constants/maze';

interface MazeProps {
  dots: Set<string>;
  powerPellets: Set<string>;
}

export const Maze: React.FC<MazeProps> = ({ dots, powerPellets }) => {
  const posKey = (x: number, y: number) => `${x},${y}`;
  
  const renderCell = (cell: number, x: number, y: number) => {
    const key = `${x}-${y}`;
    const pos = posKey(x, y);
    
    if (cell === 1) {
      // Wall
      return (
        <rect
          key={key}
          x={x * CELL_SIZE}
          y={y * CELL_SIZE}
          width={CELL_SIZE}
          height={CELL_SIZE}
          fill="#1a1a2e"
          stroke="#2929ab"
          strokeWidth="1"
        />
      );
    }
    
    // Empty cell with potential dot or power pellet
    return (
      <g key={key}>
        <rect
          x={x * CELL_SIZE}
          y={y * CELL_SIZE}
          width={CELL_SIZE}
          height={CELL_SIZE}
          fill="#000"
        />
        {dots.has(pos) && (
          <circle
            cx={x * CELL_SIZE + CELL_SIZE / 2}
            cy={y * CELL_SIZE + CELL_SIZE / 2}
            r={2}
            fill="#ffb897"
          />
        )}
        {powerPellets.has(pos) && (
          <circle
            cx={x * CELL_SIZE + CELL_SIZE / 2}
            cy={y * CELL_SIZE + CELL_SIZE / 2}
            r={5}
            fill="#ffb897"
            className="animate-pulse"
          />
        )}
      </g>
    );
  };

  return (
    <g>
      {MAZE_LAYOUT.map((row, y) =>
        row.map((cell, x) => renderCell(cell, x, y))
      )}
    </g>
  );
};
