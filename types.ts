export enum RestorationMode {
  FULL_RESTORE = 'FULL_RESTORE', // All-in-one: Repair + Colorize + Enhance
  COLORIZE = 'COLORIZE',
  DENOISE = 'DENOISE',
  REPAIR = 'REPAIR',
  ENHANCE = 'ENHANCE',
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
  success: boolean;
}

export interface ImageState {
  original: string | null; // Base64 string
  processed: string | null; // Base64 string
}