// ============================================================
// Animated Counter — smooth number transitions for live stats
// ============================================================
import React, { useEffect, useRef, useState } from 'react';
import { Text, Animated, type TextStyle, type StyleProp } from 'react-native';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  style?: StyleProp<TextStyle>;
  formatter?: (val: number) => string;
}

export default function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 600,
  style,
  formatter,
}: AnimatedCounterProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);

  useEffect(() => {
    const from = previousValue.current;
    const to = value;
    previousValue.current = value;

    if (from === to) return;

    animatedValue.setValue(0);

    const listener = animatedValue.addListener(({ value: progress }) => {
      const current = Math.round(from + (to - from) * progress);
      setDisplayValue(current);
    });

    Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      useNativeDriver: false, // text changes can't use native driver
    }).start();

    return () => {
      animatedValue.removeListener(listener);
    };
  }, [value, duration, animatedValue]);

  const formatted = formatter
    ? formatter(displayValue)
    : displayValue.toLocaleString();

  return (
    <Text style={style}>
      {prefix}{formatted}{suffix}
    </Text>
  );
}
