type UploadProgressProps = {
  progress: number;
};

export default function UploadProgress({ progress }: UploadProgressProps) {
  return (
    <div>
      <div className="label">Upload progress</div>
      <div className="progress-bar-wrapper" aria-label="Upload progress">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="upload-row">
        <span>{progress}% complete</span>
        <strong>{progress === 100 ? 'Ready' : 'Uploading...'}</strong>
      </div>
    </div>
  );
}
