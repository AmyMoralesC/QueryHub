import { describe, expect, it } from "vitest";
import { buildSearchQuery, buildSearchUrl } from "./githubApi";

describe("buildSearchQuery", () => {
  it("lists the most starred repositories when the term is empty", () => {
    expect(buildSearchQuery("   ")).toBe("stars:>1");
  });

  it("matches the term against repository names", () => {
    expect(buildSearchQuery(" react ")).toBe("react in:name");
  });
});

describe("buildSearchUrl", () => {
  it("sorts by stars and passes the page and page size", () => {
    const url = new URL(buildSearchUrl({ query: "react", page: 3, perPage: 5 }));

    expect(url.pathname).toBe("/search/repositories");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "react in:name",
      sort: "stars",
      order: "desc",
      per_page: "5",
      page: "3",
    });
  });
});
