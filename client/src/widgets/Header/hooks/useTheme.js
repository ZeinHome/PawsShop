import { useState, useEffect } from "react";
import { applyTheme, saveTheme, getSavedTheme, toggleThemeValue } from "@shared";

export const useTheme = () => {
  const [theme, setTheme] = useState(getSavedTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = toggleThemeValue(theme);
    setTheme(newTheme);
    saveTheme(newTheme);
  };

  return { theme, toggleTheme };
};
