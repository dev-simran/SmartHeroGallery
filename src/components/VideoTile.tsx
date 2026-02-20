import React, { useState, useCallback, useRef, useEffect, memo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  ViewStyle,
} from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { videoUrls, videoThumbnailUrls } from '../utils/cdn';

interface VideoTileProps {
  src: string;
  isVisible: boolean;
  style?: ViewStyle;
  onPress?: () => void;
}

type PosterStage = 'preview' | 'processed' | 'original';
type VideoStage = 'processed' | 'original';

const VideoTile = memo<VideoTileProps>(({ src, isVisible, style, onPress }) => {
  const urls = videoUrls(src);
  const thumbUrls = videoThumbnailUrls(src);
  const [posterUri, setPosterUri] = useState(thumbUrls.preview);
  const [posterStage, setPosterStage] = useState<PosterStage>('preview');
  const [videoStage, setVideoStage] = useState<VideoStage>('processed');
  const [videoError, setVideoError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const videoRef = useRef<VideoRef>(null);

  useEffect(() => {
    if (!isVisible) {
      videoRef.current?.pause();
    } else {
      videoRef.current?.resume();
    }
  }, [isVisible]);

  const handlePosterError = useCallback(() => {
    setPosterStage(prev => {
      if (prev === 'preview') {
        setPosterUri(thumbUrls.processed);
        return 'processed';
      }
      if (prev === 'processed') {
        setPosterUri(thumbUrls.original);
        return 'original';
      }
      return 'original';
    });
  }, [thumbUrls]);

  const handleVideoError = useCallback(() => {
    if (videoStage === 'processed') {
      setVideoStage('original');
    } else {
      setVideoError(true);
    }
  }, [videoStage]);

  const handleRetry = useCallback(() => {
    setVideoError(false);
    setVideoStage('processed');
    setRetryCount(c => c + 1);
  }, []);

  const videoUri = videoStage === 'processed' ? urls.processed : urls.original;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.container, style]}
      onPress={onPress}
    >
      <Image
        source={{ uri: posterUri }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        onError={handlePosterError}
      />
      {!videoError && isVisible && (
        <Video
          key={`${videoUri}-${retryCount}`}
          ref={videoRef}
          source={{ uri: videoUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          muted
          repeat
          paused={!isVisible}
          poster={posterUri}
          posterResizeMode="cover"
          onError={handleVideoError}
        />
      )}
      <View style={styles.playIcon} pointerEvents="none">
        <Text style={styles.playText}>▶</Text>
      </View>
      {videoError && (
        <TouchableOpacity style={styles.retryOverlay} onPress={handleRetry}>
          <Text style={styles.retryText}>Tap to retry</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: '#111' },
  playIcon: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  playText: { color: '#fff', fontSize: 10 },
  retryOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});

export default VideoTile;
