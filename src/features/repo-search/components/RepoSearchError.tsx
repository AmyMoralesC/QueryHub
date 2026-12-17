import { GitHubApiError } from "../services/githubApi";

const timeFormat = new Intl.DateTimeFormat("es", { timeStyle: "short" });

export function RepoSearchError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const rateLimited = error instanceof GitHubApiError && error.isRateLimit;
  const resetAt = error instanceof GitHubApiError ? error.resetAt : null;

  return (
    <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
      <p className="font-semibold">
        {rateLimited ? "Se agotó el límite de búsquedas de GitHub" : "No se pudieron cargar los repositorios"}
      </p>
      <p className="mt-1">
        {rateLimited && resetAt
          ? `Puedes volver a buscar a las ${timeFormat.format(resetAt)}.`
          : error.message}
      </p>
      <button type="button" onClick={onRetry} className="mt-3 font-medium underline">
        Reintentar
      </button>
    </div>
  );
}
