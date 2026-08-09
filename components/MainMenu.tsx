
import React, { useState } from 'react';
import { Difficulty, UserProfile, Settings as GameSettings } from '../types';
import { Play, Settings, BookOpen, User, Camera, Cpu, Music, FileVideo, Activity, Zap } from 'lucide-react';
import { AvatarImporter } from '../avatar';

interface MainMenuProps {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  settings: GameSettings;
  setSettings: (s: GameSettings) => void;
  onStartGame: (d: Difficulty) => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenSpecs: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ profile, setProfile, settings, setSettings, onStartGame, onOpenSettings, onOpenHowToPlay, onOpenSpecs }) => {
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  const handleTrackUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSettings({
        ...settings,
        selectedTrackUrl: url,
        selectedTrackMime: file.type
      });
    }
  };

  return (
    <div className="absolute inset-0 bg-[#060606] flex items-center justify-center p-12 perspective-2000">
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-pink-500 blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-600 blur-[180px]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-7xl w-full z-10 transform rotate-x-6">
        
        {/* Profile Section - 3D Card */}
        <div className="bg-white/5 backdrop-blur-2xl rounded-[4rem] p-10 border border-white/10 flex flex-col items-center shadow-[0_30px_60px_rgba(0,0,0,0.5)] transform hover:rotate-y-12 transition-transform duration-500">
          <AvatarImporter 
            currentImage={profile.avatar} 
            onImageSelected={(data) => setProfile({ ...profile, avatar: data })}
            label="PLAYER_ID"
            size="lg"
          />

          <div className="mt-8 text-center">
            <h3 className="kawaii-font text-4xl text-white rtx-text-glow italic">Gamer {profile.name}</h3>
            <span className="text-[10px] font-mono tracking-[0.4em] text-pink-400/60 uppercase mt-2 block">STATUS: ONLINE_SYNCED</span>
          </div>
          
          <div className="mt-10 w-full space-y-4">
            <button 
              onClick={() => setShowProfileEdit(!showProfileEdit)}
              className="w-full flex items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-3xl transition-all font-bold uppercase tracking-widest text-[11px] shadow-lg active:scale-95"
            >
              <User size={18} /> Update Alias
            </button>
            {showProfileEdit && (
              <input 
                autoFocus
                className="w-full bg-black/60 border-2 border-pink-500 p-4 rounded-2xl text-center kawaii-font text-2xl text-pink-300 shadow-[0_0_20px_rgba(236,72,153,0.3)]"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                onBlur={() => setShowProfileEdit(false)}
              />
            )}
          </div>

          <div className="mt-auto w-full pt-8 border-t border-white/5 space-y-3">
            <button
              onClick={onOpenSpecs}
              className="w-full flex items-center justify-between bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 p-3.5 rounded-2xl border border-pink-500/30 transition-all text-xs font-bold text-pink-300"
            >
              <span className="flex items-center gap-2 font-mono"><Cpu size={16} /> DEVICE SPECS & IP</span>
              <span className="kawaii-font text-sm text-white italic">INFO →</span>
            </button>
            <div className="flex justify-between items-center bg-black/40 p-3 rounded-2xl">
              <span className="flex items-center gap-2 text-[10px] font-black uppercase text-white/30"><Cpu size={14} /> CORE</span>
              <span className="text-[10px] font-black text-pink-500">{settings.rtxMode === 'path_tracing' ? 'PATH_TRACING' : 'RTX_ULTRA_v3'}</span>
            </div>
            <div className="flex justify-between items-center bg-black/40 p-3 rounded-2xl">
              <span className="flex items-center gap-2 text-[10px] font-black uppercase text-white/30"><Activity size={14} /> SYNC</span>
              <span className="text-[10px] font-black text-green-400">FPS_BOOST_AI</span>
            </div>
          </div>
        </div>

        {/* Content Section - Main Music Hub */}
        <div className="md:col-span-2 space-y-8 flex flex-col">
          <div className="flex items-end justify-between px-4">
            <h2 className="kawaii-font text-7xl flex items-center gap-6 text-white italic">
              <div className="p-5 bg-pink-500 rounded-[2rem] shadow-[0_15px_30px_rgba(236,72,153,0.3)]"><Play fill="white" size={48} /></div>
              MUSIC_DRIVE
            </h2>
          </div>

          <div className="bg-white/5 border border-white/10 p-10 rounded-[4rem] space-y-6 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-8">
              <div className="space-y-2">
                <p className="kawaii-font text-3xl text-pink-400 italic">LINK SOUNDTRACK</p>
                <p className="text-xs text-white/40 uppercase font-black tracking-widest">Supports MP4 • WEBM • AVI • MP3</p>
              </div>
              <label className="group relative flex items-center gap-4 bg-white/10 hover:bg-white/20 px-10 py-6 rounded-[2.5rem] cursor-pointer transition-all border border-white/10 active:scale-95 shadow-xl">
                <Music size={28} className="text-pink-500 group-hover:animate-bounce" />
                <span className="kawaii-font text-2xl uppercase italic">{settings.selectedTrackUrl ? "SWAP_TRACK" : "UPLOAD"}</span>
                <input type="file" className="hidden" accept="audio/*,video/mp4,video/webm,video/avi" onChange={handleTrackUpload} />
              </label>
            </div>
            
            {settings.selectedTrackUrl && (
              <div className="bg-green-500/10 border border-green-500/20 p-5 rounded-3xl flex items-center gap-4 animate-pulse">
                <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
                <span className="text-[11px] font-black uppercase tracking-widest text-green-400">Audio Visualizer Synced. Ready for High-Fidelity Dash.</span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-6 flex-1">
            {[
              { id: Difficulty.EASY, color: 'border-green-400/50 text-green-400', desc: 'CHILL MODE' },
              { id: Difficulty.MEDIUM, color: 'border-yellow-400/50 text-yellow-400', desc: 'STANDARD SYNC' },
              { id: Difficulty.HARD, color: 'border-pink-500/50 text-pink-500', desc: 'EXPERT DRIVE' },
              { id: Difficulty.ULTRA, color: 'border-purple-600/50 text-purple-600', desc: 'RTX_MAXIMUM' },
            ].map((diff) => (
              <button
                key={diff.id}
                onClick={() => onStartGame(diff.id)}
                disabled={!settings.selectedTrackUrl}
                className={`group relative overflow-hidden bg-white/5 p-10 rounded-[3rem] border-2 ${diff.color} transition-all hover:scale-[1.05] hover:bg-white/10 text-left disabled:opacity-20 disabled:grayscale shadow-lg active:scale-95 transform hover:rotate-x-6`}
              >
                <div className="absolute top-8 right-8 p-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
                   <Zap size={32} fill="currentColor" className="animate-pulse" />
                </div>
                <h4 className="kawaii-font text-5xl mb-2 italic tracking-tighter">{diff.id}</h4>
                <p className="text-[11px] uppercase font-black tracking-[0.3em] opacity-40">{diff.desc}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-8 mt-4">
            <button 
              onClick={onOpenHowToPlay}
              className="flex items-center justify-center gap-6 bg-white/5 hover:bg-white/10 p-8 rounded-[3rem] transition-all border border-white/10 shadow-xl group"
            >
              <BookOpen size={32} className="text-cyan-400 group-hover:scale-110 transition-transform" /> 
              <span className="kawaii-font text-3xl italic">TUTORIAL</span>
            </button>
            <button 
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-6 bg-white/5 hover:bg-white/10 p-8 rounded-[3rem] transition-all border border-white/10 shadow-xl group"
            >
              <Settings size={32} className="text-pink-500 group-hover:rotate-90 transition-transform" /> 
              <span className="kawaii-font text-3xl italic">SYSTEM</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MainMenu;
