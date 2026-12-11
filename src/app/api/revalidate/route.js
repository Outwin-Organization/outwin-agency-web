// app/api/revalidate/route.js

/**
 * On-Demand Revalidation API
 * Priority: P1 (ISR Optimization)
 *
 * هذا الـ API يسمح بـ:
 * - Revalidate محدد للمسارات عند تحديث المحتوى
 * - Integration مع Sanity Webhooks
 * - Selective cache invalidation
 */

import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/utils/security/config';

// ===== Request Handler =====
export async function POST(request) {
  try {
    // 1. التحقق من الأمان
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.REVALIDATION_TOKEN;

    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. قراءة الـ body
    const body = await request.json();
    const { path, tag } = body;

    // 3. التحقق من الـ webhook signature (إذا كان من Sanity)
    const signature = request.headers.get('x-sanity-signature');
    if (signature) {
      const isValid = verifyWebhookSignature(body, signature);
      if (!isValid) {
        return NextResponse.json(
          { error: 'Invalid webhook signature' },
          { status: 401 }
        );
      }
    }

    // 4. تنفيذ الـ revalidation
    if (tag) {
      // Revalidate by cache tag
      revalidateTag(tag);
      // eslint-disable-next-line no-console -- intentional operational log
      console.log(`✅ Revalidated tag: ${tag}`);
    } else if (path) {
      // Revalidate specific path
      revalidatePath(path);
      // eslint-disable-next-line no-console -- intentional operational log
      console.log(`✅ Revalidated path: ${path}`);
    } else {
      return NextResponse.json(
        { error: 'Either path or tag is required' },
        { status: 400 }
      );
    }

    // 5. إرسال استجابة نجاح
    return NextResponse.json({
      success: true,
      revalidated: true,
      path: path || null,
      tag: tag || null,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('❌ Revalidation error:', error);

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error.message
      },
      { status: 500 }
    );
  }
}

// ===== GET handler (للتحقق من أن الـ API يعمل) =====
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Revalidation API is running',
    env: process.env.NODE_ENV,
  });
}
