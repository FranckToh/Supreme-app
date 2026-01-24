import React, { useRef } from 'react';
import { MISSION_DATA } from '../constants';
import { Hexagon } from 'lucide-react';

interface ControlDeckProps {
  onRuleSelect: (id: number) => void;
  activeId: number | null;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({ onRuleSelect, activeId }) => {
  // Use a ref to maintain a single AudioContext instance
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  const playClickSound = () => {
    try {
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        
        const ctx = audioCtxRef.current;
        // Resume context if it was suspended (common browser policy)
        if (ctx.state === 'suspended') {
            ctx.resume();
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    } catch (e) {
        // Fail silently if audio is blocked
        console.error("Audio effect failed", e);
    }
  };

  const handleSelect = (id: number) => {
    playClickSound();
    onRuleSelect(id);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 p-4">
      {MISSION_DATA.map((rule) => {
        const isActive = activeId === rule.id;
        return (
          <button
            key={rule.id}
            onClick={() => handleSelect(rule.id)}
            className={`
              relative group flex flex-col items-center justify-center p-3 h-24 md:h-28
              border transition-all duration-300 overflow-hidden
              ${isActive 
                ? 'bg-mothership-blue/20 border-mothership-blue shadow-[0_0_20px_rgba(0,243,255,0.4)]' 
                : 'bg-black/40 border-slate-700 hover:border-mothership-blue/60 hover:bg-slate-900/60'
              }
            `}
          >
            {/* Background Hover Effect */}
            <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-mothership-blue/10 translate-y-full transition-transform duration-300 group-hover:translate-y-0 ${isActive ? 'translate-y-0' : ''}`} />
            
            <Hexagon 
              size={24} 
              className={`mb-2 transition-colors duration-300 ${isActive ? 'text-mothership-blue fill-mothership-blue/20' : 'text-slate-500 group-hover:text-mothership-blue'}`} 
            />
            
            <div className="z-10 text-center">
              <span className={`block font-display text-xs md:text-[10px] uppercase tracking-wider mb-1 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
                Rule {rule.id}
              </span>
              <span className={`block font-mono text-[10px] leading-tight ${isActive ? 'text-mothership-blue' : 'text-slate-500 group-hover:text-mothership-blue/80'}`}>
                {rule.title}
              </span>
            </div>
            
            {/* Active Indicator Bar */}
            {isActive && (
              <div className="absolute bottom-0 left-0 w-full h-1 bg-mothership-blue animate-pulse" />
            )}
          </button>
        );
      })}
    </div>
  );
};