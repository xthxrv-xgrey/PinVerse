import { useCallback, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { pinsApi, type Pin } from "../api/pins.api";

export const useSearchByImageMutation = () => {
  const abortRef = useRef<AbortController | null>(null);

  const mutation = useMutation<Pin[], unknown, File>({
    mutationFn: async (file) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        return await pinsApi.searchByImage(file, controller.signal);
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    retry: false,
  });

  const { reset } = mutation;

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    reset();
  }, [reset]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const isAborted = mutation.isError && axios.isCancel(mutation.error);

  return {
    pins: mutation.data ?? [],
    search: mutation.mutate,
    cancel,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError && !isAborted,
    error: isAborted ? null : mutation.error,
  };
};
