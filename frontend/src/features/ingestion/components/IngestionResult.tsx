import type { UploadState } from '../types';

export default function IngestionResult({ state }: { state: UploadState }) {
  if (state.status !== 'success') {
    return null;
  }

  const resume = state.result?.resume || {};
  const createdAt = resume?.createdAt ? new Date(resume.createdAt).toLocaleString() : undefined;

  return (
    <div className="panel result-panel">
      <div className="label">Ingestion result</div>
      <h2>Resume ingestion completed</h2>
      <p className="page-copy">Your file has been ingested, embedded, and stored successfully.</p>

      <div className="result-grid">
        <div className="result-card success-card">
          <span className="result-title">Resume uploaded</span>
          <strong>{resume.fileName || state.fileName || 'Unknown file'}</strong>
        </div>
        <div className="result-card success-card">
          <span className="result-title">Embedding generated</span>
          <strong>{resume.embeddingDimension ? `${resume.embeddingDimension} dimensions` : 'Completed'}</strong>
        </div>
        <div className="result-card success-card">
          <span className="result-title">Stored in MongoDB</span>
          <strong>{resume._id ? 'Saved' : 'Completed'}</strong>
        </div>
      </div>

      <div className="result-details">
        <div className="result-detail-row">
          <span>ID</span>
          <strong>{resume._id ?? 'Not available'}</strong>
        </div>
        <div className="result-detail-row">
          <span>Status</span>
          <strong>Vector search ready</strong>
        </div>
        {createdAt && (
          <div className="result-detail-row">
            <span>Stored at</span>
            <strong>{createdAt}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
