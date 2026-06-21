import { useMemo, useRef } from 'react';
import ResumeUploadCard from '../components/ResumeUploadCard';
import IngestionProgress from '../components/IngestionProgress';
import IngestionResult from '../components/IngestionResult';
import IngestionValidationSummary from '../components/IngestionValidationSummary';
import { validateFile } from '../services/ingestionService';
import uploadFile from '../services/ingestionApi';
import { useIngestionStore } from '../stores/ingestionStore';

const PHASE_STEPS = [
  'Resume Upload',
  'File Processing',
  'Resume Parsing',
  'Embedding Generation',
  'MongoDB ingestion',
  'Completed',
];

export default function ResumeIngestionPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastFileRef = useRef<File | null>(null);
  const { state, dispatch } = useIngestionStore();

  const activeStep = useMemo(() => {
    if (state.status === 'idle') return 0;
    if (state.status === 'uploading') return 1;
    return state.status === 'success' ? PHASE_STEPS.length - 1 : 0;
  }, [state.status]);

  const resetUpload = () => {
    lastFileRef.current = null;
    dispatch({ type: 'reset' });
  };

  const handleFile = (file: File) => {
    lastFileRef.current = file;
    const validation = validateFile(file);
    if (!validation.valid) {
      dispatch({ type: 'setError', payload: validation.message || 'Invalid file.' });
      return;
    }

    dispatch({ type: 'setResult', payload: {} });
    dispatch({ type: 'setFile', payload: { fileName: file.name, fileSize: file.size } });
    dispatch({ type: 'setStatus', payload: { status: 'uploading', message: 'Validating and uploading file…' } });

    uploadFile(file, (progress) => {
      dispatch({ type: 'setProgress', payload: progress });
      dispatch({ type: 'setStatus', payload: { status: 'uploading', message: progress === 100 ? 'File upload complete. Waiting for ingestion...' : 'Uploading file…' } });
    })
      .then((res) => {
        dispatch({ type: 'setProgress', payload: 100 });
        dispatch({ type: 'setResult', payload: res || {} });
        dispatch({ type: 'setStatus', payload: { status: 'success', message: res?.message || 'Resume uploaded successfully. Vector search ready.' } });
      })
      .catch((err) => {
        dispatch({ type: 'setError', payload: err?.message || 'Upload failed.' });
      });
  };

  const handleRetry = () => {
    if (lastFileRef.current) {
      handleFile(lastFileRef.current);
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="page-card">
      <h1 className="page-headline">Resume ingestion flow</h1>
      <p className="page-copy">
        Upload a file (PDF or DOCX), validate it, and see the ingestion progress.
      </p>

      <div className="grid-2">
        <ResumeUploadCard
          state={state}
          fileInputRef={fileInputRef}
          dragging={state.dragging}
          onDrop={handleFile}
          onOpenFileDialog={openFileDialog}
          onDragStateChange={(isDragging) => dispatch({ type: 'setDragging', payload: isDragging })}
          onRetry={handleRetry}
          onReset={resetUpload}
        />

        <IngestionProgress state={state} />
      </div>

      <IngestionResult state={state} />
      <IngestionValidationSummary state={state} />
    </div>
  );
}
