import { useState, useCallback, useRef, useEffect } from 'react';

export function useAudioAnalyzer() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [volume, setVolume] = useState(0);
  const [smoothedVolume, setSmoothedVolume] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestRef = useRef<number | null>(null);

  const startCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 256;
      analyzerRef.current = analyzer;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyzer);

      setIsCapturing(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Microphone access is required to play!');
    }
  }, []);

  const stopCapture = useCallback(() => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsCapturing(false);
    setVolume(0);
    setSmoothedVolume(0);
  }, []);

  const update = useCallback(() => {
    if (!analyzerRef.current) return;

    const bufferLength = analyzerRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyzerRef.current.getByteTimeDomainData(dataArray);

    let sumSquares = 0;
    for (let i = 0; i < bufferLength; i++) {
      const norm = (dataArray[i] - 128) / 128;
      sumSquares += norm * norm;
    }

    const rms = Math.sqrt(sumSquares / bufferLength);
    // Amplify and clamp
    const currentVolume = Math.min(1, rms * 5);
    
    setVolume(currentVolume);
    setSmoothedVolume(prev => prev + (currentVolume - prev) * 0.15);

    requestRef.current = requestAnimationFrame(update);
  }, []);

  useEffect(() => {
    if (isCapturing) {
      requestRef.current = requestAnimationFrame(update);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isCapturing, update]);

  return { volume, smoothedVolume, isCapturing, startCapture, stopCapture };
}
