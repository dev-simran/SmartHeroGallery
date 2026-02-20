export type MediaType = 'image' | 'video';

export interface GalleryItem {
  _id: string;
  type: MediaType;
  src: string;
  alt?: string;
  aspectRatio?: number;
}

export interface PageLayout {
  left: GalleryItem;
  rightTop: GalleryItem;
  rightBottom: GalleryItem;
}
