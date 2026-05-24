import React, { useState, useEffect } from 'react';
import { useAudioAnalyzer } from './hooks/useAudioAnalyzer';
import { Experience3D } from './components/Experience3D';
import { UI } from './components/UI';
import { Background } from './components/Background';

export default function App() {
  const { smoothedVolume, isCapturing, startCapture, stopCapture } = useAudioAnalyzer();
  const [maxScore, setMaxScore] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);
  
  // Game states with localStorage persistence
  const [attemptCount, setAttemptCount] = useState<number>(() => {
    const saved = localStorage.getItem('scream_attempts');
    return saved ? parseInt(saved, 10) : 1;
  });
  
  const [hasWon, setHasWon] = useState<boolean>(() => {
    return localStorage.getItem('scream_won') === 'true';
  });

  const [redeemedVoucher, setRedeemedVoucher] = useState<{
    name: string;
    phone: string;
    code: string;
    date: string;
  } | null>(() => {
    const saved = localStorage.getItem('scream_voucher');
    return saved ? JSON.parse(saved) : null;
  });

  const [timeLeft, setTimeLeft] = useState(60);
  const [timeUp, setTimeUp] = useState(false);

  // Sync states to localStorage
  useEffect(() => {
    localStorage.setItem('scream_attempts', attemptCount.toString());
  }, [attemptCount]);

  useEffect(() => {
    localStorage.setItem('scream_won', hasWon.toString());
  }, [hasWon]);

  useEffect(() => {
    if (redeemedVoucher) {
      localStorage.setItem('scream_voucher', JSON.stringify(redeemedVoucher));
    } else {
      localStorage.removeItem('scream_voucher');
    }
  }, [redeemedVoucher]);

  // 60-Second Timer Countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isCapturing && timeLeft > 0 && !hasWon) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            stopCapture();
            setTimeUp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isCapturing, timeLeft, stopCapture, hasWon]);

  // Convert volume to 0-100 score (allowing 100% on any attempt)
  useEffect(() => {
    if (!isCapturing) {
      setCurrentScore(0);
      return;
    }

    const rawScore = Math.round(smoothedVolume * 100);
    const cappedScore = Math.min(100, rawScore);
    
    setCurrentScore(cappedScore);
    
    if (cappedScore > maxScore) {
      setMaxScore(cappedScore);
      
      // Check for win condition
      if (cappedScore === 100 && !hasWon) {
        setHasWon(true);
        stopCapture();
      }
    }
  }, [smoothedVolume, isCapturing, maxScore, hasWon, stopCapture]);

  const handleStartGame = () => {
    // Increment attempts on new run if they haven't already won
    if (!hasWon) {
      setAttemptCount((prev) => prev + 1);
    }
    setMaxScore(0);
    setCurrentScore(0);
    setTimeLeft(60);
    setTimeUp(false);
    startCapture();
  };

  const handleStopGame = () => {
    stopCapture();
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none touch-none">
      <Background volume={smoothedVolume} />
      
      <Experience3D 
        fillLevel={smoothedVolume} 
        isBeastMode={currentScore > 85} 
      />
      
      <UI 
        score={currentScore}
        maxScore={maxScore}
        isCapturing={isCapturing}
        attemptCount={attemptCount}
        timeLeft={timeLeft}
        timeUp={timeUp}
        hasWon={hasWon}
        redeemedVoucher={redeemedVoucher}
        setRedeemedVoucher={setRedeemedVoucher}
        onStart={handleStartGame}
        onStop={handleStopGame}
        version="v1.2.1-PROMO"
      />
    </div>
  );
}

