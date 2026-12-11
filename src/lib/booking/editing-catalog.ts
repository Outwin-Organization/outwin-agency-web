export const EDITING_TYPES = [
  { id: 'reels', label: 'ريلز بسيط', priceKey: 'editing_reel_basic' },
  { id: 'full-video', label: 'فيديو كامل', priceKey: 'editing_video_full' },
  { id: 'podcast-ep', label: 'حلقة بودكاست', priceKey: 'editing_podcast_full' },
] as const;

export function getEditingPriceKeys(editingType: string | null | undefined): string[] {
  const key = (editingType || 'reels').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (key === 'full_video') return ['editing_video_full', 'editing_full_video'];
  if (key === 'podcast' || key === 'podcast_ep') {
    return ['editing_podcast_full', 'editing_podcast'];
  }
  return ['editing_reel_basic', 'editing_reels_basic'];
}
