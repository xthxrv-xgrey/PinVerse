import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSearchByImageMutation } from "@/features/pins/queries/useSearchByImageMutation";
import { validateImageFile } from "@/features/pins/utils/imageFile";
import { ImageSearchContext } from "./imageSearchContext";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const GUEST_MESSAGE = "Please sign in to search by image.";

export const ImageSearchProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const imageSearch = useSearchByImageMutation();
  const { search: runSearch, cancel: cancelSearch } = imageSearch;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const notifyGuest = useCallback(() => {
    setValidationError(GUEST_MESSAGE);
    toast.info(GUEST_MESSAGE, {
      action: {
        label: "Sign in",
        onClick: () => {
          window.location.href = `${apiBaseUrl}/api/v1/auth/google`;
        },
      },
    });
  }, []);

  const selectFile = useCallback(
    (picked: File): boolean => {
      if (!isAuthenticated) {
        notifyGuest();
        return false;
      }

      const error = validateImageFile(picked);
      if (error) {
        setValidationError(error);
        toast.error(error);
        return false;
      }

      setValidationError(null);
      setFile(picked);
      setPreviewUrl(URL.createObjectURL(picked));
      runSearch(picked);
      return true;
    },
    [isAuthenticated, notifyGuest, runSearch],
  );

  const retry = useCallback(() => {
    if (!file) return;
    runSearch(file);
  }, [file, runSearch]);

  const clear = useCallback(() => {
    cancelSearch();
    setFile(null);
    setPreviewUrl("");
    setValidationError(null);
  }, [cancelSearch]);

  const value = useMemo(
    () => ({
      file,
      previewUrl,
      pins: imageSearch.pins,
      isPending: imageSearch.isPending,
      isError: imageSearch.isError,
      error: imageSearch.error,
      validationError,
      selectFile,
      retry,
      clear,
      notifyGuest,
    }),
    [
      file,
      previewUrl,
      imageSearch.pins,
      imageSearch.isPending,
      imageSearch.isError,
      imageSearch.error,
      validationError,
      selectFile,
      retry,
      clear,
      notifyGuest,
    ],
  );

  return (
    <ImageSearchContext.Provider value={value}>
      {children}
    </ImageSearchContext.Provider>
  );
};
