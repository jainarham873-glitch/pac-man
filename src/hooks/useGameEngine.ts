import { useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Direction, Ghost, Position } from '../types/game';
import { 
  MAZE_LAYOUT, 
  PACMAN_START, 
  GHOST_START_POSITIONS, 
  GHOST_COLORS,
  GHOST_HOME_CORNERS,
  FRUITS,
  MAZE_WIDTH,
  MAZE_HEIGHT
} from '../constants/maze';

const posKey = (x: number, y: number) => `${x},${y}`;

const initializeDots = (): Set<string> => {
  const dots = new Set<string>();
  for (let y = 0; y < MAZE_HEIGHT; y++) {
    for (let x = 0; x < MAZE_WIDTH; x++) {
      if (MAZE_LAYOUT[y][x] === 2) {
        dots.add(posKey(x, y));
      }
    }
  }
  return dots;
};

const initializePowerPellets = (): Set<string> => {
  const pellets = new Set<string>();
  for (let y = 0; y < MAZE_HEIGHT; y++) {
    for (let x = 0; x < MAZE_WIDTH; x++) {
      if (MAZE_LAYOUT[y][x] === 3) {
        pellets.add(posKey(x, y));
      }
    }
  }
  return pellets;
};

const createGhosts = (): Ghost[] => {
  const names = ['blinky', 'pinky', 'inky', 'clyde'] as const;
  return names.map((name, i) => ({
    id: name,
    name,
    color: GHOST_COLORS[name],
    position: { ...GHOST_START_POSITIONS[i] },
    direction: null,
    mode: 'scatter' as const,
    target: GHOST_HOME_CORNERS[i],
    homeCorner: GHOST_HOME_CORNERS[i],
  }));
};

const initialState = (): GameState => ({
  pacman: {
    position: { ...PACMAN_START },
    direction: null,
    nextDirection: null,
    mouthOpen: true,
  },
  ghosts: createGhosts(),
  score: 0,
  lives: 3,
  level: 1,
  dots: initializeDots(),
  powerPellets: initializePowerPellets(),
  frightendTimer: 0,
  gameStatus: 'ready',
  fruit: null,
  soundVisualization: { type: null, intensity: 0 },
});

const canMove = (x: number, y: number, isGhost: boolean = false): boolean => {
  // Handle tunnel wrapping
  if (y === 14) {
    if (x < 0) return true;
    if (x >= MAZE_WIDTH) return true;
  }
  if (x < 0 || x >= MAZE_WIDTH || y < 0 || y >= MAZE_HEIGHT) return false;
  const cell = MAZE_LAYOUT[y][x];
  if (cell === 1) return false;
  if (!isGhost && cell === 4) return false;
  return true;
};

const getNextPosition = (pos: Position, dir: Direction): Position => {
  switch (dir) {
    case 'up': return { x: pos.x, y: pos.y - 1 };
    case 'down': return { x: pos.x, y: pos.y + 1 };
    case 'left': return { x: pos.x - 1, y: pos.y };
    case 'right': return { x: pos.x + 1, y: pos.y };
    default: return pos;
  }
};

const wrapPosition = (pos: Position): Position => {
  let { x, y } = pos;
  if (y === 14) {
    if (x < 0) x = MAZE_WIDTH - 1;
    else if (x >= MAZE_WIDTH) x = 0;
  }
  return { x, y };
};

const distance = (a: Position, b: Position): number => {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
};

const getOppositeDirection = (dir: Direction): Direction => {
  switch (dir) {
    case 'up': return 'down';
    case 'down': return 'up';
    case 'left': return 'right';
    case 'right': return 'left';
    default: return null;
  }
};

