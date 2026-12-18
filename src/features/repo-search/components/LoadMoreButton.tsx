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
      className="mx-auto flex items-center gap-2.5 rounded-full border border-white/10 bg-deep/70 px-6 py-2.5 text-sm font-medium text-branch-soft shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-md transition-colors hover:border-branch/50 hover:text-ink disabled:cursor-wait disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full bg-branch shadow-[0_0_8px_var(--color-branch)] ${isLoading ? "animate-ping" : ""}`}
      />
      {isLoading ? "Cargando…" : "Cargar 5 más"}
    </button>
  );
}
