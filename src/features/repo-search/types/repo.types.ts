/** Fields of a GitHub search result that the app uses. The API returns many more. */
export interface Repo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  topics: string[];
  license: { spdx_id: string | null; name: string } | null;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
}

export interface RepoSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: Repo[];
}

/** GitHub search sort keys the app offers. */
export type RepoSort = "stars" | "forks" | "updated";

export interface RepoFilters {
  /** GitHub language name, e.g. "TypeScript". Empty means any. */
  language: string;
  /** Year the repository was created. Null means any. */
  year: number | null;
  sort: RepoSort;
}

export interface RepoSearchParams {
  query: string;
  filters: RepoFilters;
  page: number;
  perPage: number;
}

export interface RepoSearchPage {
  repos: Repo[];
  page: number;
  totalCount: number;
  hasMore: boolean;
}

export interface Contributor {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}
