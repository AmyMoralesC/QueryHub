"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useRandomRepo } from "../hooks/useRandomRepo";
import { REPOS_PER_PAGE, useRepoSearch } from "../hooks/useRepoSearch";
import { formatNumber } from "../lib/format";
import { DEFAULT_FILTERS, GitHubApiError } from "../services/githubApi";
import type { Repo, RepoFilters } from "../types/repo.types";
import { FilterBar, SORT_LABELS } from "./FilterBar";
import { LoadMoreButton } from "./LoadMoreButton";
import { RepoDetailPanel } from "./RepoDetailPanel";
import { RepoList, RepoListSkeleton } from "./RepoList";
import { RepoSearchError } from "./RepoSearchError";
import { SearchBar } from "./SearchBar";

export const SEARCH_DEBOUNCE_MS = 300;

/** Height the info panel may take; the list reserves the same space below itself. */
const PANEL_SPACE = "min(76vh, 25.5rem)";

const timeFormat = new Intl.DateTimeFormat("es", { timeStyle: "short" });

function randomErrorMessage(error: Error) {
  if (error instanceof GitHubApiError && error.isRateLimit) {
    return error.resetAt
      ? `Se agotó el límite de búsquedas de GitHub. Prueba de nuevo a las ${timeFormat.format(error.resetAt)}.`
      : "Se agotó el límite de búsquedas de GitHub. Prueba de nuevo en un minuto.";
  }
  return error.message;
}

export function RepoExplorer({ currentYear }: { currentYear: number }) {
  const [term, setTerm] = useState("");
  const [filters, setFilters] = useState<RepoFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<Repo | null>(null);
  /** The latest random pick, shown first until another repository is chosen. */
  const [pinned, setPinned] = useState<Repo | null>(null);

  const query = useDebouncedValue(term, SEARCH_DEBOUNCE_MS);
  const search = useRepoSearch(query, filters);
  const random = useRandomRepo();

  const repos = search.data?.pages.flatMap((page) => page.repos) ?? [];
  const totalCount = search.data?.pages[0]?.totalCount ?? 0;

  const selectedId = selected?.id ?? null;

  /**
   * Where a card sat on screen before the pinned card above it was removed.
   * Dropping the pinned card pulls every card up by one slot; scrolling back
   * by the same amount keeps the card the user is looking at still.
   */
  const heldCard = useRef<{ id: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const held = heldCard.current;
    heldCard.current = null;
    if (!held) return;
    const top = document.getElementById(`repo-${held.id}`)?.getBoundingClientRect().top;
    if (top !== undefined && top !== held.top) window.scrollBy(0, top - held.top);
  }, [pinned]);

  /** Lets the random pick go, holding `keepStillId` (or the first ranked card) in place. */
  const unpin = (keepStillId?: number) => {
    if (!pinned) return;
    const id = keepStillId ?? repos.find((repo) => repo.id !== pinned.id)?.id;
    const top = id === undefined ? undefined : document.getElementById(`repo-${id}`)?.getBoundingClientRect().top;
    heldCard.current = id !== undefined && top !== undefined ? { id, top } : null;
    setPinned(null);
  };

  // Closing the panel (X or Escape) also drops the random pick.
  const closePanel = () => {
    setSelected(null);
    unpin();
  };

  // Keep the chosen card in sight above the info panel.
  useEffect(() => {
    if (selectedId === null) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById(`repo-${selectedId}`)
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }, [selectedId]);

  const selectRepo = (repo: Repo) => {
    if (repo.id === selectedId) {
      closePanel();
      return;
    }
    // Choosing any other repository lets the random pick go, so picks never pile up.
    if (repo.id !== pinned?.id) unpin(repo.id);
    setSelected(repo);
  };

  const pickRandomRepo = async () => {
    const repo = await random.pick(filters);
    if (!repo) return;
    setPinned(repo);
    setSelected(repo);
  };

  return (
    <section
      style={{ "--panel-space": PANEL_SPACE } as CSSProperties}
      className={`flex flex-col gap-5 ${selected ? "pb-[var(--panel-space)]" : ""}`}
    >
      <div className="z-[5] flex lg:sticky lg:top-[4.25rem] flex-col gap-2 rounded-xl border border-white/10 bg-deep/75 p-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_24px_60px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl lg:flex-row lg:items-center">
        <SearchBar value={term} onChange={setTerm} />
        <span aria-hidden="true" className="hidden h-7 w-px bg-white/10 lg:block" />
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onPickRandom={pickRandomRepo}
          isPickingRandom={random.isPicking}
          currentYear={currentYear}
        />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 text-sm text-muted" aria-live="polite">
        <p>
          {search.isPending ? (
            "Buscando en GitHub…"
          ) : (
            <>
              <span className="font-semibold text-ink tabular-nums">{formatNumber(totalCount)}</span> repositorios,
              ordenados por {SORT_LABELS[filters.sort].toLowerCase()}
            </>
          )}
        </p>
        {search.isFetching && !search.isPending && !search.isFetchingNextPage ? <p>Actualizando…</p> : null}
      </div>

      {random.error ? (
        <p role="status" className="rounded-xl border border-danger/30 bg-danger-soft/70 px-4 py-2.5 text-sm text-danger backdrop-blur-md">
          {randomErrorMessage(random.error)}
        </p>
      ) : null}

      {search.isError && !search.isFetchingNextPage ? (
        <RepoSearchError error={search.error} onRetry={() => search.refetch()} />
      ) : null}

      {search.isPending ? (
        <RepoListSkeleton count={REPOS_PER_PAGE} />
      ) : (
        <div className={search.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
          <RepoList repos={repos} pinned={pinned} selectedId={selectedId} onSelect={selectRepo} />
        </div>
      )}

      {search.hasNextPage ? (
        <LoadMoreButton onClick={() => search.fetchNextPage()} isLoading={search.isFetchingNextPage} />
      ) : null}

      {selected ? <RepoDetailPanel repo={selected} onClose={closePanel} /> : null}
    </section>
  );
}
