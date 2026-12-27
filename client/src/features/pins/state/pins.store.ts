import { create } from 'zustand';

import type { Pin } from '../api/pins.types';

interface PinsState {
  pins: Pin[];
  selectedPin: Pin | null;
  nextCursor: string | null;
  isLoading: boolean;

  setPins: (pins: Pin[]) => void;
  addPin: (pin: Pin) => void;
  setSelectedPin: (pin: Pin | null) => void;
  setNextCursor: (cursor: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  removePin: (id: string) => void;
  clearPins: () => void;
}

export const usePinsStore = create<PinsState>((set) => ({
  pins: [],
  selectedPin: null,
  nextCursor: null,
  isLoading: false,

  setPins: (pins) => set({ pins }),

  addPin: (pin) =>
    set((state) => ({
      pins: [pin, ...state.pins],
    })),

  setSelectedPin: (pin) => set({ selectedPin: pin }),

  setNextCursor: (cursor) => set({ nextCursor: cursor }),

  setIsLoading: (loading) => set({ isLoading: loading }),

  removePin: (id) =>
    set((state) => ({
      pins: state.pins.filter((pin) => pin._id !== id),
      selectedPin: state.selectedPin?._id === id ? null : state.selectedPin,
    })),

  clearPins: () =>
    set({
      pins: [],
      selectedPin: null,
      nextCursor: null,
      isLoading: false,
    }),
}));
