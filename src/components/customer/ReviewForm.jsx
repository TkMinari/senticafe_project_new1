import { useMemo, useState } from 'react';
import StarRating from '../shared/StarRating.jsx';
import SentimentBadge from '../shared/SentimentBadge.jsx';
import { analyzeSentiment } from '../../lib/sentiment.js';

export default function ReviewForm({ itemId, onSubmit }) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [serviceText, setServiceText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const preview = useMemo(() => {
    const combinedText = [text, serviceText].filter(Boolean).join(' ');
    if (!combinedText.trim() && !rating) return null;
    return analyzeSentiment(combinedText, rating || 3);
  }, [text, serviceText, rating]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    if (rating === 0) {
      setError('Please choose a star rating.');
      return;
    }
    if (text.trim().length < 3 && serviceText.trim().length < 3) {
      setError('Tell us a little more about your experience or service.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({ name, rating, text, serviceText });
      setSubmitted(true);
      setTimeout(() => {
        setName('');
        setRating(0);
        setText('');
        setServiceText('');
        setSubmitted(false);
      }, 1800);
    } catch (submitError) {
      setError(submitError.message || 'Could not post your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="animate-[var(--animate-rise)] rounded-md border border-[var(--color-olive-500)]/30 bg-[var(--color-olive-100)] p-5 text-center">
        <p className="font-[var(--font-display)] text-lg text-[var(--color-olive-600)]">Salamat po!</p>
        <p className="mt-1 text-sm text-[var(--color-espresso-700)]">Your review was posted and analyzed instantly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-espresso-500)]">
            Name <span className="normal-case tracking-normal opacity-60">(optional)</span>
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anonymous"
            maxLength={40}
            className="h-10 w-full rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3 text-sm text-[var(--color-espresso-900)] outline-none placeholder:text-[var(--color-espresso-300)] focus:border-[var(--color-amber-500)] focus:ring-2 focus:ring-[var(--color-amber-100)]"
          />
        </div>

        <div className="sm:min-w-[180px]">
          <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-espresso-500)]">
            Your rating
          </label>
          <div className="flex h-10 items-center rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3">
            <StarRating value={rating} onChange={setRating} size={23} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-espresso-500)]">
            Food feedback
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Paano ang lasa o quality ng product?"
            maxLength={500}
            className="w-full resize-none rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3 py-2.5 text-sm leading-relaxed text-[var(--color-espresso-900)] outline-none placeholder:text-[var(--color-espresso-300)] focus:border-[var(--color-amber-500)] focus:ring-2 focus:ring-[var(--color-amber-100)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] uppercase tracking-[0.12em] text-[var(--color-espresso-500)]">
            Service feedback
          </label>
          <textarea
            value={serviceText}
            onChange={(e) => setServiceText(e.target.value)}
            rows={3}
            placeholder="Paano ang service, speed, at hospitality?"
            maxLength={500}
            className="w-full resize-none rounded-lg border border-[var(--color-cream-line)] bg-white/70 px-3 py-2.5 text-sm leading-relaxed text-[var(--color-espresso-900)] outline-none placeholder:text-[var(--color-espresso-300)] focus:border-[var(--color-amber-500)] focus:ring-2 focus:ring-[var(--color-amber-100)]"
          />
        </div>
      </div>

      {preview && (
        <div className={`space-y-2 rounded-md px-3 py-2 ${
          preview.conflict
            ? 'border border-[var(--color-amber-500)]/40 bg-[var(--color-amber-100)]'
            : 'bg-[var(--color-cream)]'
        }`}>
          <div className="flex items-center gap-2">
            <SentimentBadge sentiment={preview.sentiment} score={preview.score} />
          </div>
          {preview.conflict && (
            <p role="status" className="text-xs leading-relaxed text-[var(--color-espresso-700)]">
              Your comments sound {preview.commentSentiment.toLowerCase()}, but the selected rating is {rating} star{rating === 1 ? '' : 's'}. Please check before posting.
            </p>
          )}
        </div>
      )}

      {error && <p className="font-[var(--font-mono)] text-xs text-[var(--color-rust-600)]">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[var(--color-espresso-900)] py-3 font-[var(--font-body)] text-sm font-semibold text-[var(--color-cream-soft)] shadow-[0_8px_20px_-12px_rgba(43,27,18,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[var(--color-amber-600)] disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? 'Posting…' : 'Post review'}
      </button>
    </form>
  );
}
