
import React, { useState, useEffect } from 'react';
import { GameState, Difficulty, UserProfile, Settings, GameStats } from './types';
import TitleScreen from './components/TitleScreen';
import MainMenu from './components/MainMenu';
import GameView from './components/GameView';
import ResultScreen from './components/ResultScreen';
import SettingsMenu from './components/SettingsMenu';
import HowToPlay from './components/HowToPlay';
import DeviceSpecsModal from './components/DeviceSpecsModal';
import { getRandomAnimeAvatar } from './animeAvatars';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.TITLE);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('dash_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.avatar && !parsed.avatar.includes('picsum.photos')) {
          return parsed;
        }
      }
      return { name: 'Player1', avatar: getRandomAnimeAvatar() };
    } catch (e) {
      return { name: 'Player1', avatar: getRandomAnimeAvatar() };
    }
  });
  
  const [settings, setSettings] = useState<Settings>(() => {
    let base;
    try {
      const saved = localStorage.getItem('dash_settings');
      base = saved ? JSON.parse(saved) : null;
    } catch (e) {
      base = null;
    }
    if (!base) {
      base = {
        musicVolume: 0.7,
        sfxVolume: 0.8,
        noteSpeed: 850,
        rtxEnabled: true,
        rtxMode: 'rtx_on',
        aiFrameGen: true,
        renderQuality: 'ultra_rtx',
        gpuAcceleration: 'gpu_hardware',
        fpsCap: 120,
        touchButtonSize: 'auto',
        touchButtonOpacity: 0.85,
        touchLayout: 'split',
        devicePreset: 'auto',
        hideIp: true,
        autoFever: false,
        backgroundType: 'color',
        backgroundUrl: '',
        characterUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHpueG5zZ3E0eHhuemdzcTR4eG56Z3NxNHh4bnpnc3E0eHhucXpueSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Lp887fC04Oq2oH+AOk/giphy.gif',
        keyUpper: 'd',
        keyLower: 'j',
        keyFever: ' '
      };
    }
    if (base.noteSpeed === undefined) base.noteSpeed = 850;
    if (base.autoFever === undefined) base.autoFever = false;
    if (base.keyUpper === undefined) base.keyUpper = 'd';
    if (base.keyLower === undefined) base.keyLower = 'j';
    if (base.keyFever === undefined) base.keyFever = ' ';
    if (base.rtxMode === undefined) base.rtxMode = 'rtx_on';
    if (base.aiFrameGen === undefined) base.aiFrameGen = true;
    if (base.renderQuality === undefined) base.renderQuality = 'ultra_rtx';
    if (base.gpuAcceleration === undefined) base.gpuAcceleration = 'gpu_hardware';
    if (base.fpsCap === undefined) base.fpsCap = 120;
    if (base.touchButtonSize === undefined) base.touchButtonSize = 'auto';
    if (base.touchButtonOpacity === undefined) base.touchButtonOpacity = 0.85;
    if (base.touchLayout === undefined) base.touchLayout = 'split';
    if (base.devicePreset === undefined) base.devicePreset = 'auto';
    if (base.hideIp === undefined) base.hideIp = true;
    return base;
  });

  const [lastStats, setLastStats] = useState<GameStats | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('dash_profile', JSON.stringify(profile));
    } catch (e) {
      console.warn('LocalStorage profile save error:', e);
    }
  }, [profile]);

  useEffect(() => {
    try {
      const { selectedTrackUrl, selectedTrackMime, ...persistentSettings } = settings;
      localStorage.setItem('dash_settings', JSON.stringify(persistentSettings));
    } catch (e) {
      console.warn('LocalStorage settings save error:', e);
    }
  }, [settings]);

  const startGame = (diff: Difficulty) => {
    if (!settings.selectedTrackUrl) {
      alert("Please upload a song or video first! (MP4, MP3, WEBM, etc)");
      return;
    }
    setDifficulty(diff);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (stats: GameStats) => {
    setLastStats(stats);
    setGameState(GameState.CLEAR);
  };

  return (
    <div className="w-screen h-screen relative bg-black text-white overflow-hidden selection:bg-pink-500">
      {gameState === GameState.TITLE && (
        <TitleScreen onStart={() => setGameState(GameState.MENU)} />
      )}
      
      {gameState === GameState.MENU && (
        <MainMenu 
          profile={profile} 
          setProfile={setProfile}
          settings={settings}
          setSettings={setSettings}
          onStartGame={startGame} 
          onOpenSettings={() => setGameState(GameState.SETTINGS)}
          onOpenHowToPlay={() => setGameState(GameState.HOW_TO_PLAY)}
          onOpenSpecs={() => setGameState(GameState.DEVICE_SPECS)}
        />
      )}

      {gameState === GameState.PLAYING && (
        <GameView 
          settings={settings}
          setSettings={setSettings}
          difficulty={difficulty}
          onFinish={handleGameOver}
          onQuit={() => setGameState(GameState.MENU)}
        />
      )}

      {gameState === GameState.CLEAR && lastStats && (
        <ResultScreen 
          stats={lastStats} 
          difficulty={difficulty}
          onRestart={() => setGameState(GameState.PLAYING)}
          onQuit={() => setGameState(GameState.MENU)}
        />
      )}

      {gameState === GameState.SETTINGS && (
        <SettingsMenu 
          settings={settings} 
          setSettings={setSettings} 
          onClose={() => setGameState(GameState.MENU)} 
          onOpenSpecs={() => setGameState(GameState.DEVICE_SPECS)}
        />
      )}

      {gameState === GameState.HOW_TO_PLAY && (
        <HowToPlay onClose={() => setGameState(GameState.MENU)} />
      )}

      {gameState === GameState.DEVICE_SPECS && (
        <DeviceSpecsModal 
          settings={settings} 
          setSettings={setSettings} 
          onClose={() => setGameState(GameState.MENU)} 
        />
      )}
    </div>
  );
};

export default App;
