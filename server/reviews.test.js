import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createApi } from './app.js';
import { AiServiceError, generateGeminiJson } from './gemini.js';
import { createReviewsStore } from './reviews-store.js';
import { createSupabaseReviewsStore } from './supabase-reviews-store.js';
import { menuItemName } from '../src/data/menuData.js';
import { overallStats, weeklySentimentTrend } from '../src/lib/stats.js';

const TEST_MANAGER = {
  email: 'manager@test.cafelino',
  password: 'a-private-test-password',
};

async function loginManager(baseUrl) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5174',
    },
    body: JSON.stringify(TEST_MANAGER),
  });
  assert.equal(response.status, 200);
  return response.headers.get('set-cookie').split(';', 1)[0];
}

test('legacy menu item IDs are displayed as readable names', () => {
  assert.equal(menuItemName('kapeng-barako'), 'Kapeng Barako');
  assert.equal(menuItemName('spanish-latte'), 'Spanish Latte');
});

test('weekly trend buckets match calendar weeks and the weekly review total', () => {
  const now = new Date(2026, 10, 25, 12).getTime();
  const currentMonday = new Date(now);
  currentMonday.setHours(0, 0, 0, 0);
  currentMonday.setDate(currentMonday.getDate() - ((currentMonday.getDay() + 6) % 7));
  const start = currentMonday.getTime();
  const day = 24 * 60 * 60 * 1000;
  const reviews = [
    { createdAt: start - day, sentiment: 'Negative' },
    { createdAt: start + day, sentiment: 'Positive' },
    { createdAt: start + 2 * day, sentiment: 'Neutral' },
    { createdAt: start + 7 * day, sentiment: 'Positive' },
  ];

  const trend = weeklySentimentTrend(reviews, 2, now);
  assert.equal(trend[0].count, 1);
  assert.equal(trend[0].Negative, 1);
  assert.equal(trend[1].count, 2);
  assert.equal(trend[1].Positive, 1);
  assert.equal(trend[1].Neutral, 1);
  assert.equal(overallStats(reviews, now).thisWeek, 2);
});

test('SQLite imports existing reviews once and keeps new reviews after reopening', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'cafelino-sqlite-'));
  const legacyFile = join(directory, 'reviews.json');
  const databaseFile = join(directory, 'reviews.sqlite');
  const existingReview = {
    id: 'r-migrated',
    itemId: 'americano',
    name: 'Test guest',
    rating: 4,
    text: 'Great coffee.',
    serviceText: 'Friendly service.',
    createdAt: Date.now() - 1000,
    sentiment: 'Positive',
    score: 85,
    tags: ['Taste', 'Service'],
  };
  await writeFile(legacyFile, JSON.stringify([existingReview]), 'utf8');

  const store = createReviewsStore(databaseFile, { legacyFile });
  await store.initialize();
  assert.deepEqual(await store.list(), [existingReview]);
  assert.equal((await store.add(existingReview)).created, false);
  const addedReview = {
    ...existingReview,
    id: 'r-sqlite-added',
    createdAt: Date.now(),
  };
  assert.equal((await store.add(addedReview)).created, true);
  store.close();

  const reopenedStore = createReviewsStore(databaseFile, { legacyFile });
  await reopenedStore.initialize();
  const savedReviews = await reopenedStore.list();
  assert.equal(savedReviews.length, 2);
  assert.ok(savedReviews.some((review) => review.id === 'r-migrated'));
  assert.ok(savedReviews.some((review) => review.id === 'r-sqlite-added'));
  reopenedStore.close();
  t.after(async () => rm(directory, { recursive: true, force: true }));
});

test('Supabase store imports reviews and handles duplicate IDs safely', async () => {
  const rows = new Map();
  const review = {
    id: 'r-supabase-test',
    itemId: 'americano',
    name: 'Test guest',
    rating: 4,
    text: 'Great coffee.',
    serviceText: 'Friendly service.',
    createdAt: Date.now(),
    sentiment: 'Positive',
    score: 85,
    tags: ['Taste', 'Service'],
  };
  const fetchImpl = async (input, options) => {
    const url = new URL(input);
    assert.equal(options.headers.apikey, 'test-service-role-key');
    assert.equal(options.headers.Authorization, 'Bearer test-service-role-key');

    if (options.method === 'POST') {
      const requestReviews = JSON.parse(options.body);
      const inserted = [];
      for (const row of requestReviews) {
        if (!rows.has(row.id)) {
          rows.set(row.id, row);
          inserted.push(row);
        }
      }
      return options.headers.Prefer.endsWith('return=minimal')
        ? new Response(null, { status: 201 })
        : Response.json(inserted, { status: 201 });
    }

    const idFilter = url.searchParams.get('id');
    const result = idFilter
      ? [...rows.values()].filter((row) => row.id === idFilter.slice('eq.'.length))
      : [...rows.values()];
    return Response.json(result);
  };

  const store = createSupabaseReviewsStore({
    url: 'https://test-project.supabase.co',
    serviceRoleKey: 'test-service-role-key',
    fetchImpl,
  });
  await store.initialize();
  await store.importReviews([review]);
  assert.deepEqual(await store.list(), [review]);
  const duplicate = await store.add(review);
  assert.deepEqual(duplicate, { review, created: false });
  store.close();
});

