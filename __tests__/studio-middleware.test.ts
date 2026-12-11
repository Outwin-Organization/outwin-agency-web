/** @jest-environment node */
import { NextRequest, NextResponse } from 'next/server';

let mockRole: string | null = null;
let mockSignedIn = false;

jest.mock('next-intl/middleware', () => ({
  __esModule: true,
  default: () => () => NextResponse.next(),
}));
jest.mock('@/i18n/routing', () => ({ routing: { defaultLocale: 'ar' } }));
jest.mock('@supabase/ssr', () => ({
  createServerClient: () => ({
    auth: { getUser: async () => ({ data: { user: mockSignedIn ? { id: 'user-1' } : null } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: mockRole ? { role: mockRole } : null }) }) }) }),
  }),
}));

import middleware from '@/middleware';

describe('studio route authorization', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  beforeAll(() => { process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'; });
  afterAll(() => {
    if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  });
  beforeEach(() => { mockRole = null; mockSignedIn = false; });

  it.each(['/studio/bookings', '/studio/prices', '/studio/calendar', '/invoices/123/preview', '/ar/studio/dashboard', '/en/studio/reports'])('redirects anonymous visitors from %s', async (path) => {
    const response = await middleware(new NextRequest(`https://outwin.example${path}`));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toContain('/login');
  });

  it.each(['studio_manager', 'account_manager'])('allows %s to enter the dashboard', async (role) => {
    mockSignedIn = true; mockRole = role;
    expect((await middleware(new NextRequest('https://outwin.example/studio/bookings'))).status).toBe(200);
  });

  it.each(['management', 'admin', 'client', null])('rejects signed-in users with role %s', async (role) => {
    mockSignedIn = true; mockRole = role;
    const response = await middleware(new NextRequest('https://outwin.example/studio/bookings'));
    expect(response.headers.get('location')).toBe('https://outwin.example/ar/unauthorized');
  });

  it.each(['/studio', '/studio/booking'])('preserves public access to %s', async (path) => {
    expect((await middleware(new NextRequest(`https://outwin.example${path}`))).status).toBe(200);
  });

  it('allows the configured Supabase HTTP and realtime connections through CSP', async () => {
    const response = await middleware(new NextRequest('https://outwin.example/studio/booking'));
    const supabaseUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
    const realtimeUrl = new URL(supabaseUrl);
    realtimeUrl.protocol = supabaseUrl.protocol === 'https:' ? 'wss:' : 'ws:';
    const contentSecurityPolicy = response.headers.get('Content-Security-Policy');
    expect(contentSecurityPolicy).toContain(supabaseUrl.origin);
    expect(contentSecurityPolicy).toContain(realtimeUrl.origin);
    expect(contentSecurityPolicy).toContain('style-src');
    expect(contentSecurityPolicy).toContain('https://fonts.googleapis.com');
    expect(contentSecurityPolicy).toContain('https://fonts.gstatic.com');
  });
});
