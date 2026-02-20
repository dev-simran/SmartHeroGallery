import { GalleryItem, PageLayout } from '../types';

const TARGET_ASPECT_RATIO = 9 / 16;

function pickBestVideo(
  items: GalleryItem[],
  lookahead: number,
): { index: number; item: GalleryItem } | null {
  let bestIndex = -1;
  let bestDiff = Infinity;
  const limit = Math.min(items.length, lookahead);
  for (let i = 0; i < limit; i++) {
    const item = items[i];
    if (item.type !== 'video') continue;
    const ratio = item.aspectRatio ?? TARGET_ASPECT_RATIO;
    const diff = Math.abs(ratio - TARGET_ASPECT_RATIO);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = i;
    }
  }
  if (bestIndex === -1) return null;
  return { index: bestIndex, item: items[bestIndex] };
}

function removeAt<T>(arr: T[], index: number): T[] {
  return [...arr.slice(0, index), ...arr.slice(index + 1)];
}

export function buildPages(
  items: GalleryItem[],
  opts?: { lookahead?: number },
): PageLayout[] {
  const lookahead = opts?.lookahead ?? 12;
  const pages: PageLayout[] = [];
  let pool = [...items];

  while (pool.length >= 3) {
    const videoPick = pickBestVideo(pool, lookahead);
    let videoItem: GalleryItem | null = null;
    let remaining = pool;

    if (videoPick) {
      videoItem = videoPick.item;
      remaining = removeAt(pool, videoPick.index);
    }

    const images = remaining.filter(i => i.type === 'image');

    if (images.length >= 2) {
      const rightTop = images[0];
      const rightBottom = images[1];
      let newPool = remaining;
      newPool = removeAt(newPool, newPool.indexOf(rightTop));
      newPool = removeAt(newPool, newPool.indexOf(rightBottom));
      if (videoItem) {
        pages.push({ left: videoItem, rightTop, rightBottom });
        pool = newPool;
      } else {
        const left = newPool.shift()!;
        pages.push({ left, rightTop, rightBottom });
        pool = newPool;
      }
    } else if (images.length === 1 && videoItem) {
      const rightTop = images[0];
      const rightBottom = videoItem;
      let newPool = remaining;
      newPool = removeAt(newPool, newPool.indexOf(rightTop));
      const leftItem = newPool.shift();
      if (!leftItem) break;
      pages.push({ left: leftItem, rightTop, rightBottom });
      pool = newPool;
    } else if (images.length === 0 && videoItem) {
      let newPool = remaining;
      if (newPool.length < 2) break;
      const rightTop = newPool[0];
      const rightBottom = newPool[1];
      newPool = newPool.slice(2);
      pages.push({ left: videoItem, rightTop, rightBottom });
      pool = newPool;
    } else {
      const left = pool[0];
      const rightTop = pool[1];
      const rightBottom = pool[2];
      pool = pool.slice(3);
      pages.push({ left, rightTop, rightBottom });
    }
  }
  return pages;
}
