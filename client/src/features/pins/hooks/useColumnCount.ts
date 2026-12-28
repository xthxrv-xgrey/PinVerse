import { useSyncExternalStore } from "react";

const getColumns = () => {
  const width = window.innerWidth;
  if (width >= 1536) return 6;
  if (width >= 1280) return 5;
  if (width >= 768) return 4;
  if (width >= 640) return 3;
  return 2;
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

export const useColumnCount = () => useSyncExternalStore(subscribe, getColumns);
