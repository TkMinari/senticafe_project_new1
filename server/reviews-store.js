import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dirname } from 'node:path';
import { RAW_SEED_REVIEWS } from '../src/data/seedReviews.js';
import { analyzeSentiment } from '../src/lib/sentiment.js';

function seedReviews() {
  const now = Date.now();
  return RAW_SEED_REVIEWS.map((review, index) => {
    const { sentiment, score, tags } = analyzeSentiment(review.text, review.rating);
    return {
      id: `seed-${index}`,
      itemId: review.itemId,
      name: review.name?.trim() || 'Anonymous',
      rating: review.rating,
      text: review.text,
      serviceText: '',
      createdAt: now - review.daysAgo * 24 * 60 * 60 * 1000,
      sentiment,
      score,
      tags,
    };
  });
}

function toReview(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    name: row.name,
    rating: row.rating,
    text: row.text,
    serviceText: row.service_text,
    createdAt: row.created_at,
    sentiment: row.sentiment,
    score: row.score,
    tags: JSON.parse(row.tags),
  };
}

function insertReview(statement, review) {
  return Number(statement.run(
    review.id,
    review.itemId,
    review.name || 'Anonymous',
    review.rating,
    review.text || '',
    review.serviceText || '',
    review.createdAt,
    review.sentiment || 'Neutral',
    Number.isFinite(review.score) ? review.score : 50,
    JSON.stringify(Array.isArray(review.tags) ? review.tags : []),
  ).changes) === 1;
}

export function createReviewsStore(databasePath, { legacyFile } = {}) {
  let database;
  let initialized = false;

  function requireDatabase() {
    if (!database || !initialized) {
      throw new Error('Review database has not been initialized.');
    }
    return database;
  }

  return {
    async initialize() {
      if (initialized) return;

      mkdirSync(dirname(databasePath), { recursive: true });
      database = new DatabaseSync(databasePath);
      database.exec(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          item_id TEXT NOT NULL,
          name TEXT NOT NULL,
          rating INTEGER NOT NULL,
          text TEXT NOT NULL,
          service_text TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          sentiment TEXT NOT NULL,
          score REAL NOT NULL,
          tags TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS reviews_created_at_idx ON reviews(created_at);
        CREATE TABLE IF NOT EXISTS app_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);

      const marker = database.prepare('SELECT value FROM app_meta WHERE key = ?').get('initialized');
      if (!marker) {
        let reviews;
        if (legacyFile && existsSync(legacyFile)) {
          reviews = JSON.parse(readFileSync(legacyFile, 'utf8'));
          if (!Array.isArray(reviews)) {
            throw new Error('Legacy review data file must contain an array.');
          }
        } else {
          reviews = seedReviews();
        }

        const insert = database.prepare(`
          INSERT INTO reviews (
            id, item_id, name, rating, text, service_text,
            created_at, sentiment, score, tags
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        database.exec('BEGIN IMMEDIATE');
        try {
          for (const review of reviews) insertReview(insert, review);
          database.prepare('INSERT INTO app_meta (key, value) VALUES (?, ?)').run('initialized', '1');
          database.exec('COMMIT');
        } catch (error) {
          database.exec('ROLLBACK');
          throw error;
        }
      }

      initialized = true;
    },

    async list() {
      const db = requireDatabase();
      return db.prepare('SELECT * FROM reviews ORDER BY created_at DESC, rowid DESC')
        .all()
        .map(toReview);
    },

    async add(review) {
      const db = requireDatabase();
      const insert = db.prepare(`
        INSERT INTO reviews (
          id, item_id, name, rating, text, service_text,
          created_at, sentiment, score, tags
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO NOTHING
      `);
      const created = insertReview(insert, review);
      const saved = db.prepare('SELECT * FROM reviews WHERE id = ?').get(review.id);
      return { review: toReview(saved), created };
    },

    async getMetadata(key) {
      const db = requireDatabase();
      return db.prepare('SELECT value FROM app_meta WHERE key = ?').get(key)?.value;
    },

    async setMetadata(key, value) {
      const db = requireDatabase();
      db.prepare(`
        INSERT INTO app_meta (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(key, value);
    },

    close() {
      if (database) database.close();
      database = undefined;
      initialized = false;
    },
  };
}
