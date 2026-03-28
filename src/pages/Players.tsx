import React, { useState } from 'react';
import { useServerStore } from '../store/serverStore';
import { Users, UserMinus, ShieldBan, Search } from 'lucide-react';
import { motion } from 'motion/react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function Players() {
  const { players, sendCommand, status } = useServerStore();
  const [searchTerm, setSearchTerm] = useState('');

  const isOnline = status === 'online';

  const handleKick = (player: string) => {
    if (confirm(`Are you sure you want to kick ${player}?`)) {
      sendCommand(`kick ${player} Kicked by admin`);
    }
  };

  const handleBan = (player: string) => {
    if (confirm(`Are you sure you want to ban ${player}?`)) {
      sendCommand(`ban ${player} Banned by admin`);
    }
  };

  const filteredPlayers = players.filter(p => p.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6 max-w-7xl mx-auto h-full flex flex-col pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl transition-colors duration-300 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl shadow-inner border border-blue-200 dark:border-blue-500/30">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">Player Management</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm font-medium">Manage online players, kick, or ban them.</p>
          </div>
        </div>
        
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
          />
        </div>
      </div>

      <div className="flex-1 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl transition-colors duration-300 flex flex-col min-h-0">
        <div className="overflow-x-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider bg-slate-50/50 dark:bg-[#0f172a]/50 font-semibold transition-colors duration-300">
                <th className="p-4 pl-6">Player Name</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="text-sm font-medium">
              {!isOnline ? (
                <tr>
                  <td colSpan={3} className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <Users className="w-6 h-6 text-slate-400" />
                      </div>
                      <span className="font-medium tracking-wide">Server is offline</span>
                    </div>
                  </td>
                </tr>
              ) : players.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-12 text-center text-slate-400 dark:text-slate-500 italic font-medium">No players online</td>
                </tr>
              ) : filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-12 text-center text-slate-400 dark:text-slate-500 italic font-medium">No players matching "{searchTerm}"</td>
                </tr>
              ) : (
                filteredPlayers.map((player) => (
                  <motion.tr variants={itemVariants} key={player} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors duration-200 group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center border border-indigo-200 dark:border-indigo-500/30">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold text-xs">{player.charAt(0).toUpperCase()}</span>
                        </div>
                        <span className="text-slate-700 dark:text-slate-200 font-semibold">{player}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Online
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button 
                          onClick={() => handleKick(player)} 
                          className="flex items-center gap-1.5 px-3 py-1.5 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded-lg transition-all duration-200 font-semibold text-xs border border-transparent hover:border-amber-200 dark:hover:border-amber-500/30" 
                          title="Kick Player"
                        >
                          <UserMinus className="w-3.5 h-3.5" /> Kick
                        </button>
                        <button 
                          onClick={() => handleBan(player)} 
                          className="flex items-center gap-1.5 px-3 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-lg transition-all duration-200 font-semibold text-xs border border-transparent hover:border-rose-200 dark:hover:border-rose-500/30" 
                          title="Ban Player"
                        >
                          <ShieldBan className="w-3.5 h-3.5" /> Ban
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </motion.tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
