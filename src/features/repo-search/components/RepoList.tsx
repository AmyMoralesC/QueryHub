import type { Repo } from "../types/repo.types";
import { RepoCard } from "./RepoCard";

interface RepoListProps {
  repos: Repo[];
  /** A repository drawn at random, shown first until another one is chosen. */
  pinned: Repo | null;
  selectedId: number | null;
  onSelect: (repo: Repo) => void;
}

export function RepoList({ repos, pinned, selectedId, onSelect }: RepoListProps) {
  if (repos.length === 0 && !pinned) {
    return (
      <p className="rounded-2xl border border-dashed border-white/10 bg-deep/50 px-6 py-12 text-center text-muted backdrop-blur-md">
        Ningún repositorio coincide. Prueba con otro nombre o quita algún filtro.
      </p>
    );
  }

  const ranked = pinned ? repos.filter((repo) => repo.id !== pinned.id) : repos;

  return (
    <ul className="flex flex-col gap-3">
      {pinned ? (
        <li id={`repo-${pinned.id}`} className="scroll-mt-28 scroll-mb-[var(--panel-space)]">
          <RepoCard repo={pinned} rank={null} isSelected={pinned.id === selectedId} onSelect={onSelect} />
        </li>
      ) : null}
      {ranked.map((repo) => (
        <li key={repo.id} id={`repo-${repo.id}`} className="scroll-mt-28 scroll-mb-[var(--panel-space)]">
          <RepoCard
            repo={repo}
            rank={repos.indexOf(repo) + 1}
            isSelected={repo.id === selectedId}
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
  );
}

export function RepoListSkeleton({ count }: { count: number }) {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className="flex items-center gap-5 rounded-2xl border border-white/[0.07] bg-deep/50 p-5 backdrop-blur-md"
        >
          <span className="size-14 shrink-0 animate-pulse rounded-xl bg-panel" />
          <span className="flex-1 space-y-2.5">
            <span className="block h-4 w-1/3 animate-pulse rounded bg-panel" />
            <span className="block h-3 w-2/3 animate-pulse rounded bg-panel/70" />
          </span>
        </li>
      ))}
    </ul>
  );
}
