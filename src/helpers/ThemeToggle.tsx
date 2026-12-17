import { useTheme } from './theme';

// A sun/moon button for dark mode. It shows the current mode's icon, which turns into the other
// one when clicked.
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={label}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
    >
      {/* Both icons are stacked; the inactive one spins away and fades out. */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`absolute h-5 w-5 fill-none stroke-current stroke-2 transition-all duration-300 [stroke-linecap:round] ${
          isDark ? '-rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`absolute h-5 w-5 fill-none stroke-current stroke-2 transition-all duration-300 [stroke-linecap:round] [stroke-linejoin:round] ${
          isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-50 opacity-0'
        }`}
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    </button>
  );
}
