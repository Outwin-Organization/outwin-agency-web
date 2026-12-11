// shared/lib/security/constants.js

export const corsConfig = {
  // السماح فقط للدومينات المصرح بها
  allowedOrigins: [
    'https://outwinads.com',
    'https://www.outwinads.com',
    process.env.NODE_ENV === 'development' && 'http://localhost:3000',
    process.env.NODE_ENV === 'development' && 'http://localhost:3001',
  ].filter(Boolean),

  allowedMethods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  maxAge: 86400, // 24 hours
};

export const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://pagead2.googlesyndication.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https://cdn.sanity.io; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://*.sanity.io https://*.sanity.api; frame-src 'self' https://www.google.com https://cdn.sanity.io https://*.sanity.io;",
};

export const rateLimitConfig = {
  anonymous: {
    maxRequests: 50,
    windowMs: 15 * 60 * 1000,
  },
  authenticated: {
    maxRequests: 200,
    windowMs: 15 * 60 * 1000,
  },
  webhook: {
    maxRequests: 1000,
    windowMs: 60 * 1000,
  },
};

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2024-01-01',
  useCdn: process.env.NODE_ENV === 'production',
  token: process.env.SANITY_API_TOKEN,
  perspective: 'published',
  ignoreBrowserTokenWarning: true,
  timeout: 30000,
  retries: 3,
};

export const publicErrorMessages = {
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
  INVALID_REQUEST: 'Invalid request format.',
  RESOURCE_NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again.',
  UNAUTHORIZED: 'You are not authorized to access this resource.',
};
