import { useQuery } from "@tanstack/react-query";
import { fetchContributors } from "../services/githubApi";
import { retryTransientErrors } from "./useRepoSearch";

export const CONTRIBUTORS_SHOWN = 5;

export const contributorKeys = {
  all: ["contributors"] as const,
  repo: (fullName: string) => [...contributorKeys.all, fullName.toLowerCase()] as const,
};

/**
 * Loads the top contributors of the selected repository only once one is
 * selected. Contributor lists change slowly, so a repository opened twice reuses
 * the cached answer instead of spending the 60 requests/hour core limit.
 */
export function useRepoContributors(fullName: string | null) {
  return useQuery({
    queryKey: contributorKeys.repo(fullName ?? ""),
    queryFn: ({ signal }) => fetchContributors(fullName!, CONTRIBUTORS_SHOWN, signal),
    enabled: fullName !== null,
    staleTime: 30 * 60 * 1000,
    retry: retryTransientErrors,
  });
}
