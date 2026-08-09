
import React, { useState, useRef, useEffect } from 'react';
import { GameStats, Difficulty } from '../types';
import { Share2, RotateCcw, Home, Download, Image as ImageIcon } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface ResultScreenProps {
  stats: GameStats;
  difficulty: Difficulty;
  onRestart: () => void;
  onQuit: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ stats, difficulty, onRestart, onQuit }) => {
  const [sharing, setSharing] = useState(false);
  const [shareText, setShareText] = useState('');
  const [shareImageUrl, setShareImageUrl] = useState<string | null>(null);
  const [shareBlob, setShareBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getRank = () => {
    if (stats.accuracy >= 98) return { letter: 'S+', color: 'text-yellow-400' };
    if (stats.accuracy >= 92) return { letter: 'S', color: 'text-pink-400' };
    if (stats.accuracy >= 85) return { letter: 'A', color: 'text-cyan-400' };
    if (stats.accuracy >= 75) return { letter: 'B', color: 'text-green-400' };
    return { letter: 'C', color: 'text-red-500' };
  };

  const rank = getRank();

  // Pre-generate AI Hype Text
  useEffect(() => {
    const generateHype = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Create an amazing, delightful, viral social media share message for my rhythm game score. 
          I am a Gamer. My Rank is ${rank.letter}, Score: ${stats.score}, Max Combo: ${stats.maxCombo}, Accuracy: ${stats.accuracy}%, Difficulty: ${difficulty}. 
          Be hyper-energetic, use lots of emojis like 🎮✨💖, and sound like an elite pro gamer. Keep it short but high energy!`,
        });
        setShareText(response.text || 'Stage Mastered! 🎮✨ #KawaiiDash #GamerLife');
      } catch (e) {
        setShareText('Stage Mastered! 🎮✨ #KawaiiDash #GamerLife');
      }
    };
    generateHype();
  }, [stats, difficulty, rank.letter]);

  // Generate Canvas Card
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, 1200, 630);
        
        // Frame
        ctx.strokeStyle = '#FF1493';
        ctx.lineWidth = 15;
        ctx.strokeRect(7.5, 7.5, 1185, 615);

        // Title
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 80px Fredoka One';
        ctx.fillText('KAWAII DASH RESULT', 80, 150);

        // Rank Letter
        ctx.fillStyle = rank.color.includes('yellow') ? '#EAB308' : rank.color.includes('pink') ? '#EC4899' : '#06B6D4';
        ctx.font = 'bold 300px Fredoka One';
        ctx.fillText(rank.letter, 850, 450);

        // Stats Display
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '60px Fredoka One';
        ctx.fillText(`Score: ${stats.score.toLocaleString()}`, 80, 260);
        ctx.font = '45px Fredoka One';
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillText(`Combo: ${stats.maxCombo}`, 80, 330);
        ctx.fillText(`Accuracy: ${stats.accuracy.toFixed(1)}%`, 80, 390);
        ctx.fillText(`Difficulty: ${difficulty}`, 80, 450);
        
        ctx.font = 'bold 24px Lexend';
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillText('RTX Hub v3.0 | Synced with AI-Gen', 80, 560);

        const dataUrl = canvas.toDataURL('image/png');
        setShareImageUrl(dataUrl);
        canvas.toBlob((blob) => { if (blob) setShareBlob(blob); }, 'image/png');
      }
    }
  }, [stats, difficulty, rank]);

  const handleUnifiedShare = async () => {
    if (sharing) return;
    setSharing(true);
    
    const hypeMessage = shareText || `I just got a ${rank.letter} rank in Kawaii Dash! 🎮 Score: ${stats.score.toLocaleString()} #KawaiiDash`;

    // 1. Unified Share Action (File + Text)
    if (navigator.share && shareBlob) {
      try {
        const file = new File([shareBlob], 'KawaiiDash_Result.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'My Kawaii Dash High Score!',
            text: hypeMessage
          });
          setSharing(false);
          return;
        }
      } catch (err) {
        console.warn('Integrated share failed, trying text fallback...', err);
      }
    }

    // 2. Clipboard Fallback with Permission Error Handling
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(hypeMessage);
        alert("Hype message copied to clipboard! (Sharing images is not supported on this browser)");
      } else {
        throw new Error("Clipboard unavailable");
      }
    } catch (err) {
      // 3. Ultimate Fallback: Manual Prompt (Fixes the "Permission Denied" error)
      window.prompt("Share API not available. Copy your score text manually:", hypeMessage);
    }
    
    setSharing(false);
  };

  const downloadCard = () => {
    if (shareImageUrl) {
      const link = document.createElement('a');
      link.download = `KawaiiDash_${stats.score}.png`;
      link.href = shareImageUrl;
      link.click();
    }
  };

  return (
    <div className="absolute inset-0 bg-[#050505]/98 backdrop-blur-2xl flex flex-col items-center justify-center p-8 overflow-y-auto">
      <canvas ref={canvasRef} width={1200} height={630} className="hidden" />
      
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        <div className="text-center lg:text-left space-y-4">
          <div className="kawaii-font text-[18rem] leading-none rtx-text-glow drop-shadow-2xl animate-pulse ${rank.color}">
            {rank.letter}
          </div>
          <div className="kawaii-font text-[9rem] text-white tracking-tighter leading-none -mt-8">
            {stats.score.toLocaleString()}
          </div>
          <div className="grid grid-cols-2 gap-4 mt-8">
             <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
              <div className="text-xs text-pink-400 uppercase font-black tracking-widest mb-1 opacity-60">Max Combo</div>
              <div className="text-5xl kawaii-font text-white">{stats.maxCombo}</div>
            </div>
            <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
              <div className="text-xs text-cyan-400 uppercase font-black tracking-widest mb-1 opacity-60">Accuracy</div>
              <div className="text-5xl kawaii-font text-yellow-300">{stats.accuracy.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-3xl p-14 rounded-[5rem] border border-white/10 space-y-12 shadow-2xl relative overflow-hidden">
          <div className="space-y-6">
            <button 
              onClick={handleUnifiedShare}
              disabled={sharing}
              className="w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-indigo-700 to-indigo-500 hover:from-indigo-600 hover:to-indigo-400 p-8 rounded-[3rem] transition-all shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Share2 size={48} className="animate-bounce" />
              <span className="kawaii-font text-3xl uppercase italic">{sharing ? 'Hyping...' : 'AI_SHARE'}</span>
              <span className="text-[10px] font-black opacity-40 uppercase tracking-widest italic">Card + Description</span>
            </button>
            
            <button 
              onClick={downloadCard}
              className="w-full flex items-center justify-center gap-4 bg-white/5 hover:bg-white/10 p-6 rounded-[2.5rem] transition-all border border-white/10"
            >
              <Download size={28} />
              <span className="kawaii-font text-2xl uppercase italic">Save Card Image</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <button 
              onClick={onRestart}
              className="flex items-center justify-center gap-4 bg-pink-600 hover:bg-pink-500 p-8 rounded-[3rem] kawaii-font text-4xl transition-all shadow-2xl italic"
            >
              <RotateCcw size={32} /> Retry
            </button>
            <button 
              onClick={onQuit}
              className="flex items-center justify-center gap-4 bg-white/10 hover:bg-white/20 p-8 rounded-[3rem] kawaii-font text-4xl transition-all border border-white/10 italic"
            >
              <Home size={32} /> Menu
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ResultScreen;
