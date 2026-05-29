interface UploadProgressBarProps {
  value: number;
}

export function UploadProgressBar({ value }: UploadProgressBarProps) {
  const safeValue = Math.min(Math.max(value, 0), 100);

  return (
    <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
      <div
        className="h-full rounded-full bg-amber-500 transition-all duration-300"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
