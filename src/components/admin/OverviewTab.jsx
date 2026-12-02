import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';
import { useReviews } from '../../context/ReviewsContext.jsx';
import { MENU_ITEMS } from '../../data/menuData.js';
import { overallStats, weeklySentimentTrend, qualityRadar, ratingByItem } from '../../lib/stats.js';
import CategoryIcon from '../shared/CategoryIcon.jsx';
import SectionIntro from './SectionIntro.jsx';
import AiInsightsPanel from './AiInsightsPanel.jsx';

function MetricIcon({ kind }) {
  const paths = {
    reviews: <><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8 9h8M8 12h5" /></>,
    rating: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
    positive: <path d="M20.8 8.8c0 5.1-8.8 10-8.8 10s-8.8-4.9-8.8-10a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z" />,
    attention: <><path d="M12 3 2.8 19h18.4L12 3Z" /><path d="M12 9v4m0 3h.01" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[kind]}
    </svg>
  );
}

function KpiCard({ label, value, sub, accent, icon }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-5 shadow-[0_12px_30px_-24px_rgba(43,27,18,0.55)] transition-all hover:-translate-y-1 hover:border-[var(--color-rust-100)] hover:shadow-[0_18px_34px_-22px_rgba(43,27,18,0.5)]">
      <div className="flex items-center justify-between gap-3">
        <p className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-espresso-500)]">
          {label}
        </p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/70" style={{ color: accent || 'var(--color-espresso-700)' }}>
          <MetricIcon kind={icon} />
        </span>
      </div>
      <p className="mt-3 font-[var(--font-display)] text-4xl font-semibold tracking-tight" style={{ color: accent || 'var(--color-espresso-900)' }}>
        {value}
      </p>
      {sub && <p className="mt-1.5 text-xs text-[var(--color-espresso-500)]">{sub}</p>}
      <div className="absolute inset-x-0 bottom-0 h-1 opacity-70" style={{ background: accent || 'var(--color-espresso-500)' }} />
    </div>
  );
}

