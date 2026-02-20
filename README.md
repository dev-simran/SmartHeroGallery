# SmartHeroGallery — Alive Take-Home Assignment

A React Native CLI app that renders a smart, horizontally-paginated hero gallery for an experience page.

---

## Tech Stack

- React Native 0.76 (CLI)
- TypeScript
- react-native-video ^6.7.2

---

## Setup & Run

### Prerequisites

- Node >= 18
- Android Studio + Android SDK
- Xcode (iOS only)
- CocoaPods (iOS only)

### Install

```bash
npm install

# iOS only
cd ios && pod install && cd ..
```

### Run

```bash
# Android
npx react-native run-android

# iOS
npx react-native run-ios
```

### Tests

```bash
npm test
```

---

## Project Structure

```
src/
├── components/
│   ├── SmartHeroGallery.tsx   # Main orchestrator
│   ├── GalleryPage.tsx        # 2-column page layout
│   ├── ProgressiveImage.tsx   # preview → processed → original
│   ├── VideoTile.tsx          # Video with poster + retry
│   ├── FullScreenModal.tsx    # Carousel modal with zoom
│   └── PageIndicator.tsx      # Dot page indicator
├── hooks/
│   └── useGallery.ts          # API fetch with mock fallback
├── utils/
│   ├── buildPages.ts          # Core page-building logic
│   └── cdn.ts                 # CDN URL builders
├── types/index.ts
└── constants/index.ts
__tests__/
└── buildPages.test.ts
```

---

## buildPages Logic

`buildPages(items, { lookahead? })` is a **pure, deterministic function**.

### Order preservation

Items stay in API order. The only reordering happens when a video is pulled forward (up to `lookahead: 12` positions) to fill Column 1.

### Video selection per page

For each page, scan the next `lookahead` items and pick the video with `abs(aspectRatio - 0.5625)` closest to zero (9:16 target). Tie-break: earlier in list wins.

### Fill order

| Column 1 (left)        | Column 2 top | Column 2 bottom                      |
| ---------------------- | ------------ | ------------------------------------ |
| Best video (preferred) | Image        | Image                                |
| Image (no video left)  | Image        | Image                                |
| Any item               | Image        | Video (fallback if images exhausted) |

---

## Media Loading & Fallbacks

### Images (`ProgressiveImage.tsx`)

1. Blurred **preview** placeholder loads first (`/processed/preview/`)
2. **Processed mobile** image fades in on top
3. On error → falls back to **original** CDN path
4. No HEAD requests — all fallback via `onError`

### Videos (`VideoTile.tsx`)

1. **Poster thumbnail** shown immediately (preview → processed → original)
2. Video downloads in background, poster stays visible
3. Processed video fails → retries with **original** path
4. Both fail → **"Tap to retry"** overlay shown
5. Autoplay muted, loops

---

## Smart Cover Rule

All tiles use `resizeMode="cover"`. React Native's cover mode scales uniformly until both dimensions fill the container, cropping only the overflow on **one axis** — whichever is longer. This satisfies the "crop mainly on one axis" requirement by design.

---

## Performance

| Concern                   | Solution                                                               |
| ------------------------- | ---------------------------------------------------------------------- |
| 100+ items smooth scroll  | `FlatList` + `pagingEnabled` + `getItemLayout` (no layout measurement) |
| Reduced re-renders        | `React.memo` on all tile/page components                               |
| Stable callbacks          | `useCallback` with correct deps throughout                             |
| Video resource management | `isVisible` prop pauses video when page scrolls off screen             |
| Page building             | `buildPages` runs in `useMemo`, pure function with no side effects     |
| Android optimization      | `removeClippedSubviews`, `maxToRenderPerBatch=3`, `windowSize=5`       |

---

## Extras Completed

| Extra                           | Details                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| ✅ Extra 2: Viewability control | Videos pause when their page is not visible (60% threshold) |
| ✅ Extra 3: Unit tests          | 7 tests in `__tests__/buildPages.test.ts`                   |
| ✅ Extra 4: Page indicator      | Animated pill-dot indicator below gallery                   |

---

## API Note

The specified endpoint (`dev.iamalive.app/...`) returns `{"data": null}` at time of submission — confirmed via direct curl. The app automatically falls back to representative mock data matching the documented `GalleryItem[]` schema. All layout, scrolling, and interaction logic works correctly and will display real data as soon as the API is active.

---

## What I'd Improve With More Time

1. **Image prefetching** (Extra 1) — `Image.prefetch()` for page N+1 images on scroll
2. **Shared element transition** — animate tile expanding into full-screen modal
3. **Skeleton loaders** — shimmer placeholders before images load
4. **Accessibility** — `accessibilityLabel` from `alt` text, `accessibilityRole="button"`
5. **Error boundary** — prevent one bad tile from crashing the screen
6. **Orientation support** — adapt gallery height via `useWindowDimensions`
