// VisionAI on-device fallback: OpenAI CLIP (ViT-B/32) via transformers.js, zero-shot, runs in the browser (no key).
// Lazy-loaded only when the citizen asks for analysis of their own photo. Scores shown are the model's real outputs.
import type { CatId } from './resources';
export const VISION_LABELS: { label: string; issue: string | null; cat: CatId | null }[] = [
  { label: 'a pothole in a road', issue: 'Pothole', cat: 'civic' },
  { label: 'a damaged broken road surface', issue: 'Damaged road', cat: 'civic' },
  { label: 'a pile of garbage dumped on a street', issue: 'Garbage accumulation', cat: 'civic' },
  { label: 'an overflowing garbage bin', issue: 'Garbage accumulation', cat: 'civic' },
  { label: 'water leaking from a burst pipe', issue: 'Water leakage', cat: 'civic' },
  { label: 'a blocked drain with dirty water', issue: 'Blocked drain', cat: 'civic' },
  { label: 'a broken street light pole', issue: 'Damaged public infrastructure', cat: 'civic' },
  { label: 'a damaged classroom or broken school building', issue: 'Damaged educational facility', cat: 'education' },
  { label: 'smoke from burning waste', issue: 'Burning waste / smoke', cat: 'environment' },
  { label: 'a polluted river or lake with trash', issue: 'Polluted water body', cat: 'environment' },
  { label: 'a clean street with no problems', issue: null, cat: null },
  { label: 'a selfie or portrait of a person', issue: null, cat: null },
  { label: 'the inside of a home', issue: null, cat: null },
  { label: 'a screenshot of text', issue: null, cat: null },
];
let clf: any = null;
export interface ClipResult { top: { issue: string | null; cat: CatId | null; score: number }[]; best: { issue: string | null; cat: CatId | null; score: number } }
export async function classifyImage(src: string, onProgress?: (pct: number) => void): Promise<ClipResult> {
  if (!clf) {
    const { pipeline } = await import('@huggingface/transformers');
    clf = await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', { dtype: 'q8', progress_callback: (p: any) => { if (p.status === 'progress' && typeof p.progress === 'number') onProgress?.(Math.round(p.progress)); } } as any);
  }
  const out: { label: string; score: number }[] = await clf(src, VISION_LABELS.map((p) => p.label));
  const by = new Map<string, { issue: string | null; cat: CatId | null; score: number }>();
  out.forEach((o) => { const l = VISION_LABELS.find((p) => p.label === o.label)!; const key = l.issue || 'none'; const cur = by.get(key) || { issue: l.issue, cat: l.cat, score: 0 }; cur.score += o.score; by.set(key, cur); });
  const top = [...by.values()].sort((a, b) => b.score - a.score).slice(0, 3);
  return { top, best: top[0] };
}
