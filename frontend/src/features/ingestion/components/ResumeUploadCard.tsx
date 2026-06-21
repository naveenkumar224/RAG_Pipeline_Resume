import type { RefObject } from 'react';
import UploadButton from './UploadButton';
import UploadDropzone from './UploadDropzone';
import UploadProgress from './UploadProgress';
import type { UploadState } from '../types';

type ResumeUploadCardProps = {
  state: UploadState;
  fileInputRef: RefObject<HTMLInputElement>;
  dragging: boolean;
  onDrop: (file: File) => void;
  onOpenFileDialog: () => void;
  onDragStateChange: (dragging: boolean) => void;
  onRetry?: () => void;
  onReset: () => void;
};

export default function ResumeUploadCard({
  state,
  fileInputRef,
  dragging,
  onDrop,
  onOpenFileDialog,
  onDragStateChange,
  onRetry,
  onReset,
}: ResumeUploadCardProps) {
  return (
    <div className="panel">
      <UploadDropzone
        dragging={dragging}
        onDrop={onDrop}
        onOpenFileDialog={onOpenFileDialog}
        onDragStateChange={onDragStateChange}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onDrop(file);
        }}
      />

      {state.status !== 'idle' && (
        <div className="upload-details">
          <div className="upload-row">
            <span>File</span>
            <strong>{state.fileName}</strong>
          </div>
          <div className="upload-row">
            <span>Size</span>
            <strong>{(state.fileSize / 1024).toFixed(1)} KB</strong>
          </div>
          <div className="upload-row">
            <span>Status</span>
            <strong>{state.status === 'uploading' ? 'Uploading' : state.status === 'success' ? 'Completed' : 'Failed'}</strong>
          </div>
          {state.message && (
            <div className={`feedback ${state.status === 'error' ? 'error' : state.status === 'success' ? 'success' : ''}`}>
              {state.message}
            </div>
          )}
        </div>
      )}

      {(state.status === 'uploading' || state.status === 'success') && (
        <UploadProgress progress={state.progress} />
      )}

      <div style={{ marginTop: '22px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <UploadButton onClick={onOpenFileDialog} disabled={state.status === 'uploading'} label="Choose a file" />
        {state.status === 'error' && onRetry && (
          <button type="button" className="secondary" onClick={onRetry}>
            Retry
          </button>
        )}
        <button type="button" className="primary" onClick={onReset} disabled={state.status === 'uploading'}>
          Reset
        </button>
      </div>
    </div>
  );
}
