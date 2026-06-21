import type { UploadState } from '../types';

const PHASE_STEPS = [
  'Resume Upload',
  'File Processing',
  'Resume Parsing',
  'Embedding Generation',
  'MongoDB ingestion',
  'Completed',
];

function getActiveStep(status: UploadState['status'], progress: number) {
  if (status === 'idle') return 0;
  if (status === 'success') return PHASE_STEPS.length - 1;
  if (status === 'error') return 0;

  if (progress <= 12) return 0;
  if (progress <= 30) return 1;
  if (progress <= 55) return 2;
  if (progress <= 80) return 3;
  if (progress < 100) return 4;
  return 5;
}

function getStepStatus(index: number, activeStep: number) {
  if (index < activeStep) return 'completed';
  if (index === activeStep) return 'active';
  return 'pending';
}

export default function IngestionProgress({ state }: { state: UploadState }) {
  const activeStep = getActiveStep(state.status, state.progress);

  const statusLabel = state.status === 'error' ? 'Upload failed' : PHASE_STEPS[activeStep];

  return (
    <div className="panel">
      <div className="label">Ingestion Progress</div>
      <div className="progress-summary">
        <span className="progress-summary-title">Current phase</span>
        <strong>{statusLabel}</strong>
        {state.status === 'uploading' && <span className="progress-summary-meta">{state.progress}%</span>}
      </div>

      <div className="stage-list">
        {PHASE_STEPS.map((step, index) => {
          const status = getStepStatus(index, activeStep);
          return (
            <div key={step} className={`stage-row ${status}`}>
              <div>
                <span className="stage-label">{step}</span>
              </div>
              <strong className="stage-badge">{status === 'completed' ? 'Done' : status === 'active' ? 'Current' : 'Pending'}</strong>
            </div>
          );
        })}
      </div>

      {state.status === 'error' && <div className="feedback error">{state.message}</div>}
      {state.status === 'success' && <div className="feedback success">{state.message}</div>}
      {state.status === 'idle' && <div className="feedback">Start by selecting a file to upload.</div>}
    </div>
  );
}
