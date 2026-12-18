"use client";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3.5 py-3 transition-colors focus-within:bg-white/[0.04]">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-branch-soft stroke-2">
        <circle cx="8.5" cy="8.5" r="5.5" />
        <path d="m13 13 4.5 4.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only">Buscar repositorios</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar repositorios por nombre…"
        className="w-full bg-transparent text-base outline-none placeholder:text-muted/70 focus-visible:outline-none"
      />
    </label>
  );
}
