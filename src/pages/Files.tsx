import React, { useEffect, useRef, useState } from 'react';
import api from '../lib/api';
import { Folder, File as FileIcon, ArrowLeft, Trash2, Edit, Save, X, Upload, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

interface FileItem {
  name: string;
  isDirectory: boolean;
  size: number;
  modifiedAt: string;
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

export function Files() {
  const [currentDir, setCurrentDir] = useState('');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [editingFile, setEditingFile] = useState<{ name: string, content: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = async (dir: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/files?dir=${encodeURIComponent(dir)}`);
      setFiles(res.data);
      setCurrentDir(dir);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles('');
  }, []);

  const handleNavigate = (dirName: string) => {
    const newDir = currentDir ? `${currentDir}/${dirName}` : dirName;
    fetchFiles(newDir);
  };

  const handleBack = () => {
    if (!currentDir) return;
    const parts = currentDir.split('/');
    parts.pop();
    fetchFiles(parts.join('/'));
  };

  const handleEdit = async (fileName: string) => {
    const filePath = currentDir ? `${currentDir}/${fileName}` : fileName;
    try {
      const res = await api.get(`/files/read?file=${encodeURIComponent(filePath)}`);
      setEditingFile({ name: filePath, content: res.data.content });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!editingFile) return;
    try {
      await api.post('/files/write', {
        file: editingFile.name,
        content: editingFile.content
      });
      setEditingFile(null);
      fetchFiles(currentDir);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (fileName: string) => {
    if (!confirm(`Are you sure you want to delete ${fileName}?`)) return;
    const filePath = currentDir ? `${currentDir}/${fileName}` : fileName;
    try {
      await api.delete(`/files/delete?file=${encodeURIComponent(filePath)}`);
      fetchFiles(currentDir);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = (fileName: string) => {
    const filePath = currentDir ? `${currentDir}/${fileName}` : fileName;
    const token = localStorage.getItem('token');
    const baseUrl = import.meta.env.VITE_API_URL || '/api';
    window.open(`${baseUrl}/files/download?file=${encodeURIComponent(filePath)}&token=${token}`, '_blank');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      await api.post(`/files/upload?dir=${encodeURIComponent(currentDir)}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      fetchFiles(currentDir);
    } catch (err) {
      console.error(err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const formatSize = (bytes: number | null | undefined) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (editingFile) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col gap-6 max-w-7xl mx-auto pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-xl shrink-0 transition-colors duration-300">
          <div className="flex items-center gap-4">
            <button onClick={() => setEditingFile(null)} className="p-3 bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 rounded-xl transition-all duration-300 border border-slate-200 dark:border-white/5">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl md:text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight drop-shadow-sm dark:drop-shadow-md">{editingFile.name}</h1>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setEditingFile(null)} className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300 rounded-xl transition-all duration-300 text-sm font-semibold border border-slate-200 dark:border-white/5">
              <X className="w-4 h-4" /> Cancel
            </button>
            <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] text-sm font-semibold">
              <Save className="w-4 h-4" /> Save
            </button>
          </div>
        </div>
        <div className="flex-1 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-xl relative transition-colors duration-300">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
          <textarea
            value={editingFile.content}
            onChange={(e) => setEditingFile({ ...editingFile, content: e.target.value })}
            className="w-full h-full bg-transparent p-6 font-mono text-sm text-slate-800 dark:text-slate-300 focus:outline-none resize-none relative z-10 custom-scrollbar"
            spellCheck={false}
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 md:space-y-6 max-w-7xl mx-auto h-full flex flex-col pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/80 dark:bg-white/5 backdrop-blur-2xl border border-slate-200 dark:border-white/10 p-5 rounded-2xl shadow-xl transition-colors duration-300 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-500/20 rounded-xl shadow-inner border border-blue-200 dark:border-blue-500/30">
            <Folder className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight drop-shadow-sm">File Manager</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm font-medium">Manage server files and configurations.</p>
          </div>
        </div>
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 sm:px-5 rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] text-xs sm:text-sm"
          >
            <Upload className="w-4 h-4" /> Upload File
          </button>
        </div>
      </div>

      <div className="flex-1 bg-white/90 dark:bg-slate-900/80 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl transition-colors duration-300 flex flex-col min-h-0">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-slate-50/50 dark:bg-[#0f172a]/50 transition-colors duration-300">
          <button
            onClick={handleBack}
            disabled={!currentDir}
            className="p-2.5 bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:hover:bg-white dark:disabled:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 rounded-xl transition-colors border border-slate-200 dark:border-white/5"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-slate-700 dark:text-slate-300 font-mono text-sm bg-white dark:bg-black/40 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center shadow-inner overflow-x-auto whitespace-nowrap custom-scrollbar transition-colors duration-300">
            <span className="text-slate-400 dark:text-slate-500">/minecraft_server/</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{currentDir}</span>
          </div>
        </div>

        <div className="overflow-x-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider bg-slate-50/30 dark:bg-[#0f172a]/30 font-semibold transition-colors duration-300">
                <th className="p-4 pl-6">Name</th>
                <th className="p-4 w-32">Size</th>
                <th className="p-4 w-48">Modified</th>
                <th className="p-4 pr-6 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody variants={containerVariants} initial="hidden" animate="show" className="text-sm font-medium">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
                      <span className="font-medium tracking-wide">Loading files...</span>
                    </div>
                  </td>
                </tr>
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400 dark:text-slate-500 italic font-medium">Directory is empty</td>
                </tr>
              ) : (
                files.sort((a, b) => (a.isDirectory === b.isDirectory ? 0 : a.isDirectory ? -1 : 1)).map((file) => (
                  <motion.tr variants={itemVariants} key={file.name} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors duration-200 group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        {file.isDirectory ? (
                          <Folder className="w-5 h-5 text-indigo-500 dark:text-indigo-400" strokeWidth={2} />
                        ) : (
                          <FileIcon className="w-5 h-5 text-slate-400" strokeWidth={2} />
                        )}
                        {file.isDirectory ? (
                          <button onClick={() => handleNavigate(file.name)} className="text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 font-semibold transition-colors">
                            {file.name}
                          </button>
                        ) : (
                          <span className="text-slate-600 dark:text-slate-300">{file.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                      {file.isDirectory ? '--' : formatSize(file.size)}
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">
                      {format(new Date(file.modifiedAt), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {!file.isDirectory && (
                          <>
                            <button onClick={() => handleDownload(file.name)} className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-lg transition-all duration-200" title="Download">
                              <Download className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEdit(file.name)} className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-lg transition-all duration-200" title="Edit">
                              <Edit className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button onClick={() => handleDelete(file.name)} className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 rounded-lg transition-all duration-200" title="Delete">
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
