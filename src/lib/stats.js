export function reviewsForItem(reviews, itemId) {
  return reviews.filter((r) => r.itemId === itemId);
}

export function itemStats(reviews, itemId) {
  const list = reviewsForItem(reviews, itemId);
  const count = list.length;
  const avgRating = count ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
  const avgScore = count ? list.reduce((s, r) => s + r.score, 0) / count : 0;
  const breakdown = { Positive: 0, Neutral: 0, Negative: 0 };
  list.forEach((r) => { breakdown[r.sentiment] = (breakdown[r.sentiment] || 0) + 1; });
  return { count, avgRating, avgScore, breakdown, list };
}

export function overallStats(reviews, now = Date.now()) {
  const count = reviews.length;
  const avgRating = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  const positive = reviews.filter((r) => r.sentiment === 'Positive').length;
  const negative = reviews.filter((r) => r.sentiment === 'Negative').length;
  const neutral = count - positive - negative;
  const positivePct = count ? Math.round((positive / count) * 100) : 0;
  const weekStart = currentWeekStart(now);
  const thisWeek = reviews.filter((r) => r.createdAt >= weekStart && r.createdAt < weekStart + 7 * DAY).length;
  return { count, avgRating, positive, negative, neutral, positivePct, thisWeek };
}

const DAY = 24 * 60 * 60 * 1000;

function currentWeekStart(now) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date.getTime();
}

function weekRangeLabel(start, end) {
  const firstDay = new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const lastDay = new Date(end - DAY).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${firstDay} – ${lastDay}`;
}

export function weeklySentimentTrend(reviews, weeks = 8, now = Date.now()) {
  const currentStart = currentWeekStart(now);
  const buckets = [];
  for (let offset = weeks - 1; offset >= 0; offset--) {
    const start = currentStart - offset * 7 * DAY;
    const end = start + 7 * DAY;
    const inRange = reviews.filter((r) => r.createdAt >= start && r.createdAt < end);
    const count = inRange.length;
    const positive = inRange.filter((r) => r.sentiment === 'Positive').length;
    const neutral = inRange.filter((r) => r.sentiment === 'Neutral').length;
    const negative = inRange.filter((r) => r.sentiment === 'Negative').length;
    const label = offset === 0
      ? 'This wk'
      : new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    buckets.push({
      label,
      rangeLabel: weekRangeLabel(start, end),
      start,
      end,
      count,
      Positive: positive,
      Neutral: neutral,
      Negative: negative,
    });
  }
  return buckets;
}

const RADAR_TOPICS = ['Taste', 'Service', 'Ambiance', 'Value', 'Speed', 'Cleanliness'];

export function qualityRadar(reviews) {
  return RADAR_TOPICS.map((topic) => {
    const tagged = reviews.filter((r) => r.tags.includes(topic));
    const score = tagged.length
      ? Math.round(tagged.reduce((s, r) => s + r.score, 0) / tagged.length)
      : null;
    return { topic, score, sampleSize: tagged.length };
  });
}

export function ratingByItem(reviews, menuItems) {
  return menuItems
    .map((item) => {
      const { avgRating, count } = itemStats(reviews, item.id);
      return { id: item.id, name: item.name, category: item.category, avgRating: Number(avgRating.toFixed(2)), count };
    })
    .filter((d) => d.count > 0)
    .sort((a, b) => b.avgRating - a.avgRating || b.count - a.count);
}
