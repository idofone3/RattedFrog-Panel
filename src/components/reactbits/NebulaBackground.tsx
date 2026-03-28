import { motion } from 'motion/react';

export function NebulaBackground() {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden bg-slate-50 dark:bg-[#020617] pointer-events-none transition-colors duration-300">
      {/* Subtle Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.05] dark:opacity-[0.03]" 
        style={{ 
          backgroundImage: 'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} 
      />
      
      {/* Static Optimized Gradients instead of animated blurs */}
      <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-200/40 dark:bg-blue-900/20 blur-[120px] transform-gpu transition-colors duration-300" />
      <div className="absolute top-[40%] -right-[10%] w-[40%] h-[60%] rounded-full bg-indigo-200/40 dark:bg-indigo-900/20 blur-[120px] transform-gpu transition-colors duration-300" />
    </div>
  );
}
