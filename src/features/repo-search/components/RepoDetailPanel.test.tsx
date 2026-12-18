import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Contributor, Repo } from "../types/repo.types";
import { RepoCard } from "./RepoCard";
import { RepoDetailPanel } from "./RepoDetailPanel";

afterEach(() => vi.restoreAllMocks());

const repo: Repo = {
  id: 1,
  name: "react",
  full_name: "facebook/react",
  html_url: "https://github.com/facebook/react",
  description: "The library for web and native user interfaces.",
  language: "JavaScript",
  stargazers_count: 230_000,
  forks_count: 47_000,
  open_issues_count: 900,
  topics: ["ui", "frontend"],
  license: { spdx_id: "MIT", name: "MIT License" },
  created_at: "2013-05-24T16:15:54Z",
  updated_at: "2026-12-16T10:00:00Z",
  pushed_at: "2026-12-16T10:00:00Z",
  owner: { login: "facebook", avatar_url: "https://avatars.example/fb.png", html_url: "https://github.com/facebook" },
};

const contributors: Contributor[] = [
  { id: 10, login: "gaearon", avatar_url: "https://avatars.example/g.png", html_url: "https://github.com/gaearon", contributions: 1800 },
];

function renderPanel(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RepoDetailPanel repo={repo} onClose={onClose} />
    </QueryClientProvider>,
  );
  return { onClose };
}

describe("RepoCard", () => {
  it("shows name, stars and language and reports selection", async () => {
    const onSelect = vi.fn();
    render(<RepoCard repo={repo} rank={1} isSelected={false} onSelect={onSelect} />);

    const card = screen.getByRole("button", { name: /facebook\/react/ });
    expect(card).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText(/230.000 estrellas/)).toBeInTheDocument();
    expect(screen.getByText("JavaScript")).toBeInTheDocument();

    await userEvent.click(card);
    expect(onSelect).toHaveBeenCalledWith(repo);
  });
});

describe("RepoDetailPanel", () => {
  it("shows the repo info and loads its contributors", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(contributors));
    renderPanel();

    expect(screen.getByText("Información del repositorio")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "facebook/react" })).toBeInTheDocument();
    expect(screen.getByText("2013")).toBeInTheDocument();
    expect(screen.getByText(repo.description!)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Visitar/ })).toHaveAttribute("href", repo.html_url);
    expect(screen.getByText("Última actualización")).toBeInTheDocument();

    expect(await screen.findByText("gaearon")).toBeInTheDocument();
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain("/repos/facebook/react/contributors");
  });

  it("explains when GitHub will not list contributors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ message: "too large" }, { status: 403, headers: { "x-ratelimit-remaining": "40" } }),
    );
    renderPanel();

    expect(await screen.findByText(/no entrega la lista de colaboradores/)).toBeInTheDocument();
  });

  it("closes with Escape", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json([]));
    const { onClose } = renderPanel();

    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });
});
