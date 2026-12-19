import { useState } from 'react';

type Theme = 'light' | 'dark';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  );

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);

    try {
      localStorage.setItem('theme', nextTheme);
    } catch {
      // The control still works for the current visit.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle inline-flex min-h-11 items-center gap-2.5"
      aria-pressed={theme === 'dark'}
      onClick={toggleTheme}
    >
      Dark mode
      <span className="theme-track" aria-hidden="true" />
    </button>
  );
}
