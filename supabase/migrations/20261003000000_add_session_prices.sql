-- Migration: Add session-based pricing to price_config
-- Purpose: Unify all pricing from session-catalog.ts into price_config table
-- Date: 2026-10-03

-- ============================================================
-- CLIENT SESSIONS - VIDEO/REELS
-- ============================================================

-- Reels Space Only (Studio + Cyc)
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_video_space_only_hourly', 'مساحة فقط (Space Only) — ريلز وفيديو', 'Space Only — Video/Reels', 'per_hour', 'سعر/ساعة', 'per hour', 800, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Reels Basic Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_video_basic_hourly', 'جلسة أساسية — ريلز وفيديو', 'Basic Session — Video/Reels', 'per_hour', 'سعر/ساعة', 'per hour', 1500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Reels Professional Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_video_professional_hourly', 'جلسة احترافية — ريلز وفيديو', 'Professional Session — Video/Reels', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- ============================================================
-- CLIENT SESSIONS - PODCAST
-- ============================================================

-- Podcast Solo (2 كاميرا)
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_podcast_solo_hourly', 'Podcast Solo (2 كاميرا)', 'Podcast Solo (2 cameras)', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Podcast Duo (2 كاميرا)
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_podcast_duo_hourly', 'Podcast Duo (2 كاميرا)', 'Podcast Duo (2 cameras)', 'per_hour', 'سعر/ساعة', 'per hour', 2500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Podcast Pro (3 كاميرا)
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_podcast_pro_hourly', 'Podcast Pro (3 كاميرا)', 'Podcast Pro (3 cameras)', 'per_hour', 'سعر/ساعة', 'per hour', 3000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- ============================================================
-- CLIENT SESSIONS - PRODUCT PHOTOGRAPHY (Cyclorama only)
-- ============================================================

-- Product Space Only
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_product_space_only_hourly', 'مساحة فقط (Space Only) — تصوير منتجات', 'Space Only — Product Photography', 'per_hour', 'سعر/ساعة', 'per hour', 800, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Product Basic Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_product_basic_hourly', 'جلسة منتجات أساسية', 'Basic Product Session', 'per_hour', 'سعر/ساعة', 'per hour', 1500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Product Professional Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_product_professional_hourly', 'جلسة منتجات احترافية', 'Professional Product Session', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- ============================================================
-- CLIENT SESSIONS - INTERVIEW
-- ============================================================

-- Interview Basic Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_interview_basic_hourly', 'جلسة أساسية — مقابلة', 'Basic Interview Session', 'per_hour', 'سعر/ساعة', 'per hour', 1500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Interview Professional Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_interview_professional_hourly', 'جلسة احترافية — مقابلة', 'Professional Interview Session', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- ============================================================
-- CLIENT SESSIONS - COMMERCIAL/BRAND
-- ============================================================

-- Commercial Professional Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_brand_professional_hourly', 'جلسة احترافية — براند وإعلانات', 'Professional Commercial/Brand Session', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Commercial Premium Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_brand_premium_hourly', 'جلسة بريميوم — براند وإعلانات', 'Premium Commercial/Brand Session', 'per_hour', 'سعر/ساعة', 'per hour', 2500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- ============================================================
-- OUTDOOR PHOTOGRAPHY (CLIENT)
-- ============================================================

-- Outdoor Basic Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_outdoor_basic_hourly', 'جلسة تصوير خارجي — أساسية', 'Basic Outdoor Session', 'per_hour', 'سعر/ساعة', 'per hour', 2000, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());

-- Outdoor Professional Session
INSERT INTO public.price_config (key, name_ar, name_en, price_type, unit_label_ar, unit_label_en, price, currency, is_active)
VALUES
  ('session_outdoor_professional_hourly', 'جلسة تصوير خارجي — احترافية', 'Professional Outdoor Session', 'per_hour', 'سعر/ساعة', 'per hour', 2500, 'EGP', true)
ON CONFLICT (key) DO UPDATE SET
  name_ar = EXCLUDED.name_ar,
  name_en = EXCLUDED.name_en,
  price = EXCLUDED.price,
  updated_at = timezone('utc'::text, now());
