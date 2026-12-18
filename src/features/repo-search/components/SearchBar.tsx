"use client";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 focus-within:border-ink">
      <span aria-hidden="true" className="text-muted">⌕</span>
      <span className="sr-only">Buscar repositorios</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar repositorios por nombre…"
        className="w-full bg-transparent outline-none placeholder:text-muted"
      />
    </label>
  );
}
