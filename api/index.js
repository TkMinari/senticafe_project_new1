import { createApi } from '../server/app.js';
import { createReviewsStore } from '../server/reviews-store.js';
import { createSupabaseReviewsStore } from '../server/supabase-reviews-store.js';
import { fileURLToPath } from 'node:url';

let api;
let store;

async function getApi() {
  if (api) return api;

  const storageProvider = process.env.REVIEW_STORAGE || 'sqlite';
  if (storageProvider === 'supabase') {
    store = createSupabaseReviewsStore();
  } else {
    store = createReviewsStore('/tmp/cafelino-reviews.sqlite', {
      legacyFile: fileURLToPath(new URL('../server/data/reviews.json', import.meta.url)),
    });
  }

  await store.initialize();
  api = createApi(store);
  return api;
}

export default async function handler(request, response) {
  const app = await getApi();
  return app(request, response);
}
