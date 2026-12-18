import { config } from "@/lib/config";
import type {
  Contributor,
  Repo,
  RepoFilters,
  RepoSearchPage,
  RepoSearchParams,
  RepoSearchResponse,
} from "../types/repo.types";

/** GitHub serves at most the first 1000 results of any search. */
export const SEARCH_RESULT_LIMIT = 1000;

/** With no search term, list the most starred repositories on GitHub. */
const POPULAR_QUERY = "stars:>1";

export const DEFAULT_FILTERS: RepoFilters = { language: "", year: null, sort: "stars" };

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** When the rate limit resets, if GitHub said so. */
    readonly resetAt: Date | null = null,
    /**
     * GitHub also answers 403 for things that are not limits, such as a
     * contributor list too large to compute, so callers say which it was.
     */
    readonly isRateLimit = status === 403 || status === 429,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

/** Quotes a qualifier value when it has spaces, e.g. language:"Jupyter Notebook". */
function qualifier(name: string, value: string) {
  return /\s/.test(value) ? `${name}:"${value}"` : `${name}:${value}`;
}

export function buildSearchQuery(term: string, filters: RepoFilters = DEFAULT_FILTERS) {
  const trimmed = term.trim();
  const parts = [trimmed ? `${trimmed} in:name` : POPULAR_QUERY];

  if (filters.language) parts.push(qualifier("language", filters.language));
  if (filters.year !== null) {
    parts.push(`created:${filters.year}-01-01..${filters.year}-12-31`);
  }

  return parts.join(" ");
}

export function buildSearchUrl({ query, filters, page, perPage }: RepoSearchParams) {
  const url = new URL("/search/repositories", config.githubApiUrl);
  url.searchParams.set("q", buildSearchQuery(query, filters));
  url.searchParams.set("sort", filters.sort);
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("page", String(page));
  return url.toString();
}

function readResetTime(response: Response) {
  const reset = response.headers.get("x-ratelimit-reset");
  return reset ? new Date(Number(reset) * 1000) : null;
}

/** Primary limits report 0 remaining; secondary limits only say so in the message. */
function isRateLimitResponse(response: Response, message: string) {
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  return response.headers.get("x-ratelimit-remaining") === "0" || /rate limit/i.test(message);
}

async function githubFetch(url: string, signal?: AbortSignal) {
  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    const message = body?.message ?? `GitHub respondió ${response.status}`;
    throw new GitHubApiError(
      message,
      response.status,
      readResetTime(response),
      isRateLimitResponse(response, message),
    );
  }

  return response;
}

export async function searchRepos(
  params: RepoSearchParams,
  signal?: AbortSignal,
): Promise<RepoSearchPage> {
  const response = await githubFetch(buildSearchUrl(params), signal);
  const data = (await response.json()) as RepoSearchResponse;
  const reachable = Math.min(data.total_count, SEARCH_RESULT_LIMIT);

  return {
    repos: data.items,
    page: params.page,
    totalCount: data.total_count,
    hasMore: params.page * params.perPage < reachable,
  };
}

export function buildContributorsUrl(fullName: string, perPage: number) {
  const url = new URL(`/repos/${fullName}/contributors`, config.githubApiUrl);
  url.searchParams.set("per_page", String(perPage));
  return url.toString();
}

/** Top contributors by commit count. Empty repositories answer 204 with no body. */
export async function fetchContributors(
  fullName: string,
  perPage: number,
  signal?: AbortSignal,
): Promise<Contributor[]> {
  const response = await githubFetch(buildContributorsUrl(fullName, perPage), signal);
  if (response.status === 204) return [];
  return (await response.json()) as Contributor[];
}

/** Random picks come from repositories created from here on. */
const RANDOM_FIRST_DAY = Date.UTC(2010, 0, 1);
const DAY_MS = 24 * 60 * 60 * 1000;
/** How many days a random draw searches; a week leaves enough candidates even with a language filter. */
const RANDOM_WINDOW_DAYS = 7;
/** Keeps random picks to repositories someone actually uses. */
const RANDOM_MIN_STARS = 50;
const RANDOM_ATTEMPTS = 3;

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

/**
 * A random week to search in: within the chosen year when the year filter is
 * set, otherwise anywhere between 2010 and today.
 */
export function randomCreatedRange(filters: RepoFilters, random: () => number, now = Date.now()) {
  const start = filters.year === null ? RANDOM_FIRST_DAY : Date.UTC(filters.year, 0, 1);
  const end = Math.min(filters.year === null ? now : Date.UTC(filters.year, 11, 31), now);
  const lastStart = Math.max(start, end - (RANDOM_WINDOW_DAYS - 1) * DAY_MS);
  const from = start + Math.floor(random() * ((lastStart - start) / DAY_MS + 1)) * DAY_MS;
  return `${isoDay(from)}..${isoDay(from + (RANDOM_WINDOW_DAYS - 1) * DAY_MS)}`;
}

export function buildRandomRepoUrl(range: string, filters: RepoFilters) {
  const parts = [`stars:>=${RANDOM_MIN_STARS}`, `created:${range}`];
  if (filters.language) parts.push(qualifier("language", filters.language));

  const url = new URL("/search/repositories", config.githubApiUrl);
  url.searchParams.set("q", parts.join(" "));
  url.searchParams.set("per_page", "30");
  return url.toString();
}

/**
 * Picks any repository on GitHub, not just the ones on screen: it searches a
 * random week of creations and takes one result at random. A week with no
 * match (likely with a rare language) is redrawn a couple of times.
 */
export async function fetchRandomRepo(
  filters: RepoFilters,
  signal?: AbortSignal,
  random: () => number = Math.random,
): Promise<Repo> {
  for (let attempt = 0; attempt < RANDOM_ATTEMPTS; attempt++) {
    const url = buildRandomRepoUrl(randomCreatedRange(filters, random), filters);
    const response = await githubFetch(url, signal);
    const { items } = (await response.json()) as RepoSearchResponse;
    const repo = items[Math.floor(random() * items.length)];
    if (repo) return repo;
  }
  throw new GitHubApiError("No encontramos un repositorio al azar con esos filtros. Prueba otra vez.", 404);
}
