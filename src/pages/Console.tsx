import React, { useEffect, useRef, useState } from 'react';
import { useServerStore } from '../store/serverStore';
import { Terminal, Send, Play, Square, RotateCcw, Trash2, ArrowDownToLine } from 'lucide-react';
import { motion } from 'motion/react';
import { AnsiUp } from 'ansi_up';

const ansiUp = new AnsiUp();

export function Console() {
  const { logs, sendCommand, status, startServer, stopServer, restartServer, clearLogs } = useServerStore();
  const [input, setInput] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    setAutoScroll(isAtBottom);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && status === 'online') {
      sendCommand(input);
      setInput('');
    }
  };

  const isOnline = status === 'online';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col gap-4 md:gap-6 max-w-7xl mx-auto pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl shrink-0 transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl shadow-inner border border-blue-200 dark:border-blue-500/30">
            <Terminal className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">Server Console</h1>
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
        </div>

        <div className="flex gap-2">
          <button
            onClick={startServer}
            disabled={isOnline}
            className="p-2.5 bg-emerald-100 dark:bg-emerald-500/10 hover:bg-emerald-200 dark:hover:bg-emerald-500/20 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-emerald-600 dark:text-emerald-400 rounded-xl transition-all duration-300 border border-emerald-200 dark:border-emerald-500/20 disabled:border-transparent"
            title="Start Server"
          >
            <Play className="w-4 h-4" />
          </button>
          <button
            onClick={restartServer}
            disabled={!isOnline}
            className="p-2.5 bg-indigo-100 dark:bg-indigo-500/10 hover:bg-indigo-200 dark:hover:bg-indigo-500/20 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-indigo-600 dark:text-indigo-400 rounded-xl transition-all duration-300 border border-indigo-200 dark:border-indigo-500/20 disabled:border-transparent"
            title="Restart Server"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={stopServer}
            disabled={!isOnline}
            className="p-2.5 bg-rose-100 dark:bg-rose-500/10 hover:bg-rose-200 dark:hover:bg-rose-500/20 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-rose-600 dark:text-rose-400 rounded-xl transition-all duration-300 border border-rose-200 dark:border-rose-500/20 disabled:border-transparent"
            title="Stop Server"
          >
            <Square className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col min-h-0 relative shadow-xl transition-colors duration-300">
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />
        
        <div className="absolute top-0 left-0 right-0 h-10 bg-slate-100/80 dark:bg-[#0f172a]/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 z-10 transition-colors duration-300">
          <div className="flex items-center gap-2">
            <div className="w-3.5 h-3.5 rounded-full bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.5)]"></div>
            <div className="w-3.5 h-3.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>
            <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={`p-1.5 rounded-lg transition-colors ${autoScroll ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-500/20' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="Toggle Auto-scroll"
            >
              <ArrowDownToLine className="w-4 h-4" />
            </button>
            <button
              onClick={clearLogs}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-lg transition-colors"
              title="Clear Console"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div 
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 pt-12 font-mono text-xs sm:text-sm relative z-10 custom-scrollbar bg-[#0f172a] dark:bg-transparent"
        >
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-400 font-medium">
              No logs available. Start the server to see output.
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log, i) => (
                <div 
                  key={i} 
                  className="whitespace-pre-wrap break-words text-slate-300"
                  dangerouslySetInnerHTML={{ __html: ansiUp.ansi_to_html(log) }}
                />
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="p-3 sm:p-4 bg-slate-50/80 dark:bg-[#0f172a]/80 border-t border-slate-200 dark:border-slate-800 shrink-0 relative z-10 transition-colors duration-300">
          <form onSubmit={handleSubmit} className="flex gap-2 sm:gap-3 relative">
            <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
              <span className="text-indigo-500 font-bold font-mono">{'>_'}</span>
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a command..."
              disabled={!isOnline}
              className="flex-1 bg-white dark:bg-black/40 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-50 transition-all font-mono shadow-inner"
            />
            <button
              type="submit"
              disabled={!isOnline || !input.trim()}
              className="px-4 py-2.5 sm:px-6 sm:py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all duration-300 flex items-center gap-2 font-semibold shadow-lg shadow-indigo-500/20 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
