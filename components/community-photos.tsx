'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Contribution } from '@/lib/contribution-types';

const PhotoContext = createContext<Record<string, Contribution>>({});
export function CommunityPhotos({ children, enabled = true }: { children: ReactNode; enabled?: boolean }) {
  const [photos, setPhotos] = useState<Record<string, Contribution>>({});
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch('/api/contributions?scope=photos', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Photos unavailable');
      return response.json() as Promise<{items:Contribution[]}>;
    }).then(data => {
      const next: Record<string, Contribution> = {};
      for (const item of data.items as Contribution[]) if (item.instrumentId && !next[item.instrumentId]) next[item.instrumentId] = item;
      setPhotos(next);
    }).catch(() => {});
    return () => controller.abort();
  }, [enabled]);
  return <PhotoContext.Provider value={photos}>{children}</PhotoContext.Provider>;
}
export const useInstrumentPhoto = (id: string) => useContext(PhotoContext)[id];
