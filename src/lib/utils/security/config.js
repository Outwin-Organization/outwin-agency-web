// shared/lib/security/config.js

/**
 * Security Configuration Layer
 * Priority: P0 (Critical Security)
 */

import crypto from 'crypto';
import { 
  rateLimitConfig, 
  corsConfig, 
  securityHeaders, 
  sanityConfig, 
  publicErrorMessages 
} from './constants';

// ===== Environment Variables Validation =====
const requiredEnvVars = [
  'NEXT_PUBLIC_SANITY_PROJECT_ID',
  'NEXT_PUBLIC_SANITY_DATASET',
  'SANITY_API_TOKEN',
  'SANITY_WEBHOOK_SECRET',
];

export function validateEnvironment() {
  const missing = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );

  if (missing.length > 0) {
    throw new Error(
      `❌ Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env.local file.'
    );
  }

  // eslint-disable-next-line no-console -- intentional operational log
  console.log('✅ All environment variables validated');
}

// ===== API Token Encryption (for logs) =====
export function maskToken(token) {
  if (!token || token.length < 8) return '****';
  return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

// ===== Webhook Signature Verification =====
export function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  
  if (!secret || !signature) return false;

  // Handle signature with or without 'sha256=' prefix
  const cleanSignature = signature.replace(/^sha256=/, '');

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(
      Buffer.from(cleanSignature),
      Buffer.from(expectedSignature)
    );
  } catch {
    return false;
  }
}

// ===== Request Sanitization =====
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

// ===== Monitoring & Logging =====
export function logSecurityEvent(event, details) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event,
    details: {
      ...details,
      token: details.token ? maskToken(details.token) : undefined,
    },
  };

  if (process.env.NODE_ENV === 'production') {
    console.error('[SECURITY]', logEntry);
  } else {
    // eslint-disable-next-line no-console -- intentional operational log
    console.log('[SECURITY]', logEntry);
  }
}

export {
  rateLimitConfig,
  corsConfig,
  securityHeaders,
  sanityConfig,
  publicErrorMessages
};

const securityConfig = {
  validateEnvironment,
  maskToken,
  rateLimitConfig,
  corsConfig,
  verifyWebhookSignature,
  securityHeaders,
  sanityConfig,
  sanitizeInput,
  publicErrorMessages,
  logSecurityEvent,
};

export default securityConfig;
