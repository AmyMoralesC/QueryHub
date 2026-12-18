import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FILTERS,
  GitHubApiError,
  buildSearchQuery,
  buildRandomRepoUrl,
  buildSearchUrl,
  fetchContributors,
  fetchRandomRepo,
  randomCreatedRange,
} from "./githubApi";

afterEach(() => vi.restoreAllMocks());

describe("buildSearchQuery", () => {
  it("lists the most starred repositories when the term is empty", () => {
    expect(buildSearchQuery("   ")).toBe("stars:>1");
  });

  it("matches the term against repository names", () => {
    expect(buildSearchQuery(" react ")).toBe("react in:name");
  });

  it("adds the language and creation-year qualifiers", () => {
    expect(buildSearchQuery("ui", { ...DEFAULT_FILTERS, language: "TypeScript", year: 2024 })).toBe(
      "ui in:name language:TypeScript created:2024-01-01..2024-12-31",
    );
  });

  it("quotes languages with spaces", () => {
    expect(buildSearchQuery("", { ...DEFAULT_FILTERS, language: "Jupyter Notebook" })).toBe(
      'stars:>1 language:"Jupyter Notebook"',
    );
  });
});

describe("buildSearchUrl", () => {
  it("sorts by the chosen key and passes the page and page size", () => {
    const url = new URL(
      buildSearchUrl({ query: "react", filters: { ...DEFAULT_FILTERS, sort: "forks" }, page: 3, perPage: 5 }),
    );

    expect(url.pathname).toBe("/search/repositories");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "react in:name",
      sort: "forks",
      order: "desc",
      per_page: "5",
      page: "3",
    });
  });
});

describe("fetchContributors", () => {
  it("returns an empty list when GitHub answers 204 for an empty repo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 204 }));
    await expect(fetchContributors("a/b", 5)).resolves.toEqual([]);
  });

  it("does not treat a 'list too large' 403 as a rate limit", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json(
        { message: "The history or contributor list is too large to list contributors for this repository via the API." },
        { status: 403, headers: { "x-ratelimit-remaining": "41" } },
      ),
    );

    const error = await fetchContributors("torvalds/linux", 5).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GitHubApiError);
    expect((error as GitHubApiError).isRateLimit).toBe(false);
  });

  it("flags a 403 with no requests remaining as a rate limit", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json(
        { message: "API rate limit exceeded" },
        { status: 403, headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1800000000" } },
      ),
    );

    const error = (await fetchContributors("a/b", 5).catch((e: unknown) => e)) as GitHubApiError;
    expect(error.isRateLimit).toBe(true);
    expect(error.resetAt).toEqual(new Date(1_800_000_000_000));
  });
});

describe("random repository", () => {
  const sequence = (...values: number[]) => {
    let i = 0;
    return () => values[i++ % values.length]!;
  };

  it("draws a week inside the chosen year", () => {
    const range = randomCreatedRange({ ...DEFAULT_FILTERS, year: 2019 }, () => 0.999);
    expect(range).toBe("2019-12-25..2019-12-31");
    expect(randomCreatedRange({ ...DEFAULT_FILTERS, year: 2019 }, () => 0)).toBe("2019-01-01..2019-01-07");
  });

  it("searches any popular-enough repository created in that week, with the language filter", () => {
    const url = new URL(buildRandomRepoUrl("2019-01-01..2019-01-07", { ...DEFAULT_FILTERS, language: "Go" }));
    expect(url.searchParams.get("q")).toBe("stars:>=50 created:2019-01-01..2019-01-07 language:Go");
  });

  it("redraws a week that has no match and picks from the results", async () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ total_count: 0, incomplete_results: false, items: [] }))
      .mockResolvedValueOnce(Response.json({ total_count: 3, incomplete_results: false, items }));

    const repo = await fetchRandomRepo(DEFAULT_FILTERS, undefined, sequence(0.2, 0.5));

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(repo).toEqual({ id: 2 });
  });
});
