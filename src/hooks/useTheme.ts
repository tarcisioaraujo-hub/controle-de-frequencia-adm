import { useEffect, useState } from 'react';
import { ThemeMode } from '../types';

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('fames_theme');
      if (saved === 'dark' || saved === 'clean') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'clean';
    } catch {
      return 'clean';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('fames_theme', theme);
    } catch (e) {
      console.warn('Não foi possível salvar tema no localStorage', e);
    }

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'clean' : 'dark'));
  };

  return { theme, toggleTheme, setTheme };
}
