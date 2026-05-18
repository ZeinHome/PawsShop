import { useState, useEffect } from "react";
import { applyTheme, saveTheme, getSavedTheme, toggleThemeValue } from "@shared";

export const useTheme = () => {
  const [theme, setTheme] = useState("system");

  useEffect(() => {
    const savedTheme = getSavedTheme();
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = toggleThemeValue(theme);
    setTheme(newTheme);
    applyTheme(newTheme);
    saveTheme(newTheme);
  };

  return { theme, toggleTheme };
};
