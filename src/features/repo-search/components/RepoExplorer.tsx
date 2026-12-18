"use client";

import { useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useRepoSearch } from "../hooks/useRepoSearch";
import { LoadMoreButton } from "./LoadMoreButton";
import { RepoList } from "./RepoList";
import { RepoSearchError } from "./RepoSearchError";
import { SearchBar } from "./SearchBar";

export const SEARCH_DEBOUNCE_MS = 300;

export function RepoExplorer() {
  const [term, setTerm] = useState("");
  const query = useDebouncedValue(term, SEARCH_DEBOUNCE_MS);
  const search = useRepoSearch(query);

  const repos = search.data?.pages.flatMap((page) => page.repos) ?? [];
  const totalCount = search.data?.pages[0]?.totalCount ?? 0;

  return (
    <section className="flex flex-col gap-4">
      <SearchBar value={term} onChange={setTerm} />

      <p className="text-sm text-muted" aria-live="polite">
        {search.isPending
          ? "Buscando…"
          : `${totalCount.toLocaleString("es")} repositorios · ordenados por estrellas`}
        {search.isFetching && !search.isPending && !search.isFetchingNextPage ? " · actualizando…" : ""}
      </p>

      {search.isError && !search.isFetchingNextPage ? (
        <RepoSearchError error={search.error} onRetry={() => search.refetch()} />
      ) : null}

      {search.isPending ? null : (
        <div className={search.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
          <RepoList repos={repos} />
        </div>
      )}

      {search.hasNextPage ? (
        <LoadMoreButton
          onClick={() => search.fetchNextPage()}
          isLoading={search.isFetchingNextPage}
        />
      ) : null}
    </section>
  );
}
