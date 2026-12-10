const LABELS: [string, string][] = [
  ["text", "Description"],
  ["image", "Photo"],
  ["category", "Category"],
  ["color", "Colour"],
  ["location", "Place"],
  ["time", "Timing"],
];

export default function ScoreBars({ breakdown }: { breakdown: Record<string, number | null> }) {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
      {LABELS.map(([k, label]) => {
        const v = breakdown[k];
        return (
          <div key={k}>
            <dt className="flex justify-between text-xs text-ink-soft">
              <span>{label}</span>
              <span className="font-semibold tabular-nums text-ink">{v === null || v === undefined ? "—" : `${Math.round(v * 100)}`}</span>
            </dt>
            <dd className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-deep">
              {v !== null && v !== undefined && <div className="h-full rounded-full bg-ink" style={{ width: `${Math.max(3, v * 100)}%` }} />}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ScoreRing({ value, size = 64 }: { value: number; size?: number }) {
  const pct = Math.round(value * 100);
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  const color = pct >= 70 ? "#0E9F6E" : pct >= 50 ? "#F5A524" : "#6B7894";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${pct}% match`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#E1E6EC" strokeWidth="6" fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" className="font-display" fontWeight={800} fontSize={size / 3.6} fill="#14213D">{pct}%</text>
    </svg>
  );
}
