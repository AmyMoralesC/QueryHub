import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { fetchRandomRepo } from "../services/githubApi";
import type { Repo, RepoFilters } from "../types/repo.types";
import { retryTransientErrors } from "./useRepoSearch";

export const randomRepoKeys = {
  all: ["random-repo"] as const,
  draw: (filters: RepoFilters, draw: number) => [...randomRepoKeys.all, filters, draw] as const,
};

/**
 * Draws a random repository on demand. Each roll is its own query (the draw
 * counter is in the key), run through the QueryClient so it shares retry and
 * cancellation behaviour with the rest of the app; staleTime 0 means a roll
 * never reuses an earlier answer.
 */
export function useRandomRepo() {
  const queryClient = useQueryClient();
  const draws = useRef(0);
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const pick = useCallback(
    async (filters: RepoFilters): Promise<Repo | null> => {
      setIsPicking(true);
      setError(null);
      try {
        return await queryClient.fetchQuery({
          queryKey: randomRepoKeys.draw(filters, ++draws.current),
          queryFn: ({ signal }) => fetchRandomRepo(filters, signal),
          staleTime: 0,
          gcTime: 0,
          retry: retryTransientErrors,
        });
      } catch (caught) {
        setError(caught instanceof Error ? caught : new Error(String(caught)));
        return null;
      } finally {
        setIsPicking(false);
      }
    },
    [queryClient],
  );

  return { pick, isPicking, error };
}