test('review API shares and persists valid customer reviews', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'cafelino-reviews-'));
  const store = createReviewsStore(join(directory, 'reviews.sqlite'));
  await store.initialize();

  const server = createApi(store, { managerAuthOptions: TEST_MANAGER }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    store.close();
    await rm(directory, { recursive: true, force: true });
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const unauthenticatedResponse = await fetch(`${baseUrl}/api/reviews`);
  assert.equal(unauthenticatedResponse.status, 401);
  const customerLoginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5173',
    },
    body: JSON.stringify(TEST_MANAGER),
  });
  assert.equal(customerLoginResponse.status, 403);
  const managerCookie = await loginManager(baseUrl);

  await store.add({
    id: 'seed-stale-sentiment',
    itemId: 'americano',
    rating: 5,
    text: 'Bad coffee.',
    serviceText: '',
    createdAt: Date.now(),
    sentiment: 'Positive',
    score: 90,
    tags: ['General'],
  });
  const initialResponse = await fetch(`${baseUrl}/api/reviews`, {
    headers: { Cookie: managerCookie },
  });
  const initialReviews = await initialResponse.json();
  assert.equal(initialResponse.status, 200);
  assert.ok(initialReviews.length > 0);
  const reanalyzedReview = initialReviews.find((saved) => saved.id === 'seed-stale-sentiment');
  assert.equal(reanalyzedReview.sentiment, 'Neutral');
  assert.equal(reanalyzedReview.score, 50);
  assert.ok(reanalyzedReview.tags.includes('Taste'));

  const review = {
    id: 'r-test-review',
    itemId: 'americano',
    name: 'Test guest',
    rating: 5,
    text: 'Great coffee!',
    serviceText: 'Friendly service.',
    createdAt: Date.now(),
  };
  const createdResponse = await fetch(`${baseUrl}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  assert.equal(createdResponse.status, 201);
  const createdReview = await createdResponse.json();
  assert.equal(createdReview.saved, true);
  assert.equal('text' in createdReview, false);

  const negativeCommentResponse = await fetch(`${baseUrl}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: 'r-negative-comment',
      itemId: 'americano',
      rating: 1,
      text: 'Pangit at hindi masarap.',
      serviceText: 'Mabagal ang service.',
    }),
  });
  assert.equal(negativeCommentResponse.status, 201);
  assert.equal((await negativeCommentResponse.json()).saved, true);

  const positiveCommentResponse = await fetch(`${baseUrl}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: 'r-positive-comment',
      itemId: 'americano',
      rating: 1,
      text: 'Masarap at maganda ang quality.',
      serviceText: 'Mabilis at mahusay ang staff.',
    }),
  });
  assert.equal(positiveCommentResponse.status, 201);
  assert.equal((await positiveCommentResponse.json()).saved, true);

  const duplicateResponse = await fetch(`${baseUrl}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  assert.equal(duplicateResponse.status, 200);

  const savedReviews = await store.list();
  const savedReview = savedReviews.find((saved) => saved.id === review.id);
  assert.ok(savedReview);
  assert.equal(savedReviews.filter((saved) => saved.id === review.id).length, 1);
  assert.equal(savedReview.sentiment, 'Positive');
  assert.ok(savedReview.tags.includes('Service'));
  assert.equal(savedReviews.find((saved) => saved.id === 'r-negative-comment').sentiment, 'Negative');
  const conflictingPositiveReview = savedReviews.find((saved) => saved.id === 'r-positive-comment');
  assert.equal(conflictingPositiveReview.sentiment, 'Neutral');
  assert.equal(conflictingPositiveReview.score, 50);

  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: {
      Cookie: managerCookie,
      Origin: 'http://127.0.0.1:5174',
    },
  });
  assert.equal(logoutResponse.status, 200);
  const loggedOutReviews = await fetch(`${baseUrl}/api/reviews`, {
    headers: { Cookie: managerCookie },
  });
  assert.equal(loggedOutReviews.status, 401);
});

