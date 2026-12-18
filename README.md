# QueryHub

A GitHub repository explorer built on **TanStack Query**, running against the real GitHub REST API with its real rate limits. It lists the most popular repositories, lets you search and filter them, and opens a detail panel for any repository you pick.

This is a portfolio demo. Its focus is server state done properly: caching, background refetching, incremental loading, retries and rate-limit handling, all through TanStack Query rather than `useEffect` + `fetch`.

## Features

- **Popularity ranking.** With no search term, the app lists the most starred repositories on GitHub, five at a time, with a "load more" button.
- **Debounced search.** Typing searches repository names after a 300 ms pause, so the API is not called on every keystroke.
- **Filters.** Filter by creation year and language, and sort by stars, forks or recent activity.
- **Detail panel.** Selecting a card opens a panel with the owner, creation year, language, last update, description, topics, stars, forks, open issues, license and top contributors, plus a link to the repository on GitHub.
- **Random pick.** The "Al azar" button draws any repository on GitHub that matches the current year and language filters. The pick is pinned to the top of the list, and it is removed when you choose another repository or close the panel.
- **Rate-limit aware errors.** When GitHub's limit runs out, the app says so and shows when searching will work again, instead of retrying blindly.

The interface is in Spanish.

## How TanStack Query is used

| Concern | Approach |
| --- | --- |
| Paginated search | `useInfiniteQuery` loads five repositories per page and appends each new page. |
| Changing the query or filters | `placeholderData: keepPreviousData` keeps the current list on screen, dimmed, until the new results arrive. |
| Freshness | `staleTime` of 5 minutes for search results and 30 minutes for contributors. Neither changes minute to minute, and the anonymous limits are small. |
| Retries | Only network errors and 5xx responses are retried. A 4xx response, especially a rate limit, would come back the same, and retrying it only uses up more of the limit. |
| Rate limits vs. other 403s | GitHub also answers 403 when a contributor list is too large to compute. The `x-ratelimit-remaining` header tells the two apart. |
| Contributors | A separate `useQuery` that runs only once a repository is selected. Opening a repository again reuses the cached result. |
| Random pick | `queryClient.fetchQuery` runs on demand, with a draw counter in the query key so each roll gets a fresh answer while sharing the app's retry and cancellation behaviour. |

## GitHub API limits

No token is needed. Without one, GitHub allows:

- **Search** (results list and random pick): 10 requests per minute.
- **Core API** (contributors): 60 requests per hour.

GitHub only serves the first 1,000 results of any search, so "load more" stops there.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript 7
- TanStack Query 5
- Tailwind CSS 4
- Vitest and React Testing Library

## Getting started

Requires Node.js and pnpm.

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Then open http://localhost:3000.

### Environment variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_GITHUB_API_URL` | Base URL of the GitHub REST API. Defaults to `https://api.github.com`. |

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server |
| `pnpm build` | Builds for production |
| `pnpm start` | Serves the production build |
| `pnpm typecheck` | Type-checks the project |
| `pnpm test` | Runs the test suite once |
| `pnpm test:watch` | Runs the tests in watch mode |

## Tests

The suite mocks `fetch`, so it never calls GitHub. It covers:

- Building search queries and URLs from the search term and filters
- Distinguishing rate limits from other 403 responses
- The random draw: date ranges, redrawing when a week has no match, and the filters it applies
- Repository cards and the detail panel, including loading contributors and the message shown when GitHub will not list them
- The random pick flow: pinned first, then removed when another repository is chosen or the panel is closed

## Project structure

```
src/
  app/
    components/TechGridBackground.tsx   Animated grid background
    providers/QueryProvider.tsx         QueryClient setup
    layout.tsx, page.tsx
  features/repo-search/
    components/   Search bar, filters, cards, list, detail panel
    hooks/        useRepoSearch, useRepoContributors, useRandomRepo, useDebouncedValue
    services/     GitHub API client and error handling
    lib/          Formatting helpers and language colors
    types/        API types
  lib/config.ts   Environment configuration
```
