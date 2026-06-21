export type IngestionStatus = 'idle' | 'validating' | 'uploading' | 'success' | 'error';

export interface UploadState {
  fileName: string;
  fileSize: number;
  progress: number;
  status: IngestionStatus;
  message?: string;
  result?: Record<string, any>;
}