test('review API rejects invalid ratings', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'cafelino-reviews-'));
  const store = createReviewsStore(join(directory, 'reviews.sqlite'));
  await store.initialize();

  const server = createApi(store).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    store.close();
    await rm(directory, { recursive: true, force: true });
  });

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      itemId: 'americano',
      rating: 6,
      text: 'Good coffee.',
    }),
  });

  assert.equal(response.status, 400);
});

test('AI insights anonymize reviewer details', async (t) => {
  const review = {
    id: 'r-ai-test',
    itemId: 'americano',
    name: 'Private Customer',
    rating: 5,
    text: 'Masarap ang coffee and I loved it. Contact me at guest@example.com.',
    serviceText: 'Friendly ang service. Call 09171234567.',
    createdAt: Date.now(),
    sentiment: 'Positive',
  };
  const prompts = [];
  const server = createApi(
    { list: async () => [review] },
    {
      generateJson: async (prompt, schema) => {
        prompts.push(prompt);
        return {
          summary: 'Guests enjoy the Americano.',
          trends: [{ topic: 'Taste', signal: 'Positive coffee feedback.', sentiment: 'positive' }],
          recommendations: [{ item: 'Americano', action: 'Feature it.', reason: 'Strong ratings.' }],
        };
      },
      managerAuthOptions: TEST_MANAGER,
    },
  ).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const customerOriginResponse = await fetch(`${baseUrl}/api/ai/insights`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5173',
    },
    body: '{}',
  });
  assert.equal(customerOriginResponse.status, 403);
  assert.equal(prompts.length, 0);

  const managerCookie = await loginManager(baseUrl);
  const insightsResponse = await fetch(`${baseUrl}/api/ai/insights`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5174',
      Cookie: managerCookie,
    },
    body: '{}',
  });
  const insights = await insightsResponse.json();
  assert.equal(insightsResponse.status, 200);
  assert.equal(insights.analyzedCount, 1);
  assert.equal(insights.periodLabel, 'This week');
  assert.equal(insights.recommendations[0].item, 'Americano');
  assert.equal(prompts[0].includes('Private Customer'), false);
  assert.equal(prompts[0].includes('guest@example.com'), false);
  assert.equal(prompts[0].includes('09171234567'), false);
  assert.match(prompts[0], /English, Filipino\/Tagalog, or mixed Taglish/);
  assert.match(prompts[0], /Masarap ang coffee and I loved it/);
  assert.equal(prompts.length, 1);
});

test('Gemini client reports missing credentials without making a network request', async () => {
  await assert.rejects(
    generateGeminiJson('prompt', {}, { apiKey: '' }),
    (error) => error instanceof AiServiceError && error.status === 503,
  );
});

test('AI insights use local analysis when Gemini credentials are missing', async (t) => {
  const review = {
    id: 'r-local-insights',
    itemId: 'americano',
    rating: 2,
    text: 'Slow service and expensive coffee.',
    serviceText: '',
    createdAt: Date.now(),
  };
  const server = createApi(
    { list: async () => [review] },
    {
      generateJson: (prompt, schema) => generateGeminiJson(prompt, schema, { apiKey: '' }),
      managerAuthOptions: TEST_MANAGER,
    },
  ).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const managerCookie = await loginManager(baseUrl);
  const response = await fetch(`${baseUrl}/api/ai/insights`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5174',
      Cookie: managerCookie,
    },
    body: '{}',
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.source, 'local');
  assert.equal(result.analyzedCount, 1);
  assert.match(result.summary, /Average rating: 2\.0 out of 5/);
  assert.ok(result.trends.some((trend) => trend.topic === 'Service'));
  assert.equal(result.recommendations[0].item, 'Americano');
});

test('AI insights fall back to recent written reviews when there are none this week', async (t) => {
  const oldReview = {
    id: 'r-recent-review',
    itemId: 'americano',
    rating: 5,
    text: 'Great coffee!',
    serviceText: '',
    createdAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
  };
  let prompt = '';
  const server = createApi(
    { list: async () => [oldReview] },
    {
      generateJson: async (receivedPrompt) => {
        prompt = receivedPrompt;
        return { summary: 'Guests enjoy the coffee.', trends: [], recommendations: [] };
      },
      managerAuthOptions: TEST_MANAGER,
    },
  ).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const managerCookie = await loginManager(baseUrl);
  const response = await fetch(`${baseUrl}/api/ai/insights`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:5174',
      Cookie: managerCookie,
    },
    body: '{}',
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.analyzedCount, 1);
  assert.equal(result.periodLabel, 'Recent reviews');
  assert.match(prompt, /recent reviews/i);
});
