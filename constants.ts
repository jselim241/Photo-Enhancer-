
import { EnhancementMode, EnhancementSettings } from './types';

export const INITIAL_SETTINGS: EnhancementSettings = {
  lighting: 70,
  sharpness: 60,
  colorGrade: 50,
  noiseReduction: 40,
  hdrBoost: 50,
  tone: 0,
};

export const STATUS_MESSAGES = [
  'Analyzing lighting and dynamic range...',
  'Detecting facial features and textures...',
  'Applying cinematic color mapping...',
  'Reducing luminance noise...',
  'Finalizing ultra-pro DSLR output...',
  'Reconstructing high-frequency details...',
];

export const MAX_HISTORY_ITEMS = 5;
