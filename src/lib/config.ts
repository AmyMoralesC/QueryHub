const DEFAULT_GITHUB_API_URL = "https://api.github.com";

/** Read once at build time; Next inlines NEXT_PUBLIC_* values into the client bundle. */
export const config = {
  githubApiUrl: process.env.NEXT_PUBLIC_GITHUB_API_URL ?? DEFAULT_GITHUB_API_URL,
} as const;
