"use client";

import type { ReactNode } from "react";
import { FILTER_LANGUAGES } from "../lib/languages";
import type { RepoFilters, RepoSort } from "../types/repo.types";

/** GitHub opened in 2008; nothing older can match a creation-year filter. */
const FIRST_YEAR = 2008;

export const SORT_LABELS: Record<RepoSort, string> = {
  stars: "Más estrellas",
  forks: "Más forks",
  updated: "Actualizados hace poco",
};

function yearOptions(currentYear: number) {
  return Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, i) => currentYear - i);
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

function FilterSelect({ label, value, onChange, children }: FilterSelectProps) {
  return (
    <label className="relative block min-w-0 sm:flex-1 lg:w-40 lg:flex-none">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full cursor-pointer appearance-none truncate rounded-lg border border-white/[0.07] bg-white/[0.03] pr-9 pl-3.5 text-sm transition-colors hover:border-branch/40 hover:bg-white/[0.05] focus-visible:border-branch"
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 fill-none stroke-muted stroke-[1.75]"
      >
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

export function DiceIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`fill-none stroke-current stroke-[1.75] ${className ?? ""}`}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
      <g className="fill-current stroke-none">
        <circle cx="8.5" cy="8.5" r="1.4" />
        <circle cx="15.5" cy="8.5" r="1.4" />
        <circle cx="12" cy="12" r="1.4" />
        <circle cx="8.5" cy="15.5" r="1.4" />
        <circle cx="15.5" cy="15.5" r="1.4" />
      </g>
    </svg>
  );
}

interface FilterBarProps {
  filters: RepoFilters;
  onChange: (filters: RepoFilters) => void;
  onPickRandom: () => void;
  isPickingRandom: boolean;
  currentYear: number;
}

export function FilterBar({ filters, onChange, onPickRandom, isPickingRandom, currentYear }: FilterBarProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex">
      <FilterSelect
        label="Año de creación"
        value={filters.year === null ? "" : String(filters.year)}
        onChange={(value) => onChange({ ...filters, year: value ? Number(value) : null })}
      >
        <option value="">Cualquier año</option>
        {yearOptions(currentYear).map((year) => (
          <option key={year} value={year}>
            Creados en {year}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Ordenar por"
        value={filters.sort}
        onChange={(value) => onChange({ ...filters, sort: value as RepoSort })}
      >
        {Object.entries(SORT_LABELS).map(([sort, label]) => (
          <option key={sort} value={sort}>
            {label}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label="Lenguaje"
        value={filters.language}
        onChange={(value) => onChange({ ...filters, language: value })}
      >
        <option value="">Todos los lenguajes</option>
        {FILTER_LANGUAGES.map((language) => (
          <option key={language} value={language}>
            {language}
          </option>
        ))}
      </FilterSelect>

      <button
        type="button"
        onClick={onPickRandom}
        disabled={isPickingRandom}
        title="Trae cualquier repositorio de GitHub que cumpla los filtros de año y lenguaje"
        className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-branch/45 bg-branch/20 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-colors hover:border-branch/70 hover:bg-branch/30 px-4 text-sm font-semibold disabled:cursor-wait disabled:opacity-70"
      >
        <DiceIcon className={`size-5 ${isPickingRandom ? "animate-spin" : ""}`} />
        {isPickingRandom ? "Buscando…" : "Al azar"}
      </button>
    </div>
  );
}