function ChartCard({ title, description, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-5 shadow-[0_8px_24px_-18px_rgba(43,27,18,0.4)] sm:p-6 ${className}`}>
      <div className="mb-5">
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-espresso-900)]">
          {title}
        </h2>
        {description && <p className="mt-1 text-xs text-[var(--color-espresso-500)]">{description}</p>}
      </div>
      {children}
    </section>
  );
}

const tooltipStyle = {
  background: 'var(--color-espresso-900)',
  border: 'none',
  borderRadius: 8,
  color: 'var(--color-cream)',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
};

export default function OverviewTab({ onSelectWeek }) {
  const { reviews } = useReviews();
  const stats = overallStats(reviews);
  const trend = weeklySentimentTrend(reviews, 8);
  const hasTrendData = trend.some((week) => week.count > 0);
  const radar = qualityRadar(reviews);
  const byItem = ratingByItem(reviews, MENU_ITEMS).slice(0, 5);
  const strongestArea = radar
    .filter((area) => area.score !== null)
    .sort((a, b) => b.score - a.score)[0];
  const topicMentions = radar.reduce((total, area) => total + area.sampleSize, 0);

  return (
    <div className="space-y-7">
      <SectionIntro
        eyebrow="Your café, at a glance"
        title="Your overview"
        description="A clear picture of guest feedback, service quality, and the menu items people love."
      />

      <AiInsightsPanel />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon="reviews" label="Total Reviews" value={stats.count} sub={`${stats.thisWeek} received this week`} />
        <KpiCard icon="rating" label="Average Rating" value={stats.avgRating.toFixed(2)} sub="out of 5.00 stars" accent="var(--color-amber-600)" />
        <KpiCard icon="positive" label="Positive Sentiment" value={`${stats.positivePct}%`} sub={`${stats.positive} positive reviews`} accent="var(--color-olive-600)" />
        <KpiCard icon="attention" label="Needs Attention" value={stats.negative} sub="negative reviews to follow up" accent="var(--color-rust-600)" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <ChartCard
          title="Weekly Sentiment Trend"
          description="Live review sentiment by calendar week. Select a week to open its reviews."
          className="xl:col-span-3"
        >
          {hasTrendData ? (
            <>
              <ResponsiveContainer width="100%" height={290}>
                <AreaChart
                  data={trend}
                  margin={{ left: -20, right: 20 }}
                  onClick={(chartState) => {
                    const selectedWeek = chartState?.activePayload?.[0]?.payload;
                    if (selectedWeek) onSelectWeek(selectedWeek);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <defs>
                    <linearGradient id="posFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-olive-500)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-olive-500)" stopOpacity={0.03} />
                    </linearGradient>
                    <linearGradient id="neuFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-amber-500)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--color-amber-500)" stopOpacity={0.03} />
                    </linearGradient>
                    <linearGradient id="negFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-rust-500)" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="var(--color-rust-500)" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-cream-line)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    interval="preserveStartEnd"
                    minTickGap={8}
                    tick={{ fontFamily: 'var(--font-mono)', fontSize: 10, fill: 'var(--color-espresso-500)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontFamily: 'var(--font-mono)', fontSize: 11, fill: 'var(--color-espresso-500)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.rangeLabel || _label}
                    formatter={(value, name) => [`${value} reviews`, name]}
                  />
                  <Legend wrapperStyle={{ fontFamily: 'var(--font-mono)', fontSize: 11 }} />
                  <Area type="monotone" dataKey="Positive" stackId="1" stroke="var(--color-olive-500)" fill="url(#posFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Neutral" stackId="1" stroke="var(--color-amber-500)" fill="url(#neuFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Negative" stackId="1" stroke="var(--color-rust-500)" fill="url(#negFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-2 flex flex-wrap gap-2" aria-label="Open reviews by week">
                {trend.map((week) => (
                  <button
                    key={week.start}
                    type="button"
                    onClick={() => onSelectWeek(week)}
                    aria-label={`View ${week.rangeLabel}: ${week.count} reviews`}
                    title={`View reviews from ${week.rangeLabel}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-2.5 py-1.5 font-[var(--font-mono)] text-[10px] text-[var(--color-espresso-600)] transition-colors hover:border-[var(--color-amber-500)] hover:bg-[var(--color-amber-100)]"
                  >
                    <span>{week.label}</span>
                    <span className="font-semibold text-[var(--color-espresso-900)]">{week.count}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-[290px] items-center justify-center rounded-xl border border-dashed border-[var(--color-cream-line)] px-6 text-center">
              <p className="max-w-xs text-sm text-[var(--color-espresso-500)]">
                Weekly sentiment will appear here after reviews arrive. The chart uses the shared review feed.
              </p>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Quality Radar"
          description="Average sentiment for reviews that mention each experience area."
          className="xl:col-span-2"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-[var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-espresso-500)]">
              Guest sentiment score
            </span>
            <span className="rounded-full bg-[var(--color-amber-100)] px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-[var(--color-espresso-700)]">
              0–100
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radar} outerRadius="78%">
              <PolarGrid stroke="var(--color-cream-line)" />
              <PolarAngleAxis dataKey="topic" tick={{ fontFamily: 'var(--font-body)', fontSize: 12, fill: 'var(--color-espresso-700)' }} />
              <PolarRadiusAxis
                domain={[0, 100]}
                ticks={[0, 50, 100]}
                tick={{ fontFamily: 'var(--font-mono)', fontSize: 9, fill: 'var(--color-espresso-500)' }}
                axisLine={false}
              />
              <Radar
                dataKey="score"
                stroke="var(--color-amber-600)"
                fill="var(--color-amber-500)"
                fillOpacity={0.28}
                strokeWidth={2.5}
                dot={{ r: 3, fill: 'var(--color-amber-600)', strokeWidth: 0 }}
                activeDot={{ r: 5, fill: 'var(--color-amber-600)', stroke: 'var(--color-cream-soft)', strokeWidth: 2 }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value, _name, entry) => [
                  value === null ? 'No data' : `${value}/100`,
                  `${entry.payload.sampleSize} tagged reviews`,
                ]}
              />
            </RadarChart>
          </ResponsiveContainer>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-cream-line)] pt-3">
            {strongestArea ? (
              <p className="text-xs text-[var(--color-espresso-700)]">
                Strongest area: <span className="font-semibold">{strongestArea.topic}</span>
                <span className="ml-1 font-[var(--font-mono)] text-[var(--color-olive-600)]">{strongestArea.score}/100</span>
              </p>
            ) : (
              <p className="text-xs text-[var(--color-espresso-500)]">No tagged feedback yet.</p>
            )}
            <span className="font-[var(--font-mono)] text-[10px] text-[var(--color-espresso-500)]">
              {topicMentions} tagged mentions
            </span>
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="Top-rated menu items"
        description="Highest average ratings from menu items with customer feedback."
      >
        {byItem.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {byItem.map((item, index) => (
              <article
                key={item.id}
                aria-label={`${item.name}: ${item.avgRating.toFixed(2)} out of 5 from ${item.count} reviews`}
                className="rounded-2xl border border-[var(--color-cream-line)] bg-white/55 p-4 transition-colors hover:border-[var(--color-amber-400)] sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-[var(--font-mono)] text-xs font-semibold ${
                    index === 0
                      ? 'bg-[var(--color-amber-500)] text-[var(--color-espresso-950)]'
                      : 'bg-[var(--color-cream-line)] text-[var(--color-espresso-700)]'
                  }`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-amber-100)] text-[var(--color-amber-600)]">
                    <CategoryIcon category={item.category} size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-[var(--font-display)] text-base font-semibold text-[var(--color-espresso-900)]">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 font-[var(--font-mono)] text-[10px] text-[var(--color-espresso-500)]">
                      {item.count} review{item.count === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)]">
                      {item.avgRating.toFixed(1)}
                      <span className="ml-1 text-sm text-[var(--color-amber-600)]" aria-hidden="true">★</span>
                    </p>
                    <p className="font-[var(--font-mono)] text-[9px] text-[var(--color-espresso-500)]">out of 5</p>
                  </div>
                </div>
                <div
                  className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--color-cream-line)]"
                  role="img"
                  aria-label={`${Math.round((item.avgRating / 5) * 100)}% of the 5-star rating scale`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--color-amber-400)] to-[var(--color-olive-500)]"
                    style={{ width: `${(item.avgRating / 5) * 100}%` }}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--color-cream-line)] px-4 py-8 text-center text-sm text-[var(--color-espresso-500)]">
            Menu ratings will appear here once customers leave a review.
          </p>
        )}
      </ChartCard>
    </div>
  );
}
