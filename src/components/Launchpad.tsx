/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { Search, Folder, Globe, Terminal, Code, Settings, FileText, Cpu, Compass, Grid, Sparkles, X } from 'lucide-react';

export default function Launchpad() {
  const {
    isLaunchpadOpen,
    setLaunchpadOpen,
    openWindow,
    dockApps
  } = useMacifyStore();

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Developer' | 'Utilities' | 'Internet' | 'System'>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  // ALT + SPACE Hotkey listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setLaunchpadOpen(!isLaunchpadOpen);
        setSearch('');
        setActiveTab('All');
      } else if (e.key === 'Escape' && isLaunchpadOpen) {
        setLaunchpadOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLaunchpadOpen, setLaunchpadOpen]);

  // Focus input automatically on open
  useEffect(() => {
    if (isLaunchpadOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isLaunchpadOpen]);

  if (!isLaunchpadOpen) return null;

  // Custom icon map for grid
  const getAppIcon = (iconName: string) => {
    const baseStyle = "w-14 h-14 transition-transform duration-300 group-hover:scale-110";
    switch (iconName) {
      case 'FolderOpen':
        return <Folder className={`${baseStyle} text-yellow-400`} />;
      case 'Globe':
        return <Globe className={`${baseStyle} text-sky-400`} />;
      case 'Terminal':
        return <Terminal className={`${baseStyle} text-emerald-400`} />;
      case 'Code':
        return <Code className={`${baseStyle} text-cyan-400`} />;
      case 'Settings':
        return <Settings className={`${baseStyle} text-slate-400`} />;
      case 'FileText':
        return <FileText className={`${baseStyle} text-indigo-400`} />;
      default:
        return <Sparkles className={`${baseStyle} text-pink-400`} />;
    }
  };

  const getWindowIdByApp = (appName: string): string => {
    switch (appName) {
      case 'File Explorer': return 'explorer';
      case 'Browser': return 'browser';
      case 'Terminal': return 'terminal';
      case 'VS Code': return 'vscode';
      case 'Settings': return 'settings';
      case 'Notes': return 'notes';
      default: return 'explorer';
    }
  };

  // Static simulator apps to swell the launchpad and make it look fully feature-rich
  const extraApps = [
    { id: 'app-sys', name: 'System Load Monitor', icon: 'Cpu', category: 'System', description: 'Monitor system components' },
    { id: 'app-explore', name: 'File Explorer', icon: 'FolderOpen', category: 'Utilities', description: 'Browse workspace directories' },
    { id: 'app-web', name: 'DeoBrowser', icon: 'Globe', category: 'Internet', description: 'Search and surf web concepts' },
    { id: 'app-term', name: 'Terminal Console', icon: 'Terminal', category: 'Developer', description: 'Shell developer playground' },
    { id: 'app-noter', name: 'Notes Companion', icon: 'FileText', category: 'Utilities', description: 'Notetaking workspace logs' },
    { id: 'app-code', name: 'VS Code', icon: 'Code', category: 'Developer', description: 'Interactive Typescript code workspace' },
    { id: 'app-sets', name: 'Macify Settings', icon: 'Settings', category: 'System', description: 'Configure shortcuts and workspace mode' }
  ];

  // De-duplicate lists
  const allAvailableApps = [
    ...dockApps.map(app => ({
      ...app,
      description: `Default system ${app.name} link`
    })),
    { id: 'sysmonitor', name: 'System Load Monitor', icon: 'Cpu', category: 'System', description: 'Track processes and RAM cores' }
  ].filter((app, idx, self) => self.findIndex(t => t.name === app.name) === idx);

  // Search filter
  const filteredApps = allAvailableApps.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeTab === 'All' || app.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  const handleLaunchApp = (appName: string) => {
    const winId = getWindowIdByApp(appName);
    openWindow(winId);
    setLaunchpadOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-3xl z-[998] flex flex-col p-12 transition-all duration-300 select-none animate-fade-in text-white">
      {/* Top Search Close Area */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between pb-8 border-b border-white/10">
        {/* Tab filters */}
        <div className="flex items-center space-x-2.5">
          <Grid className="w-5 h-5 text-indigo-400 mr-2 md:block hidden" />
          {(['All', 'Developer', 'Utilities', 'Internet', 'System'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 w-64 md:w-80">
          <Search className="w-4 h-4 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applications..."
            className="bg-transparent border-none outline-none text-xs text-white placeholder-white/40 font-medium"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-zinc-500 hover:text-white cursor-pointer">
              <span className="text-[10px]">✕</span>
            </button>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={() => setLaunchpadOpen(false)}
          className="ml-4 p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl cursor-pointer text-zinc-300 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Grid Content of Cards Applications */}
      <div className="flex-1 max-w-5xl mx-auto w-full overflow-y-auto mt-12 py-4 scrollbar-thin scrollbar-thumb-white/10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              onClick={() => handleLaunchApp(app.name)}
              className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/0 border border-transparent hover:bg-white/5 hover:border-white/10 hover:shadow-2xl hover:shadow-black/70 group transition-all duration-300 cursor-pointer text-center relative"
            >
              {/* Launcher circle */}
              <div className="w-20 h-20 rounded-[28px] bg-gradient-to-tr from-white/5 to-white/10 border border-white/10 shadow-lg flex items-center justify-center mb-3.5 relative overflow-hidden group-hover:border-indigo-500/30">
                {/* Background shimmer */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/0 via-white/5 to-indigo-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                {getAppIcon(app.icon)}
              </div>

              {/* App details details */}
              <h3 className="text-xs font-bold text-white tracking-wide group-hover:text-indigo-300 transition-colors">
                {app.name}
              </h3>
              <p className="text-[9.5px] text-zinc-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block select-none truncate max-w-[130px]">
                {app.description}
              </p>
            </div>
          ))}
        </div>

        {filteredApps.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-24 text-zinc-500 text-center">
            <Compass className="w-12 h-12 text-zinc-600 mb-2 animate-spin" style={{ animationDuration: '6s' }} />
            <h3 className="text-sm font-bold text-white/50">No launcher applet matches</h3>
            <p className="text-xs opacity-60 mt-1">Try another keyword or change your workspace filter</p>
          </div>
        )}
      </div>

      {/* Keyboard Hint footer */}
      <div className="w-full text-center text-[10px] text-zinc-500 mt-auto border-t border-white/5 pt-6 flex items-center justify-between max-w-4xl mx-auto">
        <span>Click application grid to launch interactive window</span>
        <span>Launchpad mode: <b>ALT + SPACE</b> to toggle, <b>ESC</b> to exit</span>
      </div>
    </div>
  );
}
