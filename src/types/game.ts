export type Direction = 'up' | 'down' | 'left' | 'right' | null;

export type CellType = 'wall' | 'empty' | 'dot' | 'power' | 'ghost-house';

export interface Position {
  x: number;
  y: number;
}

export interface Ghost {
  id: string;
  name: string;
  color: string;
  position: Position;
  direction: Direction;
  mode: 'chase' | 'scatter' | 'frightened' | 'eaten';
  target: Position;
  homeCorner: Position;
}

export interface GameState {
  pacman: {
    position: Position;
    direction: Direction;
    nextDirection: Direction;
    mouthOpen: boolean;
  };
  ghosts: Ghost[];
  score: number;
  lives: number;
  level: number;
  dots: Set<string>;
  powerPellets: Set<string>;
  frightendTimer: number;
  gameStatus: 'ready' | 'playing' | 'paused' | 'won' | 'gameover';
  fruit: {
    active: boolean;
    position: Position;
    type: string;
    points: number;
  } | null;
  soundVisualization: {
    type: 'chomp' | 'power' | 'ghost' | 'fruit' | 'death' | null;
    intensity: number;
  };
}
