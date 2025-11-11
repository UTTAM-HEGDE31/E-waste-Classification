// src/hooks/usePickupDocument.tsx
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';

export interface Pickup {
  id: number;
  userId?: string;
  action?: string;
  status?: string;
  requested_at?: string;
  eWasteClassification?: string | null;
  eWasteClassificationConfidence?: number | null;
  eWasteClassificationStatus?: 'processing' | 'completed' | 'error' | null;
}

export function usePickupDocument(pickupId: string) {
  const [pickup, setPickup] = useState<Pickup | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pickupId) return;
    let canceled = false;
    async function fetchOnce() {
      try {
        const data = await apiGet<Pickup>(`/pickups/${pickupId}`);
        if (!canceled) setPickup(data);
      } finally {
        if (!canceled) setLoading(false);
      }
    }
    fetchOnce();
    const interval = setInterval(fetchOnce, 2000);
    return () => {
      canceled = true;
      clearInterval(interval);
    };
  }, [pickupId]);

  return { pickup, loading };
}