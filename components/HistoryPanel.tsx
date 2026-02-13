
import React from 'react';
import { EnhancedImage } from '../types';

interface HistoryPanelProps {
  history: EnhancedImage[];
  onSelect: (item: EnhancedImage) => void;
  onClear: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) return null;

  return (
    <div className="mt-12 w-full max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Recent Enhancements
        </h2>
        <button 
          onClick={onClear}
          className="text-xs font-medium text-zinc-500 hover:text-red-400 transition-colors uppercase tracking-widest"
        >
          Clear History
        </button>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="group relative aspect-square rounded-xl overflow-hidden glass border-white/5 hover:border-blue-500/50 transition-all duration-300 hover:scale-[1.02] ring-0 hover:ring-2 ring-blue-500/20"
          >
            <img 
              src={item.enhancedUrl} 
              alt={item.mode} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">{item.mode}</span>
              <span className="text-[9px] text-zinc-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
