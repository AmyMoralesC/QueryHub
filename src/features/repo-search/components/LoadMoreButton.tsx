interface LoadMoreButtonProps {
  onClick: () => void;
  isLoading: boolean;
}

export function LoadMoreButton({ onClick, isLoading }: LoadMoreButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className="mx-auto block rounded-lg border border-line bg-card px-4 py-2 text-sm font-medium hover:border-ink disabled:cursor-wait disabled:opacity-60"
    >
      {isLoading ? "Cargando…" : "Cargar más"}
    </button>
  );
}
