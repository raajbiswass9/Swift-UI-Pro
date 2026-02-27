import React, { useRef, useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '@/constants/colors';

export const ITEM_HEIGHT = 46;
export const VISIBLE_ITEMS = 5;
export const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

interface Props {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  flex?: number;
  width?: number;
}

export function WheelPicker({ items, selectedIndex, onSelect, flex, width }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const [highlightIdx, setHighlightIdx] = useState(selectedIndex);
  const isMountedRef = useRef(false);
  const isUserScrollingRef = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isMountedRef.current) {
        isMountedRef.current = true;
        scrollRef.current?.scrollTo({
          y: selectedIndex * ITEM_HEIGHT,
          animated: false,
        });
        setHighlightIdx(selectedIndex);
      } else if (!isUserScrollingRef.current) {
        scrollRef.current?.scrollTo({
          y: selectedIndex * ITEM_HEIGHT,
          animated: true,
        });
        setHighlightIdx(selectedIndex);
      }
    }, 60);
    return () => clearTimeout(timeout);
  }, [selectedIndex]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const raw = e.nativeEvent.contentOffset.y / ITEM_HEIGHT;
    const idx = Math.round(Math.max(0, Math.min(items.length - 1, raw)));
    setHighlightIdx(idx);
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    isUserScrollingRef.current = false;
    const raw = e.nativeEvent.contentOffset.y / ITEM_HEIGHT;
    const idx = Math.round(Math.max(0, Math.min(items.length - 1, raw)));
    setHighlightIdx(idx);
    onSelect(idx);
  };

  const containerStyle: object[] = [styles.container];
  if (flex !== undefined) containerStyle.push({ flex });
  if (width !== undefined) containerStyle.push({ width });

  const FADE_COLOR = COLORS.backgroundMid;

  return (
    <View style={containerStyle}>
      <View style={styles.selectionLine} />
      <View style={styles.selectionLineBottom} />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        scrollsToTop={false}
        nestedScrollEnabled
        onScrollBeginDrag={() => { isUserScrollingRef.current = true; }}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
      >
        {items.map((item, i) => (
          <View key={i} style={styles.item}>
            <Text
              style={[
                styles.itemText,
                i === highlightIdx ? styles.selectedText : styles.dimText,
                Math.abs(i - highlightIdx) === 1 && styles.nearText,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {item}
            </Text>
          </View>
        ))}
      </ScrollView>

      <LinearGradient
        colors={[FADE_COLOR, FADE_COLOR + 'D0', FADE_COLOR + '00']}
        locations={[0, 0.5, 1]}
        style={[styles.fade, styles.fadeTop]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={[FADE_COLOR + '00', FADE_COLOR + 'D0', FADE_COLOR]}
        locations={[0, 0.5, 1]}
        style={[styles.fade, styles.fadeBottom]}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: PICKER_HEIGHT,
    overflow: 'hidden',
  },
  selectionLine: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2,
    left: 4,
    right: 4,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.accent + '50',
    zIndex: 3,
  },
  selectionLineBottom: {
    position: 'absolute',
    top: ITEM_HEIGHT * 3,
    left: 4,
    right: 4,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.accent + '50',
    zIndex: 3,
  },
  item: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  itemText: {
    textAlign: 'center',
  },
  selectedText: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: COLORS.text,
  },
  nearText: {
    fontSize: 17,
    color: COLORS.textSecondary,
  },
  dimText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: COLORS.textDim,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: ITEM_HEIGHT * 2,
    zIndex: 2,
    pointerEvents: 'none',
  } as object,
  fadeTop: {
    top: 0,
  },
  fadeBottom: {
    bottom: 0,
  },
});
