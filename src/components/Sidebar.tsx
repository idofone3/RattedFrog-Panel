import { NavLink } from 'react-router-dom';
import { Server, Terminal, FolderOpen, DatabaseBackup, Settings as SettingsIcon, LogOut, Users } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { motion } from 'motion/react';

export function Sidebar() {
  const logout = useAuthStore((state) => state.logout);

  const navItems = [
    { to: '/', icon: Server, label: 'Server' },
    { to: '/console', icon: Terminal, label: 'Console' },
    { to: '/players', icon: Users, label: 'Players' },
    { to: '/files', icon: FolderOpen, label: 'Files' },
    { to: '/backups', icon: DatabaseBackup, label: 'Backups' },
    { to: '/settings', icon: SettingsIcon, label: 'Settings' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 bg-white/80 dark:bg-slate-900/40 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 flex-col h-screen z-20 relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 left-0 w-full h-64 bg-indigo-500/10 rounded-full blur-3xl -ml-32 -mt-32 pointer-events-none" />
        
        <div className="h-20 flex items-center px-6 border-b border-slate-200 dark:border-white/5 relative z-10 transition-colors duration-300">
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-3 tracking-tight drop-shadow-sm dark:drop-shadow-md">
            <motion.div 
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
              className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-indigo-400/20"
            >
              <Server className="w-5 h-5 text-white" strokeWidth={2.5} />
            </motion.div>
            RattedFrog Panel
          </h1>
        </div>

        <div className="px-4 py-6 flex-1 overflow-y-auto relative z-10 custom-scrollbar">
          <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 px-3">Management</p>
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 text-sm font-semibold relative overflow-hidden group ${
                    isActive
                      ? 'text-indigo-700 dark:text-white bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 shadow-inner'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div 
                        layoutId="activeNav"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <item.icon className={`w-5 h-5 transition-colors duration-300 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                    </motion.div>
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-slate-200 dark:border-white/5 relative z-10 transition-colors duration-300">
          <button
            onClick={logout}
            className="group flex items-center gap-3 w-full px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-all duration-300 text-sm font-semibold border border-transparent hover:border-rose-200 dark:hover:border-rose-500/20"
          >
            <motion.div whileHover={{ x: -4 }} transition={{ duration: 0.2 }}>
              <LogOut className="w-5 h-5" strokeWidth={2} />
            </motion.div>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border-t border-slate-200 dark:border-white/10 z-50 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.3)] transition-colors duration-300">
        <nav className="flex items-center px-4 py-3 overflow-x-auto hide-scrollbar gap-4 sm:gap-6 justify-start sm:justify-center">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-300 relative shrink-0 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavMobile"
                      className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-indigo-500 rounded-b-full shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <motion.div
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  </motion.div>
                  <span className="text-[10px] font-bold tracking-wide">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
          <button
            onClick={logout}
            className="flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-300 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0"
          >
            <motion.div whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.9 }}>
              <LogOut className="w-5 h-5" strokeWidth={2} />
            </motion.div>
            <span className="text-[10px] font-bold tracking-wide">Logout</span>
          </button>
        </nav>
      </div>
    </>
  );
}
