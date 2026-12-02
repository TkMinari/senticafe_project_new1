import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApi } from './app.js';
import { createReviewsStore } from './reviews-store.js';
import { createSupabaseReviewsStore } from './supabase-reviews-store.js';

const envFiles = [
  fileURLToPath(new URL('./.env', import.meta.url)),
  fileURLToPath(new URL('../.env', import.meta.url)),
];
for (const envFile of envFiles) {
  if (!existsSync(envFile)) continue;
  if (typeof process.loadEnvFile !== 'function') {
    throw new Error('Loading .env files requires Node.js 20.12 or newer.');
  }
  process.loadEnvFile(envFile);
}

const databaseFile = process.env.CAFELINO_DATABASE_FILE
  ? resolve(process.env.CAFELINO_DATABASE_FILE)
  : fileURLToPath(new URL('./data/reviews.sqlite', import.meta.url));
const legacyFile = process.env.CAFELINO_DATA_FILE
  ? resolve(process.env.CAFELINO_DATA_FILE)
  : fileURLToPath(new URL('./data/reviews.json', import.meta.url));
const port = Number(process.env.API_PORT || 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('API_PORT must be a valid TCP port.');
}

const localStore = createReviewsStore(databaseFile, { legacyFile });
await localStore.initialize();

const storageProvider = process.env.REVIEW_STORAGE || 'sqlite';
let store = localStore;
if (storageProvider === 'supabase') {
  store = createSupabaseReviewsStore();
  await store.initialize();

  if (await localStore.getMetadata('supabase_reviews_migrated') !== '1') {
    await store.importReviews(await localStore.list());
    await localStore.setMetadata('supabase_reviews_migrated', '1');
    console.log('Existing local reviews imported into Supabase.');
  }
} else if (storageProvider !== 'sqlite') {
  throw new Error('REVIEW_STORAGE must be either "sqlite" or "supabase".');
}

const server = createApi(store).listen(port, '127.0.0.1', () => {
  console.log(`Cafelino review API using ${storageProvider} storage on http://127.0.0.1:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      store.close();
      if (store !== localStore) localStore.close();
      process.exit(0);
    });
  });
}
