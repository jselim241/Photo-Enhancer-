
import React, { useState, useEffect, useCallback } from 'react';
import { 
  EnhancementMode, 
  EnhancementSettings, 
  AppState, 
  EnhancedImage 
} from './types';
import { 
  INITIAL_SETTINGS, 
  STATUS_MESSAGES, 
  MAX_HISTORY_ITEMS 
} from './constants';
import { SettingsSidebar } from './components/SettingsSidebar';
import { ComparisonSlider } from './components/ComparisonSlider';
import { HistoryPanel } from './components/HistoryPanel';
import { enhanceImageWithAI, editImageWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    originalImage: null,
    enhancedImage: null,
    isProcessing: false,
    activeMode: EnhancementMode.AUTO,
    settings: INITIAL_SETTINGS,
    history: [],
    statusMessage: '',
  });

  const [prompt, setPrompt] = useState('');

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lumix_history');
    if (saved) {
      try {
        setState(prev => ({ ...prev, history: JSON.parse(saved) }));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setState(prev => ({
          ...prev,
          originalImage: event.target?.result as string,
          enhancedImage: null,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const saveToHistory = (result: string, mode: string) => {
    const newItem: EnhancedImage = {
      id: Date.now().toString(),
      originalUrl: state.originalImage!,
      enhancedUrl: result,
      mode: mode as EnhancementMode,
      timestamp: Date.now(),
      settings: { ...state.settings }
    };

    const newHistory = [newItem, ...state.history].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem('lumix_history', JSON.stringify(newHistory));
    
    setState(prev => ({
      ...prev,
      enhancedImage: result,
      isProcessing: false,
      history: newHistory,
    }));
  };

  const handleEnhance = async () => {
    if (!state.originalImage || state.isProcessing) return;

    setState(prev => ({ 
      ...prev, 
      isProcessing: true, 
      statusMessage: STATUS_MESSAGES[0] 
    }));

    let messageIdx = 1;
    const interval = setInterval(() => {
      setState(prev => ({ 
        ...prev, 
        statusMessage: STATUS_MESSAGES[messageIdx % STATUS_MESSAGES.length] 
      }));
      messageIdx++;
    }, 2500);

    try {
      const result = await enhanceImageWithAI(
        state.originalImage,
        state.activeMode,
        state.settings,
        (msg) => setState(prev => ({ ...prev, statusMessage: msg }))
      );
      saveToHistory(result, state.activeMode);
    } catch (err: any) {
      alert("Enhancement failed: " + (err.message || "Unknown error"));
      setState(prev => ({ ...prev, isProcessing: false }));
    } finally {
      clearInterval(interval);
    }
  };

  const handlePromptEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!state.originalImage || !prompt.trim() || state.isProcessing) return;

    setState(prev => ({ 
      ...prev, 
      isProcessing: true, 
      statusMessage: `AI is visualizing: "${prompt}"...` 
    }));

    try {
      const result = await editImageWithAI(
        state.originalImage,
        prompt,
        (msg) => setState(prev => ({ ...prev, statusMessage: msg }))
      );
      saveToHistory(result, "Prompt Edit");
      setPrompt('');
    } catch (err: any) {
      alert("Creative edit failed: " + (err.message || "Unknown error"));
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const handleDownload = () => {
    if (!state.enhancedImage) return;
    const link = document.createElement('a');
    link.href = state.enhancedImage;
    link.download = `lumix-enhanced-${Date.now()}.png`;
    link.click();
  };

  const updateSetting = (key: keyof EnhancementSettings, value: number) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
  };

  const clearHistory = () => {
    localStorage.removeItem('lumix_history');
    setState(prev => ({ ...prev, history: [] }));
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center p-4 md:p-8 max-w-7xl mx-auto selection:bg-blue-500/30 overflow-x-hidden">
      {/* Dynamic Background Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[150px] rounded-full"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-purple-600/5 blur-[100px] rounded-full"></div>
      </div>

      {/* Header */}
      <header className="w-full flex justify-between items-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-200 to-zinc-500">
              LUMIX<span className="text-blue-500">AI</span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] leading-none mt-1">Professional Photo Suite</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <nav className="flex gap-4">
            <a href="#" className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors">Pricing</a>
            <a href="#" className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors">Presets</a>
            <a href="#" className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors">Studio API</a>
          </nav>
          <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-full text-xs font-bold hover:bg-white/10 hover:border-blue-500/30 transition-all">
            Join the Club
          </button>
        </div>
      </header>

      {/* Main UI */}
      {!state.originalImage ? (
        <div className="flex-1 w-full flex flex-col items-center justify-center text-center max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="relative mb-8 group">
             <div className="absolute -inset-4 bg-blue-600/30 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
             <label className="cursor-pointer block w-32 h-32 md:w-48 md:h-48 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-500 overflow-hidden glass relative">
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="flex flex-col items-center gap-2">
                   <svg className="w-10 h-10 text-zinc-600 group-hover:text-blue-400 transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                   </svg>
                   <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest group-hover:text-zinc-300">Upload Photo</span>
                </div>
             </label>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-6 leading-tight tracking-tight">
             Transform images to <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-indigo-600">Premium Studio Quality</span>
          </h2>
          <p className="text-zinc-500 text-lg mb-10 max-w-md mx-auto leading-relaxed">
             AI-powered enhancement that restores detail, applies cinematic grading, and supports custom text-based creative editing.
          </p>
          <div className="flex gap-4">
            <div className="px-4 py-2 glass rounded-full flex items-center gap-2 text-[10px] font-bold text-zinc-400 border-white/5">
               <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
               AI ENGINE v2.5
            </div>
            <div className="px-4 py-2 glass rounded-full flex items-center gap-2 text-[10px] font-bold text-zinc-400 border-white/5">
               PROMPT EDITING ACTIVE
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full flex flex-col lg:flex-row gap-8 items-start animate-in fade-in zoom-in-95 duration-500">
          {/* Workspace */}
          <div className="flex-1 w-full space-y-6">
            <div className="relative group">
              {state.enhancedImage ? (
                <ComparisonSlider before={state.originalImage} after={state.enhancedImage} />
              ) : (
                <div className="relative glass rounded-2xl overflow-hidden shadow-2xl border-white/10">
                  <img src={state.originalImage} alt="Original" className="w-full aspect-[4/3] object-cover opacity-60 transition-opacity group-hover:opacity-80 duration-700" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm opacity-100 transition-opacity">
                    {state.isProcessing ? (
                      <div className="flex flex-col items-center gap-6 max-w-xs px-6">
                        <div className="relative w-20 h-20">
                           <div className="absolute inset-0 border-4 border-white/5 rounded-full"></div>
                           <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
                           <div className="absolute inset-4 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
                        </div>
                        <div className="space-y-2 text-center">
                          <p className="text-lg font-bold text-white tracking-tight">{state.statusMessage}</p>
                          <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                             <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 animate-progress"></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 mb-2">
                           <svg className="w-8 h-8 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                           </svg>
                        </div>
                        <p className="text-zinc-300 font-bold uppercase tracking-widest text-xs">Ready for AI Processing</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Prompt Bar */}
            <form onSubmit={handlePromptEdit} className="w-full">
              <div className="relative group/input">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 blur opacity-0 group-hover/input:opacity-100 transition duration-500 rounded-2xl"></div>
                <div className="relative flex items-center glass rounded-2xl border-white/10 overflow-hidden pr-2">
                  <div className="pl-4 flex items-center justify-center text-zinc-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </div>
                  <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe custom edits (e.g. 'Add a vintage film look' or 'Make it sunset')"
                    disabled={state.isProcessing}
                    className="flex-1 bg-transparent border-none py-5 px-4 text-sm font-medium text-white placeholder-zinc-500 focus:outline-none focus:ring-0"
                  />
                  <button
                    type="submit"
                    disabled={!prompt.trim() || state.isProcessing}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-30 disabled:grayscale active:scale-95 shadow-lg shadow-blue-900/40"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </form>
            
            <div className="flex items-center justify-between px-2">
              <button 
                onClick={() => setState(prev => ({ ...prev, originalImage: null, enhancedImage: null }))}
                className="flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-white transition-colors uppercase tracking-widest"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
                </svg>
                Upload New
              </button>
              
              {state.enhancedImage && (
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-6 py-2.5 bg-zinc-100 text-zinc-950 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl active:scale-95 border border-white/20"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export High-Res
                </button>
              )}
            </div>
          </div>

          {/* Controls */}
          <SettingsSidebar 
            activeMode={state.activeMode}
            setActiveMode={(mode) => setState(prev => ({ ...prev, activeMode: mode }))}
            settings={state.settings}
            updateSetting={updateSetting}
            isProcessing={state.isProcessing}
            onEnhance={handleEnhance}
          />
        </div>
      )}

      {/* History */}
      <HistoryPanel 
        history={state.history} 
        onSelect={(item) => setState(prev => ({ 
          ...prev, 
          originalImage: item.originalUrl, 
          enhancedImage: item.enhancedUrl,
          activeMode: item.mode,
          settings: item.settings
        }))}
        onClear={clearHistory}
      />

      {/* Footer */}
      <footer className="mt-20 py-10 w-full border-t border-white/5 text-center">
        <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-[0.3em]">
          Powered by Gemini 2.5 Flash Engine &bull; Built for Professionals
        </p>
      </footer>

      <style>{`
        @keyframes progress {
          0% { width: 0%; opacity: 0.5; }
          50% { width: 70%; opacity: 1; }
          100% { width: 100%; opacity: 0.5; }
        }
        .animate-progress {
          animation: progress 5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;
