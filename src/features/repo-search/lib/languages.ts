/** Languages offered in the filter, with GitHub's linguist colors for the dot. */
export const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Java: "#b07219",
  Go: "#00add8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  Dart: "#00b4ab",
  HTML: "#e34c26",
  CSS: "#663399",
  Vue: "#41b883",
  Shell: "#89e051",
  "Jupyter Notebook": "#da5b0b",
};

export const FILTER_LANGUAGES = Object.keys(LANGUAGE_COLORS);

const FALLBACK_COLOR = "#8ea6c8";

export function languageColor(language: string | null) {
  return (language && LANGUAGE_COLORS[language]) ?? FALLBACK_COLOR;
}
