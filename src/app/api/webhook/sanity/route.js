// app/api/webhook/sanity/route.js

/**
 * Sanity Webhook Handler
 * Receives notifications from Sanity and triggers on-demand revalidation
 *
 * Setup in Sanity:
 * 1. Go to sanity.io/manage > Project > API > Webhooks
 * 2. Create webhook with URL: https://yourdomain.com/api/webhook/sanity
 * 3. Set Secret (same as SANITY_WEBHOOK_SECRET in .env)
 * 4. Trigger on: Create, Update, Delete
 * 5. Filter: _type in ["project", "post", "homepage", "siteSettings"]
 */

import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/utils/security/config';

// ===== Path Mapping for Revalidation =====
const REVALIDATION_MAP = {
  project: (slug) => [
    '/',                      // Homepage (featured projects)
    '/projects',              // Projects list
    slug ? `/projects/${slug}` : null,  // Single project page
  ].filter(Boolean),

  post: (slug) => [
    '/blogs',
    slug ? `/blogs/${slug}` : null,
  ].filter(Boolean),

  homepage: () => ['/'],

  siteSettings: () => [
    '/',
    '/contact',
    '/about',
    '/portfolio',
  ],

  service: (slug) => [
    '/',
    '/services',
    slug ? `/services/${slug}` : null,
  ].filter(Boolean),

  client: () => ['/'],

  faq: () => ['/'],
};

// ===== POST Handler =====
export async function POST(request) {
  const startTime = Date.now();

  try {
    // 1. Read raw body for signature verification
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);

    // 2. Verify signature (in production)
    if (process.env.NODE_ENV === 'production') {
      const signature = request.headers.get('sanity-webhook-signature') ||
        request.headers.get('x-sanity-signature');

      if (!verifyWebhookSignature(rawBody, signature)) {
        console.error('❌ Invalid webhook signature');
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 401 }
        );
      }
    }

    // 3. Extract document info
    const { _type: documentType, slug, _id: documentId } = payload;
    const slugValue = slug?.current || slug;

    // eslint-disable-next-line no-console -- intentional operational log
    console.log(`📨 Webhook: ${documentType} (${documentId})`);

    // 4. Get paths to revalidate
    const getPathsFn = REVALIDATION_MAP[documentType];
    if (!getPathsFn) {
      // eslint-disable-next-line no-console -- intentional operational log
      console.log(`⚠️ Unknown document type: ${documentType}`);
      return NextResponse.json({
        success: true,
        message: `No revalidation configured for type: ${documentType}`,
      });
    }

    const pathsToRevalidate = getPathsFn(slugValue);

    // 5. Revalidate each path
    const results = [];

    for (const path of pathsToRevalidate) {
      try {
        revalidatePath(path);
        results.push({ path, success: true });
        // eslint-disable-next-line no-console -- intentional operational log
        console.log(`✅ Revalidated: ${path}`);
      } catch (error) {
        results.push({ path, success: false, error: error.message });
        console.error(`❌ Failed: ${path}`, error.message);
      }
    }

    // 6. Also revalidate by tag if applicable
    try {
      revalidateTag(documentType);
      // eslint-disable-next-line no-console -- intentional operational log
      console.log(`✅ Revalidated tag: ${documentType}`);
    } catch {
      // Tag revalidation is optional
    }

    // 7. Return response
    return NextResponse.json({
      success: true,
      documentType,
      documentId,
      revalidated: results,
      duration: `${Date.now() - startTime}ms`,
    });

  } catch (error) {
    console.error('❌ Webhook error:', error);

    return NextResponse.json(
      { error: 'Webhook processing failed', message: error.message },
      { status: 500 }
    );
  }
}

// ===== GET Handler (Health Check) =====
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Sanity webhook endpoint ready',
    supportedTypes: Object.keys(REVALIDATION_MAP),
    timestamp: new Date().toISOString(),
  });
}
