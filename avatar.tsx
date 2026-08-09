
import React, { useState, useEffect } from 'react';
import { Camera, Upload, Image as ImageIcon, Sparkles, RefreshCw } from 'lucide-react';
import { fetchRandomAnimeAvatarFromApi } from './animeAvatars';

interface AvatarImporterProps {
  onImageSelected: (dataUrl: string) => void;
  currentImage?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const AvatarImporter: React.FC<AvatarImporterProps> = ({ 
  onImageSelected, 
  currentImage, 
  label,
  size = 'md'
}) => {
  const [imgError, setImgError] = useState(false);
  const [isFetchingAnimeApi, setIsFetchingAnimeApi] = useState(false);
  const [activeApiSource, setActiveApiSource] = useState<string | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [currentImage]);

  const handleFetchAnimeAvatar = async () => {
    setIsFetchingAnimeApi(true);
    try {
      const result = await fetchRandomAnimeAvatarFromApi();
      onImageSelected(result.url);
      setActiveApiSource(result.apiName);
      setTimeout(() => setActiveApiSource(null), 3000);
    } catch (e) {
      console.warn('Failed to fetch anime avatar:', e);
    } finally {
      setIsFetchingAnimeApi(false);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // If it's a huge image, compress it using an offscreen Canvas so localStorage won't exceed quota
      const reader = new FileReader();
      reader.onerror = () => {
        console.warn('Failed to read image file.');
      };
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        if (!result) return;

        // If it's a GIF or under 300KB, use directly
        if (file.type.includes('gif') || file.size < 300 * 1024) {
          onImageSelected(result);
          return;
        }

        // Otherwise resize via canvas to 300x300
        const img = new Image();
        img.onerror = () => {
          onImageSelected(result); // Fallback to raw if canvas fails
        };
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const maxDim = 300;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w > h) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              } else {
                w = Math.round((w * maxDim) / h);
                h = maxDim;
              }
            }
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              const compressed = canvas.toDataURL('image/jpeg', 0.85);
              onImageSelected(compressed);
            } else {
              onImageSelected(result);
            }
          } catch (err) {
            onImageSelected(result);
          }
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    }
  };

  const dimensions = {
    sm: 'w-20 h-20',
    md: 'w-32 h-32',
    lg: 'w-48 h-48'
  }[size];

  const iconSize = {
    sm: 24,
    md: 48,
    lg: 64
  }[size];

  return (
    <div className="flex flex-col items-center gap-3">
      {label && <span className="kawaii-font text-pink-300 text-sm uppercase tracking-widest">{label}</span>}
      <div className="relative group">
        <div className={`${dimensions} rounded-[2rem] border-4 border-pink-500 overflow-hidden shadow-[0_0_20px_rgba(236,72,153,0.3)] rtx-glow bg-black/40 transition-transform group-hover:scale-105 duration-300`}>
          {currentImage && !imgError ? (
            <img 
              src={currentImage} 
              alt="Avatar" 
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/30 gap-2 bg-gradient-to-br from-pink-900/30 to-purple-900/30">
              <ImageIcon size={iconSize} className="text-pink-400" />
              <span className="text-[10px] uppercase font-bold tracking-tighter text-pink-300">AVATAR READY</span>
            </div>
          )}
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
             <Upload className="text-white" size={24} />
          </div>
        </div>
        
        <label className="absolute -bottom-2 -right-2 bg-pink-500 p-2.5 rounded-2xl cursor-pointer hover:scale-110 transition-transform shadow-2xl hover:bg-pink-400 border-2 border-white/20 z-10">
          <Camera size={18} className="text-white" />
          <input 
            type="file" 
            className="hidden" 
            accept=".jpg,.jpeg,.png,.gif" 
            onChange={handleFile} 
          />
        </label>
      </div>
      
      <div className="flex flex-col items-center gap-2 w-full mt-1">
        <button
          type="button"
          onClick={handleFetchAnimeAvatar}
          disabled={isFetchingAnimeApi}
          className="w-full bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 hover:from-pink-500/30 hover:to-cyan-500/30 border border-pink-500/40 text-pink-300 hover:text-white px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md group disabled:opacity-50"
        >
          <Sparkles size={16} className={`text-pink-400 group-hover:rotate-12 transition-transform ${isFetchingAnimeApi ? 'animate-spin' : ''}`} />
          <span>{isFetchingAnimeApi ? 'Querying Anime API...' : 'Random Anime API Avatar'}</span>
        </button>

        {activeApiSource && (
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-3 py-1 rounded-full animate-bounce">
            Loaded via {activeApiSource}
          </span>
        )}
      </div>

      <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Supports JPG, PNG, GIF or Anime API</p>
    </div>
  );
};

