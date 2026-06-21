type UploadButtonProps = {
  disabled?: boolean;
  onClick: () => void;
  label?: string;
};

export default function UploadButton({ disabled, onClick, label = 'Select resume' }: UploadButtonProps) {
  return (
    <button type="button" className="primary" onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
