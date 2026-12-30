import React from 'react';
import { MoonStar, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={`group inline-flex items-center gap-2.5 p-1 rounded-full text-fg-secondary hover:text-fg-primary transition shrink-0 ${className}`}
    >
      <Sun
        aria-hidden="true"
        className={`w-4 h-4 transition-colors duration-200 ${
          isDark ? 'text-fg-muted' : 'text-fg-primary'
        }`}
      />

      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 items-center rounded-full border shadow-inner transition-colors duration-200 ${
          isDark
            ? 'border-zinc-700 bg-zinc-800'
            : 'border-zinc-300 bg-zinc-200/90'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full border shadow-sm transition-all duration-200 ${
            isDark
              ? 'translate-x-[23px] border-zinc-400/50 bg-zinc-400'
              : 'translate-x-[3px] border-zinc-200 bg-white'
          }`}
        />
      </span>

      <MoonStar
        aria-hidden="true"
        className={`w-4 h-4 transition-colors duration-200 ${
          isDark ? 'text-fg-primary' : 'text-fg-muted'
        }`}
      />
    </button>
  );
};
