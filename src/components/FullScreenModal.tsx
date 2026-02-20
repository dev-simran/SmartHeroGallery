import React, { useState, useRef, useCallback, memo, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Dimensions,
  FlatList,
  StatusBar,
  Platform,
  PanResponder,
  Animated,
  Image,
} from 'react-native';
import Video from 'react-native-video';
import { GalleryItem } from '../types';
import { imageUrls, videoUrls, videoThumbnailUrls } from '../utils/cdn';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const ZoomableImage = memo<{ uri: string }>(({ uri }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const currentScale = useRef(1);
  const currentTX = useRef(0);
  const currentTY = useRef(0);
  const initialDistance = useRef<number | null>(null);
  const scaleAtPinchStart = useRef(1);
  const lastTap = useRef(0);

  function dist(touches: any[]) {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function resetZoom() {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();
    currentScale.current = 1;
    currentTX.current = 0;
    currentTY.current = 0;
  }

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: evt => {
        const t = evt.nativeEvent.touches;
        if (t.length === 2) {
          initialDistance.current = dist(t);
          scaleAtPinchStart.current = currentScale.current;
        }
      },
      onPanResponderMove: (evt, g) => {
        const t = evt.nativeEvent.touches;
        if (t.length === 2) {
          if (initialDistance.current == null) {
            initialDistance.current = dist(t);
            scaleAtPinchStart.current = currentScale.current;
            return;
          }
          const newScale = Math.max(
            1,
            Math.min(
              5,
              scaleAtPinchStart.current * (dist(t) / initialDistance.current),
            ),
          );
          scale.setValue(newScale);
          currentScale.current = newScale;
        } else if (t.length === 1 && currentScale.current > 1) {
          translateX.setValue(currentTX.current + g.dx);
          translateY.setValue(currentTY.current + g.dy);
        }
      },
      onPanResponderRelease: (_, g) => {
        initialDistance.current = null;
        if (currentScale.current > 1) {
          currentTX.current += g.dx;
          currentTY.current += g.dy;
        }
        const now = Date.now();
        if (now - lastTap.current < 300) {
          currentScale.current > 1
            ? resetZoom()
            : (() => {
                Animated.spring(scale, {
                  toValue: 2.5,
                  useNativeDriver: true,
                }).start();
                currentScale.current = 2.5;
              })();
        }
        lastTap.current = now;
        if (currentScale.current < 1) resetZoom();
      },
    }),
  ).current;

  return (
    <Animated.View
      style={[
        styles.itemContainer,
        { transform: [{ scale }, { translateX }, { translateY }] },
      ]}
      {...pan.panHandlers}
    >
      <Image
        source={{ uri }}
        style={{ width: SCREEN_W, height: SCREEN_H }}
        resizeMode="contain"
      />
    </Animated.View>
  );
});

const FullScreenItem = memo<{ item: GalleryItem; isActive: boolean }>(
  ({ item, isActive }) => {
    if (item.type === 'video') {
      const vUrls = videoUrls(item.src);
      const tUrls = videoThumbnailUrls(item.src);
      return (
        <View style={styles.itemContainer}>
          <Video
            source={{ uri: vUrls.processed }}
            style={styles.fullVideo}
            resizeMode="contain"
            muted={false}
            repeat
            paused={!isActive}
            poster={tUrls.processed}
            posterResizeMode="contain"
          />
        </View>
      );
    }
    return <ZoomableImage uri={imageUrls(item.src).processed} />;
  },
);

interface FullScreenModalProps {
  items: GalleryItem[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
}

const FullScreenModal = memo<FullScreenModalProps>(
  ({ items, initialIndex, visible, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
      if (visible) {
        setCurrentIndex(initialIndex);
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: initialIndex,
            animated: false,
          });
        }, 50);
      }
    }, [visible, initialIndex]);

    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
      if (viewableItems.length > 0)
        setCurrentIndex(viewableItems[0].index ?? 0);
    });
    const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 });

    const renderItem = useCallback(
      ({ item, index }: { item: GalleryItem; index: number }) => (
        <FullScreenItem item={item} isActive={index === currentIndex} />
      ),
      [currentIndex],
    );

    return (
      <Modal
        visible={visible}
        transparent={false}
        animationType="fade"
        onRequestClose={onClose}
        statusBarTranslucent
      >
        <StatusBar hidden />
        <View style={styles.modalRoot}>
          <FlatList
            ref={flatListRef}
            data={items}
            renderItem={renderItem}
            keyExtractor={(item: GalleryItem) => item._id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged.current}
            viewabilityConfig={viewabilityConfig.current}
            getItemLayout={(_, index) => ({
              length: SCREEN_W,
              offset: SCREEN_W * index,
              index,
            })}
            initialScrollIndex={initialIndex}
          />
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>
          <View style={styles.pageIndicator}>
            <Text style={styles.pageText}>
              {currentIndex + 1} / {items.length}
            </Text>
          </View>
        </View>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  modalRoot: { flex: 1, backgroundColor: '#000' },
  itemContainer: {
    width: SCREEN_W,
    height: SCREEN_H,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullVideo: { width: SCREEN_W, height: SCREEN_H },
  closeBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeTxt: { color: '#fff', fontSize: 16 },
  pageIndicator: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pageText: { color: '#fff', fontSize: 13 },
});

export default FullScreenModal;
