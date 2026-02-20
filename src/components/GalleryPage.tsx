import React, { memo, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { GalleryItem, PageLayout } from '../types';
import ProgressiveImage from './ProgressiveImage';
import VideoTile from './VideoTile';

interface GalleryPageProps {
  page: PageLayout;
  pageWidth: number;
  pageHeight: number;
  isVisible: boolean;
  onItemPress: (item: GalleryItem) => void;
}

const MediaTile = memo<{
  item: GalleryItem;
  style: any;
  isVisible: boolean;
  onPress: (item: GalleryItem) => void;
}>(({ item, style, isVisible, onPress }) => {
  const handlePress = useCallback(() => {
    console.log('[Tile] pressed:', item._id, item.type);
    onPress(item);
  }, [item, onPress]);

  if (item.type === 'video') {
    return (
      <VideoTile
        src={item.src}
        isVisible={isVisible}
        style={style}
        onPress={handlePress}
      />
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handlePress}
      style={[style, { overflow: 'hidden' }]}
    >
      <ProgressiveImage
        src={item.src}
        style={StyleSheet.absoluteFill as any}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );
});

const GalleryPage = memo<GalleryPageProps>(
  ({ page, pageWidth, pageHeight, isVisible, onItemPress }) => {
    const GUTTER = 2;
    const leftWidth = pageWidth * 0.55;
    const rightWidth = pageWidth - leftWidth - GUTTER;
    const rightTileHeight = (pageHeight - GUTTER) / 2;

    return (
      <View style={[styles.page, { width: pageWidth, height: pageHeight }]}>
        {/* Left hero tile */}
        <MediaTile
          item={page.left}
          style={{ width: leftWidth, height: pageHeight }}
          isVisible={isVisible}
          onPress={onItemPress}
        />

        <View style={{ width: GUTTER }} />

        {/* Right column */}
        <View style={{ width: rightWidth, height: pageHeight }}>
          <MediaTile
            item={page.rightTop}
            style={{ width: rightWidth, height: rightTileHeight }}
            isVisible={isVisible}
            onPress={onItemPress}
          />
          <View style={{ height: GUTTER }} />
          <MediaTile
            item={page.rightBottom}
            style={{ width: rightWidth, height: rightTileHeight }}
            isVisible={isVisible}
            onPress={onItemPress}
          />
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  page: { flexDirection: 'row', backgroundColor: '#000' },
});

export default GalleryPage;
