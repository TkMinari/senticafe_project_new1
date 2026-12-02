import { useState } from 'react';
import StarRating from '../shared/StarRating.jsx';
import SentimentBadge from '../shared/SentimentBadge.jsx';

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const day = 24 * 60 * 60 * 1000;
  if (diff < 60 * 60 * 1000) return 'just now';
  if (diff < day) return `${Math.floor(diff / (60 * 60 * 1000))}h ago`;
  const days = Math.floor(diff / day);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function ReviewCard({ review, showItemName, onClick }) {
  const [expanded, setExpanded] = useState(false);
  const mainText = review.text || review.serviceText || '';
  const isLongText = mainText.length > 180 || Boolean(review.text && review.serviceText);
  const displayText = expanded || mainText.length <= 180
    ? mainText
    : `${mainText.slice(0, 180)}...`;

  function handleToggle() {
    if (onClick) onClick(review.id);
    setExpanded((prev) => !prev);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleToggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleToggle();
        }
      }}
      className="ticket group relative w-full cursor-pointer animate-[var(--animate-fade)] rounded-xl p-5 pt-6 text-left shadow-[0_6px_20px_-16px_rgba(43,27,18,0.5)] transition-all hover:-translate-y-1 hover:border-[var(--color-amber-500)] hover:shadow-[0_14px_28px_-16px_rgba(43,27,18,0.45)] focus:outline-none focus:ring-2 focus:ring-[var(--color-amber-500)]/60"
    >
      <div className="ticket-notch -left-2" />
      <div className="ticket-notch -right-2" />

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-[var(--font-display)] text-base font-semibold text-[var(--color-espresso-900)]">
            {review.name}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <StarRating value={review.rating} size={13} />
            <span className="font-[var(--font-mono)] text-[11px] text-[var(--color-espresso-300)]">
              {timeAgo(review.createdAt)}
            </span>
          </div>
        </div>
        <SentimentBadge sentiment={review.sentiment} score={review.score} />
      </div>

      {showItemName && (
        <p className="mt-2 font-[var(--font-mono)] text-[11px] uppercase tracking-wide text-[var(--color-amber-600)]">
          {review.itemName}
        </p>
      )}

      <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-espresso-700)]">
        {displayText}
      </p>

      {isLongText && (
        <span className="mt-2 inline-block font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-amber-600)]">
          {expanded ? 'Hide details' : 'Read more'}
        </span>
      )}

      {review.text && review.serviceText && (
        <div className={`mt-3 overflow-hidden rounded-md border border-dashed border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] p-2.5 transition-all ${expanded ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'} `}>
          <p className="mb-1 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]">
            Service feedback
          </p>
          <p className="text-sm leading-relaxed text-[var(--color-espresso-700)]">
            {review.serviceText}
          </p>
        </div>
      )}

      {review.tags?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {review.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-[var(--color-cream-line)] bg-[var(--color-cream)] px-1.5 py-0.5 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
