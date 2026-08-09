
import React from 'react';
import { Camera, Upload, Image as ImageIcon } from 'lucide-react';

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
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        onImageSelected(result);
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
          {currentImage ? (
            <img 
              src={currentImage} 
              alt="Avatar" 
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as any).src = 'https://picsum.photos/400/400?random=1'; }}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/10 gap-2">
              <ImageIcon size={iconSize} />
              <span className="text-[10px] uppercase font-bold tracking-tighter">Empty Slot</span>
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
      <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Supports JPG, PNG, GIF</p>
    </div>
  );
};
