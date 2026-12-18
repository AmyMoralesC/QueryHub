"use client";

import { useEffect, type ReactNode } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { CONTRIBUTORS_SHOWN, contributorKeys, useRepoContributors } from "../hooks/useRepoContributors";
import { formatCompact, formatDate, formatNumber, formatRelative, yearOf } from "../lib/format";
import { GitHubApiError } from "../services/githubApi";
import type { Repo } from "../types/repo.types";
import { LanguageTag, StarIcon } from "./RepoCard";

const TOPICS_SHOWN = 5;

function ColumnHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="mb-3 font-display text-sm font-semibold text-branch-soft">
      {children}
    </h3>
  );
}

function Contributors({ fullName }: { fullName: string }) {
  const contributors = useRepoContributors(fullName);

  if (contributors.isPending) {
    return (
      <ul aria-label="Cargando colaboradores" className="space-y-1">
        {Array.from({ length: CONTRIBUTORS_SHOWN }, (_, i) => (
          <li key={i} className="flex items-center gap-2.5 py-1">
            <span className="size-6 animate-pulse rounded-md bg-panel" />
            <span className="h-3 animate-pulse rounded bg-panel" style={{ width: `${40 + ((i * 17) % 35)}%` }} />
          </li>
        ))}
      </ul>
    );
  }

  if (contributors.isError) {
    const error = contributors.error;
    const rateLimited = error instanceof GitHubApiError && error.isRateLimit;
    return (
      <p className="text-sm leading-relaxed text-muted">
        {rateLimited
          ? "Se agotó el límite de GitHub para esta consulta. Vuelve a intentarlo en un rato."
          : "GitHub no entrega la lista de colaboradores de este repositorio."}
      </p>
    );
  }

  if (contributors.data.length === 0) {
    return <p className="text-sm text-muted">Este repositorio todavía no tiene commits.</p>;
  }

  return (
    <ul className="space-y-1">
      {contributors.data.map((person) => (
        <li key={person.id}>
          <a
            href={person.html_url}
            target="_blank"
            rel="noreferrer"
            className="-mx-1.5 flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-sm transition-colors hover:bg-white/[0.05]"
          >
            <img src={person.avatar_url} alt="" width={24} height={24} className="size-6 rounded-md bg-panel" />
            <span className="min-w-0 flex-1 truncate">{person.login}</span>
            <span className="text-xs text-muted tabular-nums">{formatNumber(person.contributions)} commits</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-medium">{children}</dd>
    </div>
  );
}

interface RepoDetailPanelProps {
  repo: Repo;
  onClose: () => void;
}

/**
 * Bottom sheet with everything worth knowing about the selected repository:
 * who made it and when, what it is, who builds it and when it last moved.
 * Its height is capped by --panel-space, which the page also reserves below
 * the list so the last cards can scroll clear of it.
 */
export function RepoDetailPanel({ repo, onClose }: RepoDetailPanelProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // A thin bar along the top edge while the panel waits on GitHub, instead of the content jumping.
  const isLoading = useIsFetching({ queryKey: contributorKeys.repo(repo.full_name) }) > 0;

  const license =
    repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : "Sin licencia";

  return (
    <aside
      aria-labelledby="repo-detail-title"
      className="animate-panel-rise fixed inset-x-0 bottom-0 z-20 max-h-[var(--panel-space)] overflow-y-auto border-t border-white/10 bg-abyss/85 shadow-[0_-24px_80px_-24px_rgb(76_141_255/0.45)] backdrop-blur-2xl"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-branch-soft/80 to-transparent"
      />
      {isLoading ? (
        <span role="progressbar" aria-label="Cargando información del repositorio" className="absolute inset-x-0 top-0 h-0.5 overflow-hidden">
          <span className="animate-loading-bar block h-full w-2/5 bg-linear-to-r from-transparent via-merge to-transparent" />
        </span>
      ) : null}
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <img
            src={repo.owner.avatar_url}
            alt=""
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-xl bg-panel ring-1 ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Información del repositorio</p>
            <h2 id="repo-detail-title" className="truncate font-display text-lg leading-tight font-semibold sm:text-xl">
              {repo.full_name}
            </h2>
          </div>
          <span
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-semibold tabular-nums sm:flex"
            aria-label={`${formatNumber(repo.stargazers_count)} estrellas`}
          >
            <StarIcon className="size-4 fill-star" />
            {formatCompact(repo.stargazers_count)}
          </span>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-lg border border-branch/45 bg-branch/20 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-colors hover:border-branch/70 hover:bg-branch/30 px-3.5 py-2 text-sm font-semibold"
          >
            Visitar<span className="hidden sm:inline"> en GitHub</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
          >
            <span className="sr-only">Cerrar información del repositorio</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-2">
              <path d="m3.5 3.5 9 9m0-9-9 9" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-5 grid gap-6 border-t border-white/[0.06] pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1fr)] md:gap-0">
          <section aria-labelledby="repo-detail-facts" className="md:pr-8">
            <ColumnHeading id="repo-detail-facts">Detalles</ColumnHeading>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
              <Fact label="Creado por">
                <a href={repo.owner.html_url} target="_blank" rel="noreferrer" className="text-branch-soft hover:underline">
                  {repo.owner.login}
                </a>
              </Fact>
              <Fact label="Año">
                <span title={formatDate(repo.created_at)}>{yearOf(repo.created_at)}</span>
              </Fact>
              <Fact label="Lenguaje">
                <LanguageTag language={repo.language} />
              </Fact>
              <Fact label="Última actualización">
                <time dateTime={repo.pushed_at} title={formatDate(repo.pushed_at)}>
                  {formatRelative(repo.pushed_at)}
                </time>
              </Fact>
              <Fact label="Estrellas">{formatNumber(repo.stargazers_count)}</Fact>
              <Fact label="Licencia">{license}</Fact>
            </dl>
          </section>

          <section aria-labelledby="repo-detail-description" className="md:border-l md:border-white/[0.06] md:px-8">
            <ColumnHeading id="repo-detail-description">Descripción</ColumnHeading>
            <p className="text-sm leading-relaxed text-ink/85">
              {repo.description ?? "Este repositorio no tiene descripción."}
            </p>
            {repo.topics.length > 0 ? (
              <ul aria-label="Temas" className="mt-3 flex flex-wrap gap-1.5">
                {repo.topics.slice(0, TOPICS_SHOWN).map((topic) => (
                  <li key={topic} className="rounded-full border border-branch/25 bg-branch/10 px-2.5 py-0.5 text-xs text-branch-soft">
                    {topic}
                  </li>
                ))}
              </ul>
            ) : null}
            <dl className="mt-4 flex gap-6">
              <Fact label="Forks">{formatCompact(repo.forks_count)}</Fact>
              <Fact label="Issues abiertos">{formatCompact(repo.open_issues_count)}</Fact>
            </dl>
          </section>

          <section aria-labelledby="repo-detail-contributors" className="md:border-l md:border-white/[0.06] md:pl-8">
            <ColumnHeading id="repo-detail-contributors">
              Colaboradores <span className="font-sans font-normal text-muted">(top {CONTRIBUTORS_SHOWN})</span>
            </ColumnHeading>
            {/* Room for the full list, so the panel keeps its height while it loads. */}
            <div className="min-h-44">
              <Contributors key={repo.full_name} fullName={repo.full_name} />
            </div>
          </section>
        </div>
      </div>
    </aside>
  );
}
