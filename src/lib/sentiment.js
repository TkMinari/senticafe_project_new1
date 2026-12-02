// Cafelino Sentiment Engine
// A lexicon + rating-weighted scorer that mimics an AI sentiment classifier.
// Runs fully client-side so every review — customer or seeded — is scored
// identically and instantly, with no external API dependency.

const POSITIVE_WORDS = [
  'sarap', 'masarap', 'ang sarap', 'sobrang sarap', 'the best', 'love', 'loved',
  'amazing', 'excellent', 'great', 'perfect', 'delicious', 'yummy', 'favorite',
  'fresh', 'creamy', 'rich', 'smooth', 'balanced', 'authentic', 'friendly',
  'sulit', 'worth it', 'cozy', 'masaya', 'astig', 'ang galing', 'galing',
  'maayos', 'mabilis', 'clean', 'malinis', 'accommodating', 'recommend',
  'must try', 'must-try', 'solid', 'consistent', 'warm', 'welcoming', 'good',
  'nice', 'pleasant', 'affordable', 'generous', 'komportable', 'satisfying',
  'legit', 'top tier', 'top-tier', 'bongga', 'ang bango', 'aromatic',
  'maganda', 'magaling', 'mahusay', 'gusto', 'nagustuhan', 'okay', 'ok',
];

const NEGATIVE_WORDS = [
  'mabagal', 'slow', 'overpriced', 'mahal', 'sobrang mahal', 'bland', 'matabang',
  'stale', 'lasing', 'cold', 'malamig na', 'watered down', 'watery', 'burnt',
  'sunog', 'rude', 'bastos', 'sungit', 'dirty', 'madumi', 'marumi', 'disappointing',
  'disappointed', 'never again', 'waste', 'sayang', 'small portion', 'konti',
  'sobrang tamis', 'too sweet', 'too salty', 'maalat', 'inconsistent', 'wrong order',
  'mali', 'nakakainis', 'terrible', 'awful', 'worst', 'bad', 'poor', 'meh',
  'not worth', 'hindi sulit', 'greasy', 'oily', 'flat', 'soggy', 'lasoy',
  'crowded', 'noisy', 'maingay', 'uncomfortable', 'sobrang bagal',
  'pangit', 'matagal', 'ayaw', 'ayoko',
];

const INTENSIFIERS = ['sobrang', 'ang', 'napaka', 'super', 'very', 'really', 'talaga'];
const NEGATORS = ['not', 'hindi', 'di', 'dili', "wasn't", 'isnt', "isn't", 'no', 'never'];

// Topic lexicon: each quality dimension maps to trigger phrases found in review text.
const TOPICS = {
  Taste: ['taste', 'flavor', 'flavour', 'sarap', 'sweet', 'tamis', 'salty', 'maalat', 'bitter', 'mapait', 'aroma', 'bango', 'rich', 'creamy', 'balanced', 'matabang', 'bland', 'coffee', 'kape', 'drink', 'food', 'product', 'quality', 'lasa'],
  Service: ['staff', 'service', 'crew', 'barista', 'server', 'friendly', 'rude', 'sungit', 'bastos', 'accommodating', 'welcoming', 'order', 'mali ang order'],
  Ambiance: ['ambiance', 'ambience', 'vibe', 'music', 'seats', 'seating', 'aesthetic', 'cozy', 'interior', 'lighting', 'noisy', 'maingay', 'crowded', 'view'],
  Value: ['price', 'presyo', 'mahal', 'sulit', 'worth', 'affordable', 'overpriced', 'value', 'budget'],
  Speed: ['fast', 'mabilis', 'slow', 'mabagal', 'wait', 'queue', 'pila', 'quick'],
  Cleanliness: ['clean', 'malinis', 'dirty', 'madumi', 'marumi', 'hygiene', 'sanitary'],
};

function normalize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsPhrase(normText, phrase) {
  const normalizedPhrase = normalize(phrase);
  return ` ${normText} `.includes(` ${normalizedPhrase} `);
}

function countMatches(normText, words) {
  let hits = 0;
  for (const w of words) {
    if (containsPhrase(normText, w)) {
      // Boost if immediately preceded by an intensifier
      const boosted = INTENSIFIERS.some((i) => containsPhrase(normText, `${i} ${w}`));
      hits += boosted ? 2 : 1;
    }
  }
  return hits;
}

function hasNegationNear(normText, words) {
  return words.some((w) => NEGATORS.some((n) =>
    containsPhrase(normText, `${n} ${w}`) ||
    containsPhrase(normText, `${n} ko ${w}`)
  ));
}

/**
 * Analyze customer comments and use the star rating as supporting context.
 * Returns an overall sentiment and comment/rating conflict details.
 */
export function analyzeSentiment(text, rating = 0) {
  const normText = normalize(text);

  let posHits = countMatches(normText, POSITIVE_WORDS);
  let negHits = countMatches(normText, NEGATIVE_WORDS);

  // Negation changes the meaning of common positive and negative phrases.
  if (hasNegationNear(normText, POSITIVE_WORDS)) {
    negHits += 2;
    posHits = Math.max(0, posHits - 1);
  }
  if (hasNegationNear(normText, NEGATIVE_WORDS)) {
    posHits += 2;
    negHits = Math.max(0, negHits - 1);
  }

  const lexicalSignal = posHits - negHits; // roughly -N..+N
  const lexicalScore = Math.max(2, Math.min(98, 50 + lexicalSignal * 15));

  const ratingScore = rating ? ((rating - 1) / 4) * 100 : 50;
  const hasText = normText.trim().length > 3;
  const hasTextSignal = lexicalSignal !== 0;
  const commentSentiment = lexicalSignal > 0
    ? 'Positive'
    : lexicalSignal < 0
      ? 'Negative'
      : 'Neutral';
  const ratingSentiment = rating >= 4 ? 'Positive' : rating > 0 && rating <= 2 ? 'Negative' : 'Neutral';
  const conflict = commentSentiment !== 'Neutral' &&
    ratingSentiment !== 'Neutral' &&
    commentSentiment !== ratingSentiment;
  let score = hasText
    ? hasTextSignal
      ? lexicalScore * 0.85 + ratingScore * 0.15
      : lexicalScore * 0.65 + ratingScore * 0.35
    : ratingScore;
  score = Math.round(Math.max(2, Math.min(98, score)));
  if (conflict) score = 50;

  let sentiment = 'Neutral';
  if (score >= 55) sentiment = 'Positive';
  else if (score < 50) sentiment = 'Negative';
  if (conflict) sentiment = 'Neutral';

  // Topic detection
  const tags = Object.entries(TOPICS)
    .filter(([, words]) => words.some((w) => containsPhrase(normText, w)))
    .map(([topic]) => topic);

  if (tags.length === 0) tags.push('General');

  return { sentiment, score, tags, commentSentiment, conflict };
}

export const SENTIMENT_COLORS = {
  Positive: 'var(--color-olive-500)',
  Neutral: 'var(--color-amber-500)',
  Negative: 'var(--color-rust-500)',
};
