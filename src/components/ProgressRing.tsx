interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function ProgressRing({
  percent,
  size = 24,
  strokeWidth = 3,
  showLabel = false,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
      aria-hidden={!showLabel}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped === 100 ? 'var(--status-success)' : 'var(--accent-primary)'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 420ms var(--ease-out), stroke 240ms var(--ease-out)' }}
        />
      </svg>
      {showLabel && (
        <span
          className="tabular"
          style={{
            position: 'absolute',
            fontSize: size >= 64 ? '0.92rem' : '0.68rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
          }}
        >
          {clamped}%
        </span>
      )}
    </span>
  );
}
