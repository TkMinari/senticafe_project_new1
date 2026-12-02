import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LEGACY_STORAGE_KEY = 'cafelino_reviews_v1';
const ReviewsContext = createContext(null);

async function requestReviews(path = '/api/reviews', options) {
  const response = await fetch(path, options);
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(`Review server returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(result.error || `Review server request failed (${response.status}).`);
  }

  return result;
}

function readLegacyReviews() {
  const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) return [];

  const reviews = JSON.parse(raw);
  if (!Array.isArray(reviews)) {
    throw new Error('Saved reviews could not be migrated because the local data is invalid.');
  }

  return reviews.filter((review) => review?.id?.startsWith('r-'));
}

async function loadSharedReviews(migrateLegacy) {
  let reviews = await requestReviews();
  if (!migrateLegacy) return reviews;

  const savedIds = new Set(reviews.map((review) => review.id));
  let migrated = false;

  for (const review of readLegacyReviews()) {
    if (savedIds.has(review.id)) continue;
    await requestReviews('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    });
    savedIds.add(review.id);
    migrated = true;
  }

  if (migrated) reviews = await requestReviews();
  return reviews;
}

export function ReviewsProvider({ children, manager = false }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(manager);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!manager) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    let busy = false;
    let legacyMigrationComplete = false;

    async function refresh() {
      if (busy) return;
      busy = true;

      try {
        const latest = await loadSharedReviews(!legacyMigrationComplete);
        legacyMigrationComplete = true;
        if (active) {
          setReviews(latest);
          setError('');
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'Could not load shared reviews.');
        }
      } finally {
        if (active) setLoading(false);
        busy = false;
      }
    }

    refresh();
    const intervalId = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [manager]);

  const addReview = useCallback(async (itemId, { name, rating, text, serviceText }) => {
    await requestReviews('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        itemId,
        name: name?.trim() || 'Anonymous',
        rating,
        text: text.trim(),
        serviceText: serviceText?.trim() || '',
        createdAt: Date.now(),
      }),
    });
  }, []);

  const value = useMemo(
    () => ({ reviews, addReview, loading, error }),
    [reviews, addReview, loading, error],
  );

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews() {
  const context = useContext(ReviewsContext);
  if (!context) throw new Error('useReviews must be used within ReviewsProvider');
  return context;
}
