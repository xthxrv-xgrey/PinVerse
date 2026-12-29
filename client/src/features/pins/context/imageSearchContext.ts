import { createContext, useContext } from "react";
import type { Pin } from "@/features/pins/api/pins.api";

export interface ImageSearchContextValue {
  file: File | null;
  previewUrl: string;
  pins: Pin[];
  isPending: boolean;
  isError: boolean;
  error: unknown;
  validationError: string | null;
  selectFile: (file: File) => boolean;
  retry: () => void;
  clear: () => void;
  notifyGuest: () => void;
}

export const ImageSearchContext =
  createContext<ImageSearchContextValue | null>(null);

export const useImageSearch = (): ImageSearchContextValue => {
  const value = useContext(ImageSearchContext);
  if (!value) {
    throw new Error("useImageSearch must be used within ImageSearchProvider");
  }
  return value;
};
