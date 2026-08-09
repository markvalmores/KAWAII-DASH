import React, { useState, useEffect } from 'react';
import { DeviceSpecs, detectDeviceSpecs } from '../deviceInfo';
import { Settings } from '../types';
import { Cpu, ShieldCheck, Eye, EyeOff, X, Zap, Smartphone, Monitor, Gamepad, Tv, Watch, HardDrive, BatteryCharging, RefreshCw, Copy, Check, Server, Radio } from 'lucide-react';

interface DeviceSpecsModalProps {
  settings: Settings;
  setSettings: (s: Settings) => void;
  onClose: () => void;
}

export const DeviceSpecsModal: React.FC<DeviceSpecsModalProps> = ({ settings, setSettings, onClose }) => {
  const [specs, setSpecs] = useState<DeviceSpecs | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedIp, setCopiedIp] = useState(false);

  useEffect(() => {
    detectDeviceSpecs().then(data => {
      setSpecs(data);
      setLoading(false);
    });
  }, []);

  const handleCopyIp = () => {
    if (specs?.publicIp) {
      navigator.clipboard.writeText(specs.publicIp);
      setCopiedIp(true);
      setTimeout(() => setCopiedIp(false), 2000);
    }
  };

  const getDeviceIcon = (type?: string) => {
    switch (type) {
      case 'Smart Watch': return <Watch className="text-pink-400" size={28} />;
      case 'Handheld': return <Gamepad className="text-purple-400" size={28} />;
      case 'Console / TV': return <Tv className="text-cyan-400" size={28} />;
      case 'Smart Refrigerator': return <Server className="text-yellow-400" size={28} />;
      case 'Mobile': return <Smartphone className="text-green-400" size={28} />;
      default: return <Monitor className="text-indigo-400" size={28} />;
    }
  };

  return (
    <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8 z-[110] overflow-y-auto">
      <div className="max-w-4xl w-full bg-[#0a0a0f] border-2 border-pink-500/30 rounded-[2.5rem] md:rounded-[3.5rem] p-6 md:p-10 space-y-8 shadow-[0_0_100px_rgba(236,72,153,0.15)] max-h-[92vh] overflow-y-auto scrollbar-hide text-white">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-pink-500/20 border border-pink-500/40 rounded-2xl rtx-glow">
              <Cpu className="text-pink-400 animate-pulse" size={32} />
            </div>
            <div>
              <h2 className="kawaii-font text-3xl md:text-5xl text-white italic rtx-text-glow">SYSTEM DIAGNOSTICS</h2>
              <p className="text-[10px] md:text-xs font-mono text-pink-400 tracking-[0.3em] uppercase mt-1">Real-Time Hardware & Network Telemetry</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-3 bg-white/5 hover:bg-pink-500/20 rounded-full transition-all text-pink-400 border border-white/10 hover:border-pink-500"
          >
            <X size={28} />
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <RefreshCw className="animate-spin text-pink-500" size={48} />
            <p className="kawaii-font text-2xl text-pink-300 italic animate-pulse">Scanning Neural Hardware Bus...</p>
          </div>
        ) : specs && (
          <div className="space-y-8">
            
            {/* IP Privacy Banner */}
            <div className="bg-gradient-to-r from-purple-900/40 via-pink-900/40 to-black p-6 rounded-3xl border border-pink-500/30 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-pink-500/20 rounded-2xl text-pink-400">
                  <Radio size={28} />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-400 block">PUBLIC NETWORK ENDPOINT</span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="kawaii-font text-2xl md:text-3xl tracking-widest text-white">
                      {settings.hideIp ? '••••••••••••••••' : specs.publicIp}
                    </span>
                    <button 
                      onClick={() => setSettings({ ...settings, hideIp: !settings.hideIp })}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-pink-300 flex items-center gap-2 text-xs font-bold"
                      title={settings.hideIp ? "Show IP Address" : "Hide IP Address"}
                    >
                      {settings.hideIp ? <EyeOff size={18} /> : <Eye size={18} />}
                      <span>{settings.hideIp ? 'MASKED' : 'VISIBLE'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <button
                  onClick={handleCopyIp}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 px-6 py-3 rounded-2xl transition-all text-xs font-bold uppercase tracking-wider text-pink-300"
                >
                  {copiedIp ? <Check size={16} /> : <Copy size={16} />}
                  {copiedIp ? 'COPIED!' : 'COPY IP'}
                </button>
                <button
                  onClick={() => setSettings({ ...settings, hideIp: !settings.hideIp })}
                  className={`flex-1 md:flex-none px-6 py-3 rounded-2xl transition-all text-xs font-bold uppercase tracking-wider ${settings.hideIp ? 'bg-green-500/20 text-green-300 border border-green-500/40' : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'}`}
                >
                  {settings.hideIp ? 'IP PRIVACY ON' : 'TOGGLE STREAM MASK'}
                </button>
              </div>
            </div>

            {/* Detected Device Overview & Presets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex items-center gap-4">
                {getDeviceIcon(specs.deviceType)}
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">DEVICE TYPE</span>
                  <span className="kawaii-font text-2xl text-white italic">{specs.deviceType}</span>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex items-center gap-4">
                <ShieldCheck className="text-green-400" size={28} />
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">OS & KERNEL</span>
                  <span className="kawaii-font text-2xl text-green-400 italic">{specs.osName} {specs.osVersion}</span>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex items-center gap-4">
                <Zap className="text-yellow-400" size={28} />
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">DISPLAY PROFILE</span>
                  <span className="kawaii-font text-2xl text-yellow-400 italic">{specs.viewportWidth}x{specs.viewportHeight} ({specs.orientation})</span>
                </div>
              </div>
            </div>

            {/* Hardware Bus & GPU Specs */}
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.25em] text-pink-400 flex items-center gap-2 border-b border-white/10 pb-4">
                <HardDrive size={18} /> GPU & Neural Processing Pipeline
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">GPU VENDOR / DRIVER</span>
                  <span className="text-sm font-mono text-cyan-300 font-bold block mt-1">{specs.gpuVendor}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">UNMASKED RENDERER ENGINE</span>
                  <span className="text-sm font-mono text-pink-300 font-bold block mt-1">{specs.gpuRenderer}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">CPU MULTI-THREAD CORES</span>
                  <span className="text-sm font-mono text-yellow-300 font-bold block mt-1">{specs.cpuCores} Threads / Cores</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">SYSTEM PHYSICAL RAM</span>
                  <span className="text-sm font-mono text-purple-300 font-bold block mt-1">{specs.ramGB}</span>
                </div>
              </div>
            </div>

            {/* BIOS & Firmware Diagnostics */}
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-3xl space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400 flex items-center gap-2 border-b border-white/10 pb-4">
                <ShieldCheck size={18} /> Motherboard / BIOS & SoC Firmware
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black uppercase text-white/40 block">SoC CHIPSET</span>
                  <span className="text-white font-bold block mt-1 truncate">{specs.socChipset}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black uppercase text-white/40 block">BIOS VENDOR</span>
                  <span className="text-white font-bold block mt-1 truncate">{specs.biosVendor}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black uppercase text-white/40 block">FIRMWARE REVISION</span>
                  <span className="text-white font-bold block mt-1 truncate">{specs.biosVersion}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black uppercase text-white/40 block">BATTERY & POWER</span>
                  <span className="text-green-400 font-bold flex items-center gap-1 mt-1">
                    <BatteryCharging size={14} />
                    {specs.batteryLevel !== null ? `${specs.batteryLevel}% (${specs.isCharging ? 'AC Power' : 'Battery'})` : '100% Constant Power'}
                  </span>
                </div>
              </div>
            </div>

            {/* Device Preset Override Selector */}
            <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-3xl space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-[0.25em] text-pink-400">Universal Display Scale & Auto-Fit Profile</h3>
                  <p className="text-[10px] text-white/40 font-mono mt-1">Force custom aspect ratio / button layout for extreme screen formats</p>
                </div>
                <span className="kawaii-font text-xl text-pink-400 uppercase italic">{settings.devicePreset}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'auto', label: '⚡ Auto-Fit', icon: Zap },
                  { id: 'mobile', label: '📱 Mobile', icon: Smartphone },
                  { id: 'handheld', label: '🎮 Handheld', icon: Gamepad },
                  { id: 'console_tv', label: '📺 Console TV', icon: Tv },
                  { id: 'smart_watch', label: '⌚ Smart Watch', icon: Watch },
                  { id: 'smart_fridge', label: '🧊 Smart Fridge', icon: Server },
                  { id: 'pc', label: '💻 PC Desktop', icon: Monitor },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setSettings({ ...settings, devicePreset: item.id as any })}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider ${settings.devicePreset === item.id ? 'bg-pink-500 text-white border-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.5)]' : 'bg-black/40 text-white/70 border-white/10 hover:bg-white/10'}`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Footer Sync */}
        <button 
          onClick={onClose}
          className="w-full bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white kawaii-font text-3xl py-5 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-2xl rtx-glow italic"
        >
          RETURN TO GAME TERMINAL
        </button>

      </div>
    </div>
  );
};

export default DeviceSpecsModal;
