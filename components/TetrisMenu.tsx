"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import arcadeAudio from "./ArcadeAudio";

interface TetrisMenuProps {
  onPlayTetris: () => void;
  onBack: () => void;
}

// Simple floating tetrominoes to make the screen feel "alive"
interface FloatingBlock {
  id: number;
  type: string;
  color: string;
  left: number;
  delay: number;
  duration: number;
  size: number;
}

const SHAPES = [
  "I", "O", "T", "S", "Z", "J", "L"
];

const COLORS = [
  "#00f0f0", // cyan
  "#f0f000", // yellow
  "#a000f0", // purple
  "#00f000", // green
  "#f00000", // red
  "#0000f0", // blue
  "#f0a000"  // orange
];

export default function TetrisMenu({ onPlayTetris, onBack }: TetrisMenuProps) {
  const [blocks, setBlocks] = useState<FloatingBlock[]>([]);

  useEffect(() => {
    // Generate a set of decorative floating background blocks
    const list: FloatingBlock[] = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      type: SHAPES[i % SHAPES.length],
      color: COLORS[i % COLORS.length],
      left: Math.random() * 90 + 5, // percentage
      delay: Math.random() * 5,
      duration: Math.random() * 8 + 6,
      size: Math.random() * 24 + 16
    }));
    setBlocks(list);
  }, []);

  const handlePlayClick = () => {
    arcadeAudio.playClick();
    onPlayTetris();
  };

  const handleBackClick = () => {
    arcadeAudio.playClick();
    onBack();
  };

  // Render a tiny SVG represent of the Tetris shape
  const renderShapeIcon = (type: string, color: string, size: number) => {
    switch (type) {
      case "I":
        return (
          <svg width={size} height={size * 4} viewBox="0 0 10 40">
            <rect width="10" height="40" fill={color} stroke="#000" strokeWidth="1" />
          </svg>
        );
      case "O":
        return (
          <svg width={size * 2} height={size * 2} viewBox="0 0 20 20">
            <rect width="20" height="20" fill={color} stroke="#000" strokeWidth="1" />
          </svg>
        );
      case "T":
        return (
          <svg width={size * 3} height={size * 2} viewBox="0 0 30 20">
            <polygon points="10,0 20,0 20,10 30,10 30,20 0,20 0,10 10,10" fill={color} stroke="#000" strokeWidth="1" />
          </svg>
        );
      default:
        return (
          <svg width={size * 2} height={size * 2} viewBox="0 0 20 20">
            <rect width="10" height="10" x="0" y="0" fill={color} stroke="#000" strokeWidth="1" />
            <rect width="10" height="10" x="10" y="0" fill={color} stroke="#000" strokeWidth="1" />
            <rect width="10" height="10" x="5" y="10" fill={color} stroke="#000" strokeWidth="1" />
          </svg>
        );
    }
  };

  return (
    <div className="relative min-h-[80vh] flex flex-col justify-center items-center text-center px-4 overflow-hidden crt-scanlines bg-black/90">
      {/* Decorative Floating Tetris Blocks */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden opacity-25">
        {blocks.map((block) => (
          <motion.div
            key={block.id}
            initial={{ y: "110%", x: 0, rotate: 0 }}
            animate={{
              y: "-110%",
              x: Math.sin(block.id) * 30,
              rotate: 360
            }}
            transition={{
              duration: block.duration,
              delay: block.delay,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{
              position: "absolute",
              left: `${block.left}%`,
              bottom: "-100px"
            }}
          >
            {renderShapeIcon(block.type, block.color, block.size)}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-12 select-none w-full">
        {/* Navigation Action */}
        <div className="absolute top-10 left-10 z-20">
          <button
            onClick={handleBackClick}
            className="border border-[#ec4899]/40 hover:border-[#ec4899] text-[#ec4899] hover:text-white px-4 py-2 rounded-md font-arcade text-xs bg-black/60 backdrop-blur-sm cursor-pointer transition-colors"
          >
            ◀ BACK TO LOBBY
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-arcade text-xs tracking-widest text-[#22c55e]"
        >
          SELECT GAME: ACTIVE
        </motion.div>

        {/* Title: TETRIS in vibrant blocks */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 10 }}
          className="flex justify-center items-center gap-1.5 md:gap-3"
        >
          {/* T-E-T-R-I-S with individual retro neon color glows */}
          {[
            { char: "T", bg: "bg-[#ff003c]", shadow: "shadow-[#ff003c]/60" },
            { char: "E", bg: "bg-[#00f0f0]", shadow: "shadow-[#00f0f0]/60" },
            { char: "T", bg: "bg-[#f0f000]", shadow: "shadow-[#f0f000]/60" },
            { char: "R", bg: "bg-[#a000f0]", shadow: "shadow-[#a000f0]/60" },
            { char: "I", bg: "bg-[#00f000]", shadow: "shadow-[#00f000]/60" },
            { char: "S", bg: "bg-[#f0a000]", shadow: "shadow-[#f0a000]/60" },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0.2, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: index * 0.1, type: "spring" }}
              className={`w-14 h-14 md:w-20 md:h-20 flex justify-center items-center ${item.bg} border-4 border-black text-black font-arcade text-2xl md:text-4xl font-extrabold rounded-lg shadow-lg ${item.shadow} select-none`}
              style={{
                boxShadow: "inset -6px -6px 0px rgba(0,0,0,0.4), inset 6px 6px 0px rgba(255,255,255,0.4)"
              }}
            >
              {item.char}
            </motion.div>
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="text-gray-300 font-tech text-lg md:text-xl max-w-lg leading-relaxed px-4"
        >
          Arrange falling blocks to form complete horizontal lines. Standard retro rules, speed increments with level, and classic synth wave tracks!
        </motion.p>

        {/* Large "Play Tetris" Button - rectangle but circlish */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, type: "spring" }}
          className="mt-4"
        >
          <button
            onClick={handlePlayClick}
            className="neon-btn-green font-arcade text-lg md:text-xl font-bold text-white bg-black/80 px-12 py-4.5 border-2 border-[#22c55e] cursor-pointer tracking-wider"
            style={{
              borderRadius: "32px", // Rectangle but circlish
            }}
          >
            PLAY TETRIS
          </button>
        </motion.div>

        {/* Console info panel */}
        <div className="border border-white/10 rounded-lg p-4 bg-black/50 backdrop-blur-sm max-w-md w-full text-left font-tech text-sm text-gray-400 mt-4">
          <div className="text-white font-arcade text-[10px] text-center mb-2 text-[#22c55e]">HOW TO PLAY</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>⬅ / ➡ Keys : Move block</div>
            <div>⬆ Key / X : Rotate block</div>
            <div>⬇ Key : Soft drop</div>
            <div>SPACEBAR : Hard drop</div>
          </div>
        </div>
      </div>
    </div>
  );
}
