
import { Lane, Note, Difficulty, NoteType } from './types';

/**
 * Kawaii Note Engine API
 * Handles deterministic, beat-synced note generation with sliders and burst notes
 */

export const generateNotePattern = (duration: number, difficulty: Difficulty): Note[] => {
  const notes: Note[] = [];
  const bpm = 128; 
  const beatInterval = 60 / bpm;
  
  // Refined config: Reduced probabilities for long/sliders to prioritize "normal" notes
  const config = {
    [Difficulty.EASY]: { density: 0.45, steps: [1, 2], chords: 0.05, longProb: 0.05, multiProb: 0.03, sliderProb: 0.03, burstProb: 0.02 },
    [Difficulty.MEDIUM]: { density: 0.65, steps: [0.5, 1], chords: 0.12, longProb: 0.08, multiProb: 0.05, sliderProb: 0.05, burstProb: 0.03 },
    [Difficulty.HARD]: { density: 0.85, steps: [0.25, 0.5], chords: 0.25, longProb: 0.12, multiProb: 0.08, sliderProb: 0.08, burstProb: 0.05 },
    [Difficulty.ULTRA]: { density: 1.1, steps: [0.25, 0.125], chords: 0.4, longProb: 0.15, multiProb: 0.12, sliderProb: 0.12, burstProb: 0.08 },
  }[difficulty];

  let currentTime = 2.0; 
  
  while (currentTime < duration - 2.5) {
    const rand = Math.random();
    const lane = Math.random() > 0.5 ? Lane.UPPER : Lane.LOWER;

    if (rand < config.burstProb) {
      notes.push(createNote(lane, currentTime, NoteType.BURST));
      currentTime += beatInterval * 1; // Faster recovery after burst
    } else if (rand < config.burstProb + config.sliderProb) {
      const sliderDuration = 0.8 + Math.random() * 1.5;
      notes.push(createNote(lane, currentTime, NoteType.SLIDER, sliderDuration));
      currentTime += sliderDuration + (beatInterval * 0.5);
    } else if (rand < config.burstProb + config.sliderProb + config.multiProb) {
      const multiDuration = 1.0 + Math.random() * 1.2;
      notes.push(createNote(lane, currentTime, NoteType.MULTI, multiDuration));
      currentTime += multiDuration + (beatInterval * 0.5);
    } else if (rand < config.burstProb + config.sliderProb + config.multiProb + config.longProb) {
      const longDuration = 0.4 + Math.random() * 1.0;
      notes.push(createNote(lane, currentTime, NoteType.LONG, longDuration));
      currentTime += longDuration + (beatInterval * 0.25);
    } else if (Math.random() < config.chords) {
      notes.push(createNote(Lane.UPPER, currentTime, NoteType.SINGLE));
      notes.push(createNote(Lane.LOWER, currentTime, NoteType.SINGLE));
      currentTime += beatInterval * config.steps[0];
    } else {
      notes.push(createNote(lane, currentTime, NoteType.SINGLE));
      const nextStep = config.steps[Math.floor(Math.random() * config.steps.length)];
      currentTime += beatInterval * nextStep;
    }
    
    // Density check: add extra spacing occasionally if density is low
    if (Math.random() > config.density) {
      currentTime += beatInterval * 0.5;
    }
  }

  return notes.sort((a, b) => a.targetTime - b.targetTime);
};

const createNote = (lane: Lane, time: number, type: NoteType, duration: number = 0): Note => ({
  id: `note-${lane}-${time}-${Math.random()}`,
  lane,
  targetTime: time,
  type,
  duration,
  hit: false,
  missed: false,
  holdProgress: 0,
  isBeingHeld: false,
  hitsCount: 0,
});

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export const createHitParticles = (x: number, y: number, color: string): Particle[] => {
  const particles: Particle[] = [];
  const count = 20; 
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 10 + 4;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 1.0, maxLife: 1.0, color: Math.random() > 0.8 ? '#FFF' : color,
      size: Math.random() * 6 + 2
    });
  }
  return particles;
};

