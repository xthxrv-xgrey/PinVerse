import { useSyncExternalStore } from 'react';

function getColumnCount(): number {
  if (typeof window === 'undefined') return 4;

  const width = window.innerWidth;
  if (width >= 1536) return 6;
  if (width >= 1280) return 5;
  if (width >= 768) return 4;
  if (width >= 640) return 3;
  return 2;
}

function subscribe(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

export function useColumnCount() {
  return useSyncExternalStore(subscribe, getColumnCount, () => 4);
}
