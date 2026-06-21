import { UploadState } from '../types';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
];

export function validateFile(file: File): { valid: boolean; message?: string } {
  if (!file) {
    return { valid: false, message: 'Please select a file.' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, message: 'Only supported file types (PDF, DOCX) are allowed.' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, message: 'Maximum file size is 5MB.' };
  }

  return { valid: true };
}

export function createInitialState(): UploadState {
  return {
    fileName: '',
    fileSize: 0,
    progress: 0,
    status: 'idle',
    message: undefined,
  };
}

export function simulateUploadProgress(state: UploadState, onProgress: (progress: number) => void): void {
  const start = state.progress;
  let current = start;
  const interval = window.setInterval(() => {
    current += Math.floor(Math.random() * 12) + 8;
    if (current >= 100) {
      current = 100;
      window.clearInterval(interval);
    }
    onProgress(current);
  }, 200);
}
