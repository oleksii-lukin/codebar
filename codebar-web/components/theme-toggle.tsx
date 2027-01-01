'use client';

import { THEME_STORAGE_KEY } from '@/lib/theme';

export function ThemeToggle({ label }: { label: string }) {
  function toggleTheme() {
    const root = document.documentElement;
    const isSystemDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : isSystemDark;
    root.dataset.theme = isDark ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, root.dataset.theme);
    } catch {
      // Storage can be blocked; the choice then lasts until the page is left.
    }
  }

  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className="cursor-pointer rounded-md p-2 hover:bg-highlight">
      <svg aria-hidden viewBox="0 0 20 20" className="size-5">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}
