import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';

interface PageIndicatorProps {
  total: number;
  currentIndex: number;
}

const PageIndicator = memo<PageIndicatorProps>(({ total, currentIndex }) => {
  // Show max 7 dots; if more pages, use a condensed version
  const maxDots = 7;
  const dots = total <= maxDots ? total : maxDots;

  return (
    <View style={styles.container}>
      {Array.from({ length: dots }).map((_, i) => {
        const actualIndex =
          total <= maxDots
            ? i
            : Math.round((i / (maxDots - 1)) * (total - 1));
        const isActive =
          total <= maxDots
            ? i === currentIndex
            : Math.abs(actualIndex - currentIndex) <
              Math.ceil(total / maxDots) / 2;

        return (
          <View
            key={i}
            style={[
              styles.dot,
              isActive ? styles.dotActive : styles.dotInactive,
            ]}
          />
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
  },
  dotActive: {
    backgroundColor: '#fff',
    width: 18,
    borderRadius: 3,
  },
  dotInactive: {
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
});

export default PageIndicator;
