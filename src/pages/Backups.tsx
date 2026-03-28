import { useEffect, useState } from 'react';
import api from '../lib/api';
import { CloudRain, Plus, Trash2, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

interface BackupItem {
  name: string;
  size: number;
  createdAt: string;
}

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

export function Backups() {
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchBackups = async () => {
    setLoading(true);
    try {
      const res = await api.get('/backups');
      setBackups(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      await api.post('/backups/create');
      fetchBackups();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    try {
      await api.delete(`/backups/delete?file=${encodeURIComponent(name)}`);
      fetchBackups();
    } catch (err) {
      console.error(err);
    }
  };

  const formatSize = (bytes: number | null | undefined) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6 max-w-7xl mx-auto h-full flex flex-col pb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl transition-colors duration-300 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl shadow-inner border border-blue-200 dark:border-blue-500/30">
            <CloudRain className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">Backups</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm font-medium">Manage and create server snapshots.</p>
          </div>
        </div>
        <button
          onClick={handleCreate}
          disabled={creating}
          className="group flex items-center justify-center gap-1.5 w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-semibold px-4 py-2.5 sm:px-5 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm"
        >
          {creating ? (
            <>
              <div className="w-4 h-4 border-2 border-white dark:border-slate-500 border-t-transparent rounded-full animate-spin" />
              <span>Creating Backup...</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" /> 
              <span>Create Backup</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl transition-colors duration-300 flex flex-col min-h-0">
        <div className="overflow-x-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider bg-slate-50/50 dark:bg-[#0f172a]/50 font-semibold transition-colors duration-300">
                <th className="p-4 pl-6">Name</th>
                <th className="p-4">Size</th>
                <th className="p-4">Created At</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="text-sm font-medium">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                      <span className="font-medium tracking-wide">Loading backups...</span>
                    </div>
                  </td>
                </tr>
              ) : backups.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400 dark:text-slate-500 italic font-medium">No backups found</td>
                </tr>
              ) : (
                backups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((backup) => (
                  <motion.tr variants={itemVariants} key={backup.name} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors duration-200 group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <CloudRain className="w-5 h-5 text-indigo-500 dark:text-indigo-400" strokeWidth={2} />
                        <span className="text-slate-700 dark:text-slate-200 font-semibold">{backup.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                      {formatSize(backup.size)}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">
                      {format(new Date(backup.createdAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button onClick={() => {
                          const token = localStorage.getItem('token');
                          const baseUrl = import.meta.env.VITE_API_URL || '/api';
                          window.open(`${baseUrl}/backups/download?file=${encodeURIComponent(backup.name)}&token=${token}`, '_blank');
                        }} className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-lg transition-all duration-200" title="Download">
                          <Download className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(backup.name)} className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-lg transition-all duration-200" title="Delete">
                          <Trash2 className="w-4 h-4" />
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
