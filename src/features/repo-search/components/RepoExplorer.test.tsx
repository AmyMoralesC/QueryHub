import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Repo } from "../types/repo.types";
import { RepoExplorer } from "./RepoExplorer";

function makeRepo(id: number, name: string, stars: number): Repo {
  return {
    id,
    name,
    full_name: `owner/${name}`,
    html_url: `https://github.com/owner/${name}`,
    description: `${name} description`,
    language: "TypeScript",
    stargazers_count: stars,
    forks_count: 1,
    open_issues_count: 0,
    topics: [],
    license: null,
    created_at: "2020-01-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    pushed_at: "2026-12-01T00:00:00Z",
    owner: { login: "owner", avatar_url: "https://avatars.example/o.png", html_url: "https://github.com/owner" },
  };
}

const popular = [makeRepo(1, "alpha", 900), makeRepo(2, "beta", 800)];
const lucky = makeRepo(99, "lucky-find", 120);

beforeEach(() => {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/contributors")) return Response.json([]);
    const isRandomDraw = url.searchParams.get("q")?.includes("created:");
    const items = isRandomDraw ? [lucky] : popular;
    return Response.json({ total_count: items.length, incomplete_results: false, items });
  });
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => vi.restoreAllMocks());

function renderExplorer() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RepoExplorer currentYear={2026} />
    </QueryClientProvider>,
  );
}

const cardNames = () =>
  within(screen.getByRole("list", { name: "" }))
    .getAllByRole("button")
    .map((card) => card.textContent ?? "");

describe("RepoExplorer random pick", () => {
  it("pins any random repository first and drops it once another one is chosen", async () => {
    const user = userEvent.setup();
    renderExplorer();
    await screen.findByText("alpha description");

    await user.click(screen.getByRole("button", { name: /Al azar/ }));

    expect(await screen.findByText("Elegido al azar")).toBeInTheDocument();
    expect(cardNames()[0]).toContain("lucky-find");
    expect(screen.getByRole("heading", { name: "owner/lucky-find" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /owner\/beta/ }));

    expect(screen.queryByText("Elegido al azar")).not.toBeInTheDocument();
    expect(cardNames().join()).not.toContain("lucky-find");
    expect(screen.getByRole("heading", { name: "owner/beta" })).toBeInTheDocument();
  });

  it("drops the random pick when its panel is closed with the X", async () => {
    const user = userEvent.setup();
    renderExplorer();
    await screen.findByText("alpha description");

    await user.click(screen.getByRole("button", { name: /Al azar/ }));
    await screen.findByText("Elegido al azar");

    await user.click(screen.getByRole("button", { name: "Cerrar información del repositorio" }));

    expect(screen.queryByText("Elegido al azar")).not.toBeInTheDocument();
    expect(cardNames().join()).not.toContain("lucky-find");
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });
});
