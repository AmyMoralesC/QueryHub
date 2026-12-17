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

export interface RepoSearchParams {
  query: string;
  page: number;
  perPage: number;
}

export interface RepoSearchPage {
  repos: Repo[];
  page: number;
  totalCount: number;
  hasMore: boolean;
}
