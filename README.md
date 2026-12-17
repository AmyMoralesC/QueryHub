# QueryHub

Explorador de repositorios de GitHub construido sobre **TanStack Query**: búsqueda con debounce, ranking por estrellas y carga incremental de 5 en 5 contra la API real de GitHub (con su rate limit real).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript 7
- TanStack Query 5 (`useInfiniteQuery`)
- Tailwind CSS 4
- Vitest + React Testing Library + MSW

## Cómo correrlo

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

`NEXT_PUBLIC_GITHUB_API_URL` apunta a `https://api.github.com`. La búsqueda funciona sin token (10 búsquedas por minuto).

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm typecheck` | Chequeo de tipos |
| `pnpm test` | Tests con Vitest |
