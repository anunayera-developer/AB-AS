import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Gentle, zero-dependency Web Audio API romantic ambient piano/pad loop.
 * Never autoplays before explicit user interaction.
 */
export function useAmbientMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDucked, setIsDucked] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  const normalVolume = 0.14;
  const duckedVolume = 0.03;

  const scheduleChord = useCallback((ctx: AudioContext, gainNode: GainNode, freqs: number[], start: number, duration: number) => {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);

      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(0.18, start + 0.6);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

      osc.connect(noteGain);
      noteGain.connect(gainNode);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }, []);

  const startLoop = useCallback(() => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    if (!masterGainRef.current) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isDucked ? duckedVolume : normalVolume, ctx.currentTime);
      gain.connect(ctx.destination);
      masterGainRef.current = gain;
    }

    const progression = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];

    let step = 0;
    const playStep = () => {
      if (!ctxRef.current || !masterGainRef.current) return;
      const now = ctxRef.current.currentTime;
      scheduleChord(ctxRef.current, masterGainRef.current, progression[step % progression.length], now, 3.8);
      step += 1;
    };

    playStep();
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(playStep, 3600);
    setIsPlaying(true);
  }, [isDucked, scheduleChord]);

  const stopLoop = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      ctxRef.current.suspend();
    }
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stopLoop();
    } else {
      startLoop();
    }
  }, [isPlaying, startLoop, stopLoop]);

  useEffect(() => {
    if (!ctxRef.current || !masterGainRef.current) return;
    const target = isDucked ? duckedVolume : normalVolume;
    masterGainRef.current.gain.setTargetAtTime(target, ctxRef.current.currentTime, 0.35);
  }, [isDucked]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (ctxRef.current) ctxRef.current.close().catch(() => {});
    };
  }, []);

  return {
    isPlaying,
    toggle,
    setDucked: setIsDucked,
  };
}
