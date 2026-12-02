import { useReviews } from '../../context/ReviewsContext.jsx';

export default function ReviewsStatus() {
  const { loading, error } = useReviews();

  if (error) {
    return (
      <div role="alert" className="bg-red-100 px-4 py-2 text-center text-sm text-red-800">
        Shared review server error: {error}
      </div>
    );
  }

  if (loading) {
    return (
      <div role="status" className="bg-[var(--color-cream-soft)] px-4 py-2 text-center text-sm text-[var(--color-espresso-500)]">
        Connecting to shared review server…
      </div>
    );
  }

  return null;
}
