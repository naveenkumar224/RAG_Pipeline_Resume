import type { UploadState } from '../types';

export default function IngestionValidationSummary({ state }: { state: UploadState }) {
  if (state.status !== 'success') {
    return null;
  }

  return (
    <div className="panel validation-panel">
      <div className="label">Final validation</div>
      <p className="page-copy">
        Your resume has been ingested successfully. These final checks confirm the file is ready for search and retrieval.
      </p>

      <div className="validation-list">
        <div className="validation-item success-item">
          <strong>✓</strong>
          <span>Upload validation passed</span>
        </div>
        <div className="validation-item success-item">
          <strong>✓</strong>
          <span>Ingestion pipeline completed</span>
        </div>
        <div className="validation-item success-item">
          <strong>✓</strong>
          <span>Embedding generated successfully</span>
        </div>
        <div className="validation-item success-item">
          <strong>✓</strong>
          <span>Stored in MongoDB</span>
        </div>
        <div className="validation-item success-item">
          <strong>✓</strong>
          <span>Resume is ready for vector search retrieval</span>
        </div>
      </div>
    </div>
  );
}
