// ============================================================
// Action Cable Hook — realtime donation updates
// ============================================================
import { useEffect, useRef } from 'react';
import { actionCable } from '../services/actionCable';
import { useDonationStore } from '../stores/donationStore';
import { useAuthStore } from '../stores/authStore';
import type { Donation } from '../types';

export function useActionCable(): void {
  const token = useAuthStore((s) => s.token);
  const addDonation = useDonationStore((s) => s.addDonation);
  const connectedRef = useRef(false);

  useEffect(() => {
    if (connectedRef.current) return;
    connectedRef.current = true;

    // Connect to Action Cable
    actionCable.connect(token ?? undefined);

    // Subscribe to new donations
    const unsubscribe = actionCable.onNewDonation((donation: Donation) => {
      addDonation(donation);
    });

    return () => {
      unsubscribe();
      actionCable.disconnect();
      connectedRef.current = false;
    };
  }, [token, addDonation]);
}
