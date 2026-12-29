import { useQuery } from "@tanstack/react-query";
import { pinsApi } from "../api/pins.api";
import { pinKeys } from "./pinKeys";

export const useSearchPinsQuery = (q: string) => {
  const trimmed = q.trim();

  return useQuery({
    queryKey: pinKeys.search(trimmed),
    queryFn: ({ signal }) => pinsApi.search(trimmed, signal),
    enabled: trimmed.length > 0,
  });
};
