import React, { useState, useEffect, useRef } from 'react';
import { Hologram } from './components/Hologram';
import { Terminal } from './components/Terminal';
import { ControlDeck } from './components/ControlDeck';
import { MISSION_DATA, INTRO_MESSAGE, NAVIGATOR_AVATAR_URL } from './constants';
import { ViewMode } from './types';
import { Disc, Settings, ShieldAlert } from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";

const App: React.FC = () => {
  const [activeRuleId, setActiveRuleId] = useState<number | null>(null);
  const [displayText, setDisplayText] = useState<string>('');
  const [answerText, setAnswerText] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.DEFAULT);
  const [loaded, setLoaded] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;

  // Audio Context Ref to prevent memory leaks and browser limits
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initial Welcome Sequence
  useEffect(() => {
    // Simulate system boot
    setTimeout(() => {
        setLoaded(true);
        setDisplayText(INTRO_MESSAGE);
    }, 100);

    // Cleanup audio on unmount
    return () => {
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
    };
  }, []);

  const handleRuleSelect = (id: number) => {
    const rule = MISSION_DATA.find(r => r.id === id);
    if (!rule) return;

    setActiveRuleId(id);
    setDisplayText(rule.question);
    setAnswerText(rule.answer);

    // Special Visual Effects Logic
    if (id === 5) {
      // Planet Area Question -> Show Orbit
      setViewMode(ViewMode.ORBIT);
    } else if (id === 10) {
      // Religion Ages -> Show History
      setViewMode(ViewMode.HISTORY);
    } else {
      setViewMode(ViewMode.DEFAULT);
    }
  };

  /**
   * Helper to decode Base64 to Uint8Array
   */
  const base64ToUint8Array = (base64: string): Uint8Array => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  /**
   * Helper to convert Raw PCM (Int16) to AudioBuffer (Float32)
   * Gemini TTS returns raw PCM at 24kHz
   */
  const pcmToAudioBuffer = (data: Uint8Array, ctx: AudioContext): AudioBuffer => {
    const pcm16 = new Int16Array(data.buffer);
    const sampleRate = 24000; // Gemini Flash TTS default
    const buffer = ctx.createBuffer(1, pcm16.length, sampleRate);
    const channelData = buffer.getChannelData(0);
    
    for (let i = 0; i < pcm16.length; i++) {
      // Normalize Int16 to Float32 [-1.0, 1.0]
      channelData[i] = pcm16[i] / 32768.0;
    }
    return buffer;
  };

  const playAudio = async (base64String: string) => {
    try {
      // Initialize AudioContext only once
      if (!audioContextRef.current) {
         const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
         audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      }

      const ctx = audioContextRef.current;
      
      // Resume if suspended (browser requirement after user interaction)
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const pcmData = base64ToUint8Array(base64String);
      const audioBuffer = pcmToAudioBuffer(pcmData, ctx);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start(0);
      
      return new Promise((resolve) => {
        source.onended = resolve;
      });
    } catch (e) {
      console.error("Audio playback error:", e);
    }
  };

  const consultNavigator = async () => {
    if (!activeRuleId) return;
    const rule = MISSION_DATA.find(r => r.id === activeRuleId);
    if (!rule) return;

    if (!apiKey) {
      setDisplayText('Navigator Offline: Missing GEMINI_API_KEY. Add it to .env.local and reconnect.');
      return;
    }

    setIsThinking(true);
    try {
        const ai = new GoogleGenAI({ apiKey });
        
        // 1. Generate the wise explanation Text
        const textPrompt = `
            You are the Navigator, a disciplined, sharp-dressed F.O.I. lieutenant wearing a fedora and bow tie. 
            Speak with the distinct, honorable, and precise diction characteristic of the Nation of Islam in the 1930s, blended with futuristic wisdom.
            The user is a cadet studying the Student Enrollment rules. 
            Explain the deeper significance of this specific lesson:
            
            Question: ${rule.question}
            Answer: ${rule.answer}
            
            Keep your explanation inspiring, educational, and strictly under 50 words.
        `;

        const textResponse = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: textPrompt,
        });

        const generatedText = textResponse.text || "Data corrupted. Cannot compute explanation.";
        setDisplayText(generatedText);
        setIsThinking(false);

        // 2. Generate Audio from that Text
        setIsSpeaking(true);
        const audioResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: { parts: [{ text: generatedText }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Fenrir' } // Fenrir matches the deeper "Mothership" tone
                    },
                },
            },
        });

        const audioData = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (audioData) {
            await playAudio(audioData);
        }

    } catch (error) {
        console.error("Navigator Offline:", error);
        setDisplayText("Navigator Communication Error. Uplink Failed.");
    } finally {
        setIsThinking(false);
        setIsSpeaking(false);
    }
  };

  // Dynamic Background Styles based on Mode
  const getBackgroundClass = () => {
    switch (viewMode) {
      case ViewMode.ORBIT:
        return 'bg-[#001133]'; // Orbit Mode
      case ViewMode.HISTORY:
        return 'bg-[#1a0505]'; // History Mode
      default:
        return 'bg-mothership-dark'; // Default Dark
    }
  };

  const currentRule = MISSION_DATA.find(r => r.id === activeRuleId);

  return (
    <div className={`min-h-screen transition-colors duration-1000 ease-in-out ${getBackgroundClass()} text-slate-200 flex flex-col overflow-hidden`}>
      
      {/* HUD Header */}
      <header className="border-b border-white/10 p-4 bg-black/20 backdrop-blur-sm z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-3">
                <Disc className="text-mothership-blue animate-spin-slow" size={32} />
                <div>
                    <h1 className="font-display text-xl md:text-2xl tracking-widest text-white uppercase shadow-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">
                        Mothership <span className="text-mothership-blue">Deck</span>
                    </h1>
                    <p className="font-mono text-[10px] text-slate-400 tracking-[0.3em]">STUDENT ENROLLMENT // V.7.0</p>
                </div>
            </div>
            <div className="flex gap-4">
               <ShieldAlert className="text-red-500/50" />
               <Settings className="text-mothership-blue/50 animate-spin-slow" />
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 relative">
        
        {/* Background Grid Decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(rgba(0,243,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center z-10">
            
            {/* Left: Hologram */}
            <div className="flex justify-center lg:justify-end order-1 lg:order-1">
                <Hologram 
                    isVisible={loaded} 
                    isSpeaking={isSpeaking} 
                    viewMode={viewMode}
                    imageUrl={currentRule?.imageUrl}
                    navigatorUrl={NAVIGATOR_AVATAR_URL}
                />
            </div>

            {/* Right: Text Terminal */}
            <div className="h-full flex flex-col justify-center order-2 lg:order-2">
                <Terminal 
                    text={displayText} 
                    answerText={answerText} 
                    onConsult={consultNavigator}
                    isThinking={isThinking}
                    isSpeaking={isSpeaking}
                    canConsult={activeRuleId !== null}
                />
            </div>
        </div>

      </main>

      {/* Footer Controls */}
      <footer className="w-full border-t border-mothership-blue/20 bg-black/40 backdrop-blur-md z-50">
        <div className="max-w-7xl mx-auto">
            <ControlDeck onRuleSelect={handleRuleSelect} activeId={activeRuleId} />
        </div>
      </footer>

    </div>
  );
};

export default App;
