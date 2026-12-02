const STYLES = {
  Positive: { bg: 'bg-[var(--color-olive-100)]', text: 'text-[var(--color-olive-600)]', dot: 'bg-[var(--color-olive-500)]' },
  Neutral: { bg: 'bg-[var(--color-amber-100)]', text: 'text-[var(--color-amber-600)]', dot: 'bg-[var(--color-amber-500)]' },
  Negative: { bg: 'bg-[var(--color-rust-100)]', text: 'text-[var(--color-rust-600)]', dot: 'bg-[var(--color-rust-500)]' },
};

export default function SentimentBadge({ sentiment, score, showScore = true }) {
  const s = STYLES[sentiment] || STYLES.Neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wide ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {sentiment}
      {showScore && typeof score === 'number' && (
        <span className="opacity-70">· {score}</span>
      )}
    </span>
  );
}
