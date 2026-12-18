import { formatCompact, formatNumber } from "../lib/format";
import { languageColor } from "../lib/languages";
import type { Repo } from "../types/repo.types";

interface RepoCardProps {
  repo: Repo;
  isSelected: boolean;
  onSelect: (repo: Repo) => void;
  /** Position in the ranking; null for the random pick, which is not ranked. */
  rank: number | null;
}

export function StarIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={className}>
      <path d="M8 1.2l2.05 4.16 4.6.67-3.33 3.24.79 4.57L8 11.68l-4.11 2.16.79-4.57L1.35 6.03l4.6-.67z" />
    </svg>
  );
}

export function LanguageTag({ language }: { language: string | null }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="size-2.5 rounded-full ring-2 ring-white/10"
        style={{ backgroundColor: languageColor(language) }}
      />
      {language ?? "Sin lenguaje"}
    </span>
  );
}

/** One repository in the ranking. Selecting it opens the info panel. */
export function RepoCard({ repo, isSelected, onSelect, rank }: RepoCardProps) {
  const isRandom = rank === null;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(repo)}
      className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border p-3.5 text-left backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-200 sm:gap-4 sm:p-5 sm:pl-4 ${
        isSelected
          ? "border-branch/70 bg-panel/80 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_0_0_1px_rgb(76_141_255/0.35),0_18px_50px_-18px_rgb(76_141_255/0.6)]"
          : "border-white/[0.07] bg-linear-to-b from-panel/60 to-deep/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_12px_32px_-18px_rgb(0_0_0/0.8)] hover:border-branch/35 hover:from-panel/75"
      }`}
    >
      {/* A line of light along the top edge, lit on hover and while selected. */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-branch-soft to-transparent transition-opacity duration-300 ${
          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-70"
        }`}
      />

      <span
        aria-hidden="true"
        className="hidden w-6 shrink-0 text-center font-display text-lg font-semibold text-muted/60 tabular-nums sm:block"
      >
        {rank}
      </span>

      <img
        src={repo.owner.avatar_url}
        alt=""
        width={56}
        height={56}
        className="size-12 shrink-0 rounded-xl bg-panel ring-1 ring-white/10 sm:size-14"
      />

      <span className="min-w-0 flex-1">
        {isRandom ? (
          <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-merge/15 px-2 py-0.5 text-xs font-medium text-merge">
            Elegido al azar
          </span>
        ) : null}
        <span className="block truncate font-display text-base leading-tight font-semibold sm:text-lg">
          <span className="text-muted">{repo.owner.login}/</span>
          {repo.name}
        </span>
        <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted">
          {repo.description ?? "Sin descripción"}
        </span>
      </span>

      <span className="flex shrink-0 flex-col items-end gap-2 text-sm">
        <span
          className="flex items-center gap-1.5 font-semibold tabular-nums"
          aria-label={`${formatNumber(repo.stargazers_count)} estrellas`}
        >
          <StarIcon className="size-4 fill-star drop-shadow-[0_0_6px_rgb(243_193_75/0.5)]" />
          {formatCompact(repo.stargazers_count)}
        </span>
        <span className="h-px w-full min-w-16 bg-white/10" />
        <span className="text-xs text-muted sm:text-sm">
          <LanguageTag language={repo.language} />
        </span>
      </span>
    </button>
  );
}
