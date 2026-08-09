
import React from 'react';
import { Keyboard, MousePointer2, Smartphone, Flame, Star, FastForward, Heart, Zap, Sparkles, MoveRight } from 'lucide-react';

interface HowToPlayProps {
  onClose: () => void;
}

const HowToPlay: React.FC<HowToPlayProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 bg-black/95 flex items-center justify-center p-8 z-[100] overflow-y-auto scrollbar-hide">
      <div className="max-w-4xl w-full text-center space-y-12 py-10">
        <h2 className="kawaii-font text-7xl text-pink-400 italic rtx-text-glow">HOW TO PLAY</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/5 p-6 rounded-3xl border border-cyan-400/30 flex flex-col items-center group hover:bg-white/10 transition-all">
            <div className="w-16 h-16 bg-cyan-400 text-black rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(34,211,238,0.5)] group-hover:scale-110 transition-transform">
              <span className="kawaii-font text-4xl italic">D</span>
            </div>
            <h3 className="kawaii-font text-2xl mb-1 text-cyan-400 uppercase">Upper Lane</h3>
            <p className="text-xs opacity-70">Blue stars flying high. Tap top half or press 'D'.</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-pink-500/30 flex flex-col items-center group hover:bg-white/10 transition-all">
             <div className="w-16 h-16 bg-pink-500 text-black rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(236,72,153,0.5)] group-hover:scale-110 transition-transform">
              <span className="kawaii-font text-4xl italic">J</span>
            </div>
            <h3 className="kawaii-font text-2xl mb-1 text-pink-500 uppercase">Lower Lane</h3>
            <p className="text-xs opacity-70">Pink kitties on the ground. Tap bottom half or press 'J'.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-yellow-400/50 transition-colors">
            <div className="flex justify-center"><Star className="text-yellow-400 animate-spin-slow" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Mash Notes</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Spam your lane button as fast as possible for bonus points!</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-pink-300/50 transition-colors">
            <div className="flex justify-center"><FastForward className="text-pink-300" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Hold Notes</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Keep the button pressed until the end of the tail!</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-indigo-400/50 transition-colors">
            <div className="flex justify-center"><Sparkles className="text-indigo-400 animate-pulse" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Slider Notes</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Dynamic rainbow paths! Follow the snake trail by holding down.</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-white transition-colors">
            <div className="flex justify-center"><Zap className="text-white animate-bounce" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Burst Notes</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Crystalline diamonds! Restores huge health and massive fever gain.</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-orange-500/50 transition-colors">
            <div className="flex justify-center"><Flame className="text-orange-500 animate-pulse" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Fever System</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Fill meter to 100% and press SPACE to enter 2x Score Mode!</p>
          </div>

          <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-3 hover:border-red-500/50 transition-colors">
            <div className="flex justify-center"><Heart className="text-red-500 animate-pulse" size={32} /></div>
            <h4 className="kawaii-font text-xl text-white uppercase tracking-tighter">Life Bar</h4>
            <p className="text-[10px] opacity-60 uppercase font-black">Don't miss! Missing notes depletes health. 0% means Game Over.</p>
          </div>
        </div>

        <div className="space-y-4 max-w-2xl mx-auto pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-left bg-white/5 p-4 rounded-2xl border border-white/5">
            <MoveRight className="text-pink-400" size={20} />
            <span className="text-xs uppercase font-bold text-white/70">Pro Tip: Bursts are rare! Hit them at all costs to save a failing run.</span>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="bg-white text-black kawaii-font text-3xl px-12 py-4 rounded-full hover:scale-110 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95"
        >
          LET'S GOOO!
        </button>
      </div>
    </div>
  );
};

export default HowToPlay;
