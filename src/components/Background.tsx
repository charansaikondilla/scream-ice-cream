import React from 'react';
import { motion } from 'motion/react';

interface BackgroundProps {
  volume: number;
}

export function Background({ volume }: BackgroundProps) {
  // Normalize and cap the volume to guarantee clean scaling bounds
  const normalizedVolume = Math.min(1, Math.max(0, volume));

  // Determine dynamic scale factors based on audio input
  const blob1Scale = 1 + normalizedVolume * 0.45;
  const blob2Scale = 1 + normalizedVolume * 0.65;
  const blobBlur = 100 - normalizedVolume * 25; // Blur tightens slightly as volume goes up
  const baseBrightness = 100 + normalizedVolume * 15; // Brightens slightly as volume goes up

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden select-none pointer-events-none">
      {/* Base Gradient that responds to audio amplitude */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-b from-[#59B7FF] to-[#FFD85A]"
        animate={{
          filter: `brightness(${baseBrightness}%)`,
        }}
        transition={{ type: 'spring', damping: 15, stiffness: 60 }}
      />
      
      {/* Dynamic top-left blue energy blob */}
      <motion.div 
        className="absolute top-[-20%] left-[-15%] w-[70%] h-[70%] bg-[#40A5FF] rounded-full opacity-60"
        animate={{
          scale: blob1Scale,
          x: normalizedVolume * 40,
          y: normalizedVolume * -30,
          filter: `blur(${blobBlur + 20}px)`,
        }}
        transition={{ type: 'spring', damping: 20, stiffness: 80 }}
      />
      
      {/* Dynamic bottom-right yellow/cream energy blob */}
      <motion.div 
        className="absolute bottom-[-15%] right-[-10%] w-[65%] h-[65%] bg-[#FFE380] rounded-full opacity-45"
        animate={{
          scale: blob2Scale,
          x: normalizedVolume * -40,
          y: normalizedVolume * 30,
          filter: `blur(${blobBlur}px)`,
        }}
        transition={{ type: 'spring', damping: 18, stiffness: 70 }}
      />

      {/* Decorative audio-responsive particles */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        {[...Array(6)].map((_, i) => {
          const delay = i * 0.15;
          const leftPos = 15 + i * 15;
          const topPos = 20 + (i % 3) * 25;
          const particleSize = 20 + (i % 2) * 15;
          
          return (
            <motion.div
              key={i}
              className="absolute bg-white/20 rounded-full"
              style={{
                left: `${leftPos}%`,
                top: `${topPos}%`,
                width: particleSize,
                height: particleSize,
              }}
              animate={{
                y: [0, -15, 0],
                scale: 1 + normalizedVolume * (1.2 + (i % 2) * 0.8),
                opacity: 0.15 + normalizedVolume * 0.45,
              }}
              transition={{
                y: {
                  repeat: Infinity,
                  duration: 3 + i,
                  ease: 'easeInOut',
                  delay: delay,
                },
                scale: {
                  type: 'spring',
                  damping: 10,
                  stiffness: 80,
                }
              }}
            />
          );
        })}
      </div>
      
      {/* Overlay noise/texture for premium look */}
      <div className="absolute inset-0 opacity-[0.035] pointer-events-none" 
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
      />
    </div>
  );
}
