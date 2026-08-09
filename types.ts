
export enum GameState {
  TITLE = 'TITLE',
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  CLEAR = 'CLEAR',
  GAMEOVER = 'GAMEOVER',
  SETTINGS = 'SETTINGS',
  HOW_TO_PLAY = 'HOW_TO_PLAY',
  DEVICE_SPECS = 'DEVICE_SPECS'
}

export enum Lane {
  UPPER = 'UPPER',
  LOWER = 'LOWER'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  ULTRA = 'ULTRA'
}

export enum NoteType {
  SINGLE = 'SINGLE',
  LONG = 'LONG',
  MULTI = 'MULTI',
  SLIDER = 'SLIDER',
  BURST = 'BURST'
}

export interface Note {
  id: string;
  lane: Lane;
  targetTime: number; // in seconds
  type: NoteType;
  duration: number; // for long, multi, or slider notes
  hit: boolean;
  missed: boolean;
  holdProgress: number; // 0 to 1
  isBeingHeld: boolean;
  hitsCount?: number; // Count for MULTI (mash) notes
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  perfect: number;
  nice: number;
  cool: number;
  miss: number;
  accuracy: number;
  health: number;
  feverMeter: number;
  isFever: boolean;
}

export interface UserProfile {
  name: string;
  avatar: string;
}

export interface Settings {
  musicVolume: number;
  sfxVolume: number;
  noteSpeed: number;
  rtxEnabled: boolean;
  rtxMode: 'off' | 'rtx_on' | 'path_tracing';
  aiFrameGen: boolean;
  renderQuality: 'auto' | 'mobile_lite' | 'balanced' | 'ultra_rtx' | 'path_traced';
  gpuAcceleration: 'gpu_hardware' | 'ai_npu_boost' | 'cpu_fallback';
  fpsCap: number; // 30, 60, 120, 240
  autoFever: boolean;
  backgroundType: 'image' | 'video' | 'color';
  backgroundUrl: string;
  characterUrl: string;
  selectedTrackUrl?: string;
  selectedTrackMime?: string;
  // Touch & Device Scaling
  touchButtonSize: 'auto' | 'small' | 'medium' | 'large' | 'giant';
  touchButtonOpacity: number;
  touchLayout: 'split' | 'arcade_buttons' | 'dpad_sides' | 'smart_watch';
  devicePreset: 'auto' | 'mobile' | 'handheld' | 'console_tv' | 'smart_watch' | 'smart_fridge' | 'pc';
  hideIp: boolean;
  // Key Mappings
  keyUpper: string;
  keyLower: string;
  keyFever: string;
}
