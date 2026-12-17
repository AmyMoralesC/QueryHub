import { config } from "@/lib/config";
import type { RepoSearchPage, RepoSearchParams, RepoSearchResponse } from "../types/repo.types";

/** GitHub serves at most the first 1000 results of any search. */
export const SEARCH_RESULT_LIMIT = 1000;

/** With no search term, list the most starred repositories on GitHub. */
const POPULAR_QUERY = "stars:>1";

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** When the rate limit resets, if GitHub said so. */
    readonly resetAt: Date | null = null,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }

  get isRateLimit() {
    return this.status === 403 || this.status === 429;
  }
}

export function buildSearchQuery(term: string) {
  const trimmed = term.trim();
  return trimmed ? `${trimmed} in:name` : POPULAR_QUERY;
}

export function buildSearchUrl({ query, page, perPage }: RepoSearchParams) {
  const url = new URL("/search/repositories", config.githubApiUrl);
  url.searchParams.set("q", buildSearchQuery(query));
  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("page", String(page));
  return url.toString();
}

function readResetTime(response: Response) {
  const reset = response.headers.get("x-ratelimit-reset");
  return reset ? new Date(Number(reset) * 1000) : null;
}

export async function searchRepos(
  params: RepoSearchParams,
  signal?: AbortSignal,
): Promise<RepoSearchPage> {
  const response = await fetch(buildSearchUrl(params), {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new GitHubApiError(
      body?.message ?? `GitHub respondió ${response.status}`,
      response.status,
      readResetTime(response),
    );
  }

  const data = (await response.json()) as RepoSearchResponse;
  const reachable = Math.min(data.total_count, SEARCH_RESULT_LIMIT);

  return {
    repos: data.items,
    page: params.page,
    totalCount: data.total_count,
    hasMore: params.page * params.perPage < reachable,
  };
}
