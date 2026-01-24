import React, { useEffect, useRef } from 'react';
import { Typewriter } from './Typewriter';
import { Activity, Radio, Cpu, Sparkles, Volume2 } from 'lucide-react';

interface TerminalProps {
  text: string;
  answerText: string;
  onConsult: () => void;
  isThinking: boolean;
  isSpeaking: boolean;
  canConsult: boolean;
}

export const Terminal: React.FC<TerminalProps> = ({ text, answerText, onConsult, isThinking, isSpeaking, canConsult }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when text content grows
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [text]);

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      
      {/* Main Display (Question or AI Response) */}
      <div className="relative flex-grow bg-black/60 border border-mothership-blue/40 rounded-lg p-6 overflow-hidden min-h-[240px] shadow-[0_0_15px_rgba(0,243,255,0.1)] flex flex-col">
        {/* Decorative corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-mothership-blue"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-mothership-blue"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-mothership-blue"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-mothership-blue"></div>
        
        <div className="flex items-center justify-between mb-4 border-b border-mothership-blue/20 pb-2">
            <div className="flex items-center gap-2">
                <Radio className="text-mothership-blue w-4 h-4 animate-pulse" />
                <h3 className="text-xs font-display text-mothership-blue/70 tracking-widest uppercase">
                    DATA UPLINK
                </h3>
            </div>
            {canConsult && (
                <button 
                  onClick={onConsult}
                  disabled={isThinking || isSpeaking}
                  className={`flex items-center gap-2 px-3 py-1 border rounded text-[10px] transition-all uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed
                    ${isSpeaking 
                        ? 'bg-mothership-blue text-black border-mothership-blue' 
                        : 'bg-mothership-blue/10 border-mothership-blue/50 text-mothership-blue hover:bg-mothership-blue/20 hover:border-mothership-blue'
                    }
                  `}
                >
                    {isSpeaking ? <Volume2 size={12} className="animate-pulse" /> : <Sparkles size={12} />}
                    {isThinking ? "DECODING..." : isSpeaking ? "TRANSMITTING..." : "CONSULT NAVIGATOR"}
                </button>
            )}
        </div>

        <div 
            ref={scrollRef}
            className="flex-grow overflow-y-auto pr-2 custom-scrollbar scroll-smooth"
        >
            <Typewriter 
            text={text} 
            speed={20}
            className="font-mono text-lg md:text-xl text-white leading-relaxed drop-shadow-md"
            />
        </div>
      </div>

      {/* Answer / Status Bar */}
      <div className="bg-slate-900/80 border-t-2 border-mothership-gold/50 p-4 rounded-b-lg backdrop-blur-md">
        <div className="flex items-start gap-3">
          <Activity className="text-mothership-gold w-5 h-5 mt-1 flex-shrink-0 animate-pulse" />
          <div className="flex flex-col w-full">
            <span className="text-[10px] text-mothership-gold/60 uppercase tracking-widest font-display mb-1">
              OFFICIAL ANSWER LOG
            </span>
            <div className="font-mono text-sm text-mothership-gold leading-relaxed">
               {answerText || "System Standby... Awaiting Selection."}
            </div>
          </div>
          <Cpu className="text-mothership-gold/40 w-10 h-10 ml-auto" strokeWidth={1} />
        </div>
      </div>

    </div>
  );
};