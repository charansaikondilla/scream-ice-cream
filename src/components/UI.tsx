import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Zap, Trophy, Share2, Clock, User, Phone, Gift, RotateCcw, AlertCircle, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface UIProps {
  score: number;
  maxScore: number;
  isCapturing: boolean;
  attemptCount: number;
  timeLeft: number;
  timeUp: boolean;
  hasWon: boolean;
  redeemedVoucher: {
    name: string;
    phone: string;
    code: string;
    date: string;
  } | null;
  setRedeemedVoucher: React.Dispatch<React.SetStateAction<{
    name: string;
    phone: string;
    code: string;
    date: string;
  } | null>>;
  onStart: () => void;
  onStop: () => void;
  version: string;
}

export function UI({
  score,
  maxScore,
  isCapturing,
  attemptCount,
  timeLeft,
  timeUp,
  hasWon,
  redeemedVoucher,
  setRedeemedVoucher,
  onStart,
  onStop,
  version
}: UIProps) {
  const [showShare, setShowShare] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [formError, setFormError] = useState('');

  // Continuous celebratory confetti when they have won and redeemed
  useEffect(() => {
    if (hasWon && redeemedVoucher) {
      const interval = setInterval(() => {
        confetti({
          particleCount: 25,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#4A2412', '#FFD85A', '#59B7FF', '#FFFFFF']
        });
        confetti({
          particleCount: 25,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#4A2412', '#FFD85A', '#59B7FF', '#FFFFFF']
        });
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [hasWon, redeemedVoucher]);

  // Initial burst when winning 100%
  useEffect(() => {
    if (hasWon) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#4A2412', '#FFD85A', '#FFFFFF', '#59B7FF']
      });
    }
  }, [hasWon]);

  // Minor particles during high score scream
  useEffect(() => {
    if (score >= 90 && !hasWon) {
      confetti({
        particleCount: 10,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#4A2412', '#FFD85A', '#FFFFFF']
      });
    }
  }, [score]);

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const uniqueCode = `ICE-CREAM-100G-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    setRedeemedVoucher({
      name: customerName,
      phone: customerPhone,
      code: uniqueCode,
      date: dateStr
    });
  };

  const getStatusText = () => {
    if (hasWon) return "LEGENDARY SCREAMER!";
    if (!isCapturing) {
      return "TAP TO SCREAM!";
    }
    if (score < 15) return "TOO QUIET... LOUDER!";
    if (score < 50) return "SCREAM MORE!";
    if (score < 80) return "INSANE POWER!";
    if (score < 99) return "SO CLOSE! SCREAM LOUDER!!!";
    return "ALMOST THERE... SCREAM A BIT MORE!";
  };

  // Timer indicator color
  const getTimerColor = () => {
    if (timeLeft > 30) return 'text-[#59B7FF]';
    if (timeLeft > 15) return 'text-yellow-400';
    return 'text-red-500 animate-pulse';
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-between min-h-screen p-6 pointer-events-none text-white font-sans">
      
      {/* Header Info (Timer Only) */}
      <div className="w-full max-w-lg flex flex-col gap-3 mt-4 pointer-events-auto">
        <div className="flex items-center justify-end w-full">
          {/* Timer countdown */}
          <motion.div 
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10"
          >
            <Clock className={`w-5 h-5 ${getTimerColor()}`} />
            <div className="flex flex-col">
              <span className="text-xs uppercase tracking-wider opacity-70">Time Left</span>
              <span className={`font-black text-sm ${getTimerColor()}`}>{timeLeft}s</span>
            </div>
          </motion.div>
        </div>

        {/* Clean horizontal attempt progress bar (No labels, words, or screen text) */}
        <motion.div 
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full bg-white/10 backdrop-blur-md h-2 rounded-full overflow-hidden border border-white/10 shadow-[0_0_12px_rgba(255,255,255,0.05)] origin-left"
        >
          <div 
            className="h-full bg-gradient-to-r from-[#59B7FF] via-yellow-400 to-[#FFD85A] rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(250,204,21,0.4)] animate-pulse"
            style={{ width: `${Math.min(100, (attemptCount / 20) * 100)}%` }}
          />
        </motion.div>
      </div>

      {/* Header (Scream Score) */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mt-4"
      >
        <p className="text-sm font-medium tracking-[0.2em] uppercase opacity-80">Max Scream Score</p>
        <h1 className="text-8xl font-black tracking-tighter drop-shadow-2xl flex items-center justify-center">
          {maxScore}%
        </h1>
        {/* Under header indicator removed */}
      </motion.div>

      {/* Center Messages */}
      <div className="flex flex-col items-center gap-4 my-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={getStatusText()}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="px-6 py-2.5 bg-black/40 backdrop-blur-md rounded-full border border-white/15 shadow-lg"
          >
            <span className="text-lg font-extrabold tracking-wide italic flex items-center gap-2">
              {getStatusText()}
            </span>
          </motion.div>
        </AnimatePresence>

        {score > 85 && (
          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 0.25 }}
            className="text-5xl font-black text-yellow-400 drop-shadow-[0_4px_12px_rgba(250,204,21,0.5)]"
          >
            BEAST MODE
          </motion.div>
        )}
      </div>

      {/* Footer Controls (Buttons & Volume Bar Removed) */}
      <div className="w-full max-w-sm flex flex-col items-center gap-6 mb-8 pointer-events-auto">
        {/* All buttons and Scream Volume bar completely removed */}
      </div>

      {/* Version Stamp */}
      <div className="absolute bottom-2 left-4 text-xs font-semibold text-white/40 font-mono">
        Version {version}
      </div>

      {/* MODAL 1: Share Results */}
      <AnimatePresence>
        {showShare && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-xl pointer-events-auto"
            onClick={() => setShowShare(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-gradient-to-b from-[#59B7FF] to-[#FFD85A] p-8 rounded-[40px] text-center shadow-2xl relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <Trophy className="w-16 h-16 mx-auto mb-6 text-white drop-shadow-md" />
              <h2 className="text-2xl font-black mb-2 leading-none uppercase">Crazy Screamer</h2>
              <p className="text-sm opacity-90 mb-8 font-medium">You reached an impressive volume of:</p>
              <div className="text-9xl font-black mb-10 tracking-tighter mix-blend-overlay opacity-80">{maxScore}%</div>
              <button 
                className="w-full py-4 bg-white text-[#4A2412] font-black rounded-2xl uppercase tracking-widest hover:bg-opacity-90 transition-all"
                onClick={() => setShowShare(false)}
              >
                Continue
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: 60s Time's Up Alert */}
      <AnimatePresence>
        {timeUp && !hasWon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl pointer-events-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-black/60 backdrop-blur-md p-8 rounded-[32px] text-center border border-white/10 shadow-2xl relative overflow-hidden"
            >
              <Clock className="w-16 h-16 mx-auto mb-4 text-red-500 animate-bounce" />
              <h2 className="text-3xl font-black text-red-400 mb-2 uppercase">Time is Up!</h2>
              <p className="text-white/80 mb-6 text-sm">
                Your 60 seconds expired! You reached a maximum score of <span className="text-yellow-400 font-extrabold">{maxScore}%</span>. 
                Keep practicing and try again to hit the legendary 100% mark!
              </p>
              <button 
                className="w-full py-4 bg-gradient-to-r from-[#59B7FF] to-[#FFD85A] text-white font-extrabold rounded-2xl uppercase tracking-widest hover:brightness-110 transition-all"
                onClick={onStart}
              >
                Try Again
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: Won & REDEEM FORM Overlay */}
      <AnimatePresence>
        {hasWon && !redeemedVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl pointer-events-auto">
            <motion.div
              initial={{ scale: 0.9, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              className="w-full max-w-md bg-gradient-to-b from-[#4A2412] to-[#251007] p-8 rounded-[40px] border border-[#FFD85A]/30 text-center shadow-[0_0_50px_rgba(253,224,71,0.25)] relative overflow-hidden"
            >
              {/* Confetti / Sparkle decor */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-yellow-400 via-white to-[#FFD85A]" />
              
              <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)] animate-pulse" />
              
              <h2 className="text-3xl font-black text-yellow-400 mb-1 leading-tight uppercase">YOU DID IT! 100%</h2>
              <p className="text-xs text-[#FFD85A] font-bold uppercase tracking-wider mb-6">
                You won a Free 100 Grams Ice Cream!
              </p>

              <form onSubmit={handleRedeem} className="flex flex-col gap-4 text-left">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-widest text-white/70 block mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#59B7FF]" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#FFD85A] transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase tracking-widest text-white/70 block mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#59B7FF]" />
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter your 10-digit number"
                    maxLength={10}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#FFD85A] transition-colors"
                  />
                </div>

                {formError && (
                  <div className="flex items-center gap-1.5 text-red-400 text-xs font-bold bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <button 
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-yellow-400 to-[#FFD85A] text-[#4A2412] font-black rounded-2xl uppercase tracking-widest hover:brightness-110 active:scale-98 transition-all mt-2 shadow-[0_4px_20px_rgba(250,204,21,0.3)]"
                >
                  Get Redeem Voucher
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: SUCCESS REDEEMED TICKET */}
      <AnimatePresence>
        {redeemedVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl pointer-events-auto">
            <motion.div
              initial={{ scale: 0.85, rotate: 2, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              className="w-full max-w-md bg-white text-[#4A2412] rounded-[36px] shadow-[0_0_60px_rgba(255,255,255,0.2)] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Top ticket header */}
              <div className="bg-[#4A2412] text-white p-6 text-center relative">
                <div className="absolute top-0 inset-x-0 h-1 bg-yellow-400" />
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2 text-[#4A2412]">
                  <CheckCircle className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="text-xl font-extrabold tracking-wide uppercase">REDEEM VOUCHER UNLOCKED</h3>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#FFD85A] opacity-90">Scream Contest winner</span>
              </div>

              {/* Ticket Body */}
              <div className="p-8 text-center relative bg-gradient-to-b from-white to-stone-50">
                <span className="text-xs uppercase tracking-widest text-stone-500 font-extrabold block mb-1">
                  Your Free Reward
                </span>
                <span className="text-4xl font-black text-red-500 block mb-6 drop-shadow-sm uppercase">
                  100g Ice Cream
                </span>

                {/* Dashed line to simulate ticket tear */}
                <div className="flex items-center gap-1.5 my-6 opacity-40">
                  <div className="w-3 h-6 bg-black rounded-r-full -ml-8 flex-shrink-0" />
                  <div className="w-full border-t-2 border-dashed border-stone-400" />
                  <div className="w-3 h-6 bg-black rounded-l-full -mr-8 flex-shrink-0" />
                </div>

                <div className="bg-stone-100/80 backdrop-blur-sm p-5 rounded-2xl border border-stone-200/50 flex flex-col gap-2.5 text-left mb-6 font-sans">
                  <div className="flex justify-between text-xs">
                    <span className="text-stone-500 font-semibold uppercase">Winner Name</span>
                    <span className="font-extrabold text-stone-800 uppercase">{redeemedVoucher.name}</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-stone-200/50 pt-2">
                    <span className="text-stone-500 font-semibold uppercase">Phone Number</span>
                    <span className="font-extrabold text-stone-800">{redeemedVoucher.phone}</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-stone-200/50 pt-2">
                    <span className="text-stone-500 font-semibold uppercase">Won Date</span>
                    <span className="font-bold text-stone-700 font-mono">{redeemedVoucher.date}</span>
                  </div>
                </div>

                {/* Unique Code Block */}
                <div className="bg-yellow-400/20 border-2 border-yellow-400 p-4 rounded-2xl mb-8">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#4A2412]/70 block mb-1">
                    Present this code at counter
                  </span>
                  <span className="text-2xl font-black tracking-widest font-mono text-[#4A2412]">
                    {redeemedVoucher.code}
                  </span>
                </div>

                <p className="text-stone-500 text-xs font-semibold leading-relaxed mb-6">
                  Valid at any Scream Ice Cream retail location. Show this screen at the billing counter to redeem your free 100 grams!
                </p>

                {/* Replay capability disabled, strictly one-time reward */}
                <div className="w-full py-4 bg-green-500/15 border border-green-500/30 text-green-700 font-extrabold rounded-2xl uppercase tracking-widest flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Voucher Claimed Successfully!
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 5: START CHALLENGE INTRO OVERLAY */}
      <AnimatePresence>
        {!isCapturing && maxScore === 0 && !hasWon && !timeUp && !redeemedVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/85 backdrop-blur-xl pointer-events-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-md bg-gradient-to-b from-[#4A2412] to-[#251007] p-8 rounded-[40px] border border-[#FFD85A]/30 text-center shadow-[0_0_50px_rgba(253,224,71,0.25)] relative overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-yellow-400 via-white to-[#FFD85A]" />
              
              <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 text-[#4A2412] shadow-[0_0_20px_rgba(250,204,21,0.4)]">
                <Mic className="w-10 h-10 animate-pulse text-[#4A2412]" />
              </div>
              
              <h2 className="text-2xl font-black text-yellow-400 mb-1 leading-tight uppercase">SCREAM FOR FREE ICE CREAM</h2>
              <p className="text-xs text-[#FFD85A] font-bold uppercase tracking-wider mb-6">
                ICE CREAM CHALLENGE
              </p>
              
              {/* High-fidelity instructions steps */}
              <div className="flex flex-col gap-4 text-left mb-8 bg-black/20 p-5 rounded-2xl border border-white/5">
                <div className="flex gap-3 items-start">
                  <span className="w-6 h-6 bg-yellow-400 text-[#4A2412] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">1</span>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Enable Microphone</h4>
                    <p className="text-[11px] text-white/60">Allow mic permission when prompted by the web browser.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start border-t border-white/5 pt-3">
                  <span className="w-6 h-6 bg-yellow-400 text-[#4A2412] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">2</span>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Scream Loudly</h4>
                    <p className="text-[11px] text-white/60">Scream into your mic as loud as you can to coat the vanilla bar in dark chocolate and crystal nuts.</p>
                  </div>
                </div>
                <div className="flex gap-3 items-start border-t border-white/5 pt-3">
                  <span className="w-6 h-6 bg-yellow-400 text-[#4A2412] font-bold text-xs rounded-full flex items-center justify-center flex-shrink-0">3</span>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Reach 100 Percent</h4>
                    <p className="text-[11px] text-white/60">Hit the target score within 60 seconds to claim your free 100 grams ice cream voucher!</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={onStart}
                className="w-full py-4 bg-gradient-to-r from-yellow-400 to-[#FFD85A] text-[#4A2412] font-black rounded-2xl uppercase tracking-widest hover:brightness-110 active:scale-98 transition-all shadow-[0_4px_20px_rgba(250,204,21,0.3)]"
              >
                Tap to Start the Challenge
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
