import React, { useMemo, useRef, useState } from 'react';
import { MISSION_DATA } from '../constants';
import { Hexagon, Search } from 'lucide-react';

interface ControlDeckProps {
  onRuleSelect: (id: number) => void;
  activeId: number | null;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({ onRuleSelect, activeId }) => {
  // Use a ref to maintain a single AudioContext instance
  const audioCtxRef = useRef<AudioContext | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [query, setQuery] = useState('');
  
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

  const filteredRules = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return MISSION_DATA;
    }

    return MISSION_DATA.filter((rule) =>
      [String(rule.id), rule.title, rule.question, rule.answer]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    );
  }, [query]);

  const handleSelect = (id: number) => {
    playClickSound();
    onRuleSelect(id);
  };

  const handleArrowNavigation = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % filteredRules.length;
      buttonRefs.current[nextIndex]?.focus();
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const previousIndex = (index - 1 + filteredRules.length) % filteredRules.length;
      buttonRefs.current[previousIndex]?.focus();
    }
  };

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center gap-2 rounded border border-mothership-blue/30 bg-black/40 px-3 py-2">
        <Search size={14} className="text-mothership-blue/70" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search rules by number, title, or text..."
          aria-label="Search lesson rules"
          className="w-full bg-transparent font-mono text-xs text-slate-200 outline-none placeholder:text-slate-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
        {filteredRules.map((rule, index) => {
          const isActive = activeId === rule.id;
          return (
            <button
              key={rule.id}
              ref={(element) => {
                buttonRefs.current[index] = element;
              }}
              onClick={() => handleSelect(rule.id)}
              onKeyDown={(event) => handleArrowNavigation(event, index)}
              aria-label={`Select Rule ${rule.id}: ${rule.title}`}
              className={`
                relative group flex h-24 flex-col items-center justify-center overflow-hidden border p-3 transition-all duration-300 md:h-28
                ${isActive 
                  ? 'border-mothership-blue bg-mothership-blue/20 shadow-[0_0_20px_rgba(0,243,255,0.4)]' 
                  : 'border-slate-700 bg-black/40 hover:border-mothership-blue/60 hover:bg-slate-900/60'
                }
              `}
            >
              {/* Background Hover Effect */}
              <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-mothership-blue/10 translate-y-full transition-transform duration-300 group-hover:translate-y-0 ${isActive ? 'translate-y-0' : ''}`} />
              
              <Hexagon 
                size={24} 
                className={`mb-2 transition-colors duration-300 ${isActive ? 'fill-mothership-blue/20 text-mothership-blue' : 'text-slate-500 group-hover:text-mothership-blue'}`} 
              />
              
              <div className="z-10 text-center">
                <span className={`mb-1 block font-display text-xs uppercase tracking-wider md:text-[10px] ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>
                  Rule {rule.id}
                </span>
                <span className={`block font-mono text-[10px] leading-tight ${isActive ? 'text-mothership-blue' : 'text-slate-500 group-hover:text-mothership-blue/80'}`}>
                  {rule.title}
                </span>
              </div>
              
              {/* Active Indicator Bar */}
              {isActive && (
                <div className="absolute bottom-0 left-0 h-1 w-full bg-mothership-blue animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {filteredRules.length === 0 && (
        <p className="mt-3 text-center font-mono text-xs text-slate-400">
          No matching rules found. Try a different keyword.
        </p>
      )}
    </div>
  );
};
