// ============================================================
// Demo-mode hook — simulates incoming donations
// ============================================================
import { useEffect } from 'react';
import { useDonationStore } from '../stores/donationStore';
import { startDonationSimulator } from '../services/donationSimulator';

export function useDonationSimulator(enabled = true): void {
  const addDonation = useDonationStore((s) => s.addDonation);

  useEffect(() => {
    if (!enabled) return;

    const stop = startDonationSimulator((donation) => {
      addDonation(donation);
    });

    return stop;
  }, [enabled, addDonation]);
}
