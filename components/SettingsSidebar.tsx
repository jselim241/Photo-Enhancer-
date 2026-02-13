
import React from 'react';
import { EnhancementMode, EnhancementSettings } from '../types';

interface SettingsSidebarProps {
  activeMode: EnhancementMode;
  setActiveMode: (mode: EnhancementMode) => void;
  settings: EnhancementSettings;
  updateSetting: (key: keyof EnhancementSettings, value: number) => void;
  isProcessing: boolean;
  onEnhance: () => void;
}

const MODES = Object.values(EnhancementMode);

export const SettingsSidebar: React.FC<SettingsSidebarProps> = ({
  activeMode,
  setActiveMode,
  settings,
  updateSetting,
  isProcessing,
  onEnhance
}) => {
  return (
    <div className="flex flex-col gap-8 w-full lg:w-80 h-full overflow-y-auto pr-2 pb-10">
      <section>
        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 block">
          Enhancement Mode
        </label>
        <div className="grid grid-cols-2 gap-2">
          {MODES.map((mode) => (
            <button
              key={mode}
              onClick={() => setActiveMode(mode)}
              disabled={isProcessing}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                activeMode === mode
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20'
                  : 'bg-white/5 border-white/10 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest block">
          Precision Controls
        </label>
        
        <Slider 
          label="Lighting Intensity" 
          value={settings.lighting} 
          onChange={(v) => updateSetting('lighting', v)} 
        />
        <Slider 
          label="Ultra Sharpness" 
          value={settings.sharpness} 
          onChange={(v) => updateSetting('sharpness', v)} 
        />
        <Slider 
          label="Color Grade" 
          value={settings.colorGrade} 
          onChange={(v) => updateSetting('colorGrade', v)} 
        />
        <Slider 
          label="HDR Boost" 
          value={settings.hdrBoost} 
          onChange={(v) => updateSetting('hdrBoost', v)} 
        />
        <Slider 
          label="Noise Reduction" 
          value={settings.noiseReduction} 
          onChange={(v) => updateSetting('noiseReduction', v)} 
        />
        
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            <span>Color Tone</span>
            <span>{settings.tone > 0 ? 'Warm' : settings.tone < 0 ? 'Cool' : 'Neutral'}</span>
          </div>
          <input
            type="range"
            min="-50"
            max="50"
            value={settings.tone}
            onChange={(e) => updateSetting('tone', parseInt(e.target.value))}
            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </section>

      <button
        onClick={onEnhance}
        disabled={isProcessing}
        className="mt-4 w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-bold shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        {isProcessing ? (
          <>
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            Processing...
          </>
        ) : (
          <>
            <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Enhance with AI
          </>
        )}
      </button>
    </div>
  );
};

const Slider: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
  <div className="space-y-2">
    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
      <span>{label}</span>
      <span>{value}%</span>
    </div>
    <input
      type="range"
      min="0"
      max="100"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
    />
  </div>
);
