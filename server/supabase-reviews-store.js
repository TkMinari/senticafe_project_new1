function toDatabaseReview(review) {
  return {
    id: review.id,
    item_id: review.itemId,
    name: review.name,
    rating: review.rating,
    text: review.text,
    service_text: review.serviceText || '',
    created_at: review.createdAt,
    sentiment: review.sentiment,
    score: review.score,
    tags: review.tags || [],
  };
}

function fromDatabaseReview(review) {
  return {
    id: review.id,
    itemId: review.item_id,
    name: review.name,
    rating: review.rating,
    text: review.text,
    serviceText: review.service_text,
    createdAt: Number(review.created_at),
    sentiment: review.sentiment,
    score: Number(review.score),
    tags: review.tags,
  };
}

export function createSupabaseReviewsStore({
  url = process.env.SUPABASE_URL,
  serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY,
  fetchImpl = fetch,
} = {}) {
  if (!url || !serviceRoleKey) {
    throw new Error('Supabase storage requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.');
  }

  const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/reviews`;
  const baseHeaders = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
  };

  async function request(query, {
    method = 'GET',
    body,
    headers = {},
  } = {}) {
    let response;
    try {
      response = await fetchImpl(`${endpoint}${query}`, {
        method,
        headers: {
          ...baseHeaders,
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
    } catch (error) {
      if (error.name === 'TimeoutError') {
        throw new Error('Supabase request timed out.');
      }
      if (error instanceof TypeError) {
        throw new Error('Could not connect to Supabase. Check the URL and internet connection.');
      }
      throw error;
    }

    const responseText = await response.text();
    let result = null;
    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch (error) {
        if (error instanceof SyntaxError) {
          throw new Error('Supabase returned an unreadable response.');
        }
        throw error;
      }
    }

    if (!response.ok) {
      const detail = typeof result?.message === 'string' ? `: ${result.message}` : '';
      throw new Error(`Supabase request failed (${response.status})${detail}`);
    }
    return result;
  }

  async function list() {
    const reviews = [];
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      const query = new URLSearchParams({
        select: '*',
        order: 'created_at.desc,id.asc',
      });
      const page = await request(`?${query}`, {
        headers: {
          'Range-Unit': 'items',
          Range: `${offset}-${offset + pageSize - 1}`,
        },
      });
      if (!Array.isArray(page)) {
        throw new Error('Supabase returned an invalid reviews response.');
      }
      reviews.push(...page.map(fromDatabaseReview));
      if (page.length < pageSize) return reviews;
    }
  }

  async function importReviews(reviews) {
    const pageSize = 500;
    for (let offset = 0; offset < reviews.length; offset += pageSize) {
      const query = new URLSearchParams({ on_conflict: 'id' });
      await request(`?${query}`, {
        method: 'POST',
        body: reviews.slice(offset, offset + pageSize).map(toDatabaseReview),
        headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      });
    }
  }

  return {
    async initialize() {
      await list();
    },

    list,
    importReviews,

    async add(review) {
      const query = new URLSearchParams({ on_conflict: 'id' });
      const inserted = await request(`?${query}`, {
        method: 'POST',
        body: [toDatabaseReview(review)],
        headers: { Prefer: 'resolution=ignore-duplicates,return=representation' },
      });
      if (!Array.isArray(inserted)) {
        throw new Error('Supabase returned an invalid insert response.');
      }
      if (inserted.length) {
        return { review: fromDatabaseReview(inserted[0]), created: true };
      }

      const lookup = new URLSearchParams({
        select: '*',
        id: `eq.${review.id}`,
      });
      const existing = await request(`?${lookup}`);
      if (!Array.isArray(existing) || !existing.length) {
        throw new Error('Supabase did not return the saved review.');
      }
      return { review: fromDatabaseReview(existing[0]), created: false };
    },

    close() {},
  };
}
