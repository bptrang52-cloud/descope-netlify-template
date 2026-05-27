"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import arcadeAudio from "./ArcadeAudio";

interface TetrisGameProps {
  onQuit: () => void;
}

// 7 Classic Tetris shapes
const SHAPES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: "#00f0f0", // cyan
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#f0f000", // yellow
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#a000f0", // purple
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: "#00f000", // green
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: "#f00000", // red
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#0000f0", // blue
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: "#f0a000", // orange
  },
};

type ShapeKey = keyof typeof SHAPES;
const SHAPE_KEYS: ShapeKey[] = ["I", "O", "T", "S", "Z", "J", "L"];

const COLS = 10;
const ROWS = 20;

const createEmptyGrid = (): (string | 0)[][] =>
  Array.from({ length: ROWS }, () => Array(COLS).fill(0));

export default function TetrisGame({ onQuit }: TetrisGameProps) {
  const [grid, setGrid] = useState<(string | 0)[][]>(createEmptyGrid());
  
  // Scoring / levels
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(arcadeAudio.getMuted());

  // Current falling piece
  const [currentPiece, setCurrentPiece] = useState({
    shape: SHAPES.I.shape,
    color: SHAPES.I.color,
    x: 3,
    y: -1,
  });

  // Next piece preview
  const [nextPiece, setNextPiece] = useState<{ shape: number[][]; color: string }>({
    shape: SHAPES.O.shape,
    color: SHAPES.O.color,
  });

  // Flashing row index for line clear animation
  const [clearingRows, setClearingRows] = useState<number[]>([]);

  // Refs for tracking mutable states in event handlers
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const isGameOverRef = useRef(isGameOver);
  isGameOverRef.current = isGameOver;
  const currentPieceRef = useRef(currentPiece);
  currentPieceRef.current = currentPiece;

  // Sync high score from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("arcade_tetris_highscore");
      if (saved) {
        setHighScore(parseInt(saved, 10));
      }
    }
  }, []);

  // Save high score
  const updateHighScore = useCallback((newScore: number) => {
    setScore(newScore);
    setHighScore((prev) => {
      if (newScore > prev) {
        if (typeof window !== "undefined") {
          localStorage.setItem("arcade_tetris_highscore", newScore.toString());
        }
        return newScore;
      }
      return prev;
    });
  }, []);

  // Set random next piece
  const getRandomPiece = useCallback(() => {
    const key = SHAPE_KEYS[Math.floor(Math.random() * SHAPE_KEYS.length)];
    return {
      shape: SHAPES[key].shape,
      color: SHAPES[key].color,
    };
  }, []);

  // Collision checking helper
  const checkCollision = useCallback(
    (shape: number[][], px: number, py: number, currentGrid: (string | 0)[][]) => {
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] !== 0) {
            const boardX = px + c;
            const boardY = py + r;

            // boundary collision
            if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
              return true;
            }

            // block overlap (ignore above the grid spawn zone)
            if (boardY >= 0 && currentGrid[boardY][boardX] !== 0) {
              return true;
            }
          }
        }
      }
      return false;
    },
    []
  );

  // Spawns new piece, rolls next piece
  const spawnPiece = useCallback(
    (currentGrid: (string | 0)[][], incomingPiece = nextPiece) => {
      // Spawn at top center
      const spawnX = Math.floor((COLS - incomingPiece.shape[0].length) / 2);
      const spawnY = incomingPiece.shape.length === 4 ? -2 : -1;

      const newPiece = {
        shape: incomingPiece.shape,
        color: incomingPiece.color,
        x: spawnX,
        y: spawnY,
      };

      // Determine next piece ahead of time
      const rolledNext = getRandomPiece();
      setNextPiece(rolledNext);

      // Check immediate spawn collision -> Game Over
      if (checkCollision(newPiece.shape, newPiece.x, newPiece.y, currentGrid)) {
        setIsGameOver(true);
        arcadeAudio.playGameOver();
      } else {
        setCurrentPiece(newPiece);
      }
    },
    [nextPiece, getRandomPiece, checkCollision]
  );

  // Initialize first game pieces
  useEffect(() => {
    const first = getRandomPiece();
    const second = getRandomPiece();
    setCurrentPiece({
      shape: first.shape,
      color: first.color,
      x: Math.floor((COLS - first.shape[0].length) / 2),
      y: first.shape.length === 4 ? -2 : -1,
    });
    setNextPiece(second);
    arcadeAudio.playStart();
  }, [getRandomPiece]);

  // Lock current piece to board grid and check for line cleans
  const lockPiece = useCallback(() => {
    const { shape, color, x, y } = currentPieceRef.current;
    const currentGrid = [...gridRef.current.map((row) => [...row])];

    // Overlay shape on grid
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const boardX = x + c;
          const boardY = y + r;
          if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
            currentGrid[boardY][boardX] = color;
          }
        }
      }
    }

    // Check complete rows
    const completedRows: number[] = [];
    for (let r = 0; r < ROWS; r++) {
      if (currentGrid[r].every((cell) => cell !== 0)) {
        completedRows.push(r);
      }
    }

    if (completedRows.length > 0) {
      // Flash rows
      setClearingRows(completedRows);
      
      // Sound FX
      if (completedRows.length === 4) {
        arcadeAudio.playTetrisClear();
      } else {
        arcadeAudio.playLineClear();
      }

      // Delay to show flash before collapsing lines
      setTimeout(() => {
        // filter out rows
        const filteredGrid = currentGrid.filter((_, idx) => !completedRows.includes(idx));
        // prefix new empty rows at top
        const prefix = Array.from({ length: completedRows.length }, () => Array(COLS).fill(0));
        const finalGrid = [...prefix, ...filteredGrid];

        setGrid(finalGrid);
        setClearingRows([]);

        // Score formulas
        const scoreGain =
          completedRows.length === 1
            ? 100
            : completedRows.length === 2
            ? 300
            : completedRows.length === 3
            ? 500
            : 800; // Tetris!

        const newLines = lines + completedRows.length;
        setLines(newLines);
        updateHighScore(score + scoreGain * level);

        // Level up every 10 lines
        const nextLvl = Math.floor(newLines / 10) + 1;
        if (nextLvl > level) {
          setLevel(nextLvl);
        }

        spawnPiece(finalGrid);
      }, 200);
    } else {
      setGrid(currentGrid);
      arcadeAudio.playDrop();
      spawnPiece(currentGrid);
    }
  }, [score, level, lines, spawnPiece, updateHighScore]);

  // Movement operations
  const moveLeft = useCallback(() => {
    if (isPausedRef.current || isGameOverRef.current) return;
    const { shape, x, y } = currentPieceRef.current;
    if (!checkCollision(shape, x - 1, y, gridRef.current)) {
      setCurrentPiece((prev) => ({ ...prev, x: prev.x - 1 }));
      arcadeAudio.playMove();
    }
  }, [checkCollision]);

  const moveRight = useCallback(() => {
    if (isPausedRef.current || isGameOverRef.current) return;
    const { shape, x, y } = currentPieceRef.current;
    if (!checkCollision(shape, x + 1, y, gridRef.current)) {
      setCurrentPiece((prev) => ({ ...prev, x: prev.x + 1 }));
      arcadeAudio.playMove();
    }
  }, [checkCollision]);

  const moveDown = useCallback(() => {
    if (isPausedRef.current || isGameOverRef.current) return;
    const { shape, x, y } = currentPieceRef.current;
    if (!checkCollision(shape, x, y + 1, gridRef.current)) {
      setCurrentPiece((prev) => ({ ...prev, y: prev.y + 1 }));
      return true; // Moved down successfully
    } else {
      lockPiece();
      return false; // Met obstacle, locked
    }
  }, [checkCollision, lockPiece]);

  // Hard drop instantly to bottom
  const hardDrop = useCallback(() => {
    if (isPausedRef.current || isGameOverRef.current) return;
    const { shape, x } = currentPieceRef.current;
    let currentY = currentPieceRef.current.y;

    while (!checkCollision(shape, x, currentY + 1, gridRef.current)) {
      currentY++;
    }

    setCurrentPiece((prev) => ({ ...prev, y: currentY }));
    // Immediate lock
    setTimeout(() => {
      lockPiece();
    }, 50);
  }, [checkCollision, lockPiece]);

  // Clockwise matrix rotation
  const rotatePiece = useCallback(() => {
    if (isPausedRef.current || isGameOverRef.current) return;
    const { shape, x, y } = currentPieceRef.current;
    const n = shape.length;
    
    // Transpose and reverse rows to rotate 90 deg clockwise
    const rotated = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        rotated[c][n - 1 - r] = shape[r][c];
      }
    }

    // Basic Wall Kick: if rotation collides, try nudging it left or right by 1 cell
    const kicks = [0, -1, 1, -2, 2];
    for (const offset of kicks) {
      if (!checkCollision(rotated, x + offset, y, gridRef.current)) {
        setCurrentPiece((prev) => ({ ...prev, shape: rotated, x: prev.x + offset }));
        arcadeAudio.playRotate();
        return;
      }
    }
  }, [checkCollision]);

  // Gravity game loop interval
  useEffect(() => {
    if (isPaused || isGameOver) return;
    // Speed increases as level rises
    const baseSpeed = 1000;
    const speed = Math.max(100, baseSpeed - (level - 1) * 110);

    const interval = setInterval(() => {
      moveDown();
    }, speed);

    return () => clearInterval(interval);
  }, [isPaused, isGameOver, level, moveDown]);

  // Global Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOverRef.current) return;

      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        setIsPaused((p) => {
          const nextVal = !p;
          if (nextVal) {
            arcadeAudio.stopMusic();
          } else if (!isMuted) {
            arcadeAudio.startMusic();
          }
          return nextVal;
        });
        arcadeAudio.playClick();
        return;
      }

      if (isPausedRef.current) return;

      switch (e.key) {
        case "ArrowLeft":
          moveLeft();
          break;
        case "ArrowRight":
          moveRight();
          break;
        case "ArrowDown":
          moveDown();
          break;
        case "ArrowUp":
        case "x":
        case "X":
          rotatePiece();
          break;
        case " ": // Spacebar
          e.preventDefault(); // Stop page scrolling
          hardDrop();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [moveLeft, moveRight, moveDown, rotatePiece, hardDrop, isMuted]);

  // Sound toggler
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    arcadeAudio.setMute(nextMuted);
    if (!nextMuted && !isPaused && !isGameOver) {
      arcadeAudio.startMusic();
    } else {
      arcadeAudio.stopMusic();
    }
  };

  // Reset/Restart Game
  const handleRestart = () => {
    setGrid(createEmptyGrid());
    setScore(0);
    setLines(0);
    setLevel(1);
    setIsGameOver(false);
    setIsPaused(false);
    setClearingRows([]);

    const first = getRandomPiece();
    const second = getRandomPiece();
    setCurrentPiece({
      shape: first.shape,
      color: first.color,
      x: Math.floor((COLS - first.shape[0].length) / 2),
      y: first.shape.length === 4 ? -2 : -1,
    });
    setNextPiece(second);

    arcadeAudio.playStart();
    if (!isMuted) {
      arcadeAudio.startMusic();
    }
  };

  // Safe quit handler
  const handleQuitClick = () => {
    arcadeAudio.playClick();
    arcadeAudio.stopMusic();
    onQuit();
  };

  // Compute Landing Ghost Projection
  const getGhostY = () => {
    const { shape, x, y } = currentPiece;
    let ghostY = y;
    while (!checkCollision(shape, x, ghostY + 1, grid)) {
      ghostY++;
    }
    return ghostY;
  };

  const ghostY = getGhostY();

  // Combine static board grid, ghost piece, and active falling piece for visual representation
  const renderCellState = (rIndex: number, cIndex: number) => {
    const { shape, color, x, y } = currentPiece;
    
    // Check locked block
    if (grid[rIndex][cIndex] !== 0) {
      return {
        color: grid[rIndex][cIndex] as string,
        isGhost: false,
        isActive: false,
      };
    }

    // Check active block
    const shapeRow = rIndex - y;
    const shapeCol = cIndex - x;
    const isActive =
      shapeRow >= 0 &&
      shapeRow < shape.length &&
      shapeCol >= 0 &&
      shapeCol < shape[shapeRow].length &&
      shape[shapeRow][shapeCol] !== 0;

    if (isActive) {
      return { color, isGhost: false, isActive: true };
    }

    // Check landing guide ghost block
    const ghostRow = rIndex - ghostY;
    const isGhost =
      ghostRow >= 0 &&
      ghostRow < shape.length &&
      shapeCol >= 0 &&
      shapeCol < shape[ghostRow].length &&
      shape[ghostRow][shapeCol] !== 0;

    if (isGhost && ghostY !== y) {
      return { color, isGhost: true, isActive: false };
    }

    return null;
  };

  return (
    <div className="relative min-h-[90vh] py-6 flex flex-col items-center justify-center crt-scanlines bg-[#020208] text-white">
      {/* Upper action control buttons */}
      <div className="w-full max-w-4xl px-4 flex justify-between items-center z-20 mb-4 select-none">
        <button
          onClick={handleQuitClick}
          className="border border-[#ec4899]/50 text-[#ec4899] hover:bg-[#ec4899]/15 px-3 py-1.5 rounded font-arcade text-xs cursor-pointer transition-colors"
        >
          ✖ QUIT GAME
        </button>

        <div className="flex gap-4">
          <button
            onClick={() => {
              setIsPaused((p) => {
                const nextVal = !p;
                if (nextVal) {
                  arcadeAudio.stopMusic();
                } else if (!isMuted) {
                  arcadeAudio.startMusic();
                }
                return nextVal;
              });
              arcadeAudio.playClick();
            }}
            className="border border-[#02dfed]/50 text-[#02dfed] hover:bg-[#02dfed]/15 px-3 py-1.5 rounded font-arcade text-xs cursor-pointer transition-colors"
          >
            {isPaused ? "▶ RESUME" : "⏸ PAUSE"}
          </button>
          
          <button
            onClick={handleToggleMute}
            className="border border-[#f0f000]/50 text-[#f0f000] hover:bg-[#f0f000]/15 px-3 py-1.5 rounded font-arcade text-xs cursor-pointer transition-colors"
          >
            {isMuted ? "🔇 MUTE" : "🔊 UNMUTE"}
          </button>
        </div>
      </div>

      <div className="w-full max-w-5xl px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 select-none">
        
        {/* Left Side: Score & Stats (4 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-4 w-full">
          {/* Top Score Banner */}
          <div className="border border-[#02dfed]/30 bg-black/60 backdrop-blur-md rounded-xl p-4 flex flex-col items-center text-center">
            <div className="text-[#02dfed] font-arcade text-xs mb-1">SCORE</div>
            <div className="font-orbitron font-bold text-3xl tracking-wider text-white">
              {score.toLocaleString()}
            </div>
          </div>

          {/* High Score Panel */}
          <div className="border border-[#f0f000]/30 bg-black/60 backdrop-blur-md rounded-xl p-4 flex flex-col items-center text-center">
            <div className="text-[#f0f000] font-arcade text-xs mb-1">HIGH SCORE</div>
            <div className="font-orbitron font-bold text-2xl tracking-wider text-white">
              {highScore.toLocaleString()}
            </div>
          </div>

          {/* Line Cleared */}
          <div className="border border-[#22c55e]/30 bg-black/60 backdrop-blur-md rounded-xl p-4 flex flex-col items-center text-center">
            <div className="text-[#22c55e] font-arcade text-xs mb-1">LINES</div>
            <div className="font-orbitron font-bold text-2xl tracking-wider text-white">
              {lines}
            </div>
          </div>

          {/* Current Level */}
          <div className="border border-[#f0a000]/30 bg-black/60 backdrop-blur-md rounded-xl p-4 flex flex-col items-center text-center">
            <div className="text-[#f0a000] font-arcade text-xs mb-1">LEVEL</div>
            <div className="font-orbitron font-bold text-3xl tracking-wider text-white">
              {level}
            </div>
          </div>
        </div>

        {/* Center: Tetris Game Grid (5 Cols) */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative border-4 border-[#02dfed] bg-[#050510] rounded-lg p-1 shadow-[0_0_20px_rgba(2,223,237,0.3)]">
            <div className="grid grid-cols-10 gap-[1px]">
              {Array.from({ length: ROWS }).map((_, rIndex) => (
                <div key={rIndex} className="contents">
                  {Array.from({ length: COLS }).map((_, cIndex) => {
                    const cell = renderCellState(rIndex, cIndex);
                    const isRowClearing = clearingRows.includes(rIndex);

                    return (
                      <div
                        key={cIndex}
                        className={`w-7 h-7 sm:w-8 sm:h-8 border border-white/5 rounded-sm flex items-center justify-center transition-all duration-75 relative`}
                        style={{
                          backgroundColor: isRowClearing
                            ? "#ffffff"
                            : cell
                            ? cell.isGhost
                              ? "transparent"
                              : cell.color
                            : "#010105",
                          boxShadow: isRowClearing
                            ? "0 0 10px #fff"
                            : cell && !cell.isGhost
                            ? "inset -3px -3px 0px rgba(0,0,0,0.4), inset 3px 3px 0px rgba(255,255,255,0.3)"
                            : "none",
                          borderColor: cell?.isGhost ? cell.color : "rgba(255,255,255,0.05)",
                          opacity: cell?.isGhost ? 0.45 : 1,
                        }}
                      >
                        {/* Ghost border inner details */}
                        {cell?.isGhost && (
                          <div
                            className="absolute inset-[3px] border border-dashed rounded-sm"
                            style={{ borderColor: cell.color }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Inner HUD alerts (Pause Overlay) */}
            <AnimatePresence>
              {isPaused && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/80 flex flex-col justify-center items-center z-10"
                >
                  <div className="font-arcade text-2xl text-[#02dfed] tracking-wider animate-pulse mb-4">
                    PAUSED
                  </div>
                  <p className="text-gray-400 font-tech text-sm">
                    Press ESC or P to resume play
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Inner HUD alerts (Game Over Overlay) */}
            <AnimatePresence>
              {isGameOver && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/95 flex flex-col justify-center items-center z-10 text-center px-4"
                >
                  <div className="font-arcade text-3xl text-[#ec4899] mb-2 shadow-text">
                    GAME OVER
                  </div>
                  <div className="font-orbitron font-bold text-lg text-white mb-6">
                    FINAL SCORE: {score.toLocaleString()}
                  </div>
                  <button
                    onClick={handleRestart}
                    className="neon-btn-green font-arcade text-sm text-white border-2 border-[#22c55e] px-6 py-3 rounded-xl cursor-pointer"
                  >
                    PLAY AGAIN
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Side: Next Piece & Controls Panel (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-6 w-full h-full justify-between">
          {/* Next Piece box */}
          <div className="border border-[#a000f0]/30 bg-black/60 backdrop-blur-md rounded-xl p-4 flex flex-col items-center">
            <div className="text-[#a000f0] font-arcade text-xs mb-3">NEXT PIECE</div>
            <div className="w-24 h-24 bg-black/40 border border-white/5 rounded-lg flex items-center justify-center p-2">
              <div className="flex flex-col gap-[2px]">
                {nextPiece.shape.map((row, rIdx) => {
                  // Filter completely empty rows to center preview
                  const isRowEmpty = row.every((cell) => cell === 0);
                  if (isRowEmpty && rIdx !== 1) return null;

                  return (
                    <div key={rIdx} className="flex gap-[2px]">
                      {row.map((cell, cIdx) => (
                        <div
                          key={cIdx}
                          className="w-5 h-5 rounded-sm"
                          style={{
                            backgroundColor: cell !== 0 ? nextPiece.color : "transparent",
                            boxShadow:
                              cell !== 0
                                ? "inset -2px -2px 0px rgba(0,0,0,0.4), inset 2px 2px 0px rgba(255,255,255,0.3)"
                                : "none",
                            border: cell !== 0 ? "1px solid rgba(255,255,255,0.15)" : "none",
                          }}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Touch Gamepad Controller (Absolute gold for mobile/tablet users) */}
          <div className="border border-white/10 rounded-xl p-4 bg-black/40 backdrop-blur-sm flex flex-col gap-4 select-none lg:mt-auto">
            <div className="text-white font-arcade text-[10px] text-center text-gray-500 uppercase tracking-widest">
              CONTROLLER
            </div>
            
            <div className="flex flex-col gap-2 items-center">
              {/* Rotate (Up) */}
              <button
                onClick={rotatePiece}
                className="w-12 h-12 rounded-full border border-[#02dfed]/40 hover:bg-[#02dfed]/10 flex items-center justify-center bg-black/40 text-[#02dfed] active:scale-95 transition-transform cursor-pointer"
              >
                ↻
              </button>

              {/* Left & Right directions */}
              <div className="flex gap-6 w-full justify-center">
                <button
                  onClick={moveLeft}
                  className="w-12 h-12 rounded-full border border-[#02dfed]/40 hover:bg-[#02dfed]/10 flex items-center justify-center bg-black/40 text-[#02dfed] active:scale-95 transition-transform cursor-pointer"
                >
                  ◀
                </button>
                <button
                  onClick={moveRight}
                  className="w-12 h-12 rounded-full border border-[#02dfed]/40 hover:bg-[#02dfed]/10 flex items-center justify-center bg-black/40 text-[#02dfed] active:scale-95 transition-transform cursor-pointer"
                >
                  ▶
                </button>
              </div>

              {/* Soft Drop (Down) & Hard Drop (Space) */}
              <div className="flex gap-4 w-full justify-center mt-1">
                <button
                  onClick={moveDown}
                  className="px-4 py-2 text-xs rounded-xl border border-[#02dfed]/30 hover:bg-[#02dfed]/10 flex items-center justify-center bg-black/40 text-[#02dfed] font-arcade active:scale-95 transition-transform cursor-pointer"
                >
                  SOFT DROP
                </button>
                <button
                  onClick={hardDrop}
                  className="px-4 py-2 text-xs rounded-xl border border-[#22c55e]/30 hover:bg-[#22c55e]/10 flex items-center justify-center bg-black/40 text-[#22c55e] font-arcade active:scale-95 transition-transform cursor-pointer"
                >
                  HARD DROP
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
