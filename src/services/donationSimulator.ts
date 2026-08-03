// ============================================================
// Mock Donation Simulator — generates realistic fake donations
// for demo mode when the Rails backend isn't connected.
// ============================================================
import { randomUUID } from 'expo-crypto';
import type { Donation } from '../types';

const DONOR_NAMES = [
  'Olivia Martinez', 'Liam Johnson', 'Emma Williams', 'Noah Brown',
  'Ava Jones', 'Elijah Garcia', 'Sophia Miller', 'James Davis',
  'Isabella Rodriguez', 'Benjamin Wilson', 'Mia Anderson', 'Lucas Thomas',
  'Charlotte Taylor', 'Henry Moore', 'Amelia Jackson', 'Alexander Martin',
];

const MESSAGES = [
  'Keep changing the world! 🌍',
  'So inspired by your mission!',
  'My kids love what you do!',
  'Happy to support this cause',
  'Matching my friend\'s donation!',
  'You\'re making a real difference',
  'Saw your post — had to donate!',
  'Every bit counts! 💪',
  '',
  '',
  '',
];

const AMOUNTS = [5, 10, 15, 20, 25, 30, 50, 75, 100, 150, 200, 250, 500];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateMockDonation(): Donation {
  const isAnonymous = Math.random() < 0.15;
  const donorName = isAnonymous ? 'Anonymous' : pickRandom(DONOR_NAMES);
  const message = pickRandom(MESSAGES);

  return {
    id: randomUUID(),
    donorName,
    amount: pickRandom(AMOUNTS),
    message: message || undefined,
    createdAt: new Date().toISOString(),
    isAnonymous,
  };
}

type SimulatorCallback = (donation: Donation) => void;

let intervalId: ReturnType<typeof setTimeout> | null = null;

export function startDonationSimulator(
  callback: SimulatorCallback,
  minIntervalMs = 8_000,
  maxIntervalMs = 25_000,
): () => void {
  function scheduleNext() {
    const delay = minIntervalMs + Math.random() * (maxIntervalMs - minIntervalMs);
    intervalId = setTimeout(() => {
      callback(generateMockDonation());
      scheduleNext();
    }, delay);
  }

  scheduleNext();

  return () => {
    if (intervalId) {
      clearTimeout(intervalId);
      intervalId = null;
    }
  };
}
