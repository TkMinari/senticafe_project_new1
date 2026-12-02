import { randomUUID } from 'node:crypto';
import express from 'express';
import { analyzeSentiment } from '../src/lib/sentiment.js';
import { MENU_ITEMS, menuItemName } from '../src/data/menuData.js';
import { AiServiceError, generateGeminiJson } from './gemini.js';
import { createManagerAuth } from './manager-auth.js';

const INSIGHTS_SCHEMA = {
  type: 'OBJECT',
  properties: {
    summary: { type: 'STRING' },
    trends: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING' },
          signal: { type: 'STRING' },
          sentiment: { type: 'STRING', enum: ['positive', 'negative', 'mixed'] },
        },
        required: ['topic', 'signal', 'sentiment'],
      },
    },
    recommendations: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          item: { type: 'STRING' },
          action: { type: 'STRING' },
          reason: { type: 'STRING' },
        },
        required: ['item', 'action', 'reason'],
      },
    },
  },
  required: ['summary', 'trends', 'recommendations'],
};

function redactPersonalDetails(text) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email removed]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link removed]')
    .replace(/(?<!\w)(?:\+?63|0)\s*[\d\s().-]{8,14}\d(?!\w)/g, '[phone removed]');
}

function reviewForAi(review) {
  return {
    item: menuItemName(review.itemId),
    rating: review.rating,
    sentiment: review.sentiment,
    feedback: redactPersonalDetails([review.text, review.serviceText].filter(Boolean).join('\n')).slice(0, 1000),
    date: new Date(review.createdAt).toISOString().slice(0, 10),
  };
}

function validateInsights(result) {
  if (
    !result ||
    typeof result.summary !== 'string' ||
    !Array.isArray(result.trends) ||
    !Array.isArray(result.recommendations)
  ) {
    throw new AiServiceError('Gemini returned incomplete insights. Please try again.', 502);
  }

  const trends = result.trends
    .filter((trend) =>
      trend &&
      typeof trend.topic === 'string' &&
      typeof trend.signal === 'string' &&
      ['positive', 'negative', 'mixed'].includes(trend.sentiment))
    .slice(0, 4)
    .map((trend) => ({
      topic: trend.topic.slice(0, 80),
      signal: trend.signal.slice(0, 300),
      sentiment: trend.sentiment,
    }));

  const knownItems = new Map(MENU_ITEMS.map((item) => [item.name.toLowerCase(), item.name]));
  const recommendations = result.recommendations
    .filter((recommendation) =>
      recommendation &&
      typeof recommendation.item === 'string' &&
      typeof recommendation.action === 'string' &&
      typeof recommendation.reason === 'string' &&
      knownItems.has(recommendation.item.toLowerCase()))
    .slice(0, 4)
    .map((recommendation) => ({
      item: knownItems.get(recommendation.item.toLowerCase()),
      action: recommendation.action.slice(0, 140),
      reason: recommendation.reason.slice(0, 300),
    }));

  return { summary: result.summary.slice(0, 700), trends, recommendations };
}

