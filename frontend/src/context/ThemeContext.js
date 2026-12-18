'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // На сервере тема неизвестна. Её выбирает скрипт из layout.js, здесь только читаем
  const [theme, setThemeState] = useState(null);

  useEffect(() => {
    setThemeState(document.documentElement.dataset.theme);
  }, []);

  function setTheme(next) {
    document.documentElement.dataset.theme = next;
    setThemeState(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Хранилище запрещено в браузере: тема сработает до перезагрузки
    }
  }

  // Выбирали ли тему в этом браузере
  function hasSavedTheme() {
    try {
      return localStorage.getItem('theme') !== null;
    } catch {
      return false;
    }
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }

  return <ThemeContext value={{ theme, setTheme, hasSavedTheme, toggleTheme }}>{children}</ThemeContext>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
