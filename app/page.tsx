"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ArcadeMainMenu from "../components/ArcadeMainMenu";
import TetrisMenu from "../components/TetrisMenu";
import TetrisGame from "../components/TetrisGame";
import arcadeAudio from "../components/ArcadeAudio";

type Stage = "LOBBY" | "TETRIS_MENU" | "PLAYING";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>("LOBBY");
  const [isMuted, setIsMuted] = useState(true); // browser audio autoplay friendly

  useEffect(() => {
    setMounted(true);
    // Initialize audio mute state to match default
    arcadeAudio.setMute(true);
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    arcadeAudio.setMute(nextMuted);
  };

  const handleEnterTetrisMenu = () => {
    setStage("TETRIS_MENU");
  };

  const handleStartTetrisGame = () => {
    setStage("PLAYING");
  };

  const handleBackToLobby = () => {
    setStage("LOBBY");
  };

  const handleQuitGame = () => {
    setStage("TETRIS_MENU");
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-[#03030c] text-white flex flex-col relative overflow-hidden">
      {/* Immersive radial glow background */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-black/40 to-black pointer-events-none z-0" />

      <AnimatePresence mode="wait">
        {stage === "LOBBY" && (
          <motion.div
            key="lobby"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ type: "tween", duration: 0.4 }}
            className="w-full h-full relative z-10"
          >
            <ArcadeMainMenu
              onPlay={handleEnterTetrisMenu}
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
            />
          </motion.div>
        )}

        {stage === "TETRIS_MENU" && (
          <motion.div
            key="tetris-menu"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ type: "tween", duration: 0.35 }}
            className="w-full h-full relative z-10"
          >
            <TetrisMenu
              onPlayTetris={handleStartTetrisGame}
              onBack={handleBackToLobby}
            />
          </motion.div>
        )}

        {stage === "PLAYING" && (
          <motion.div
            key="playing"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            transition={{ type: "tween", duration: 0.45 }}
            className="w-full h-full relative z-10"
          >
            <TetrisGame onQuit={handleQuitGame} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
