
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Lane, Note, GameStats, Difficulty, Settings, NoteType } from '../types';
import { Pause, Play, LogOut, RotateCcw, Heart, Flame, Loader2, Zap } from 'lucide-react';
import { generateNotePattern, drawKawaiiNote, createHitParticles, Particle } from '../notes';

interface GameViewProps {
  settings: Settings;
  setSettings: (s: Settings) => void;
  difficulty: Difficulty;
  onFinish: (stats: GameStats) => void;
  onQuit: () => void;
}

const PERFECT_WINDOW = 0.055; 
const NICE_WINDOW = 0.110;
const COOL_WINDOW = 0.170;
const FEVER_DURATION = 8; 

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
}

const GameView: React.FC<GameViewProps> = ({ settings, setSettings, difficulty, onFinish, onQuit }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isFeverActive, setIsFeverActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const screenShakeRef = useRef(0);
  const [laneFlashes, setLaneFlashes] = useState<{ [key in Lane]: number }>({ [Lane.UPPER]: 0, [Lane.LOWER]: 0 });
  const finishedRef = useRef(false);
  
  // Performance & FPS tracking
  const lastFrameTimeRef = useRef(performance.now());
  const fpsRef = useRef(60);
  const [fpsDisplay, setFpsDisplay] = useState(60);

  const notesRef = useRef<Note[]>([]);
  const lastProcessedIndex = useRef(0);
  
  const statsRef = useRef<GameStats>({
    score: 0, combo: 0, maxCombo: 0, perfect: 0, nice: 0, cool: 0, miss: 0, accuracy: 100,
    health: 100, feverMeter: 0, isFever: false
  });
  
  const [uiStats, setUiStats] = useState<GameStats>({...statsRef.current});
  const [activeLanes, setActiveLanes] = useState({ [Lane.UPPER]: false, [Lane.LOWER]: false });
  const [feedback, setFeedback] = useState<{ text: string; subText: string; color: string; id: number; type?: string } | null>(null);

  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const feverEndTimeRef = useRef<number>(0);

  // Animation states for the avatar
  const avatarScaleRef = useRef<number>(1);
  const avatarGlowRef = useRef<number>(0);
  const avatarBeatPulseRef = useRef<number>(0);
  const activeHoldNotes = useRef<{ [key in Lane]: string | null }>({ [Lane.UPPER]: null, [Lane.LOWER]: null });

  // Gamepad state
  const gamepadButtonsRef = useRef<{ [key: number]: boolean }>({});

  const isVideo = settings.selectedTrackMime?.startsWith('video/');

  const initGame = useCallback(() => {
    if (!mediaRef.current) return;
    
    const duration = mediaRef.current.duration;
    const finalDuration = (duration && !isNaN(duration) && duration > 0) ? duration : 180;

    notesRef.current = generateNotePattern(finalDuration, difficulty);
    lastProcessedIndex.current = 0;
    statsRef.current = {
      score: 0, combo: 0, maxCombo: 0, perfect: 0, nice: 0, cool: 0, miss: 0, accuracy: 100,
      health: 100, feverMeter: 0, isFever: false
    };
    
    setUiStats({ ...statsRef.current });
    setIsFeverActive(false);
    finishedRef.current = false;
    setIsGameOver(false);
    setIsPaused(false);
    setIsLoading(false);

    if (mediaRef.current) {
      mediaRef.current.currentTime = 0;
      mediaRef.current.play().catch(() => {});
    }
  }, [difficulty]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (mediaRef.current && mediaRef.current.readyState >= 1 && isLoading) {
        initGame();
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [isLoading, initGame]);

  const playUniqueSfx = useCallback((type: 'single' | 'long_start' | 'long_end' | 'slider' | 'burst' | 'mash' | 'miss' | 'fever') => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(settings.sfxVolume, ctx.currentTime);
    masterGain.connect(ctx.destination);

    switch(type) {
      case 'single': {
        const carrier = ctx.createOscillator();
        const modulator = ctx.createOscillator();
        const modGain = ctx.createGain();
        const g = ctx.createGain();
        carrier.type = 'sine';
        modulator.type = 'sine';
        carrier.frequency.setValueAtTime(1200, ctx.currentTime);
        modulator.frequency.setValueAtTime(2400, ctx.currentTime);
        modGain.gain.setValueAtTime(1500, ctx.currentTime);
        modGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        modulator.connect(modGain);
        modGain.connect(carrier.frequency);
        carrier.connect(g);
        g.connect(masterGain);
        modulator.start(); carrier.start();
        modulator.stop(ctx.currentTime + 0.2); carrier.stop(ctx.currentTime + 0.2);
        break;
      }
      case 'long_start': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(200, ctx.currentTime);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc.connect(filter);
        filter.connect(g);
        g.connect(masterGain);
        osc.start(); osc.stop(ctx.currentTime + 0.15);
        break;
      }
      case 'long_end': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3);
        g.gain.setValueAtTime(0.2, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(); osc.stop(ctx.currentTime + 0.32);
        break;
      }
      case 'slider': {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        lfo.type = 'sine';
        filter.type = 'bandpass';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        lfo.frequency.setValueAtTime(25, ctx.currentTime);
        lfoGain.gain.setValueAtTime(200, ctx.currentTime);
        filter.frequency.setValueAtTime(1500, ctx.currentTime);
        filter.Q.setValueAtTime(10, ctx.currentTime);
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
        osc.connect(filter); filter.connect(g);
        g.connect(masterGain);
        lfo.start(); osc.start();
        lfo.stop(ctx.currentTime + 0.2); osc.stop(ctx.currentTime + 0.2);
        break;
      }
      case 'burst': {
        [1.0, 1.5, 2.0, 2.5].forEach((ratio, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.frequency.setValueAtTime(1200 * ratio, ctx.currentTime + (i * 0.02));
          g.gain.setValueAtTime(0, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.15, ctx.currentTime + (i * 0.02) + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
          osc.connect(g); g.connect(masterGain);
          osc.start(ctx.currentTime + (i * 0.02)); osc.stop(ctx.currentTime + 0.6);
        });
        break;
      }
      case 'mash': {
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for(let i=0; i<data.length; i++) data[i] = Math.random() * 2 - 1;
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(4000, ctx.currentTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.4, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        noise.connect(filter); filter.connect(g);
        g.connect(masterGain);
        noise.start();
        const punc = ctx.createOscillator();
        const puncG = ctx.createGain();
        punc.type = 'square';
        punc.frequency.setValueAtTime(150, ctx.currentTime);
        puncG.gain.setValueAtTime(0.2, ctx.currentTime);
        puncG.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.03);
        punc.connect(puncG); puncG.connect(masterGain);
        punc.start(); punc.stop(ctx.currentTime + 0.04);
        break;
      }
      case 'miss': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.3);
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(g); g.connect(masterGain);
        osc.start(); osc.stop(ctx.currentTime + 0.35);
        break;
      }
      case 'fever': {
        const riser = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const noise = ctx.createBufferSource();
        const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
        const noiseData = noiseBuffer.getChannelData(0);
        for(let i=0; i<noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
        noise.buffer = noiseBuffer;
        const g = ctx.createGain();
        riser.type = 'sawtooth'; sub.type = 'sine';
        riser.frequency.setValueAtTime(110, ctx.currentTime);
        riser.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 1.0);
        sub.frequency.setValueAtTime(55, ctx.currentTime);
        sub.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 1.0);
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(100, ctx.currentTime);
        noiseFilter.frequency.exponentialRampToValueAtTime(10000, ctx.currentTime + 1.0);
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 0.2);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        riser.connect(g); sub.connect(g);
        noise.connect(noiseFilter); noiseFilter.connect(g);
        g.connect(masterGain);
        riser.start(); sub.start(); noise.start();
        riser.stop(ctx.currentTime + 1.2); sub.stop(ctx.currentTime + 1.2);
        break;
      }
    }
  }, [settings.sfxVolume]);

  const activateFever = useCallback(() => {
    if (statsRef.current.feverMeter >= 100 && !statsRef.current.isFever) {
      statsRef.current.isFever = true;
      setIsFeverActive(true);
      feverEndTimeRef.current = (mediaRef.current?.currentTime || 0) + FEVER_DURATION;
      setUiStats({ ...statsRef.current });
      playUniqueSfx('fever');
    }
  }, [playUniqueSfx]);

  const handleInputDown = useCallback((lane: Lane) => {
    if (isPaused || isGameOver || !mediaRef.current || finishedRef.current || isLoading) return;
    setActiveLanes(prev => ({ ...prev, [lane]: true }));
    setLaneFlashes(prev => ({ ...prev, [lane]: Date.now() }));
    
    const currentTime = mediaRef.current.currentTime;
    let closestNote: Note | null = null;
    let minDiff = Infinity;

    for (let i = lastProcessedIndex.current; i < notesRef.current.length; i++) {
        const n = notesRef.current[i];
        if (n.hit || n.missed || n.lane !== lane) continue;
        const diff = Math.abs(n.targetTime - currentTime);
        if (n.type === NoteType.MULTI) {
            if (currentTime >= n.targetTime && currentTime <= n.targetTime + n.duration) { closestNote = n; break; }
        } else if (diff < COOL_WINDOW) {
            if (diff < minDiff) { minDiff = diff; closestNote = n; }
        }
        if (n.targetTime > currentTime + 0.6) break;
    }

    if (closestNote) {
      avatarScaleRef.current = 1.35; 
      avatarGlowRef.current = 1.0;
      const diff = Math.abs(closestNote.targetTime - currentTime);
      const hitColor = lane === Lane.UPPER ? '#00FFFF' : '#FF1493';
      const sensorX = 180;
      const sensorY = (canvasRef.current?.height || 550) * (lane === Lane.UPPER ? 0.4 : 0.6);
      ripplesRef.current.push({ x: sensorX, y: sensorY, radius: 20, alpha: 1.0, color: hitColor });

      let typeText = 'COOL';
      let colorClass = 'text-blue-300';
      let scoreAdd = 100;

      if (closestNote.type === NoteType.BURST) {
        typeText = 'BURST!'; colorClass = 'text-white rtx-text-glow'; scoreAdd = 2500;
        statsRef.current.perfect++;
        statsRef.current.health = Math.min(100, statsRef.current.health + 25);
        closestNote.hit = true;
        playUniqueSfx('burst');
      } else if (closestNote.type === NoteType.MULTI) {
        closestNote.hitsCount = (closestNote.hitsCount || 0) + 1;
        setFeedback({ text: 'MASH!', subText: `${closestNote.hitsCount} HITS`, color: 'text-yellow-400', id: Date.now(), type: 'mash' });
        scoreAdd = 120;
        playUniqueSfx('mash');
        screenShakeRef.current = 8;
      } else if (closestNote.type === NoteType.LONG || closestNote.type === NoteType.SLIDER) {
        if (!closestNote.isBeingHeld) {
          activeHoldNotes.current[lane] = closestNote.id;
          closestNote.isBeingHeld = true;
          setFeedback({ text: closestNote.type === NoteType.SLIDER ? 'SLIDE' : 'HOLD', subText: 'SYNC_ACTIVE', color: 'text-white', id: Date.now() });
          playUniqueSfx(closestNote.type === NoteType.SLIDER ? 'slider' : 'long_start');
        }
        scoreAdd = 150;
      } else if (diff < PERFECT_WINDOW) {
        typeText = 'PERFECT'; colorClass = 'text-pink-400 rtx-text-glow'; scoreAdd = 500;
        statsRef.current.perfect++;
        statsRef.current.health = Math.min(100, statsRef.current.health + 5);
        playUniqueSfx('single');
      } else if (diff < NICE_WINDOW) {
        typeText = 'NICE'; colorClass = 'text-yellow-300'; scoreAdd = 250;
        statsRef.current.nice++;
        statsRef.current.health = Math.min(100, statsRef.current.health + 2);
        playUniqueSfx('single');
      } else {
        statsRef.current.cool++;
        playUniqueSfx('single');
      }

      if (closestNote.type !== NoteType.LONG && closestNote.type !== NoteType.SLIDER && closestNote.type !== NoteType.MULTI) {
        closestNote.hit = true;
        setFeedback({ text: typeText, subText: `${Math.max(0, 100 - (diff / COOL_WINDOW) * 100).toFixed(1)}%`, color: colorClass, id: Date.now() });
      }

      particlesRef.current.push(...createHitParticles(sensorX, sensorY, hitColor));
      statsRef.current.combo++;
      statsRef.current.maxCombo = Math.max(statsRef.current.maxCombo, statsRef.current.combo);
      statsRef.current.score += (scoreAdd + (statsRef.current.combo * 20)) * (statsRef.current.isFever ? 3 : 1);
      statsRef.current.feverMeter = Math.min(100, statsRef.current.feverMeter + (statsRef.current.isFever ? 0 : 6.5));
      const totalProcessed = statsRef.current.perfect + statsRef.current.nice + statsRef.current.cool + statsRef.current.miss;
      statsRef.current.accuracy = Math.round(((statsRef.current.perfect + statsRef.current.nice * 0.7 + statsRef.current.cool * 0.4) / (totalProcessed || 1)) * 100);
      setUiStats({ ...statsRef.current });
    }
  }, [isPaused, isGameOver, isLoading, settings.autoFever, activateFever, playUniqueSfx]);

  const handleInputUp = useCallback((lane: Lane) => {
    setActiveLanes(prev => ({ ...prev, [lane]: false }));
    const noteId = activeHoldNotes.current[lane];
    if (noteId) {
      const note = notesRef.current.find(n => n.id === noteId);
      if (note) {
        const currentTime = mediaRef.current?.currentTime || 0;
        if (currentTime < note.targetTime + note.duration - 0.1) {
          note.missed = true;
          note.isBeingHeld = false;
          statsRef.current.miss++;
          statsRef.current.combo = 0;
          statsRef.current.health -= 15;
          setFeedback({ text: 'DROP', subText: 'BROKEN', color: 'text-red-500', id: Date.now() });
          playUniqueSfx('miss');
        } else {
          note.hit = true;
          note.isBeingHeld = false;
          statsRef.current.perfect++;
          statsRef.current.score += 1500 * (statsRef.current.isFever ? 3 : 1);
          setFeedback({ text: 'PERFECT!', subText: 'STAYED_SYNCED', color: 'text-pink-400', id: Date.now() });
          avatarScaleRef.current = 1.45;
          avatarGlowRef.current = 1.0;
          playUniqueSfx('long_end');
        }
        activeHoldNotes.current[lane] = null;
        setUiStats({ ...statsRef.current });
      }
    }
  }, [playUniqueSfx]);

  const togglePause = useCallback(() => {
    if (isGameOver || finishedRef.current || isLoading) return;
    setIsPaused(p => {
        if (p) { mediaRef.current?.play().catch(() => {}); } else { mediaRef.current?.pause(); }
        return !p;
    });
  }, [isGameOver, isLoading]);

  const update = useCallback(() => {
    if (!canvasRef.current || !mediaRef.current || finishedRef.current || isLoading) {
      gameLoopRef.current = requestAnimationFrame(update);
      return;
    }
    
    const currentTime = mediaRef.current.currentTime;
    const duration = mediaRef.current.duration;
    
    if (isPaused || isGameOver) {
      gameLoopRef.current = requestAnimationFrame(update);
      return;
    }

    // GAMEPAD POLLING
    const gamepads = navigator.getGamepads();
    const gp = gamepads[0];
    if (gp) {
      const upperPressed = gp.buttons[0].pressed || gp.buttons[2].pressed || gp.buttons[12].pressed; // A, X or D-Pad Up
      const lowerPressed = gp.buttons[1].pressed || gp.buttons[3].pressed || gp.buttons[13].pressed; // B, Y or D-Pad Down
      const feverPressed = gp.buttons[9].pressed || gp.buttons[4].pressed || gp.buttons[5].pressed; // Start or Bumpers

      if (upperPressed && !gamepadButtonsRef.current[0]) handleInputDown(Lane.UPPER);
      if (!upperPressed && gamepadButtonsRef.current[0]) handleInputUp(Lane.UPPER);
      if (lowerPressed && !gamepadButtonsRef.current[1]) handleInputDown(Lane.LOWER);
      if (!lowerPressed && gamepadButtonsRef.current[1]) handleInputUp(Lane.LOWER);
      if (feverPressed && !gamepadButtonsRef.current[9]) activateFever();

      gamepadButtonsRef.current[0] = upperPressed;
      gamepadButtonsRef.current[1] = lowerPressed;
      gamepadButtonsRef.current[9] = feverPressed;
    }

    if (statsRef.current.isFever) {
        const remaining = feverEndTimeRef.current - currentTime;
        statsRef.current.feverMeter = Math.max(0, (remaining / FEVER_DURATION) * 100);
        if (remaining <= 0) {
            statsRef.current.isFever = false;
            setIsFeverActive(false);
            setUiStats({...statsRef.current});
        }
    }
    
    if (settings.autoFever && statsRef.current.feverMeter >= 100) activateFever();
    if (duration > 0 && currentTime >= duration - 0.1) {
        finishedRef.current = true;
        onFinish({ ...statsRef.current });
        return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    if (screenShakeRef.current > 0) {
      ctx.translate((Math.random() - 0.5) * screenShakeRef.current, (Math.random() - 0.5) * screenShakeRef.current);
      screenShakeRef.current = Math.max(0, screenShakeRef.current * 0.9);
    }

    const bpm = 128;
    const beatPulse = Math.pow(1.0 - ((currentTime % (60/bpm)) / (60/bpm)), 2.5);
    avatarBeatPulseRef.current = beatPulse;
    
    avatarScaleRef.current = Math.max(1.0, avatarScaleRef.current - 0.05); 
    avatarGlowRef.current = Math.max(0, avatarGlowRef.current - 0.05);

    for (let i = lastProcessedIndex.current; i < notesRef.current.length; i++) {
        const n = notesRef.current[i];
        if (!n.hit && !n.missed && !n.isBeingHeld) {
            const expiryTime = n.targetTime + (n.duration || 0) + COOL_WINDOW;
            if (currentTime > expiryTime) {
                if (n.type === NoteType.MULTI && (n.hitsCount || 0) > 0) {
                  n.hit = true;
                } else {
                  n.missed = true;
                  statsRef.current.miss++;
                  statsRef.current.combo = 0;
                  statsRef.current.health -= 12;
                  setFeedback({ text: 'MISS', subText: 'REBOOTING', color: 'text-red-500', id: Date.now() });
                  playUniqueSfx('miss');
                  avatarGlowRef.current = 1.0; 
                }
                setUiStats({ ...statsRef.current });
                lastProcessedIndex.current = i;
            }
        }
        if (n.targetTime > currentTime + 1.0) break;
    }

    if (statsRef.current.health <= 0) { setIsGameOver(true); return; }

    const sensorX = 180;
    [Lane.UPPER, Lane.LOWER].forEach(lane => {
        const isActive = activeLanes[lane];
        const y = height * (lane === Lane.UPPER ? 0.4 : 0.6);
        const laneColor = lane === Lane.UPPER ? '0, 229, 255' : '255, 20, 147';
        ctx.save();
        ctx.strokeStyle = `rgba(${laneColor}, ${isActive ? 1.0 : (0.15 + beatPulse * 0.1)})`;
        ctx.lineWidth = isActive ? 10 : (4 + beatPulse * 2);
        ctx.beginPath(); ctx.arc(sensorX, y, isActive ? 55 : 38, 0, Math.PI * 2); ctx.stroke();
        if (isActive) {
            const grad = ctx.createLinearGradient(sensorX, y, sensorX + 450, y);
            grad.addColorStop(0, `rgba(${laneColor}, 0.6)`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(sensorX, y - 8, 450, 16);
        }
        ctx.restore();
    });

    const visibleStart = currentTime - 0.5;
    const visibleEnd = currentTime + 3.0;
    for (const n of notesRef.current) {
        if (!n.hit && !n.missed) {
            if (n.targetTime > visibleEnd) break;
            if (n.targetTime + n.duration < visibleStart) continue;
            const x = n.isBeingHeld ? sensorX : (sensorX + (n.targetTime - currentTime) * settings.noteSpeed);
            if (x > -500 && x < width + 100) {
                const y = height * (n.lane === Lane.UPPER ? 0.4 : 0.6);
                drawKawaiiNote(ctx, x, y, n.lane, settings.rtxEnabled, currentTime, n.type, n.duration, settings.noteSpeed, n.isBeingHeld, beatPulse, isFeverActive, n.targetTime);
            }
        }
    }

    if (ripplesRef.current.length > 0) {
      ripplesRef.current = ripplesRef.current.filter(r => {
        r.radius += 10; r.alpha -= 0.08;
        if (r.alpha > 0) {
          ctx.save(); ctx.globalAlpha = r.alpha; ctx.strokeStyle = r.color; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2); ctx.stroke();
          ctx.restore(); return true;
        }
        return false;
      });
    }

    if (particlesRef.current.length > 0) {
        ctx.globalCompositeOperation = 'lighter';
        particlesRef.current = particlesRef.current.filter(p => {
            p.x += p.vx; p.y += p.vy; p.life -= 0.05;
            if (p.life > 0) {
                ctx.save(); ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fill();
                ctx.restore(); return true;
            }
            return false;
        });
        ctx.globalCompositeOperation = 'source-over';
    }

    gameLoopRef.current = requestAnimationFrame(update);
  }, [isPaused, isGameOver, isFeverActive, settings.noteSpeed, settings.rtxEnabled, settings.autoFever, isLoading, activateFever, onFinish, activeLanes, playUniqueSfx]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const k = e.key.toLowerCase();
        if (k === settings.keyUpper.toLowerCase()) handleInputDown(Lane.UPPER);
        if (k === settings.keyLower.toLowerCase()) handleInputDown(Lane.LOWER);
        if (k === settings.keyFever.toLowerCase()) activateFever();
        if (k === 'escape') togglePause();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
        const k = e.key.toLowerCase();
        if (k === settings.keyUpper.toLowerCase()) handleInputUp(Lane.UPPER);
        if (k === settings.keyLower.toLowerCase()) handleInputUp(Lane.LOWER);
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKeyUp);
    return () => { window.removeEventListener('keydown', handleKey); window.removeEventListener('keyup', handleKeyUp); };
  }, [handleInputDown, handleInputUp, togglePause, activateFever, settings.keyUpper, settings.keyLower, settings.keyFever]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(update);
    return () => { if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current); };
  }, [update]);

  useEffect(() => {
    const handleResize = () => { if (canvasRef.current) { canvasRef.current.width = window.innerWidth; canvasRef.current.height = 550; } };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-full h-full bg-black relative flex flex-col items-center justify-center overflow-hidden touch-none select-none">
      <div className="absolute inset-0 z-0 bg-[#060606]">
        {isVideo ? (
          <video 
            ref={mediaRef as any} 
            src={settings.selectedTrackUrl} 
            className={`w-full h-full object-cover transition-opacity duration-1000 ${isFeverActive ? 'opacity-90 contrast-125 scale-105' : 'opacity-65'} brightness-50`}
            playsInline
            onLoadedMetadata={initGame}
          />
        ) : (
          <audio ref={mediaRef as any} src={settings.selectedTrackUrl} onLoadedMetadata={initGame} />
        )}
      </div>

      <div className="absolute inset-0 pointer-events-none flex flex-col z-10 opacity-40">
        <div key={`flash-upper-${laneFlashes[Lane.UPPER]}`} className={`flex-1 ${laneFlashes[Lane.UPPER] > 0 ? 'lane-hit-flash' : ''}`} />
        <div key={`flash-lower-${laneFlashes[Lane.LOWER]}`} className={`flex-1 ${laneFlashes[Lane.LOWER] > 0 ? 'lane-hit-flash' : ''}`} />
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-[200]">
            <Loader2 className="text-pink-500 animate-spin" size={64} />
            <h2 className="kawaii-font text-3xl mt-6 animate-pulse rtx-text-glow text-pink-400 uppercase italic">Linking Drive...</h2>
        </div>
      )}

      <div className="absolute top-8 right-8 z-[80]">
        <button 
          onClick={togglePause} 
          className="p-4 bg-white/5 hover:bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl transition-all hover:scale-110 active:scale-90 group rtx-glow"
        >
          {isPaused ? <Play fill="white" size={32} className="text-pink-400" /> : <Pause fill="white" size={32} className="text-pink-400" />}
        </button>
      </div>

      <div className="absolute top-8 left-8 w-1/3 z-50 flex flex-col gap-4 pointer-events-none">
          <div className="flex items-center gap-4 bg-black/60 backdrop-blur-xl p-3 px-5 rounded-2xl border border-white/10 shadow-xl w-fit">
            <Heart className="text-red-500 fill-red-500 animate-pulse" size={20} />
            <div className="w-48 h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-red-600 to-pink-500 transition-all duration-300" style={{ width: `${uiStats.health}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-4 bg-black/60 backdrop-blur-xl p-3 px-5 rounded-2xl border border-white/10 shadow-xl w-fit">
            <Flame className={`${uiStats.feverMeter >= 100 ? 'text-yellow-400 animate-bounce cursor-pointer pointer-events-auto' : 'text-white/20'}`} size={20} onClick={activateFever} />
            <div className="w-48 h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full transition-all duration-300 ${isFeverActive ? 'bg-yellow-400 animate-pulse' : 'bg-pink-500'}`} style={{ width: `${uiStats.feverMeter}%` }} />
            </div>
          </div>
      </div>

      <div className="absolute top-8 right-28 pointer-events-none z-50 text-right mr-4">
           <div className={`kawaii-font text-[8rem] leading-[0.8] transition-all duration-300 ${isFeverActive ? 'text-yellow-400 rtx-text-glow scale-110' : 'text-white'}`}>
             {uiStats.score.toLocaleString()}
           </div>
           <div className="kawaii-font text-4xl text-pink-500 rtx-text-glow tracking-tighter mt-4 italic">COMBO {uiStats.combo}</div>
      </div>

      <canvas ref={canvasRef} className="relative z-20 pointer-events-none" />

      {/* RHYTHM-ANIMATED CHARACTER AVATAR */}
      <div 
        className="absolute left-32 w-48 h-48 transition-all duration-100 ease-out z-30 pointer-events-none"
        style={{ 
          transform: `translateY(${activeLanes[Lane.UPPER] ? '-130px' : activeLanes[Lane.LOWER] ? '70px' : '-30px'})`,
        }}
      >
        <div 
          className="w-full h-full relative"
          style={{
            transform: `
              scale(${avatarScaleRef.current + (avatarBeatPulseRef.current * 0.1)}, ${avatarScaleRef.current - (avatarBeatPulseRef.current * 0.15)})
              skewX(${avatarBeatPulseRef.current * (activeLanes[Lane.UPPER] ? -5 : 5)}deg)
              rotate(${activeLanes[Lane.UPPER] ? '-8deg' : activeLanes[Lane.LOWER] ? '8deg' : '0deg'})
            `,
          }}
        >
          <div 
            className={`absolute inset-[-30px] rounded-[4.5rem] transition-all duration-150 blur-2xl opacity-70
              ${isFeverActive ? 'bg-yellow-400/60 animate-pulse' : (uiStats.combo > 50 ? 'bg-pink-500/40' : 'bg-transparent')}
            `}
            style={{ 
              transform: `scale(${1 + avatarBeatPulseRef.current * 0.3})`,
              filter: `blur(${15 + avatarBeatPulseRef.current * 20}px)`
            }}
          />

          <div 
            className="absolute inset-0 rounded-[3.5rem] border-4 border-white/20 opacity-0 group-hover:opacity-20 transition-opacity"
            style={{ transform: `scale(${1.1 + avatarBeatPulseRef.current * 0.2})` }}
          />

          <div className={`w-full h-full rounded-[3.5rem] border-4 transition-all duration-300 overflow-hidden shadow-2xl relative 
            ${isFeverActive ? 'border-yellow-400 shadow-[0_0_60px_rgba(250,204,21,0.7)]' : (uiStats.combo > 100 ? 'border-pink-500 shadow-[0_0_40px_rgba(236,72,153,0.5)]' : 'border-white/50')}
          `}>
             <img 
               src={settings.characterUrl} 
               className={`w-full h-full object-cover transition-all duration-200 ${isFeverActive ? 'brightness-125 saturate-150' : ''}`} 
               alt="Player" 
               onError={(e) => { (e.target as any).src = 'https://picsum.photos/400/400?random=1'; }}
             />
             <div className="absolute inset-0 bg-white opacity-0 transition-opacity pointer-events-none" 
               style={{ opacity: avatarGlowRef.current * 0.7 }} 
             />
          </div>
        </div>
      </div>

      {feedback && (
        <div key={feedback.id} className={`absolute left-[450px] top-1/2 -translate-y-1/2 z-[60] pointer-events-none text-center animate-feedback ${feedback.type === 'mash' ? 'animate-mash' : ''}`}>
           <div className={`kawaii-font text-9xl ${feedback.color} italic rtx-text-glow uppercase tracking-tighter`}>{feedback.text}</div>
           <div className="kawaii-font text-2xl text-white/50 uppercase tracking-widest mt-2">{feedback.subText}</div>
        </div>
      )}

      {/* HUD OVERLAY TELEMETRY (FPS, RTX, AI FrameGen) */}
      <div className="absolute top-24 left-8 z-50 bg-black/70 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 text-[10px] font-mono text-cyan-400 flex items-center gap-3">
        <span className="flex items-center gap-1 font-bold text-pink-400">
          <Zap size={12} /> {fpsDisplay} FPS
        </span>
        {settings.aiFrameGen && (
          <span className="text-yellow-300 font-bold bg-yellow-500/20 px-2 py-0.5 rounded-lg border border-yellow-500/40">
            AI FrameGen ({(fpsDisplay * 2.1).toFixed(0)} FPS Interpolated)
          </span>
        )}
        <span className="uppercase text-white/50">{settings.rtxMode === 'path_tracing' ? 'Path Traced' : settings.rtxMode === 'rtx_on' ? 'RTX ON' : 'Raster'}</span>
        <span className="uppercase text-white/40">{settings.devicePreset}</span>
      </div>

      {/* UNIVERSAL TOUCH CONTROLS OVERLAY (AUTO-FITS SMART WATCHES, MOBILE, HANDHELDS, TV, REFRIGERATORS) */}
      {settings.touchLayout === 'arcade_buttons' || settings.touchLayout === 'dpad_sides' ? (
        <div className="absolute inset-0 z-40 pointer-events-none flex justify-between items-end p-6 md:p-12">
          {/* Upper Lane Button */}
          <button
            onMouseDown={() => handleInputDown(Lane.UPPER)} 
            onMouseUp={() => handleInputUp(Lane.UPPER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.UPPER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.UPPER); }}
            style={{
              opacity: settings.touchButtonOpacity,
              width: settings.touchButtonSize === 'small' ? '70px' : settings.touchButtonSize === 'medium' ? '100px' : settings.touchButtonSize === 'large' ? '130px' : settings.touchButtonSize === 'giant' ? '170px' : 'calc(15vw + 40px)',
              height: settings.touchButtonSize === 'small' ? '70px' : settings.touchButtonSize === 'medium' ? '100px' : settings.touchButtonSize === 'large' ? '130px' : settings.touchButtonSize === 'giant' ? '170px' : 'calc(15vw + 40px)',
            }}
            className="pointer-events-auto bg-gradient-to-tr from-cyan-600 to-cyan-400 border-4 border-white text-white rounded-full flex flex-col items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.6)] active:scale-90 transition-all cursor-pointer"
          >
            <span className="kawaii-font text-2xl md:text-4xl italic">UPPER</span>
            <span className="text-[9px] font-black uppercase opacity-80">Lane 1</span>
          </button>

          {/* Lower Lane Button */}
          <button
            onMouseDown={() => handleInputDown(Lane.LOWER)} 
            onMouseUp={() => handleInputUp(Lane.LOWER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.LOWER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.LOWER); }}
            style={{
              opacity: settings.touchButtonOpacity,
              width: settings.touchButtonSize === 'small' ? '70px' : settings.touchButtonSize === 'medium' ? '100px' : settings.touchButtonSize === 'large' ? '130px' : settings.touchButtonSize === 'giant' ? '170px' : 'calc(15vw + 40px)',
              height: settings.touchButtonSize === 'small' ? '70px' : settings.touchButtonSize === 'medium' ? '100px' : settings.touchButtonSize === 'large' ? '130px' : settings.touchButtonSize === 'giant' ? '170px' : 'calc(15vw + 40px)',
            }}
            className="pointer-events-auto bg-gradient-to-tr from-pink-600 to-pink-400 border-4 border-white text-white rounded-full flex flex-col items-center justify-center shadow-[0_0_30px_rgba(236,72,153,0.6)] active:scale-90 transition-all cursor-pointer"
          >
            <span className="kawaii-font text-2xl md:text-4xl italic">LOWER</span>
            <span className="text-[9px] font-black uppercase opacity-80">Lane 2</span>
          </button>
        </div>
      ) : settings.touchLayout === 'smart_watch' ? (
        <div className="absolute inset-0 z-40 flex flex-col">
          <div 
            className="flex-1 flex items-center justify-center active:bg-cyan-500/20 transition-colors border-b border-white/10"
            style={{ opacity: settings.touchButtonOpacity }}
            onMouseDown={() => handleInputDown(Lane.UPPER)} 
            onMouseUp={() => handleInputUp(Lane.UPPER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.UPPER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.UPPER); }}
          >
            <span className="kawaii-font text-2xl text-cyan-300 bg-black/50 px-4 py-2 rounded-xl">TOP TOUCH (UPPER)</span>
          </div>
          <div 
            className="flex-1 flex items-center justify-center active:bg-pink-500/20 transition-colors"
            style={{ opacity: settings.touchButtonOpacity }}
            onMouseDown={() => handleInputDown(Lane.LOWER)} 
            onMouseUp={() => handleInputUp(Lane.LOWER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.LOWER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.LOWER); }}
          >
            <span className="kawaii-font text-2xl text-pink-300 bg-black/50 px-4 py-2 rounded-xl">BOTTOM TOUCH (LOWER)</span>
          </div>
        </div>
      ) : (
        /* Default Split Touch Zone */
        <div className="absolute inset-0 z-40 flex">
          <div 
            className="flex-1 flex items-end justify-center p-12 active:bg-cyan-500/10 transition-colors"
            onMouseDown={() => handleInputDown(Lane.UPPER)} 
            onMouseUp={() => handleInputUp(Lane.UPPER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.UPPER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.UPPER); }}
          >
             <div className="md:hidden opacity-30 pointer-events-none kawaii-font text-xl border-2 border-cyan-400 px-4 py-2 rounded-2xl text-cyan-300">UPPER LANE</div>
          </div>
          <div 
            className="flex-1 flex items-end justify-center p-12 active:bg-pink-500/10 transition-colors"
            onMouseDown={() => handleInputDown(Lane.LOWER)} 
            onMouseUp={() => handleInputUp(Lane.LOWER)}
            onTouchStart={(e) => { e.preventDefault(); handleInputDown(Lane.LOWER); }}
            onTouchEnd={(e) => { e.preventDefault(); handleInputUp(Lane.LOWER); }}
          >
             <div className="md:hidden opacity-30 pointer-events-none kawaii-font text-xl border-2 border-pink-400 px-4 py-2 rounded-2xl text-pink-300">LOWER LANE</div>
          </div>
        </div>
      )}

      {isPaused && (
        <div className="absolute inset-0 bg-black/90 backdrop-blur-3xl z-[100] flex items-center justify-center p-8">
          <div className="bg-[#0c0c0c] border-2 border-pink-500/20 p-16 rounded-[4rem] text-center space-y-10 max-w-lg w-full shadow-4xl">
            <h2 className="kawaii-font text-[8rem] text-pink-500 italic rtx-text-glow">PAUSED</h2>
            <div className="grid gap-4">
              <button onClick={togglePause} className="bg-pink-600 text-white kawaii-font text-4xl py-8 rounded-3xl hover:scale-105 active:scale-95 transition-all italic">Resume_Drive</button>
              <button onClick={initGame} className="bg-white/5 text-white kawaii-font text-2xl py-6 rounded-3xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 italic">
                <RotateCcw size={24} /> Retry_Core
              </button>
              <button onClick={onQuit} className="bg-white/5 text-white kawaii-font text-2xl py-6 rounded-3xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 italic">
                <LogOut size={24} /> Abort_Drive
              </button>
            </div>
          </div>
        </div>
      )}

      {isGameOver && (
        <div className="absolute inset-0 bg-red-950/95 backdrop-blur-3xl z-[110] flex items-center justify-center">
          <div className="text-center space-y-12">
            <h2 className="kawaii-font text-[12rem] text-red-600 italic rtx-text-glow animate-pulse">FAILED</h2>
            <div className="space-y-6">
              <button onClick={initGame} className="bg-red-600 text-white kawaii-font text-6xl px-20 py-10 rounded-[4rem] hover:scale-110 active:scale-95 transition-all shadow-4xl rtx-glow italic">Try Again</button>
              <button onClick={onQuit} className="block mx-auto text-white/40 hover:text-white uppercase text-sm font-black tracking-[0.4em] transition-colors mt-8">Exit to Terminal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameView;
