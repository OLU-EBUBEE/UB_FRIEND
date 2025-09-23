import { useContext } from 'react';
import { ThemeContext } from '../ThemeProvider';

export default function DarkModeToggle() {
  const { dark, setDark } = useContext(ThemeContext);
  return (
    <button
      onClick={() => setDark(!dark)}
      className={`flex items-center gap-1
        px-3 py-1 rounded-md border text-sm transition
        bg-gray-200         text-gray-900         border-black-700
        hover:bg-gray-300
        dark:bg-gray-700    dark:text-gray-100    dark:border-black-700
        dark:hover:bg-gray-600`}
      title="Toggle dark mode"
    >
      {dark ? '🌙' : '💡'}
    </button>
  );
}