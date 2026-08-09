
import React, { useState, useEffect } from 'react';
import { Settings } from '../types';
import { Volume2, Zap, Palette, Image as ImageIcon, Check, X, FastForward, Flame, Keyboard as KeyboardIcon, Cpu, Sparkles, Smartphone, Eye, EyeOff, Sliders } from 'lucide-react';
import { AvatarImporter } from '../avatar';

interface SettingsMenuProps {
  settings: Settings;
  setSettings: (s: Settings) => void;
  onClose: () => void;
  onOpenSpecs?: () => void;
}

const SettingsMenu: React.FC<SettingsMenuProps> = ({ settings, setSettings, onClose, onOpenSpecs }) => {
  const [bindingKey, setBindingKey] = useState<keyof Settings | null>(null);

  useEffect(() => {
    if (!bindingKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      setSettings({
        ...settings,
        [bindingKey]: e.key === ' ' ? ' ' : e.key.toLowerCase()
      });
      setBindingKey(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bindingKey, settings, setSettings]);

  const KeyBindingButton = ({ label, settingKey }: { label: string, settingKey: keyof Settings }) => (
    <div className="flex items-center justify-between bg-white/5 p-5 rounded-3xl border border-white/5 hover:border-pink-500/30 transition-all">
      <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{label}</span>
      <button 
        onClick={() => setBindingKey(settingKey)}
        className={`px-8 py-3 rounded-2xl kawaii-font text-xl uppercase transition-all shadow-xl min-w-[120px] ${bindingKey === settingKey ? 'bg-pink-500 animate-pulse text-white' : 'bg-black/40 text-pink-400 border border-pink-500/20 hover:bg-pink-500/10'}`}
      >
        {bindingKey === settingKey ? '...' : (settings[settingKey] === ' ' ? 'SPACE' : String(settings[settingKey]).toUpperCase())}
      </button>
    </div>
  );

  return (
    <div className="absolute inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-8 z-[100]">
      <div className="max-w-3xl w-full bg-[#0d0d0d] rounded-[3rem] md:rounded-[4rem] p-6 md:p-12 border border-white/10 space-y-10 max-h-[90vh] overflow-y-auto shadow-[0_0_80px_rgba(0,0,0,1)] scrollbar-hide text-white">
        
        <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-6">
           <div>
             <h2 className="kawaii-font text-4xl md:text-6xl text-pink-400 rtx-text-glow italic">SYSTEM & ENGINE</h2>
             <p className="text-[10px] font-mono tracking-[0.3em] text-white/40 uppercase mt-1">Universal Device & Graphics Tuning</p>
           </div>
           <button onClick={onClose} className="p-3 hover:bg-pink-500/20 rounded-full transition-all text-pink-400"><X size={32}/></button>
        </div>

        {onOpenSpecs && (
          <button 
            onClick={onOpenSpecs}
            className="w-full bg-gradient-to-r from-purple-900/60 to-pink-900/60 hover:from-purple-800/80 hover:to-pink-800/80 border border-pink-500/40 p-5 rounded-3xl flex items-center justify-between transition-all group shadow-xl"
          >
            <div className="flex items-center gap-4">
              <Cpu className="text-pink-400 group-hover:animate-spin" size={28} />
              <div className="text-left">
                <span className="kawaii-font text-2xl text-white italic block">VIEW DEVICE & SYSTEM SPECS</span>
                <span className="text-[10px] font-mono uppercase text-pink-300">GPU • CPU • RAM • BIOS • IP MASK • PRESETS</span>
              </div>
            </div>
            <span className="bg-pink-500 text-white kawaii-font px-5 py-2 rounded-2xl text-sm italic">OPEN DIAGNOSTICS →</span>
          </button>
        )}

        <div className="space-y-12">
          
          {/* RTX Ray Tracing & AI Frame Generation */}
          <section className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/10">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-pink-400 border-b border-white/5 pb-4">
              <Zap size={18} /> RTX Ray Tracing, Path Tracing & AI FrameGen
            </h3>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-white/70 block mb-2">Ray Tracing Mode</span>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'off', label: 'OFF (Lite)', desc: 'Mobile Ultra Fast' },
                    { id: 'rtx_on', label: 'RTX ON', desc: 'Dynamic Bloom & Glow' },
                    { id: 'path_tracing', label: 'PATH TRACED', desc: 'Floor Ray Bounce' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setSettings({ ...settings, rtxMode: mode.id as any, rtxEnabled: mode.id !== 'off' })}
                      className={`p-4 rounded-2xl border transition-all text-left ${settings.rtxMode === mode.id ? 'bg-pink-500 text-white border-pink-300 shadow-lg' : 'bg-black/40 text-white/60 border-white/10 hover:bg-white/10'}`}
                    >
                      <span className="kawaii-font text-lg italic block">{mode.label}</span>
                      <span className="text-[9px] uppercase font-bold opacity-70 block mt-1">{mode.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between cursor-pointer group bg-black/40 p-5 rounded-2xl border border-white/5 hover:border-pink-500/30">
                <div className="flex items-center gap-4">
                  <Sparkles size={24} className="text-cyan-400 animate-pulse" />
                  <div className="flex flex-col">
                    <span className="font-black text-white/90 uppercase text-xs tracking-wider">AI Frame Generation (NPU Smooth Motion)</span>
                    <span className="text-[10px] text-white/40 uppercase">Sub-frame motion interpolation up to 120/240 FPS</span>
                  </div>
                </div>
                <div 
                  onClick={() => setSettings({ ...settings, aiFrameGen: !settings.aiFrameGen })}
                  className={`w-14 h-8 rounded-full transition-colors relative shadow-inner ${settings.aiFrameGen ? 'bg-cyan-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-xl transition-all ${settings.aiFrameGen ? 'left-7' : 'left-1'}`} />
                </div>
              </label>

              <div>
                <span className="text-xs font-bold text-white/70 block mb-2">Hardware GPU Acceleration Engine</span>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'gpu_hardware', label: 'WebGL 2.0 GPU' },
                    { id: 'ai_npu_boost', label: 'AI NPU Boost' },
                    { id: 'cpu_fallback', label: 'CPU Ultra Lite' },
                  ].map((gpu) => (
                    <button
                      key={gpu.id}
                      onClick={() => setSettings({ ...settings, gpuAcceleration: gpu.id as any })}
                      className={`p-3 rounded-2xl border text-center transition-all text-xs font-bold uppercase ${settings.gpuAcceleration === gpu.id ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400' : 'bg-black/40 text-white/40 border-white/10'}`}
                    >
                      {gpu.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Universal Touch Controls & Screen Auto-Fit Settings */}
          <section className="space-y-6 bg-white/5 p-6 rounded-3xl border border-white/10">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-cyan-400 border-b border-white/5 pb-4">
              <Smartphone size={18} /> Universal Touch Controls & Auto-Fit Engine
            </h3>

            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-white/70 block mb-2">Touch Button Size Scale</span>
                <div className="grid grid-cols-5 gap-2">
                  {['auto', 'small', 'medium', 'large', 'giant'].map((size) => (
                    <button
                      key={size}
                      onClick={() => setSettings({ ...settings, touchButtonSize: size as any })}
                      className={`p-3 rounded-2xl border text-center transition-all text-xs font-bold uppercase italic ${settings.touchButtonSize === size ? 'bg-pink-500 text-white border-pink-400' : 'bg-black/40 text-white/40 border-white/10'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-white/70 block mb-2">Touch Control Zone Layout</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {[
                    { id: 'split', label: 'Half-Screen Touch' },
                    { id: 'arcade_buttons', label: 'Arcade On-Screen' },
                    { id: 'dpad_sides', label: 'Left/Right D-Pad' },
                    { id: 'smart_watch', label: 'Watch / Vertical' },
                  ].map((layout) => (
                    <button
                      key={layout.id}
                      onClick={() => setSettings({ ...settings, touchLayout: layout.id as any })}
                      className={`p-3 rounded-2xl border text-center transition-all text-xs font-bold uppercase ${settings.touchLayout === layout.id ? 'bg-purple-500 text-white border-purple-300' : 'bg-black/40 text-white/40 border-white/10'}`}
                    >
                      {layout.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="group">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-white/60 text-xs uppercase">Touch Controls Opacity</span>
                  <span className="kawaii-font text-xl text-cyan-400">{Math.round(settings.touchButtonOpacity * 100)}%</span>
                </div>
                <input 
                  type="range" min="0.1" max="1" step="0.05" 
                  value={settings.touchButtonOpacity} 
                  onChange={(e) => setSettings({ ...settings, touchButtonOpacity: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            </div>
          </section>

          {/* Key Bindings */}
          <section className="space-y-6">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/5 pb-4">
              <KeyboardIcon size={16} /> Key & Gamepad Bindings
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <KeyBindingButton label="Upper Lane" settingKey="keyUpper" />
              <KeyBindingButton label="Lower Lane" settingKey="keyLower" />
              <KeyBindingButton label="Activate Fever" settingKey="keyFever" />
            </div>
            {bindingKey && (
              <p className="text-[10px] text-center text-pink-500 font-bold animate-pulse uppercase tracking-[0.3em]">Listening for next key press...</p>
            )}
          </section>

          {/* Audio Fidelity */}
          <section className="space-y-6">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/5 pb-4">
              <Volume2 size={16} /> Audio Volume
            </h3>
            <div className="space-y-8">
              <div className="group">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-white/60 text-xs uppercase">Main Soundtrack</span>
                  <span className="kawaii-font text-xl text-pink-400">{Math.round(settings.musicVolume * 100)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.01" 
                  value={settings.musicVolume} 
                  onChange={(e) => setSettings({ ...settings, musicVolume: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-pink-500"
                />
              </div>
              <div className="group">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-white/60 text-xs uppercase">Laser SFX Volume</span>
                  <span className="kawaii-font text-xl text-cyan-400">{Math.round(settings.sfxVolume * 100)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.01" 
                  value={settings.sfxVolume} 
                  onChange={(e) => setSettings({ ...settings, sfxVolume: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            </div>
          </section>

          {/* Gameplay Config */}
          <section className="space-y-6">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/5 pb-4">
              <FastForward size={16} /> Note Scroll Speed & Auto Fever
            </h3>
            <div className="space-y-6">
              <div className="group">
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-white/60 text-xs uppercase">Note Scroll Speed</span>
                  <span className="kawaii-font text-xl text-yellow-400">{settings.noteSpeed}</span>
                </div>
                <input 
                  type="range" min="400" max="2000" step="50" 
                  value={settings.noteSpeed} 
                  onChange={(e) => setSettings({ ...settings, noteSpeed: parseInt(e.target.value) })}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-yellow-400"
                />
              </div>

              <label className="flex items-center justify-between cursor-pointer group bg-white/5 p-5 rounded-2xl border border-transparent hover:border-yellow-500/30">
                <div className="flex items-center gap-4">
                  <Flame size={24} className="text-yellow-500" />
                  <div className="flex flex-col">
                    <span className="font-black text-white/80 uppercase text-xs tracking-wider">Auto Fever Mode</span>
                    <span className="text-[10px] text-white/30 uppercase">Activates automatically when gauge is 100%</span>
                  </div>
                </div>
                <div 
                  onClick={() => setSettings({ ...settings, autoFever: !settings.autoFever })}
                  className={`w-14 h-8 rounded-full transition-colors relative shadow-inner ${settings.autoFever ? 'bg-yellow-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-xl transition-all ${settings.autoFever ? 'left-7' : 'left-1'}`} />
                </div>
              </label>
            </div>
          </section>

          {/* Character Mods */}
          <section className="space-y-6">
            <h3 className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/30 border-b border-white/5 pb-4">
              <Palette size={16} /> Custom Hero Avatar
            </h3>
            <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10 flex flex-col items-center gap-6">
              <AvatarImporter 
                currentImage={settings.characterUrl} 
                onImageSelected={(data) => setSettings({ ...settings, characterUrl: data })}
                label="Gameplay Hero"
                size="lg"
              />
              <div className="w-full space-y-2">
                <span className="text-[10px] font-black block text-center opacity-40 uppercase tracking-widest">Custom Image URL</span>
                <input 
                  className="w-full bg-black/50 border border-white/10 focus:border-pink-500/50 p-4 rounded-2xl transition-all outline-none text-center text-xs font-mono"
                  placeholder="https://example.com/character.gif"
                  value={settings.characterUrl}
                  onChange={(e) => setSettings({ ...settings, characterUrl: e.target.value })}
                />
              </div>
            </div>
          </section>

        </div>

        <button 
          onClick={onClose}
          className="w-full bg-gradient-to-r from-pink-600 via-pink-500 to-purple-600 text-white kawaii-font text-3xl py-5 rounded-[2rem] hover:scale-[1.02] active:scale-95 transition-all shadow-2xl rtx-glow italic"
        >
          SAVE & SYNC ENGINE
        </button>
      </div>
    </div>
  );
};

export default SettingsMenu;

