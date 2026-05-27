"use client";

import React from "react";
import { motion } from "framer-motion";
import arcadeAudio from "./ArcadeAudio";

interface ArcadeMainMenuProps {
  onPlay: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export default function ArcadeMainMenu({ onPlay, isMuted, onToggleMute }: ArcadeMainMenuProps) {
  const handlePlayClick = () => {
    arcadeAudio.playClick();
    arcadeAudio.init(); // Initialize audio context on first click
    onPlay();
  };

  return (
    <div className="relative min-h-[80vh] flex flex-col justify-center items-center text-center px-4 overflow-hidden crt-scanlines">
      {/* 3D perspective scrolling grid floor */}
      <div className="perspective-grid-container">
        <div className="perspective-grid" />
      </div>

      {/* Cyber/retro aesthetic elements */}
      <div className="absolute top-10 right-10 z-20 flex gap-4">
        <button
          onClick={onToggleMute}
          className="border border-[#02dfed]/40 hover:border-[#02dfed] text-[#02dfed] hover:text-white px-3 py-1.5 rounded-md font-mono text-sm bg-black/60 backdrop-blur-sm cursor-pointer transition-colors"
        >
          {isMuted ? "🔇 SOUND OFF" : "🔊 SOUND ON"}
        </button>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-12 select-none">
        {/* Sub-header above the title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-arcade text-xs md:text-sm tracking-[0.2em] text-[#02dfed] uppercase"
        >
          ✦ Welcome to the Retro Arcade ✦
        </motion.div>

        {/* Title: Arcade Mayhem */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
          className="relative"
        >
          {/* Neon back-glows */}
          <div className="absolute -inset-2 bg-gradient-to-r from-[#02dfed] to-[#ec4899] opacity-30 blur-2xl animate-pulse rounded-full" />
          
          <h1 className="font-orbitron font-black text-6xl md:text-8xl tracking-tight uppercase leading-none">
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-gray-400 font-extrabold filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]">
              ARCADE
            </span>
            <span className="block text-[#ec4899] font-black tracking-wider text-5xl md:text-7xl glow-text-flicker">
              MAYHEM
            </span>
          </h1>
        </motion.div>

        {/* Subtitle / Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-gray-400 font-tech text-xl md:text-2xl max-w-xl"
        >
          Insert coin and enter the ultimate digital playing ground. Experience nostalgic pixel-perfect challenges.
        </motion.p>

        {/* The Play Button - rectangle but circlish */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, type: "spring", stiffness: 120 }}
          className="mt-4"
        >
          <button
            onClick={handlePlayClick}
            className="neon-btn-blue font-arcade text-lg md:text-2xl font-bold text-white bg-black/80 px-14 py-5 border-2 border-[#02dfed] rounded-2xl cursor-pointer tracking-wider"
            style={{
              borderRadius: "40px", // Rectangular-circlish (Pill or capsule capsule shape)
            }}
          >
            PLAY
          </button>
        </motion.div>

        {/* Floating cabinet deco */}
        <div className="mt-8 flex justify-center items-center gap-8 text-[#02dfed]/45 text-xs font-mono">
          <span>COINS: 99/99</span>
          <span className="animate-pulse">● INSERT COIN TO PLAY</span>
          <span>HIGH SCORE: 999,999</span>
        </div>
      </div>
    </div>
  );
}
