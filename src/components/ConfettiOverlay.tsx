// ============================================================
// Confetti Overlay — fires on new donations
// ============================================================
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Dimensions } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { useDonationStore } from '../stores/donationStore';

const { width, height } = Dimensions.get('window');

export default function ConfettiOverlay() {
  const donationCount = useDonationStore((s) => s.donations.length);
  const prevCount = useRef(donationCount);
  const [shouldFire, setShouldFire] = useState(false);
  const cannonRef = useRef<ConfettiCannon>(null);

  useEffect(() => {
    if (donationCount > prevCount.current) {
      setShouldFire(true);
      // Reset after animation completes
      const timer = setTimeout(() => setShouldFire(false), 3000);
      prevCount.current = donationCount;
      return () => clearTimeout(timer);
    }
    prevCount.current = donationCount;
  }, [donationCount]);

  if (!shouldFire) return null;

  return (
    <ConfettiCannon
      ref={cannonRef}
      count={80}
      origin={{ x: width / 2, y: -20 }}
      autoStart
      fadeOut
      explosionSpeed={400}
      fallSpeed={2500}
      colors={['#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899']}
      autoStartDelay={0}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
});
