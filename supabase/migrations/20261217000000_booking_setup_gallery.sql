UPDATE public.setups
SET is_client_visible = false
WHERE setup_key IN (
  'ST-01', 'ST-02', 'ST-03', 'ST-04', 'ST-05',
  'ST-06', 'ST-07', 'ST-08', 'ST-09', 'ST-10'
);

INSERT INTO public.setups (
  setup_key,
  setup_name_ar,
  setup_name_en,
  description,
  thumbnail_url,
  is_client_visible,
  display_order,
  session_keys
)
VALUES
  ('RO-01', 'رويال', 'Royale', '', '/assets/setups/royale.webp', true, 1, '{}'),
  ('SO-02', 'سولو', 'Solo', '', '/assets/setups/solo.webp', true, 2, '{}'),
  ('DI-03', 'ديفا', 'Diva', '', '/assets/setups/diva.webp', true, 3, '{}'),
  ('GR-04', 'جريس', 'Grace', '', '/assets/setups/grace.webp', true, 4, '{}'),
  ('AU-05', 'أورا', 'Aura', '', '/assets/setups/aura.webp', true, 5, '{}'),
  ('SM-06', 'سمارت', 'Smart', '', '/assets/setups/smart.webp', true, 6, '{}'),
  ('SP-07', 'سبوت لايت', 'Spotlight', '', '/assets/setups/spotlight.webp', true, 7, '{}'),
  ('VE-08', 'فيلفت', 'Velvet', '', '/assets/setups/velvet.webp', true, 8, '{}'),
  ('FL-09', 'فلاش', 'Flash', '', '/assets/setups/flash.webp', true, 9, '{}'),
  ('PO-10', 'بودكاست', 'Podcast', '', '/assets/setups/podcast.webp', true, 10, '{}'),
  ('VI-11', 'فايب', 'Vibe', '', '/assets/setups/vibe.webp', true, 11, '{}'),
  ('CL-12', 'كلير', 'Clear', '', '/assets/setups/clear.webp', true, 12, '{}'),
  ('FO-13', 'فوكس', 'Focus', '', '/assets/setups/focus.webp', true, 13, '{}'),
  ('LI-14', 'لاين', 'Line', '', '/assets/setups/line.webp', true, 14, '{}'),
  ('MO-15', 'مود', 'Mode', '', '/assets/setups/mode.webp', true, 15, '{}'),
  ('SC-16', 'سين', 'Scene', '', '/assets/setups/scene.webp', true, 16, '{}'),
  ('CH-17', 'كروما', 'Chroma', '', '/assets/setups/chroma.webp', true, 17, '{}'),
  ('CY-18', 'سيكلوراما', 'Cyclorama', '', '/assets/setups/cyclorama.webp', true, 18, '{}')
ON CONFLICT (setup_key) DO UPDATE SET
  setup_name_ar = EXCLUDED.setup_name_ar,
  setup_name_en = EXCLUDED.setup_name_en,
  description = EXCLUDED.description,
  thumbnail_url = EXCLUDED.thumbnail_url,
  is_client_visible = EXCLUDED.is_client_visible,
  display_order = EXCLUDED.display_order,
  session_keys = EXCLUDED.session_keys;
