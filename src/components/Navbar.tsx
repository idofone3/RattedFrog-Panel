import { LogOut, Server, User, Moon, Sun } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { motion } from 'motion/react';

export function Navbar() {
  const logout = useAuthStore((state) => state.logout);
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="h-16 bg-white/80 dark:bg-slate-900/40 backdrop-blur-3xl border-b border-slate-200 dark:border-white/10 flex items-center justify-between px-6 z-30 relative transition-colors duration-300">
      <div className="flex items-center gap-3 md:hidden">
        <motion.div 
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.3 }}
          className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-indigo-400/20"
        >
          <Server className="w-4 h-4 text-white" strokeWidth={2.5} />
        </motion.div>
        <h1 className="text-lg font-display font-bold text-slate-900 dark:text-white tracking-tight drop-shadow-sm dark:drop-shadow-md">
          RattedFrog Panel
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 ml-auto">
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-indigo-500/10 rounded-lg transition-all duration-300"
          title="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5" strokeWidth={2} />
          ) : (
            <Moon className="w-5 h-5" strokeWidth={2} />
          )}
        </button>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
          </div>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Admin</span>
        </div>
        <button
          onClick={logout}
          className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-all duration-300"
          title="Logout"
        >
          <LogOut className="w-5 h-5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
