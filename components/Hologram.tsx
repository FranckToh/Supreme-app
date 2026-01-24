import React, { useEffect, useState } from 'react';
import { User, Globe, History } from 'lucide-react';
import { ViewMode } from '../types';

interface HologramProps {
  isVisible: boolean;
  isSpeaking?: boolean;
  viewMode?: ViewMode;
  imageUrl?: string;
  navigatorUrl?: string;
}

export const Hologram: React.FC<HologramProps> = ({ isVisible, isSpeaking = false, viewMode = ViewMode.DEFAULT, imageUrl, navigatorUrl }) => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => setActive(true), 500);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  // Determine Icon and Color based on ViewMode
  const getHologramConfig = () => {
    switch(viewMode) {
      case ViewMode.ORBIT:
        return { Icon: Globe, color: 'text-cyan-300', pulseColor: 'bg-cyan-400/20' };
      case ViewMode.HISTORY:
        return { Icon: History, color: 'text-amber-300', pulseColor: 'bg-amber-400/20' };
      default:
        return { Icon: User, color: 'text-mothership-blue', pulseColor: 'bg-mothership-blue/10' };
    }
  };

  const { Icon, color, pulseColor } = getHologramConfig();

  // Logic: Show Mission Image -> Show Navigator Avatar (if default view) -> Show Icon
  const displayImage = imageUrl || (viewMode === ViewMode.DEFAULT && navigatorUrl ? navigatorUrl : null);
  const isAvatar = !imageUrl && !!navigatorUrl && viewMode === ViewMode.DEFAULT;

  return (
    <div className={`relative flex flex-col items-center justify-center transition-opacity duration-1000 ${active ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* Hologram Projector Base */}
      <div className={`w-48 h-2 bg-gradient-to-r from-transparent via-current to-transparent mt-auto opacity-50 blur-sm ${color}`}></div>
      
      {/* The Character Container */}
      <div className={`relative group w-64 h-64 md:w-80 md:h-80 border-2 border-white/10 rounded-full overflow-hidden flex items-center justify-center bg-black/40 backdrop-blur-sm transition-all duration-300 ${isSpeaking ? 'shadow-[0_0_50px_rgba(0,243,255,0.4)] border-white/40' : ''}`}>
        
        {/* === FOREGROUND EFFECTS (Always on top) === */}
        
        {/* Animated Scanline */}
        <div className={`absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent w-full h-8 animate-scan z-30 pointer-events-none`}></div>
        
        {/* CRT Lines Effect */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-30 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>

        {/* Inner Geometric Rings */}
        <div className={`absolute inset-4 border border-white/5 rounded-full animate-spin-slow z-20 ${isSpeaking ? 'border-white/20' : ''}`}></div>
        <div className={`absolute inset-12 border border-dashed border-white/10 rounded-full animate-[spin_10s_linear_infinite_reverse] z-20`}></div>

        {/* Audio Reactive Pulse */}
        {isSpeaking && (
           <div className={`absolute inset-0 ${pulseColor} animate-pulse z-20 rounded-full`}></div>
        )}

        {/* === CONTENT LAYER === */}
        {displayImage ? (
           // Image Mode (Mission or Avatar): Render image with holographic filters
           <>
             {/* Blue Overlay: Stronger for avatar to make it look holographic, lighter for mission data */}
             <div className={`absolute inset-0 bg-mothership-blue/20 mix-blend-color z-10 pointer-events-none ${isAvatar ? 'opacity-80' : 'opacity-40'}`} />
             <img 
               key={displayImage}
               src={displayImage} 
               alt="Holographic Projection" 
               className={`
                  absolute inset-0 w-full h-full object-cover object-top z-0 
                  transition-transform duration-1000 
                  ${isSpeaking ? 'scale-110' : 'scale-100'} 
                  ${isAvatar 
                    ? 'brightness-110 contrast-125 sepia-[.8] hue-rotate-180 saturate-[.8] opacity-90' // Avatar Filters (Blue Hologram Look)
                    : 'grayscale brightness-125 contrast-125 mix-blend-screen opacity-80' // Mission Data Filters (Standard Screen Look)
                  }
               `}
             />
           </>
        ) : (
           // Icon Mode: Render SVG
           <div className={`relative z-10 ${color} drop-shadow-[0_0_15px_currentColor] transition-all duration-300 ${isSpeaking ? 'scale-110' : 'scale-100'}`}>
              <Icon size={140} strokeWidth={1} className="opacity-90" />
              {/* Glitch/Double effect */}
              <Icon size={140} strokeWidth={1} className="absolute inset-0 opacity-30 animate-pulse blur-sm" />
           </div>
        )}

      </div>

      <div className={`mt-4 font-mono ${color} text-sm tracking-[0.2em] flex items-center gap-2 uppercase`}>
        <span className={isSpeaking ? "animate-pulse" : ""}>
            {isSpeaking ? "TRANSMITTING..." : (imageUrl ? "IMAGE_PROJECTION_ACTIVE" : (isAvatar ? "NAVIGATOR_ONLINE" : `${viewMode}_MODE_ACTIVE`))}
        </span>
        {isSpeaking && (
            <div className="flex gap-1 h-3 items-end">
                <div className={`w-1 ${color.replace('text-', 'bg-')} animate-[bounce_1s_infinite]`}></div>
                <div className={`w-1 ${color.replace('text-', 'bg-')} animate-[bounce_1.2s_infinite]`}></div>
                <div className={`w-1 ${color.replace('text-', 'bg-')} animate-[bounce_0.8s_infinite]`}></div>
            </div>
        )}
      </div>
    </div>
  );
};