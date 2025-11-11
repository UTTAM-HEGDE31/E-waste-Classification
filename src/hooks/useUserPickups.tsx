// src/hooks/useUserPickups.tsx
import { useState, useEffect } from 'react';
import { apiGet } from '@/lib/api';

// Re-using the Pickup interface from our other hook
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

export function useUserPickups(userId?: string) {
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let canceled = false;
    async function fetchData() {
      try {
        const qs = userId ? `?userId=${encodeURIComponent(userId)}` : '';
        const data = await apiGet<Pickup[]>(`/pickups${qs}`);
        if (!canceled) setPickups(data);
      } finally {
        if (!canceled) setLoading(false);
      }
    }
    fetchData();

    // simple polling to simulate real-time updates
    const interval = setInterval(fetchData, 3000);
    return () => {
      canceled = true;
      clearInterval(interval);
    };
  }, [userId]);

  return { pickups, loading };
}