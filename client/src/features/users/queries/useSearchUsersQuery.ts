import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import { userKeys } from "./userKeys";

const DEBOUNCE_MS = 300;

export const useSearchUsersQuery = (rawQuery: string) => {
  const trimmed = rawQuery.trim();
  const [debouncedQuery, setDebouncedQuery] = useState(trimmed);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [trimmed]);

  const activeQuery = trimmed ? debouncedQuery : "";

  return useQuery({
    queryKey: userKeys.search(activeQuery),
    queryFn: ({ signal }) => usersApi.search(activeQuery, signal),
    enabled: activeQuery.length >= 1,
  });
};
