import { useQuery } from "@tanstack/react-query";
import { pinsApi } from "../api/pins.api";
import { pinKeys } from "./pinKeys";

export const useSimilarPinsQuery = (id?: string) =>
  useQuery({
    queryKey: pinKeys.similar(id ?? ""),
    queryFn: ({ signal }) => pinsApi.getSimilar(id!, signal),
    enabled: Boolean(id),
  });
