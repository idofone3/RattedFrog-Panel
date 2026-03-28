import { useEffect, useState } from 'react';
import { useServerStore } from '../store/serverStore';
import { Play, Square, RotateCcw, Cpu, MemoryStick, HardDrive, Users, Activity } from 'lucide-react';
import api from '../lib/api';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const colorStyles: Record<string, { bg: string, text: string, border: string, blur: string, blurHover: string, hoverBorder: string, hoverShadow: string }> = {
  blue: {
    bg: 'bg-blue-100 dark:bg-blue-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-500/20',
    blur: 'bg-blue-200/50 dark:bg-blue-500/10',
    blurHover: 'group-hover:bg-blue-300/50 dark:group-hover:bg-blue-500/20',
    hoverBorder: 'hover:border-blue-300 dark:hover:border-blue-500/30',
    hoverShadow: 'hover:shadow-blue-500/10 dark:hover:shadow-blue-500/20'
  },
  indigo: {
    bg: 'bg-indigo-100 dark:bg-indigo-500/10',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-500/20',
    blur: 'bg-indigo-200/50 dark:bg-indigo-500/10',
    blurHover: 'group-hover:bg-indigo-300/50 dark:group-hover:bg-indigo-500/20',
    hoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-500/30',
    hoverShadow: 'hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/20'
  },
  slate: {
    bg: 'bg-slate-100 dark:bg-slate-500/10',
    text: 'text-slate-600 dark:text-slate-400',
    border: 'border-slate-200 dark:border-slate-500/20',
    blur: 'bg-slate-200/50 dark:bg-slate-500/10',
    blurHover: 'group-hover:bg-slate-300/50 dark:group-hover:bg-slate-500/20',
    hoverBorder: 'hover:border-slate-300 dark:hover:border-slate-500/30',
    hoverShadow: 'hover:shadow-slate-500/10 dark:hover:shadow-slate-500/20'
  },
  emerald: {
    bg: 'bg-emerald-100 dark:bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-500/20',
    blur: 'bg-emerald-200/50 dark:bg-emerald-500/10',
    blurHover: 'group-hover:bg-emerald-300/50 dark:group-hover:bg-emerald-500/20',
    hoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/30',
    hoverShadow: 'hover:shadow-emerald-500/10 dark:hover:shadow-emerald-500/20'
  }
};

const StatCard = ({ icon: Icon, label, value, color, delay }: any) => {
  const styles = colorStyles[color] || colorStyles.blue;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ scale: 1.02, translateY: -5 }}
      className={`bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl flex items-center gap-4 relative overflow-hidden group transition-all duration-300 hover:shadow-2xl ${styles.hoverShadow} ${styles.hoverBorder}`}
    >
      <div className={`absolute -right-4 -bottom-4 w-20 h-20 ${styles.blur} rounded-full blur-2xl ${styles.blurHover} transition-colors duration-500`} />
      <div className={`p-3 rounded-xl ${styles.bg} ${styles.text} shadow-inner border ${styles.border} relative z-10 transition-colors duration-300 group-hover:scale-110`}>
        <Icon className="w-5 h-5" strokeWidth={2.5} />
      </div>
      <div className="relative z-10">
        <p className="text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-0.5">{label}</p>
        <p className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </motion.div>
  );
};

export function Dashboard() {
  const { status, players, tps, startServer, stopServer, restartServer } = useServerStore();
  const [stats, setStats] = useState({ cpu: 0, memory: { used: 0, total: 0 }, disk: [] });
  const [statsHistory, setStatsHistory] = useState<any[]>([]);

  useEffect(() => {
    // Initialize history with empty data points for a smooth initial chart
    const initialHistory = Array.from({ length: 20 }).map((_, i) => ({
      time: '',
      cpu: 0,
      memory: 0,
    }));
    setStatsHistory(initialHistory);

    const fetchStats = async () => {
      try {
        const res = await api.get('/stats');
        const newStats = res.data;
        setStats(newStats);
        
        const now = new Date();
        const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        setStatsHistory(prev => {
          const newPoint = {
            time: timeString,
            cpu: Number((newStats.cpu || 0).toFixed(1)),
            memory: Number(((newStats.memory?.used || 0) / 1024 / 1024 / 1024).toFixed(1))
          };
          return [...prev.slice(1), newPoint];
        });
      } catch (err) {
        console.error(err);
      }
    };
    
    fetchStats();
    const interval = setInterval(fetchStats, 3000); // Update every 3 seconds for smoother charts
    return () => clearInterval(interval);
  }, []);

  const isOnline = status === 'online';

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-xl">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-slate-700 dark:text-slate-200">{entry.name}:</span>
              <span className="text-slate-900 dark:text-white">{entry.value}{entry.name === 'CPU' ? '%' : ' GB'}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-7xl mx-auto h-full flex flex-col pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl transition-colors duration-300 shrink-0">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">Server Status</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="relative flex h-3 w-3">
              {isOnline && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-3 w-3 ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
            </span>
            <span className={`text-sm font-bold tracking-wide ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
              {status.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={startServer}
            disabled={isOnline}
            className="flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all duration-300 shadow-lg shadow-emerald-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold"
          >
            <Play className="w-4 h-4" /> Start
          </button>
          <button
            onClick={restartServer}
            disabled={!isOnline}
            className="flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" /> Restart
          </button>
          <button
            onClick={stopServer}
            disabled={!isOnline}
            className="flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all duration-300 shadow-lg shadow-rose-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm font-semibold"
          >
            <Square className="w-4 h-4" /> Stop
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 shrink-0">
        <StatCard icon={Cpu} label="CPU Usage" value={`${(stats.cpu || 0).toFixed(1)}%`} color="blue" delay={0.1} />
        <StatCard icon={MemoryStick} label="Memory" value={`${((stats.memory?.used || 0) / 1024 / 1024 / 1024).toFixed(1)} GB`} color="indigo" delay={0.2} />
        <StatCard icon={HardDrive} label="Disk Space" value={`${stats.disk?.length || 0} Drives`} color="slate" delay={0.3} />
        <StatCard icon={Users} label="Players" value={`${players.length}`} color="emerald" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 flex-1 min-h-0">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl relative overflow-hidden transition-colors duration-300 flex flex-col"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />
          <div className="flex items-center justify-between mb-4 relative z-10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-blue-100 dark:bg-blue-500/20 rounded-lg shadow-inner border border-blue-200 dark:border-blue-500/30">
                <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white drop-shadow-sm">CPU History</h2>
            </div>
            <span className="text-xl font-display font-bold text-blue-600 dark:text-blue-400">
              {(stats.cpu || 0).toFixed(1)}%
            </span>
          </div>
          <div className="flex-1 w-full relative z-10 min-h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsHistory} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="cpu" name="CPU" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl relative overflow-hidden transition-colors duration-300 flex flex-col"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />
          <div className="flex items-center justify-between mb-4 relative z-10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg shadow-inner border border-indigo-200 dark:border-indigo-500/30">
                <MemoryStick className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white drop-shadow-sm">Memory History</h2>
            </div>
            <span className="text-xl font-display font-bold text-indigo-600 dark:text-indigo-400">
              {((stats.memory?.used || 0) / 1024 / 1024 / 1024).toFixed(1)} GB
            </span>
          </div>
          <div className="flex-1 w-full relative z-10 min-h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsHistory} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, Math.max(4, Math.ceil((stats.memory?.total || 0) / 1024 / 1024 / 1024))]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="memory" name="Memory" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorMemory)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
