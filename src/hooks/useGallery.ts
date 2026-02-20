import { useState, useEffect } from 'react';
import { GalleryItem } from '../types';

const API_URL =
  'https://dev.iamalive.app/api/destinations/experience/learn-horse-riding-andtrot-down-a-private-forest-trail?fields=gallery';

const MOCK_GALLERY: GalleryItem[] = [
  {
    _id: '1',
    type: 'image',
    src: 'photo-1553284965-83fd3e82fa5a?w=800',
    alt: 'Horse riding trail',
    aspectRatio: 0.5625,
  },
  {
    _id: '2',
    type: 'image',
    src: 'photo-1598974357801-cbca100e65d3?w=800',
    alt: 'Forest path',
    aspectRatio: 1.33,
  },
  {
    _id: '3',
    type: 'image',
    src: 'photo-1560807707-8cc77767d783?w=800',
    alt: 'Horse close up',
    aspectRatio: 0.75,
  },
  {
    _id: '4',
    type: 'image',
    src: 'photo-1450052590821-8bf91254a353?w=800',
    alt: 'Riding group',
    aspectRatio: 1.0,
  },
  {
    _id: '5',
    type: 'image',
    src: 'photo-1534073828943-f801091bb18c?w=800',
    alt: 'Trail ride',
    aspectRatio: 1.5,
  },
  {
    _id: '6',
    type: 'image',
    src: 'photo-1504279577054-acfeccf8fc52?w=800',
    alt: 'Horse stable',
    aspectRatio: 0.8,
  },
  {
    _id: '7',
    type: 'image',
    src: 'photo-1593179357196-6b740d6d6ca4?w=800',
    alt: 'Sunset ride',
    aspectRatio: 1.2,
  },
  {
    _id: '8',
    type: 'image',
    src: 'photo-1546776310-eef45dd6d63c?w=800',
    alt: 'Arena training',
    aspectRatio: 0.75,
  },
  {
    _id: '9',
    type: 'image',
    src: 'photo-1551884831-bbf3cdc6469e?w=800',
    alt: 'Horse portrait',
    aspectRatio: 1.0,
  },
  {
    _id: '10',
    type: 'image',
    src: 'photo-1598971861713-54ad16a7e72e?w=800',
    alt: 'Morning ride',
    aspectRatio: 1.33,
  },
  {
    _id: '11',
    type: 'image',
    src: 'photo-1490818387583-1baba5e638af?w=800',
    alt: 'Countryside',
    aspectRatio: 0.5625,
  },
  {
    _id: '12',
    type: 'image',
    src: 'photo-1541781774459-bb2af2f05b55?w=800',
    alt: 'Horses field',
    aspectRatio: 1.5,
  },
];

interface UseGalleryResult {
  items: GalleryItem[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useGallery(): UseGalleryResult {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(API_URL)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: any) => {
        if (cancelled) return;
        const dataNode = Array.isArray(json?.data) ? json.data[0] : json?.data;
        const rawGallery = dataNode?.gallery ?? [];
        if (rawGallery.length > 0) {
          setItems(
            rawGallery.map((item: any, idx: number) => ({
              _id: item._id ?? `item-${idx}`,
              type: item.type,
              src: item.src,
              alt: item.alt,
              aspectRatio: item.aspectRatio,
            })),
          );
        } else {
          setItems(MOCK_GALLERY);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setItems(MOCK_GALLERY);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { items, loading, error, refetch: () => setTick(t => t + 1) };
}
