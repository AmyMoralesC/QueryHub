import type { Repo } from "../types/repo.types";

const compactNumber = new Intl.NumberFormat("es", { notation: "compact" });
const shortDate = new Intl.DateTimeFormat("es", { dateStyle: "medium" });

export function RepoCard({ repo }: { repo: Repo }) {
  return (
    <article className="flex gap-4 rounded-lg border border-line bg-card p-4">
      <img
        src={repo.owner.avatar_url}
        alt=""
        width={48}
        height={48}
        className="size-12 shrink-0 rounded-md"
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">
          <a href={repo.html_url} target="_blank" rel="noreferrer" className="hover:underline">
            {repo.full_name}
          </a>
        </h2>
        <p className="line-clamp-2 text-sm text-muted">{repo.description ?? "Sin descripción"}</p>
        <p className="mt-1 text-xs text-muted">
          Actualizado el {shortDate.format(new Date(repo.pushed_at))}
        </p>
      </div>
      <div className="shrink-0 text-right text-sm">
        <p aria-label={`${repo.stargazers_count} estrellas`}>★ {compactNumber.format(repo.stargazers_count)}</p>
        <p className="mt-1 text-muted">{repo.language ?? "—"}</p>
      </div>
    </article>
  );
}
