import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { Settings as SettingsIcon, Save, Server, HardDrive, Clock } from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsData {
  ram: string;
  jarPath: string;
  backupInterval: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function Settings() {
  const [settings, setSettings] = useState<SettingsData>({ ram: '2G', jarPath: 'paper.jar', backupInterval: 24 });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const res = await api.get('/settings');
        setSettings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.post('/settings', settings);
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setMessage('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6 max-w-3xl mx-auto h-full flex flex-col pb-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl transition-colors duration-300 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl shadow-inner border border-blue-200 dark:border-blue-500/30">
            <SettingsIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">Settings</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm font-medium">Configure your Minecraft server and panel preferences.</p>
          </div>
        </div>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4 flex-1 flex flex-col min-h-0">
        <motion.div variants={itemVariants} className="space-y-4 flex-1 flex flex-col min-h-0">
          <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl p-5 md:p-6 shadow-xl relative overflow-y-auto custom-scrollbar transition-colors duration-300 flex-1">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4 text-slate-500 dark:text-slate-400">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                <p className="font-medium tracking-wide text-sm">Loading configuration...</p>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6 relative z-10">
                <div className="space-y-4">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 drop-shadow-sm">
                    <Server className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Server Configuration
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-1.5">
                      <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Allocated RAM</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <HardDrive className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        </div>
                        <input
                          type="text"
                          value={settings.ram}
                          onChange={(e) => setSettings({ ...settings, ram: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-medium"
                          placeholder="e.g., 2G, 4G, 1024M"
                          required
                        />
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-500 pl-1 font-medium">Sets -Xms and -Xmx arguments.</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Server Jar Path</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <Server className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        </div>
                        <input
                          type="text"
                          value={settings.jarPath}
                          onChange={(e) => setSettings({ ...settings, jarPath: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-medium"
                          placeholder="e.g., paper.jar"
                          required
                        />
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-500 pl-1 font-medium">Relative to the server directory.</p>
                    </div>
                  </div>
                </div>

                <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

                <div className="space-y-4">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 drop-shadow-sm">
                    <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Automation
                  </h2>
                  
                  <div className="space-y-1.5">
                    <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">Backup Interval (Hours)</label>
                    <div className="relative max-w-xs">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                      </div>
                      <input
                        type="number"
                        value={settings.backupInterval}
                        onChange={(e) => setSettings({ ...settings, backupInterval: parseInt(e.target.value) })}
                        className="w-full bg-slate-50 dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner font-medium"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                </div>

                {message && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }} 
                    animate={{ opacity: 1, y: 0, scale: 1 }} 
                    className={`p-3 rounded-xl text-sm font-semibold flex items-center gap-3 shadow-lg backdrop-blur-md ${message.includes('success') ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'}`}
                  >
                    <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${message.includes('success') ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-rose-500 dark:bg-rose-400'}`} />
                    {message}
                  </motion.div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="group flex items-center justify-center gap-1.5 w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold px-4 py-2.5 sm:px-5 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm"
                  >
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Configuration</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
