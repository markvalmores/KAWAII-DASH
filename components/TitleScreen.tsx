
import React, { useEffect, useState } from 'react';

interface TitleScreenProps {
  onStart: () => void;
}

const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setBlink(b => !b), 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 cursor-pointer"
      onClick={onStart}
    >
      <div className="text-center animate-kawaii">
        <h1 className="kawaii-font text-8xl md:text-9xl text-pink-400 rtx-text-glow italic transform -rotate-2">
          KAWAII
        </h1>
        <h2 className="kawaii-font text-6xl md:text-7xl text-white rtx-text-glow transform rotate-1 -mt-4">
          DASH
        </h2>
        <div className="mt-4 px-4 py-1 bg-yellow-400 text-black font-bold uppercase tracking-widest text-xl rounded-full">
          RTX Edition v3.0
        </div>
      </div>
      
      <div className={`mt-24 kawaii-font text-2xl transition-opacity duration-300 ${blink ? 'opacity-100' : 'opacity-0'}`}>
        Press Any Key to Start
      </div>

      <div className="absolute bottom-8 text-white/40 text-sm">
        Best played with Headphones & Fullscreen
      </div>
    </div>
  );
};

export default TitleScreen;
