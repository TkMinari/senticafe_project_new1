import { useMemo, useState } from 'react';
import ReviewCard from '../customer/ReviewCard.jsx';
import { useReviews } from '../../context/ReviewsContext.jsx';
import { CATEGORIES, MENU_ITEMS, menuItemName } from '../../data/menuData.js';
import SectionIntro from './SectionIntro.jsx';

const ITEM_LOOKUP = Object.fromEntries(MENU_ITEMS.map((i) => [i.id, i]));

function Select({ value, onChange, options, label }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-wide text-[var(--color-espresso-500)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3 text-sm text-[var(--color-espresso-900)] outline-none transition-shadow focus:border-[var(--color-amber-500)] focus:ring-4 focus:ring-[var(--color-amber-100)]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export default function AllReviewsTab({ weekFilter, onClearWeek }) {
  const { reviews } = useReviews();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sentiment, setSentiment] = useState('All');
  const [minRating, setMinRating] = useState('All');
  const [selectedReviewId, setSelectedReviewId] = useState(null);

  const enriched = useMemo(
    () => reviews.map((r) => ({ ...r, itemName: menuItemName(r.itemId), itemCategory: ITEM_LOOKUP[r.itemId]?.category })),
    [reviews]
  );

  const filtered = useMemo(() => {
    return enriched
      .filter((r) => (category === 'All' ? true : r.itemCategory === category))
      .filter((r) => (sentiment === 'All' ? true : r.sentiment === sentiment))
      .filter((r) => (minRating === 'All' ? true : r.rating >= Number(minRating)))
      .filter((r) => !weekFilter || (r.createdAt >= weekFilter.start && r.createdAt < weekFilter.end))
      .filter((r) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          r.text.toLowerCase().includes(q) ||
          (r.serviceText || '').toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.itemName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [enriched, search, category, sentiment, minRating, weekFilter]);

  const selectedReview = filtered.find((r) => r.id === selectedReviewId) || null;

  return (
    <div>
      <SectionIntro
        eyebrow="Guest voice"
        title="All reviews"
        description="Read what guests are saying and filter feedback by item, rating, or sentiment."
        aside={
          <div className="rounded-xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-4 py-3 shadow-sm">
            <p className="font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">
              Showing
            </p>
            <p className="mt-0.5 font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)]">
              {filtered.length}
              <span className="ml-1 font-[var(--font-body)] text-xs font-normal text-[var(--color-espresso-500)]">
                of {reviews.length}
              </span>
            </p>
          </div>
        }
      />

      <section className="mb-6 rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-5 shadow-[0_8px_24px_-18px_rgba(43,27,18,0.4)] sm:p-6">
        <div className="mb-4">
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-espresso-900)]">
            Find a review
          </h2>
          <p className="mt-1 text-xs text-[var(--color-espresso-500)]">
            Search feedback or narrow the list with filters.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(130px,180px))]">
          <label className="flex flex-col gap-1.5">
            <span className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-wide text-[var(--color-espresso-500)]">
              Search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Reviewer, item, or keyword..."
              className="min-h-11 rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3.5 text-sm text-[var(--color-espresso-900)] outline-none transition-shadow placeholder:text-[var(--color-espresso-300)] focus:border-[var(--color-amber-500)] focus:ring-4 focus:ring-[var(--color-amber-100)]"
            />
          </label>
          <Select
            label="Category"
            value={category}
            onChange={setCategory}
            options={[{ value: 'All', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          />
          <Select
            label="Sentiment"
            value={sentiment}
            onChange={setSentiment}
            options={['All', 'Positive', 'Neutral', 'Negative'].map((s) => ({ value: s, label: s === 'All' ? 'All sentiment' : s }))}
          />
          <Select
            label="Min rating"
            value={minRating}
            onChange={setMinRating}
            options={[{ value: 'All', label: 'Any rating' }, { value: '4', label: '4 stars & up' }, { value: '3', label: '3 stars & up' }, { value: '2', label: '2 stars & up' }]}
          />
        </div>
      </section>

      {weekFilter && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-amber-500)]/30 bg-[var(--color-amber-100)] px-4 py-3">
          <p className="text-sm text-[var(--color-espresso-700)]">
            Showing reviews from <span className="font-semibold">{weekFilter.rangeLabel}</span>
            <span className="ml-2 font-[var(--font-mono)] text-xs text-[var(--color-espresso-500)]">
              {filtered.length} match{filtered.length === 1 ? '' : 'es'}
            </span>
          </p>
          <button
            type="button"
            onClick={onClearWeek}
            className="rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3 py-1.5 font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-wide text-[var(--color-espresso-700)] transition-colors hover:bg-white"
          >
            Clear week
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filtered.map((r) => (
          <ReviewCard key={r.id} review={r} showItemName onClick={(id) => setSelectedReviewId(id)} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-amber-100)] text-[var(--color-amber-600)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4m-8-5h6" />
              </svg>
            </span>
            <h2 className="mt-4 font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)]">
              No matching reviews
            </h2>
            <p className="mt-1 text-sm text-[var(--color-espresso-500)]">
              Try changing your search or clearing one of the filters.
            </p>
          </div>
        )}
      </div>

      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-espresso-950)]/50 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="Review details" className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedReviewId(null)}
              className="absolute right-5 top-5 rounded-full border border-[var(--color-cream-line)] px-3 py-1.5 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-600)] transition-colors hover:bg-white"
            >
              Close
            </button>

            <div className="pr-12">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-[var(--font-display)] text-[28px] font-medium text-[var(--color-espresso-900)]">{selectedReview.name}</p>
                  <p className="mt-1 font-[var(--font-mono)] text-[11px] uppercase tracking-wide text-[var(--color-amber-600)]">
                    {selectedReview.itemName}
                  </p>
                </div>
                <span className="rounded-full border border-[var(--color-cream-line)] bg-[var(--color-cream)] px-2.5 py-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-600)]">
                  {selectedReview.sentiment}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="mb-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">Food feedback</p>
                  <p className="text-sm leading-relaxed text-[var(--color-espresso-700)]">{selectedReview.text}</p>
                </div>

                {selectedReview.serviceText && (
                  <div>
                    <p className="mb-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">Service feedback</p>
                    <p className="text-sm leading-relaxed text-[var(--color-espresso-700)]">{selectedReview.serviceText}</p>
                  </div>
                )}

                {selectedReview.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedReview.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[var(--color-cream-line)] bg-[var(--color-cream)] px-2 py-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
