export type ThemeId = "paper" | "slate" | "everforest";

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  mode: "light" | "dark";
  themeColor: string;
}

export const THEMES: ThemeMeta[] = [
  { id: "paper", label: "Paper", mode: "light", themeColor: "#f4f2ec" },
  { id: "slate", label: "Slate", mode: "dark", themeColor: "#111317" },
  { id: "everforest", label: "Everforest", mode: "dark", themeColor: "#232a2e" },
];

export const THEME_STORAGE_KEY = "edge-video-theme";

export function isThemeId(value: string | null): value is ThemeId {
  return value === "paper" || value === "slate" || value === "everforest";
}

export function getInitialTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeId(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in private browsing.
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "slate";
  }
  return "paper";
}

export function applyTheme(themeId: ThemeId): void {
  document.documentElement.dataset.theme = themeId;
  const meta = THEMES.find((t) => t.id === themeId);
  if (meta) {
    const tag = document.querySelector('meta[name="theme-color"]');
    if (tag) {
      tag.setAttribute("content", meta.themeColor);
    }
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // Ignore storage errors.
  }
}
