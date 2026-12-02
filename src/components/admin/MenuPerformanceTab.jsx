import CategoryIcon from '../shared/CategoryIcon.jsx';
import StarRating from '../shared/StarRating.jsx';
import { useReviews } from '../../context/ReviewsContext.jsx';
import { CATEGORIES, MENU_ITEMS } from '../../data/menuData.js';
import { itemStats } from '../../lib/stats.js';
import SectionIntro from './SectionIntro.jsx';

function SentimentBar({ breakdown, count }) {
  if (count === 0) {
    return <div className="h-2 w-full rounded-full bg-[var(--color-cream-line)]" />;
  }
  const pos = (breakdown.Positive / count) * 100;
  const neu = (breakdown.Neutral / count) * 100;
  const neg = (breakdown.Negative / count) * 100;
  return (
    <div
      role="img"
      aria-label={`Sentiment: ${Math.round(pos)}% positive, ${Math.round(neu)}% neutral, ${Math.round(neg)}% negative`}
      className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-cream-line)]"
    >
      <div style={{ width: `${pos}%`, background: 'var(--color-olive-500)' }} title={`Positive ${Math.round(pos)}%`} />
      <div style={{ width: `${neu}%`, background: 'var(--color-amber-500)' }} title={`Neutral ${Math.round(neu)}%`} />
      <div style={{ width: `${neg}%`, background: 'var(--color-rust-500)' }} title={`Negative ${Math.round(neg)}%`} />
    </div>
  );
}

function ItemRow({ item }) {
  const { reviews } = useReviews();
  const { count, avgRating, breakdown } = itemStats(reviews, item.id);

  return (
    <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-4 shadow-[0_5px_18px_-14px_rgba(43,27,18,0.35)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-amber-400)] hover:shadow-[0_12px_24px_-16px_rgba(43,27,18,0.4)] sm:grid-cols-[minmax(0,1.3fr)_auto_auto_minmax(140px,190px)] sm:gap-5 sm:p-5">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-amber-100)] text-[var(--color-amber-600)]">
          <CategoryIcon category={item.category} size={20} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-[var(--font-display)] text-base font-semibold text-[var(--color-espresso-900)]">{item.name}</p>
          <p className="mt-0.5 font-[var(--font-mono)] text-[11px] text-[var(--color-espresso-500)]">₱{item.price}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:justify-end">
        <StarRating value={Math.round(avgRating)} size={14} />
        <span className="font-[var(--font-mono)] text-sm font-semibold text-[var(--color-espresso-700)]">
          {count ? avgRating.toFixed(1) : '—'}
        </span>
      </div>

      <span className="font-[var(--font-mono)] text-xs text-[var(--color-espresso-500)] sm:text-right">
        {count} review{count === 1 ? '' : 's'}
      </span>

      <div className="flex items-center gap-2.5">
        <SentimentBar breakdown={breakdown} count={count} />
        <span className="w-9 text-right font-[var(--font-mono)] text-[10px] text-[var(--color-espresso-500)]">
          {count ? `${Math.round((breakdown.Positive / count) * 100)}%` : '—'}
        </span>
      </div>
    </div>
  );
}

export default function MenuPerformanceTab() {
  const { reviews } = useReviews();
  const currentItemIds = new Set(MENU_ITEMS.map((item) => item.id));
  const unlistedReviews = reviews.filter((review) => !currentItemIds.has(review.itemId));
  const unlistedItemCount = new Set(unlistedReviews.map((review) => review.itemId)).size;

  return (
    <div className="space-y-7">
      <SectionIntro
        eyebrow="Menu insights"
        title="Menu performance"
        description="Compare guest ratings and sentiment across every item on the menu."
        aside={
          <div className="rounded-xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-4 py-3 shadow-sm">
            <p className="font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">
              Menu coverage
            </p>
            <p className="mt-0.5 font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)]">
              {MENU_ITEMS.length}
              <span className="ml-1 font-[var(--font-body)] text-xs font-normal text-[var(--color-espresso-500)]">items</span>
            </p>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-4 py-3 text-xs text-[var(--color-espresso-500)] shadow-sm">
        <span className="mr-1 font-medium text-[var(--color-espresso-700)]">Review sentiment</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[var(--color-olive-500)]" />Positive</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[var(--color-amber-500)]" />Neutral</span>
        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[var(--color-rust-500)]" />Negative</span>
        <span className="ml-auto font-[var(--font-mono)] text-[10px]">{reviews.length} reviews analyzed</span>
      </div>

      {unlistedReviews.length > 0 && (
        <p role="note" className="rounded-xl border border-[var(--color-amber-500)]/30 bg-[var(--color-amber-100)] px-4 py-3 text-sm text-[var(--color-espresso-700)]">
          {unlistedReviews.length} reviews refer to {unlistedItemCount} item IDs not on the current menu. They remain available in All Reviews but are excluded from these item comparisons.
        </p>
      )}

      <div className="space-y-8">
        {CATEGORIES.map((cat) => {
          const items = MENU_ITEMS.filter((item) => item.category === cat);
          return (
            <section key={cat}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)]">
                  {cat}
                </h2>
                <span className="rounded-full border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-3 py-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">
                  {items.length} items
                </span>
              </div>
              <div className="space-y-3">
                {items.map((item) => <ItemRow key={item.id} item={item} />)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
