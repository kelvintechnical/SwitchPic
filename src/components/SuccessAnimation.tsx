/**
 * Simple success state UI (checkmark + message).
 * For a richer animation you can add Lottie or Reanimated keyframe animations.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#34C759',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  check: {
    width: 28,
    height: 28,
    borderLeftWidth: 4,
    borderBottomWidth: 4,
    borderColor: '#fff',
    transform: [{ rotate: '-45deg' }, { translateX: 4 }, { translateY: -4 }],
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.8,
  },
});

interface SuccessAnimationProps {
  title?: string;
  subtitle?: string;
  textColor?: string;
}

export function SuccessAnimation({
  title = 'Conversion complete',
  subtitle,
  textColor = '#000',
}: SuccessAnimationProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withSpring(1.2, { damping: 12 }),
      withSpring(1)
    );
    opacity.value = withTiming(1, { duration: 300 });
  }, [scale, opacity]);

  const animatedCircle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const animatedText = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.circle, animatedCircle]}>
        <View style={styles.check} />
      </Animated.View>
      <Animated.View style={animatedText}>
        <Text style={[styles.title, { color: textColor }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: textColor }]}>{subtitle}</Text>
        )}
      </Animated.View>
    </View>
  );
}
