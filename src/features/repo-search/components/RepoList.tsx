import type { Repo } from "../types/repo.types";
import { RepoCard } from "./RepoCard";

export function RepoList({ repos }: { repos: Repo[] }) {
  if (repos.length === 0) {
    return <p className="py-8 text-center text-muted">No hay repositorios con ese nombre.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {repos.map((repo) => (
        <li key={repo.id}>
          <RepoCard repo={repo} />
        </li>
      ))}
    </ul>
  );
}
