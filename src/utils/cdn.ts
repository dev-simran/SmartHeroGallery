const CDN_BASE = 'https://cdn.iamalive.app';
const PROCESSED_MOBILE_PREFIX = '/processed/mobile/';
const PREVIEW_PREFIX = '/processed/preview/';
const UNSPLASH_BASE = 'https://images.unsplash.com/';

function isUnsplash(src: string) {
  return src.startsWith('photo-');
}

export const imageUrls = (src: string) => {
  if (isUnsplash(src)) {
    const url = UNSPLASH_BASE + src;
    return { preview: url + '&q=10', processed: url, original: url };
  }
  return {
    preview: CDN_BASE + PREVIEW_PREFIX + src,
    processed: CDN_BASE + PROCESSED_MOBILE_PREFIX + src,
    original: CDN_BASE + '/' + src,
  };
};

export const videoUrls = (src: string) => ({
  processed: CDN_BASE + PROCESSED_MOBILE_PREFIX + src,
  original: CDN_BASE + '/' + src,
});

export const videoThumbnailUrls = (src: string) => {
  const thumb = src + '.webp';
  return {
    preview: CDN_BASE + PREVIEW_PREFIX + thumb,
    processed: CDN_BASE + PROCESSED_MOBILE_PREFIX + thumb,
    original: CDN_BASE + '/' + thumb,
  };
};
