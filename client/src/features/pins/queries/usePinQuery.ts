import { useQuery } from "@tanstack/react-query";
import { pinsApi } from "../api/pins.api";
import { pinKeys } from "./pinKeys";

export const usePinQuery = (id?: string) =>
  useQuery({
    queryKey: pinKeys.detail(id ?? ""),
    queryFn: ({ signal }) => pinsApi.getById(id!, signal),
    enabled: Boolean(id),
  });
