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
  localStorage.setItem("theme", theme);
};

export const getSavedTheme = () => {
  return (
    localStorage.getItem("theme") || "system"
  );
};

export const toggleThemeValue = (theme) => {
  if (theme === "light") return "dark";
  if (theme === "dark") return "system";
  return "light";
};