export const drawKawaiiNote = (
  ctx: CanvasRenderingContext2D, 
  x: number, y: number, lane: Lane, rtx: boolean | string, time: number,
  type: NoteType, duration: number, noteSpeed: number,
  isHeld: boolean, beatPulse: number, isFever: boolean, targetTime: number,
  rtxMode: 'off' | 'rtx_on' | 'path_tracing' = 'rtx_on'
) => {
  const isRtxActive = rtxMode !== 'off' && rtx;
  const isPathTracing = rtxMode === 'path_tracing';

  let baseColor = lane === Lane.UPPER ? '#00E5FF' : '#FF1493';
  if (type === NoteType.MULTI) baseColor = '#FFD700'; 
  if (type === NoteType.BURST) baseColor = '#FFFFFF'; 
  
  const color = isFever ? `hsl(${(time * 400) % 360}, 100%, 75%)` : baseColor;
  let rotation = time * (isFever ? 10 : 5);
  
  // Mash vibration logic
  let offsetX = 0, offsetY = 0;
  if (type === NoteType.MULTI) {
    const isInside = time >= targetTime && time <= targetTime + duration;
    if (isInside) {
      offsetX = (Math.random() - 0.5) * 12;
      offsetY = (Math.random() - 0.5) * 12;
    }
    rotation = time * 15; 
  }

  ctx.save();
  const scale = (1.0 + (beatPulse * 0.12)) * (isFever ? 1.1 : 1.0) * (type === NoteType.BURST ? 1.3 : 1.0);
  ctx.translate(x + offsetX, y + offsetY);
  ctx.scale(scale, scale);
  ctx.translate(-(x + offsetX), -(y + offsetY));

  // 0. PATH TRACING FLOOR REFLECTION (Ray-traced reflection under the track)
  if (isPathTracing) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.translate(x + offsetX, y + offsetY + 110);
    ctx.scale(1.0, -0.4); // Inverted floor bounce projection
    ctx.translate(-(x + offsetX), -(y + offsetY));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 1. TRAILS / BODY
  if (type === NoteType.LONG || type === NoteType.SLIDER) {
    let bodyWidth = duration * noteSpeed;
    if (isHeld) {
        bodyWidth = Math.max(0, (targetTime + duration - time) * noteSpeed);
    }
    
    ctx.save();
    if (isRtxActive) { 
      // Cap shadow blur for performance safety
      ctx.shadowBlur = isPathTracing ? 30 : (isHeld ? 20 : 10); 
      ctx.shadowColor = color; 
    }
    
    const grad = ctx.createLinearGradient(x, y, x + bodyWidth, y);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.fillStyle = grad;
    
    if (type === NoteType.SLIDER) {
        ctx.beginPath();
        const tailHeight = isHeld ? 45 : 35;
        ctx.moveTo(x, y - tailHeight/2);
        for(let i=0; i <= bodyWidth; i += 25) {
            const wave = Math.sin(time * 12 + i * 0.03) * 16;
            ctx.lineTo(x + i, y - tailHeight/2 + wave);
        }
        for(let i=bodyWidth; i >= 0; i -= 25) {
            const wave = Math.sin(time * 12 + i * 0.03) * 16;
            ctx.lineTo(x + i, y + tailHeight/2 + wave);
        }
        ctx.closePath();
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.roundRect(x, y - 20, bodyWidth, 40, 20);
        ctx.fill();
    }
    
    // End Marker Sparkle
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(x + bodyWidth, y, 12 + Math.sin(time * 8) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // SUN EFFECT FOR MASH NOTES (MULTI)
  if (type === NoteType.MULTI) {
    ctx.save();
    ctx.translate(x + offsetX, y + offsetY);
    ctx.rotate(time * 2); 

    const rays = 12;
    const innerRadius = 35;
    const outerRadius = 70 + (beatPulse * 20);

    if (isRtxActive) {
        ctx.shadowBlur = isPathTracing ? 25 : 12;
        ctx.shadowColor = '#FFA500';
    }

    for (let i = 0; i < rays; i++) {
        ctx.rotate((Math.PI * 2) / rays);
        ctx.fillStyle = i % 2 === 0 ? '#FFD700' : '#FFA500';
        ctx.beginPath();
        ctx.moveTo(innerRadius, -10);
        ctx.lineTo(outerRadius, 0);
        ctx.lineTo(innerRadius, 10);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(x + offsetX, y + offsetY);
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 20px Fredoka One';
    ctx.textAlign = 'center';
    if (isRtxActive) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#FFD700';
    }
    ctx.fillText('MASH!', 0, 50);
    ctx.restore();
  }

  // 2. NOTE HEAD
  const radius = (30 + (isFever ? 6 : 0)) * (1 + beatPulse * 0.1);
  if (isRtxActive) { 
    ctx.shadowBlur = isPathTracing ? 25 : (type === NoteType.BURST ? 20 : 12); 
    ctx.shadowColor = color; 
  }
  
  ctx.translate(x + offsetX, y + offsetY);
  ctx.rotate(rotation);
  
  if (type === NoteType.MULTI) {
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 5 + Math.sin(time * 10) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.strokeStyle = '#FFF';
  ctx.lineWidth = 5;

  if (type === NoteType.BURST) {
      drawStar(ctx, 0, 0, 4, radius * 1.5, radius * 0.4);
  } else if (lane === Lane.UPPER) {
      drawStar(ctx, 0, 0, 5, radius, radius * 0.55);
  } else {
      ctx.beginPath();
      ctx.moveTo(-radius * 0.8, -radius * 0.3);
      ctx.lineTo(-radius * 1.1, -radius * 1.1);
      ctx.lineTo(-radius * 0.3, -radius * 0.8);
      ctx.moveTo(radius * 0.8, -radius * 0.3);
      ctx.lineTo(radius * 1.1, -radius * 1.1);
      ctx.lineTo(radius * 0.3, -radius * 0.8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  
  // 3. EYES
  ctx.rotate(-rotation); 
  ctx.fillStyle = '#111';
  const eyeOffset = radius * 0.4;
  const blinking = Math.sin(time * 4) > 0.96;
  if (blinking) {
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-eyeOffset-4, -2); ctx.lineTo(-eyeOffset+4, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeOffset-4, -2); ctx.lineTo(eyeOffset+4, -2); ctx.stroke();
  } else {
      ctx.beginPath(); ctx.arc(-eyeOffset, -2, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(eyeOffset, -2, 5, 0, Math.PI * 2); ctx.fill();
  }
  
  ctx.restore();
};

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
  let rot = Math.PI / 2 * 3;
  let step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
