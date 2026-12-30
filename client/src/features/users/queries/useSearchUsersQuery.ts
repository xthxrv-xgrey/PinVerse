import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

const DEBOUNCE_MS = 300;

export const useSearchUsersQuery = (rawQuery: string) => {
  const trimmed = rawQuery.trim();
  const [debouncedQuery, setDebouncedQuery] = useState(trimmed);

  useEffect(() => {
    if (!trimmed) {
      setDebouncedQuery("");
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [trimmed]);

  return useQuery({
    queryKey: userKeys.search(debouncedQuery),
    queryFn: ({ signal }) => usersApi.search(debouncedQuery, signal),
    enabled: debouncedQuery.length >= 1,
  });
};