function generateLocalInsights(reviews) {
  const topicGroups = new Map();
  const itemGroups = new Map();
  let positiveCount = 0;
  let negativeCount = 0;

  for (const review of reviews) {
    const text = [review.text, review.serviceText].filter(Boolean).join(' ');
    const { sentiment, tags } = analyzeSentiment(text, review.rating);
    if (sentiment === 'Positive') positiveCount += 1;
    if (sentiment === 'Negative') negativeCount += 1;

    for (const topic of tags.filter((tag) => tag !== 'General')) {
      const group = topicGroups.get(topic) || { positive: 0, negative: 0, neutral: 0 };
      group[sentiment.toLowerCase()] += 1;
      topicGroups.set(topic, group);
    }

    const item = menuItemName(review.itemId);
    const group = itemGroups.get(item) || { count: 0, ratingTotal: 0 };
    group.count += 1;
    group.ratingTotal += review.rating;
    itemGroups.set(item, group);
  }

  const averageRating = reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
  const trends = [...topicGroups.entries()]
    .sort((a, b) => {
      const countA = a[1].positive + a[1].negative + a[1].neutral;
      const countB = b[1].positive + b[1].negative + b[1].neutral;
      return countB - countA || a[0].localeCompare(b[0]);
    })
    .slice(0, 4)
    .map(([topic, group]) => {
      const mentions = group.positive + group.negative + group.neutral;
      const sentiment = group.negative > group.positive
        ? 'negative'
        : group.positive > group.negative
          ? 'positive'
          : 'mixed';
      return {
        topic,
        sentiment,
        signal: `Mentioned in ${mentions} ${mentions === 1 ? 'review' : 'reviews'}: ${group.positive} positive, ${group.negative} negative, and ${group.neutral} neutral.`,
      };
    });

  const recommendations = [...itemGroups.entries()]
    .map(([item, group]) => ({ item, ...group, averageRating: group.ratingTotal / group.count }))
    .sort((a, b) => a.averageRating - b.averageRating || b.count - a.count)
    .slice(0, 4)
    .map(({ item, count, averageRating: rating }) => ({
      item,
      action: rating < 3
        ? 'Review the recipe and preparation consistency.'
        : rating < 4
          ? 'Check recent feedback for ways to improve.'
          : 'Maintain the current quality and monitor new feedback.',
      reason: `Average rating: ${rating.toFixed(1)} out of 5 from ${count} ${count === 1 ? 'review' : 'reviews'}.`,
    }));

  return {
    summary: `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'} analyzed using local ratings and sentiment analysis. Average rating: ${averageRating.toFixed(1)} out of 5; ${positiveCount} positive and ${negativeCount} negative.`,
    trends,
    recommendations,
    source: 'local',
  };
}

function parseReview(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Review must be an object.' };
  }

  const { itemId, rating } = input;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const text = typeof input.text === 'string' ? input.text.trim() : '';
  const serviceText =
    typeof input.serviceText === 'string' ? input.serviceText.trim() : '';

  if (typeof itemId !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(itemId)) {
    return { error: 'A valid menu item is required.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Rating must be a whole number from 1 to 5.' };
  }
  if (name.length > 40 || text.length > 500 || serviceText.length > 500) {
    return { error: 'Review fields exceed their maximum length.' };
  }
  if (text.length < 3 && serviceText.length < 3) {
    return { error: 'Please provide feedback about the item or service.' };
  }
  if (input.id !== undefined && !/^r-[a-z0-9_-]{1,100}$/i.test(input.id)) {
    return { error: 'Review ID is invalid.' };
  }
  if (
    input.createdAt !== undefined &&
    (!Number.isFinite(input.createdAt) || input.createdAt <= 0)
  ) {
    return { error: 'Review timestamp is invalid.' };
  }

  const combinedText = [text, serviceText].filter(Boolean).join(' ');
  const { sentiment, score, tags } = analyzeSentiment(combinedText, rating);

  return {
    review: {
      id: input.id || `r-${randomUUID()}`,
      itemId,
      name: name || 'Anonymous',
      rating,
      text,
      serviceText,
      createdAt: input.createdAt || Date.now(),
      sentiment,
      score,
      tags,
    },
  };
}

