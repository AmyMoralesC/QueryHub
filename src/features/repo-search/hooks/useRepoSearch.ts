import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { GitHubApiError, searchRepos } from "../services/githubApi";

export const REPOS_PER_PAGE = 5;

export const repoSearchKeys = {
  all: ["repo-search"] as const,
  search: (query: string) => [...repoSearchKeys.all, query.trim().toLowerCase()] as const,
};

/**
 * Searches GitHub five repositories at a time. Each "load more" fetches the
 * next page and appends it; switching the query keeps the old list on screen
 * until the new one arrives.
 */
export function useRepoSearch(query: string) {
  return useInfiniteQuery({
    queryKey: repoSearchKeys.search(query),
    queryFn: ({ pageParam, signal }) =>
      searchRepos({ query, page: pageParam, perPage: REPOS_PER_PAGE }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    // Search results barely move minute to minute, and the anonymous limit is 10 requests/min.
    staleTime: 5 * 60 * 1000,
    // Retrying a rate limit only burns more of it.
    retry: (failureCount, error) =>
      !(error instanceof GitHubApiError && error.isRateLimit) && failureCount < 2,
  });
}
