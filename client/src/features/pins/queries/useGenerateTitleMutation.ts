import { useCallback, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { pinsApi } from "../api/pins.api";

export const useGenerateTitleMutation = () => {
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const mutation = useMutation<
    { title: string; requestId: number },
    unknown,
    File
  >({
    mutationFn: async (file) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = ++requestIdRef.current;

      try {
        const title = await pinsApi.generateTitle(file, controller.signal);
        return { title, requestId };
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    retry: false,
  });

  const { mutateAsync, reset } = mutation;

  const generate = useCallback(
    async (file: File): Promise<string | null> => {
      const currentRequestId = requestIdRef.current + 1;
      try {
        const result = await mutateAsync(file);
        if (result.requestId !== requestIdRef.current) {
          return null;
        }
        return result.title.trim().slice(0, 100);
      } catch (err) {
        if (axios.isCancel(err) || currentRequestId !== requestIdRef.current) {
          return null;
        }
        throw err;
      }
    },
    [mutateAsync],
  );

  const cancel = useCallback(() => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    reset();
  }, [reset]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    generate,
    cancel,
    isPending: mutation.isPending,
  };
};
