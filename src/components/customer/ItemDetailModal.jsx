import { useEffect } from 'react';
import CategoryIcon from '../shared/CategoryIcon.jsx';
import ReviewForm from './ReviewForm.jsx';
import CafelinoMark from '../shared/CafelinoMark.jsx';
import { useReviews } from '../../context/ReviewsContext.jsx';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80';

export default function ItemDetailModal({ item, onClose }) {
  const { addReview } = useReviews();
  const imageSrc = item.image || FALLBACK_IMAGE;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-espresso-950)]/50 backdrop-blur-sm sm:items-center sm:p-6">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="animate-[var(--animate-rise)] relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/50 bg-[var(--color-cream)] shadow-[0_24px_80px_-24px_rgba(28,17,9,0.72)] sm:rounded-3xl">
        <div className="relative">
          <img
            src={imageSrc}
            alt={item.name}
            onError={(event) => {
              event.currentTarget.src = FALLBACK_IMAGE;
              event.currentTarget.onerror = null;
            }}
            className="h-44 w-full object-cover sm:h-52"
          />
          <span className="absolute bottom-4 right-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80 bg-[var(--color-cream-soft)]/95 shadow-xl">
            <CafelinoMark
              size={48}
              color="var(--color-espresso-900)"
            />
          </span>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-amber-300)] bg-[var(--color-amber-100)] text-[var(--color-amber-600)]">
              <CategoryIcon category={item.category} size={24} />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-espresso-900)] sm:text-2xl">
                {item.name}
              </h2>
              <p className="mt-1 max-w-md text-sm text-[var(--color-espresso-500)]">{item.description}</p>
              <div className="mt-2 flex items-center gap-3">
                {item.hotPrice && item.icedPrice ? (
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[var(--color-amber-600)]">
                    Hot ₱{item.hotPrice} · Iced ₱{item.icedPrice}
                  </span>
                ) : (
                  <span className="font-[var(--font-mono)] text-sm font-semibold text-[var(--color-amber-600)]">
                    ₱{item.price}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-cream-line)] bg-white/70 text-sm text-[var(--color-espresso-500)] transition-all hover:rotate-90 hover:border-[var(--color-espresso-300)]"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
          <section>
            <h3 className="mb-3 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[var(--color-espresso-500)]">
              Leave a review
            </h3>
            <ReviewForm itemId={item.id} onSubmit={(data) => addReview(item.id, data)} />
          </section>

        </div>
      </div>
    </div>
  );
}
