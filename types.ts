
export enum EnhancementMode {
  AUTO = 'Auto Pro',
  PORTRAIT = 'Portrait Master',
  LANDSCAPE = 'Landscape Pro',
  NIGHT = 'Night Boost',
  CINEMATIC = 'Cinematic Film',
  SKIN = 'Skin Retouch',
  SOCIAL = 'Social Ready',
  UHD = '4K Upscale'
}

export interface EnhancementSettings {
  lighting: number;
  sharpness: number;
  colorGrade: number;
  noiseReduction: number;
  hdrBoost: number;
  tone: number; // -50 to 50 (Cool to Warm)
}

export interface EnhancedImage {
  id: string;
  originalUrl: string;
  enhancedUrl: string;
  mode: EnhancementMode;
  timestamp: number;
  settings: EnhancementSettings;
}

export interface AppState {
  originalImage: string | null;
  enhancedImage: string | null;
  isProcessing: boolean;
  activeMode: EnhancementMode;
  settings: EnhancementSettings;
  history: EnhancedImage[];
  statusMessage: string;
}
