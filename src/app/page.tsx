import { RepoExplorer } from "@/features/repo-search/components/RepoExplorer";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-semibold">QueryHub</h1>
        <p className="text-sm text-muted">Repositorios de GitHub por popularidad</p>
      </header>
      <RepoExplorer />
    </main>
  );
}
