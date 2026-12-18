import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { GitHubApiError, searchRepos } from "../services/githubApi";
import type { RepoFilters } from "../types/repo.types";

export const REPOS_PER_PAGE = 5;

export const repoSearchKeys = {
  all: ["repo-search"] as const,
  search: (query: string, filters: RepoFilters) =>
    [...repoSearchKeys.all, query.trim().toLowerCase(), filters] as const,
};

/**
 * Retries only what can succeed on a second try: network failures and 5xx.
 * A 4xx answer (a rate limit above all) comes back the same, and retrying a
 * rate limit only burns more of it.
 */
export function retryTransientErrors(failureCount: number, error: Error) {
  const isClientError = error instanceof GitHubApiError && error.status < 500;
  return !isClientError && failureCount < 2;
}

/**
 * Searches GitHub five repositories at a time. Each "load more" fetches the
 * next page and appends it; switching the query or a filter keeps the old
 * list on screen until the new one arrives.
 */
export function useRepoSearch(query: string, filters: RepoFilters) {
  return useInfiniteQuery({
    queryKey: repoSearchKeys.search(query, filters),
    queryFn: ({ pageParam, signal }) =>
      searchRepos({ query, filters, page: pageParam, perPage: REPOS_PER_PAGE }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    placeholderData: keepPreviousData,
    // Search results barely move minute to minute, and the anonymous limit is 10 requests/min.
    staleTime: 5 * 60 * 1000,
    retry: retryTransientErrors,
  });
}
