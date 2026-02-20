import React, { useCallback, useRef, useMemo, useState, memo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Animated,
  ViewToken,
  Platform,
} from 'react-native';
import { useGallery } from '../hooks/useGallery';
import { buildPages } from '../utils/buildPages';
import { GalleryItem, PageLayout } from '../types';
import GalleryPage from './GalleryPage';
import FullScreenModal from './FullScreenModal';
import PageIndicator from './PageIndicator';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const GALLERY_HEIGHT = Math.round(SCREEN_H * 0.65);
const PAGE_WIDTH = SCREEN_W;

const NudgeButton = memo<{ onPress: () => void; opacity: Animated.Value }>(
  ({ onPress, opacity }) => (
    <Animated.View style={[styles.nudge, { opacity }]}>
      <TouchableOpacity onPress={onPress} style={styles.nudgeInner}>
        <Text style={styles.nudgeArrow}>›</Text>
      </TouchableOpacity>
    </Animated.View>
  ),
);

const SmartHeroGallery: React.FC = () => {
  const { items, loading, error, refetch } = useGallery();
  const pages = useMemo(() => buildPages(items, { lookahead: 12 }), [items]);

  const flatListRef = useRef<FlatList<PageLayout>>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const nudgeOpacity = useRef(new Animated.Value(1)).current;
  const nudgeHidden = useRef(false);

  const hideNudge = useCallback(() => {
    if (nudgeHidden.current) return;
    nudgeHidden.current = true;
    Animated.timing(nudgeOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [nudgeOpacity]);

  const handleNudgePress = useCallback(() => {
    flatListRef.current?.scrollToIndex({ index: 1, animated: true });
    hideNudge();
  }, [hideNudge]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        const idx = viewableItems[0].index ?? 0;
        setCurrentPage(idx);
        if (idx > 0) hideNudge();
      }
    },
  ).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  // This is the key handler - opens the modal
  const handleItemPress = useCallback(
    (item: GalleryItem) => {
      console.log('[Gallery] Item pressed, opening modal for:', item._id);
      const idx = items.findIndex(i => i._id === item._id);
      const finalIdx = idx >= 0 ? idx : 0;
      console.log('[Gallery] Modal index:', finalIdx);
      setModalIndex(finalIdx);
      setModalVisible(true);
    },
    [items],
  );

  const renderPage = useCallback(
    ({ item, index }: { item: PageLayout; index: number }) => (
      <GalleryPage
        page={item}
        pageWidth={PAGE_WIDTH}
        pageHeight={GALLERY_HEIGHT}
        isVisible={index === currentPage}
        onItemPress={handleItemPress}
      />
    ),
    [currentPage, handleItemPress],
  );

  const keyExtractor = useCallback(
    (_: PageLayout, index: number) => `page-${index}`,
    [],
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: PAGE_WIDTH,
      offset: PAGE_WIDTH * index,
      index,
    }),
    [],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Loading gallery...</Text>
      </View>
    );
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to load gallery</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={refetch}>
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (pages.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>No gallery items</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={{ height: GALLERY_HEIGHT }}>
        <FlatList
          ref={flatListRef}
          data={pages}
          renderItem={renderPage}
          keyExtractor={keyExtractor}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          getItemLayout={getItemLayout}
          removeClippedSubviews={Platform.OS === 'android'}
          maxToRenderPerBatch={3}
          windowSize={5}
          initialNumToRender={1}
        />
        {pages.length > 1 && (
          <NudgeButton onPress={handleNudgePress} opacity={nudgeOpacity} />
        )}
      </View>

      <View style={styles.indicatorRow}>
        <PageIndicator total={pages.length} currentIndex={currentPage} />
      </View>

      {/* Modal - rendered at root level so it's never clipped */}
      <FullScreenModal
        items={items}
        initialIndex={modalIndex}
        visible={modalVisible}
        onClose={() => {
          console.log('[Gallery] Modal closing');
          setModalVisible(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d0d0d' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d0d0d',
  },
  loadingText: { color: '#aaa', marginTop: 12, fontSize: 14 },
  errorText: { color: '#ff6b6b', fontSize: 16, marginBottom: 16 },
  retryBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: { color: '#000', fontWeight: '700', fontSize: 14 },
  nudge: {
    position: 'absolute',
    right: -1,
    top: '50%',
    marginTop: -24,
    zIndex: 10,
  },
  nudgeInner: {
    width: 40,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  nudgeArrow: {
    fontSize: 24,
    color: '#e0255f',
    fontWeight: '700',
    lineHeight: 26,
  },
  indicatorRow: { paddingTop: 4 },
});

export default SmartHeroGallery;
