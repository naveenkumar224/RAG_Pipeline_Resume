import type { DragEvent } from 'react';

type UploadDropzoneProps = {
  dragging: boolean;
  onDrop: (file: File) => void;
  onOpenFileDialog: () => void;
  onDragStateChange: (dragging: boolean) => void;
};

export default function UploadDropzone({ dragging, onDrop, onOpenFileDialog, onDragStateChange }: UploadDropzoneProps) {
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    onDragStateChange(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onDrop(file);
    }
  };

  return (
    <div
      className={`dropzone ${dragging ? 'dragging' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        onDragStateChange(true);
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        onDragStateChange(true);
      }}
      onDragLeave={() => onDragStateChange(false)}
      onDrop={handleDrop}
      onClick={onOpenFileDialog}
    >
      <div>
        <strong>Drag and drop a file here</strong>
        <p>or click to choose a file from your computer.</p>
        <p>Only supported file types (PDF, DOCX), max 5MB.</p>
      </div>
    </div>
  );
}
