import { useTheme } from "./context/ThemeContext";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg text-center max-w-sm w-full">
        <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
          CampusFix
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Current Mode: <strong className="uppercase">{theme}</strong>
        </p>

        <button
          onClick={toggleTheme}
          className="mt-6 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm cursor-pointer transition"
        >
          Switch to {theme === "dark" ? "Light Mode ☀️" : "Dark Mode 🌙"}
        </button>
      </div>
    </div>
  );
}
