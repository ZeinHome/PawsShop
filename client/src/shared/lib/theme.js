export const DEFAULT_THEME = "dark";

export const getSystemTheme = () => {
  if (
    window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches
  ) {
    return "dark";
  }
  return "light";
};

export const applyTheme = (theme) => {
  const root = document.documentElement;

  if (theme === "system") {
    const systemTheme = getSystemTheme();
    root.setAttribute("data-theme", systemTheme);
  } else {
    root.setAttribute("data-theme", theme);
  }
};

export const saveTheme = (theme) => {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Если браузер блокирует хранилище, тема действует до перезагрузки.
  }
};

export const getSavedTheme = () => {
  if (typeof window === "undefined") return DEFAULT_THEME;

  try {
    const saved = localStorage.getItem("theme");
    return ["light", "dark", "system"].includes(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

export const toggleThemeValue = (theme) => {
  if (theme === "light") return "dark";
  if (theme === "dark") return "system";
  return "light";
};
