import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Image,
  ImageStyle,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { imageUrls } from '../utils/cdn';

interface ProgressiveImageProps {
  src: string;
  style?: ImageStyle;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
}

type Stage = 'preview' | 'processed' | 'original' | 'error';

const ProgressiveImage = memo<ProgressiveImageProps>(
  ({ src, style, resizeMode = 'cover' }) => {
    const urls = imageUrls(src);
    const [stage, setStage] = useState<Stage>('preview');
    const [mainLoaded, setMainLoaded] = useState(false);

    const getUri = (): string => {
      switch (stage) {
        case 'preview':
          return urls.preview;
        case 'processed':
          return urls.processed;
        case 'original':
          return urls.original;
        default:
          return urls.original;
      }
    };

    const handleError = useCallback(() => {
      setStage(prev => {
        if (prev === 'preview') return 'processed';
        if (prev === 'processed') return 'original';
        return 'error';
      });
    }, []);

    const handleLoad = useCallback(() => {
      if (stage === 'preview') {
        setStage('processed');
      } else {
        setMainLoaded(true);
      }
    }, [stage]);

    if (stage === 'error') {
      return (
        <View style={[styles.container, style, styles.errorBox]}>
          <ActivityIndicator color="#888" />
        </View>
      );
    }

    return (
      <View style={[styles.container, style]}>
        {!mainLoaded && (
          <Image
            source={{ uri: urls.preview }}
            style={[StyleSheet.absoluteFill, { opacity: 0.6 }]}
            resizeMode={resizeMode}
            blurRadius={2}
          />
        )}
        <Image
          source={{ uri: getUri() }}
          style={StyleSheet.absoluteFill}
          resizeMode={resizeMode}
          onError={handleError}
          onLoad={handleLoad}
          fadeDuration={stage === 'processed' ? 200 : 0}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: { overflow: 'hidden', backgroundColor: '#1a1a1a' },
  errorBox: { justifyContent: 'center', alignItems: 'center' },
});

export default ProgressiveImage;