export const useGameEngine = () => {
  const [state, setState] = useState<GameState>(initialState());
  const gameLoopRef = useRef<number | null>(null);
  const lastPacmanMoveRef = useRef<number>(0);
  const lastGhostMoveRef = useRef<number>(0);
  const modeTimerRef = useRef<number>(0);
  const dotsEatenRef = useRef<number>(0);
  const fruitTimerRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);

  // Handle direction input (for both keyboard and touch)
  const setDirection = useCallback((direction: Direction) => {
    setState(prev => ({
      ...prev,
      pacman: { ...prev.pacman, nextDirection: direction },
    }));
  }, []);

  // Handle action button (start/pause)
  const handleAction = useCallback(() => {
    setState(prev => {
      if (prev.gameStatus === 'ready' || prev.gameStatus === 'gameover') {
        dotsEatenRef.current = 0;
        modeTimerRef.current = 0;
        fruitTimerRef.current = 0;
        return { ...initialState(), gameStatus: 'playing' };
      }
      if (prev.gameStatus === 'won') {
        dotsEatenRef.current = 0;
        modeTimerRef.current = 0;
        fruitTimerRef.current = 0;
        const newState = initialState();
        return { ...newState, gameStatus: 'playing', level: prev.level + 1, score: prev.score, lives: prev.lives };
      }
      return { ...prev, gameStatus: prev.gameStatus === 'paused' ? 'playing' : 'paused' };
    });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const keyMap: Record<string, Direction> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      W: 'up',
      s: 'down',
      S: 'down',
      a: 'left',
      A: 'left',
      d: 'right',
      D: 'right',
    };

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setState(prev => {
        if (prev.gameStatus === 'ready' || prev.gameStatus === 'gameover') {
          dotsEatenRef.current = 0;
          modeTimerRef.current = 0;
          fruitTimerRef.current = 0;
          return { ...initialState(), gameStatus: 'playing' };
        }
        if (prev.gameStatus === 'won') {
          dotsEatenRef.current = 0;
          modeTimerRef.current = 0;
          fruitTimerRef.current = 0;
          const newState = initialState();
          return { ...newState, gameStatus: 'playing', level: prev.level + 1, score: prev.score, lives: prev.lives };
        }
        return { ...prev, gameStatus: prev.gameStatus === 'paused' ? 'playing' : 'paused' };
      });
      return;
    }

    const direction = keyMap[e.key];
    if (direction) {
      e.preventDefault();
      setState(prev => ({
        ...prev,
        pacman: { ...prev.pacman, nextDirection: direction },
      }));
    }
  }, []);

  const getGhostTarget = useCallback((ghost: Ghost, pacman: Position, pacmanDir: Direction, blinkyPos: Position): Position => {
    if (ghost.mode === 'frightened') {
      return {
        x: Math.floor(Math.random() * MAZE_WIDTH),
        y: Math.floor(Math.random() * MAZE_HEIGHT),
      };
    }

    if (ghost.mode === 'scatter') {
      return ghost.homeCorner;
    }

    if (ghost.mode === 'eaten') {
      return { x: 14, y: 14 };
    }

    // Chase mode - each ghost has unique targeting
    switch (ghost.name) {
      case 'blinky':
        return pacman;
      
      case 'pinky': {
        const offset = 4;
        let target = { ...pacman };
        switch (pacmanDir) {
          case 'up': target = { x: pacman.x, y: pacman.y - offset }; break;
          case 'down': target = { x: pacman.x, y: pacman.y + offset }; break;
          case 'left': target = { x: pacman.x - offset, y: pacman.y }; break;
          case 'right': target = { x: pacman.x + offset, y: pacman.y }; break;
        }
        return target;
      }
      
      case 'inky': {
        let pivot = { ...pacman };
        switch (pacmanDir) {
          case 'up': pivot = { x: pacman.x, y: pacman.y - 2 }; break;
          case 'down': pivot = { x: pacman.x, y: pacman.y + 2 }; break;
          case 'left': pivot = { x: pacman.x - 2, y: pacman.y }; break;
          case 'right': pivot = { x: pacman.x + 2, y: pacman.y }; break;
        }
        return {
          x: pivot.x + (pivot.x - blinkyPos.x),
          y: pivot.y + (pivot.y - blinkyPos.y),
        };
      }
      
      case 'clyde': {
        const dist = distance(ghost.position, pacman);
        return dist > 8 ? pacman : ghost.homeCorner;
      }
      
      default:
        return pacman;
    }
  }, []);

  const moveGhost = useCallback((ghost: Ghost, pacman: Position, pacmanDir: Direction, blinkyPos: Position): Ghost => {
    const target = getGhostTarget(ghost, pacman, pacmanDir, blinkyPos);
    const currentPos = ghost.position;
    
    const directions: Direction[] = ['up', 'down', 'left', 'right'];
    const opposite = getOppositeDirection(ghost.direction);
    
    let bestDir: Direction = ghost.direction;
    let bestDist = Infinity;
    
    const validDirs: Direction[] = [];
    
    for (const dir of directions) {
      if (dir === opposite && ghost.mode !== 'frightened') continue;
      
      const nextPos = getNextPosition(currentPos, dir);
      const wrapped = wrapPosition(nextPos);
      
      if (!canMove(wrapped.x, wrapped.y, true)) continue;
      
      // Prevent ghosts from going up at certain tiles
      if (dir === 'up' && ghost.mode !== 'eaten') {
        if ((currentPos.y === 14 && (currentPos.x === 12 || currentPos.x === 15)) ||
            (currentPos.y === 26 && (currentPos.x === 12 || currentPos.x === 15))) {
          continue;
        }
      }
      
      validDirs.push(dir);
      const dist = distance(wrapped, target);
      
      if (dist < bestDist) {
        bestDist = dist;
        bestDir = dir;
      }
    }
    
    // Frightened mode - random direction
    if (ghost.mode === 'frightened' && validDirs.length > 0) {
      bestDir = validDirs[Math.floor(Math.random() * validDirs.length)];
    }
    
    if (!bestDir && validDirs.length > 0) {
      bestDir = validDirs[0];
    }
    
    const newPos = bestDir ? wrapPosition(getNextPosition(currentPos, bestDir)) : currentPos;
    
    let newMode = ghost.mode;
    if (ghost.mode === 'eaten' && newPos.x >= 12 && newPos.x <= 16 && newPos.y >= 12 && newPos.y <= 16) {
      newMode = 'chase';
    }
    
    return {
      ...ghost,
      position: newPos,
      direction: bestDir,
      target,
      mode: newMode,
    };
  }, [getGhostTarget]);

  const gameLoop = useCallback((timestamp: number) => {
    if (lastFrameTimeRef.current === 0) {
      lastFrameTimeRef.current = timestamp;
      lastPacmanMoveRef.current = timestamp;
      lastGhostMoveRef.current = timestamp;
    }
    
    const delta = timestamp - lastFrameTimeRef.current;
    lastFrameTimeRef.current = timestamp;
    
    const pacmanSpeed = 120;
    const ghostSpeed = 150;

    setState(prev => {
      if (prev.gameStatus !== 'playing') return prev;
      
      let newState = { ...prev };
      
      // Update timers
      modeTimerRef.current += delta;
      fruitTimerRef.current += delta;
      
      const modePhase = Math.floor(modeTimerRef.current / 7000) % 4;
      const isScatterMode = modePhase % 2 === 0 && modeTimerRef.current < 84000;
      
      // Update frightened timer
      if (newState.frightendTimer > 0) {
        newState.frightendTimer = Math.max(0, newState.frightendTimer - delta);
        if (newState.frightendTimer === 0) {
          newState.ghosts = newState.ghosts.map(g => ({
            ...g,
            mode: g.mode === 'frightened' ? (isScatterMode ? 'scatter' : 'chase') : g.mode,
          }));
        }
      }
      
      // Spawn fruit
      if (!newState.fruit && (dotsEatenRef.current === 70 || dotsEatenRef.current === 170)) {
        const fruitIndex = Math.min(prev.level - 1, FRUITS.length - 1);
        const fruitData = FRUITS[fruitIndex];
        newState.fruit = {
          active: true,
          position: { x: 14, y: 17 },
          type: fruitData.emoji,
          points: fruitData.points,
        };
        fruitTimerRef.current = 0;
        dotsEatenRef.current++; // Prevent spawning again
      }
      
      if (newState.fruit && fruitTimerRef.current > 10000) {
        newState.fruit = null;
      }
      
      // Move Pac-Man
      const pacmanDelta = timestamp - lastPacmanMoveRef.current;
      if (pacmanDelta >= pacmanSpeed) {
        lastPacmanMoveRef.current = timestamp;
        
        const pacman = { ...newState.pacman };
        pacman.mouthOpen = !pacman.mouthOpen;
        
        // Try next direction first
        if (pacman.nextDirection) {
          const nextPos = getNextPosition(pacman.position, pacman.nextDirection);
          const wrapped = wrapPosition(nextPos);
          if (canMove(wrapped.x, wrapped.y)) {
            pacman.direction = pacman.nextDirection;
          }
        }
        
        // Move in current direction
        if (pacman.direction) {
          const nextPos = getNextPosition(pacman.position, pacman.direction);
          const wrapped = wrapPosition(nextPos);
          if (canMove(wrapped.x, wrapped.y)) {
            pacman.position = wrapped;
          }
        }
        
        newState.pacman = pacman;
        
        // Check dot collection
        const posStr = posKey(pacman.position.x, pacman.position.y);
        if (newState.dots.has(posStr)) {
          const newDots = new Set(newState.dots);
          newDots.delete(posStr);
          newState.dots = newDots;
          newState.score += 10;
          dotsEatenRef.current++;
          newState.soundVisualization = { type: 'chomp', intensity: 1 };
        }
        
        // Check power pellet
        if (newState.powerPellets.has(posStr)) {
          const newPellets = new Set(newState.powerPellets);
          newPellets.delete(posStr);
          newState.powerPellets = newPellets;
          newState.score += 50;
          newState.frightendTimer = 8000;
          newState.ghosts = newState.ghosts.map(g => ({
            ...g,
            mode: g.mode !== 'eaten' ? 'frightened' : g.mode,
            direction: getOppositeDirection(g.direction),
          }));
          newState.soundVisualization = { type: 'power', intensity: 1 };
        }
        
        // Check fruit collection
        if (newState.fruit && 
            pacman.position.x === newState.fruit.position.x && 
            pacman.position.y === newState.fruit.position.y) {
          newState.score += newState.fruit.points;
          newState.soundVisualization = { type: 'fruit', intensity: 1 };
          newState.fruit = null;
        }
        
        // Check win condition
        if (newState.dots.size === 0 && newState.powerPellets.size === 0) {
          newState.gameStatus = 'won';
        }
      }
      
      // Move ghosts
      const ghostDelta = timestamp - lastGhostMoveRef.current;
      const effectiveGhostSpeed = newState.frightendTimer > 0 ? ghostSpeed * 1.5 : ghostSpeed;
      
      if (ghostDelta >= effectiveGhostSpeed) {
        lastGhostMoveRef.current = timestamp;
        
        const blinkyPos = newState.ghosts[0].position;
        newState.ghosts = newState.ghosts.map((ghost) => {
          // Update mode based on timer
          if (ghost.mode !== 'frightened' && ghost.mode !== 'eaten') {
            ghost = { ...ghost, mode: isScatterMode ? 'scatter' : 'chase' };
          }
          
          // Eaten ghosts move faster
          if (ghost.mode === 'eaten') {
            return moveGhost(ghost, newState.pacman.position, newState.pacman.direction, blinkyPos);
          }
          
          return moveGhost(ghost, newState.pacman.position, newState.pacman.direction, blinkyPos);
        });
      }
      
      // Check ghost collisions
      for (const ghost of newState.ghosts) {
        const dx = Math.abs(ghost.position.x - newState.pacman.position.x);
        const dy = Math.abs(ghost.position.y - newState.pacman.position.y);
        
        if (dx < 1 && dy < 1) {
          if (ghost.mode === 'frightened') {
            newState.ghosts = newState.ghosts.map(g => 
              g.id === ghost.id ? { ...g, mode: 'eaten' as const } : g
            );
            newState.score += 200;
            newState.soundVisualization = { type: 'ghost', intensity: 1 };
          } else if (ghost.mode !== 'eaten') {
            newState.lives -= 1;
            newState.soundVisualization = { type: 'death', intensity: 1 };
            
            if (newState.lives <= 0) {
              newState.gameStatus = 'gameover';
            } else {
              newState.pacman = {
                position: { ...PACMAN_START },
                direction: null,
                nextDirection: null,
                mouthOpen: true,
              };
              newState.ghosts = createGhosts();
              newState.frightendTimer = 0;
            }
            break;
          }
        }
      }
      
      // Decay sound visualization
      if (newState.soundVisualization.intensity > 0) {
        newState.soundVisualization = {
          ...newState.soundVisualization,
          intensity: Math.max(0, newState.soundVisualization.intensity - 0.02),
        };
      }
      
      return newState;
    });
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [moveGhost]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [handleKeyDown, gameLoop]);

  return {
    state,
    setDirection,
    handleAction,
  };
};
