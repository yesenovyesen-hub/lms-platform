interface ProgressBarProps {
  percent: number;
  label?: string;
  size?: 'sm' | 'lg';
  showValue?: boolean;
}

export function ProgressBar({
  percent,
  label,
  size = 'sm',
  showValue = true,
}: ProgressBarProps) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {(label || showValue) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.84rem',
            fontWeight: 600,
          }}
        >
          <span className="text-secondary">{label}</span>
          {showValue && (
            <span
              className="tabular"
              style={{
                color: safePercent === 100 ? 'var(--status-success)' : 'var(--accent-primary)',
                fontWeight: 800,
              }}
            >
              {safePercent}%
            </span>
          )}
        </div>
      )}
      <div
        className={`progress-track ${size === 'lg' ? 'lg' : ''}`}
        role="progressbar"
        aria-valuenow={safePercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Прогресс обучения'}
      >
        <div
          className={`progress-fill ${safePercent === 100 ? 'complete' : ''}`}
          style={{ width: `${safePercent}%` }}
        />
      </div>
    </div>
  );
}
