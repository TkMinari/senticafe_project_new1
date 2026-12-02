import { useState } from 'react';

async function requestInsights() {
  const response = await fetch('/api/ai/insights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not generate AI insights.');
  return result;
}

export default function AiInsightsPanel() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generateInsights() {
    setLoading(true);
    setError('');
    try {
      setInsights(await requestInsights());
    } catch (requestError) {
      setError(requestError.message || 'Could not generate AI insights.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--color-espresso-700)] bg-[var(--color-espresso-900)] text-[var(--color-cream)] shadow-[0_18px_48px_-30px_rgba(28,17,9,0.8)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-olive-500)]/20 text-[var(--color-olive-100)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" />
              <circle cx="12" cy="12" r="5" />
              <path d="m10 12 1.3 1.3L14.5 10" />
            </svg>
          </span>
          <div>
            <p className="font-[var(--font-mono)] text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-amber-400)]">
              {insights?.source === 'local' ? 'Local review analysis' : 'Gemini · AI analysis'}
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-xl font-semibold">
              Café intelligence
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--color-cream)]/65">
              Summarize feedback, spot recurring topics, and find menu opportunities.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={generateInsights}
          disabled={loading}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-amber-500)] px-4 py-2 text-xs font-bold text-[var(--color-espresso-950)] transition-colors hover:bg-[var(--color-amber-400)] disabled:cursor-wait disabled:opacity-60"
        >
          {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />}
          {loading ? 'Analyzing reviews…' : insights ? 'Refresh insights' : 'Generate insights'}
        </button>
      </div>

      <div className="p-5 sm:p-6">
        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-[var(--color-rust-500)]/40 bg-[var(--color-rust-500)]/10 px-4 py-3 text-sm text-[var(--color-rust-100)]">
            {error}
          </p>
        )}

        {insights ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="mb-1.5 font-[var(--font-mono)] text-[9px] uppercase tracking-[0.16em] text-[var(--color-amber-400)]">
                {insights.periodLabel} · {new Date(insights.periodStart).toLocaleDateString()} – {new Date(insights.periodEnd).toLocaleDateString()} · {insights.analyzedCount} reviews
              </p>
              <p className="text-sm leading-relaxed text-[var(--color-cream)]/90">{insights.summary}</p>
            </div>

            <div className="grid gap-4">
              <div>
                <h3 className="mb-2 font-[var(--font-mono)] text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]/60">
                  Recurring feedback
                </h3>
                {insights.trends.length ? (
                  <ul className="space-y-2">
                    {insights.trends.map((trend, index) => (
                      <li key={`${trend.topic}-${index}`} className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
                        <div className="mb-1 flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-[var(--color-cream)]">{trend.topic}</span>
                          <span className={`rounded-full px-2 py-0.5 font-[var(--font-mono)] text-[9px] uppercase ${
                            trend.sentiment === 'positive'
                              ? 'bg-[var(--color-olive-500)]/20 text-[var(--color-olive-100)]'
                              : trend.sentiment === 'negative'
                                ? 'bg-[var(--color-rust-500)]/20 text-[var(--color-rust-100)]'
                                : 'bg-[var(--color-amber-500)]/20 text-[var(--color-amber-100)]'
                          }`}>
                            {trend.sentiment}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--color-cream)]/65">{trend.signal}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-lg border border-white/10 p-3 text-xs text-[var(--color-cream)]/60">
                    Not enough repeated feedback to identify a trend yet.
                  </p>
                )}
              </div>
            </div>
            {insights.source !== 'local' && (
              <p className="text-[10px] leading-relaxed text-[var(--color-cream)]/45">
                AI suggestions may be inaccurate; verify them against the original reviews. Review text is processed by Google Gemini. Reviewer names and common contact details are excluded.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-[var(--color-cream)]/65">
            Generate Gemini insights when configured, or use built-in local analysis without an API key.
          </p>
        )}
      </div>
    </section>
  );
}
