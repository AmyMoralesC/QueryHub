import { RepoExplorer } from "@/features/repo-search/components/RepoExplorer";

const SOURCE_URL = "https://github.com/AmyMoralesC/QueryHub";

function LogoMark() {
  return (
    <span className="grid size-9 place-items-center rounded-xl border border-white/10 bg-linear-to-b from-panel to-deep shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]">
      <svg aria-hidden="true" viewBox="0 0 28 28" className="size-5.5 fill-none stroke-2">
        <path d="M8 4v20" className="stroke-branch" strokeLinecap="round" />
        <path d="M8 18c0-5 12-3 12-9" className="stroke-merge" strokeLinecap="round" />
        <circle cx="8" cy="22" r="3" className="fill-deep stroke-branch" />
        <circle cx="20" cy="7" r="3" className="fill-merge stroke-merge" />
      </svg>
    </span>
  );
}

export default function HomePage() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/[0.06] bg-abyss/60 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-8">
          <LogoMark />
          <p className="font-display text-lg font-bold tracking-tight">
            QueryHub <span className="font-medium text-muted">– Demo</span>
          </p>
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noreferrer"
            className="ml-auto flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted transition-colors hover:border-branch/50 hover:text-ink"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
              <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
            </svg>
            <span className="hidden sm:inline">Ver código</span>
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
        <div className="max-w-3xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-branch/30 bg-branch/10 px-3 py-1 text-xs font-medium text-branch-soft">
            <span className="animate-live-pulse size-1.5 rounded-full bg-merge shadow-[0_0_8px_var(--color-merge)]" />
            Datos en vivo de la API de GitHub
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
            Una demo para explorar repositorios de GitHub
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Busca por nombre, filtra por año o lenguaje y elige un repositorio para ver quién lo creó, quién lo
            mantiene y cuándo se actualizó por última vez.
          </p>
        </div>
        <RepoExplorer currentYear={new Date().getFullYear()} />
      </main>
    </>
  );
}
