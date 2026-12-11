// lib/sanity/client.js

/**
 * Enhanced Sanity Client
 * Priority: P0 (Core Infrastructure)
 */

import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

// ===== Configuration =====
const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '26620ltj',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: process.env.NODE_ENV === 'production',
  token: process.env.SANITY_API_TOKEN,
  perspective: 'published',
  ignoreBrowserTokenWarning: true,
  timeout: 30000,
};

// ===== Initialize Sanity Client =====
export const client = createClient(sanityConfig);

// ===== Image URL Builder =====
const builder = createImageUrlBuilder(client);

export function urlFor(source) {
  return builder.image(source);
}

// ===== Custom Error Class =====
export class SanityAPIError extends Error {
  constructor(message, statusCode, originalError) {
    super(message);
    this.name = 'SanityAPIError';
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

// ===== Error Messages =====
const publicErrorMessages = {
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
  INVALID_REQUEST: 'Invalid request format.',
  RESOURCE_NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again.',
  UNAUTHORIZED: 'You are not authorized to access this resource.',
};

// ===== Simple Logger =====
function logSecurityEvent(event, details) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event,
    details,
  };

  if (process.env.NODE_ENV === 'production') {
    console.error('[SECURITY]', logEntry);
  } else {
    // eslint-disable-next-line no-console -- intentional operational log
    console.log('[SECURITY]', logEntry);
  }
}

// ===== Retry Logic with Exponential Backoff =====
async function fetchWithRetry(fetchFn, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetchFn();
    } catch (error) {
      const isLastRetry = i === retries - 1;

      if (
        error.statusCode === 404 ||
        error.statusCode === 400 ||
        isLastRetry
      ) {
        throw error;
      }

      const waitTime = delay * Math.pow(2, i);
      console.warn(
        `⚠️ Retry attempt ${i + 1}/${retries} after ${waitTime}ms`,
        error.message
      );

      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
}

// ===== Error Translation =====
function getUserFriendlyError(error) {
  if (error.message?.includes('fetch')) {
    return publicErrorMessages.SERVER_ERROR;
  }

  if (error.statusCode === 404) {
    return publicErrorMessages.RESOURCE_NOT_FOUND;
  }

  if (error.statusCode === 429) {
    return publicErrorMessages.RATE_LIMIT_EXCEEDED;
  }

  if (error.statusCode === 401 || error.statusCode === 403) {
    return publicErrorMessages.UNAUTHORIZED;
  }

  return publicErrorMessages.SERVER_ERROR;
}

// ===== Main Fetch Function =====
export async function sanityFetch(query, params = {}, options = {}) {
  const startTime = Date.now();

  try {
    if (!query || typeof query !== 'string') {
      throw new SanityAPIError(
        'Invalid query format',
        400,
        new Error('Query must be a non-empty string')
      );
    }

    const data = await fetchWithRetry(async () => {
      // Determine cache strategy
      // If revalidate is specified, let Next.js handle ISR (don't force no-store)
      const hasRevalidate = options.revalidate !== undefined;
      const cacheOption = hasRevalidate
        ? undefined  // Let Next.js handle caching with revalidate
        : (options.cache ?? (process.env.NODE_ENV === 'production' ? 'force-cache' : 'no-store'));

      const nextOptions = hasRevalidate
        ? { revalidate: options.revalidate }
        : undefined;

      return await client.fetch(query, params, {
        cache: cacheOption,
        next: nextOptions,
      });
    });

    const duration = Date.now() - startTime;
    if (duration > 3000) {
      console.warn(`⚠️ Slow query detected (${duration}ms):`, query.substring(0, 50));
    }

    return data;

  } catch (error) {
    logSecurityEvent('SANITY_FETCH_ERROR', {
      query: query.substring(0, 100),
      params,
      error: error.message,
      duration: Date.now() - startTime,
    });

    const userMessage = getUserFriendlyError(error);

    throw new SanityAPIError(
      userMessage,
      error.statusCode || 500,
      error
    );
  }
}

// ===== Specialized Query Functions =====

export async function fetchDocumentById(id, options = {}) {
  const query = `*[_id == $id][0]`;
  return await sanityFetch(query, { id }, options);
}

export async function fetchPaginated(query, { page = 1, perPage = 10, locale = 'ar' } = {}) {
  const start = (page - 1) * perPage;
  const end = start + perPage;

  const paginatedQuery = `{
    "items": ${query}[${start}...${end}],
    "total": count(${query}),
    "page": ${page},
    "perPage": ${perPage},
    "hasMore": count(${query}) > ${end}
  }`;

  return await sanityFetch(paginatedQuery, { locale });
}

export async function fetchPreview(query, params = {}) {
  const previewClient = createClient({
    ...sanityConfig,
    useCdn: false,
    perspective: 'previewDrafts',
  });

  try {
    return await previewClient.fetch(query, params);
  } catch (error) {
    logSecurityEvent('PREVIEW_FETCH_ERROR', {
      query,
      error: error.message,
    });
    throw error;
  }
}

export async function revalidatePath(path) {
  try {
    const response = await fetch(`/api/revalidate?path=${path}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error('Revalidation failed');
    }

    // eslint-disable-next-line no-console -- intentional operational log
    console.log(`✅ Path revalidated: ${path}`);
  } catch (error) {
    console.error('❌ Revalidation error:', error);
  }
}

// ===== Export Default =====
const sanityClientApi = {
  client,
  sanityFetch,
  fetchDocumentById,
  fetchPaginated,
  fetchPreview,
  urlFor,
  revalidatePath,
  SanityAPIError,
};

export default sanityClientApi;
