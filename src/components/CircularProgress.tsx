interface Props {
  value: number; // 0-100
  size?: number;
  stroke?: number;
  label?: string;
  sub?: string;
}

export function CircularProgress({ value, size = 180, stroke = 14, label, sub }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, value)) / 100) * c;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="cpg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="oklch(0.7 0.22 265)" />
            <stop offset="100%" stopColor="oklch(0.6 0.24 310)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeOpacity={0.1} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#cpg)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-4xl font-bold gradient-text">{Math.round(value)}%</div>
          {label && <div className="text-xs text-muted-foreground mt-1">{label}</div>}
          {sub && <div className="text-[10px] text-muted-foreground/70">{sub}</div>}
        </div>
      </div>
    </div>
  );
}