export function createApi(store, {
  generateJson = generateGeminiJson,
  managerAuthOptions,
} = {}) {
  const app = express();
  const managerAuth = createManagerAuth(managerAuthOptions);
  const allowedManagerOrigins = new Set(
    (process.env.MANAGER_ORIGINS || 'http://127.0.0.1:5174,http://localhost:5174')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );
  const requireManagerOrigin = (request, response, next) => {
    const origin = request.get('origin');
    const forwardedProtocol = request.get('x-forwarded-proto') || request.protocol;
    const currentOrigin = origin && request.get('host')
      ? `${forwardedProtocol}://${request.get('host')}`
      : '';
    if (!allowedManagerOrigins.has(origin) && origin !== currentOrigin) {
      response.status(403).json({ error: 'Manager access is available from the manager dashboard only.' });
      return;
    }
    next();
  };
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.post('/api/auth/login', requireManagerOrigin, managerAuth.login);
  app.get('/api/auth/session', managerAuth.requireSession, (_request, response) => {
    response.json({ authenticated: true });
  });
  app.post('/api/auth/logout', requireManagerOrigin, managerAuth.logout);

  app.get('/api/reviews', managerAuth.requireSession, async (_request, response, next) => {
    try {
      const reviews = await store.list();
      response.json(reviews.map((review) => {
        const combinedText = [review.text, review.serviceText].filter(Boolean).join(' ');
        const { sentiment, score, tags } = analyzeSentiment(combinedText, review.rating);
        return { ...review, sentiment, score, tags };
      }));
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/ai/insights', requireManagerOrigin, managerAuth.requireSession, async (_request, response, next) => {
    try {
      const reviews = await store.list();
      const weekStart = new Date();
      weekStart.setHours(0, 0, 0, 0);
      weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const writtenReviews = reviews
        .filter((review) => review.text || review.serviceText)
        .sort((a, b) => b.createdAt - a.createdAt);
      const weeklyReviews = writtenReviews
        .filter((review) => review.createdAt >= weekStart.getTime() && review.createdAt < weekEnd.getTime())
        .slice(0, 120);
      const useCurrentWeek = weeklyReviews.length > 0;
      const reviewsToAnalyze = (useCurrentWeek ? weeklyReviews : writtenReviews).slice(0, 120);
      if (reviewsToAnalyze.length === 0) {
        response.status(400).json({ error: 'There are no written customer reviews to analyze yet.' });
        return;
      }

      const periodStart = useCurrentWeek
        ? weekStart.getTime()
        : Math.min(...reviewsToAnalyze.map((review) => review.createdAt));
      const periodEnd = useCurrentWeek
        ? weekEnd.getTime() - 1
        : Math.max(...reviewsToAnalyze.map((review) => review.createdAt));
      const periodLabel = useCurrentWeek ? 'This week' : 'Recent reviews';
      const analyzedReviews = reviewsToAnalyze.map(reviewForAi);
      const menuNames = MENU_ITEMS.map((item) => item.name);
      const prompt = [
        `Analyze these ${analyzedReviews.length} Cafelino customer reviews from ${periodLabel.toLowerCase()} (${new Date(periodStart).toISOString().slice(0, 10)} through ${new Date(periodEnd).toISOString().slice(0, 10)}).`,
        'Understand reviews written in English, Filipino/Tagalog, or mixed Taglish. Interpret the meaning of non-English feedback rather than ignoring it. Write the insights in clear, concise English. Identify up to four recurring positive, negative, or mixed feedback patterns only when supported by multiple reviews. Recommend up to four practical menu actions, using only exact menu item names from the provided menu list. If the data is too small for a trend, say so instead of guessing.',
        `Menu items: ${JSON.stringify(menuNames)}`,
        `Reviews (names and direct identifiers have been removed): ${JSON.stringify(analyzedReviews)}`,
      ].join('\n\n');
      let insights;
      try {
        insights = validateInsights(await generateJson(prompt, INSIGHTS_SCHEMA));
      } catch (error) {
        if (error.code !== 'MISSING_GEMINI_API_KEY') throw error;
        insights = generateLocalInsights(reviewsToAnalyze);
      }
      response.json({
        ...insights,
        source: insights.source || 'gemini',
        analyzedCount: analyzedReviews.length,
        periodLabel,
        periodStart: new Date(periodStart).toISOString(),
        periodEnd: new Date(periodEnd).toISOString(),
        generatedAt: Date.now(),
      });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/reviews', async (request, response, next) => {
    const parsed = parseReview(request.body);
    if (parsed.error) {
      response.status(400).json({ error: parsed.error });
      return;
    }

    try {
      const result = await store.add(parsed.review);
      response.status(result.created ? 201 : 200).json({
        saved: true,
        created: result.created,
      });
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _request, response, _next) => {
    console.error('Cafelino API error:', error);
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500;
    response.status(status).json({
      error: status === 500
        ? 'The review service could not complete the request.'
        : error.message,
    });
  });

  return app;
}
