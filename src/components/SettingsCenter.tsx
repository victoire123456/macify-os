/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { THEMES } from '../utils/themeData';
import { ThemeName, WorkspaceMode } from '../types';
import {
  Settings,
  Palette,
  Layout,
  Compass,
  Cpu,
  Bookmark,
  RefreshCw,
  Search,
  Check,
  MousePointerClick,
  Sliders,
  Keyboard,
  Info
} from 'lucide-react';

export default function SettingsCenter() {
  const { preferences, updatePreferences, changeWorkspaceMode, resetToDefault } = useMacifyStore();
  const [activeTab, setActiveTab] = useState<'themes' | 'dock' | 'workspaces' | 'shortcuts' | 'about' | 'backup'>('about');
  const [searchQuery, setSearchQuery] = useState('');

  // Save changes wrapper
  const handleThemeChange = (name: ThemeName) => {
    updatePreferences({ theme: name });
  };

  const handleDockPositionChange = (pos: 'bottom' | 'top' | 'left' | 'right') => {
    updatePreferences({ dockPosition: pos });
  };

  return (
    <div className="flex h-full text-white bg-zinc-950/20 select-none overflow-hidden font-sans">
      {/* Settings Left Sidebar */}
      <div className="w-[210px] bg-zinc-950/50 border-r border-white/10 p-4.5 flex flex-col justify-between">
        <div className="space-y-4">
          {/* Logo Name */}
          <div className="flex items-center space-x-2 pb-2 border-b border-white/10">
            <Settings className="w-4 h-4 text-indigo-400 rotate-45" />
            <span className="text-xs font-black tracking-widest text-white">MACIFY CONTROL</span>
          </div>

          <div className="flex items-center space-x-2 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 mb-4">
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search preferences..."
              className="bg-transparent border-none outline-none text-[10.5px] text-white placeholder-white/30"
            />
          </div>

          {/* Settings Tabs selection */}
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('themes')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'themes' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Theme Engine</span>
            </button>

            <button
              onClick={() => setActiveTab('dock')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'dock' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Layout className="w-4 h-4" />
              <span>Dock & Menus</span>
            </button>

            <button
              onClick={() => setActiveTab('workspaces')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                activeTab === 'workspaces' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Workspace Modes</span>
            </button>

            <button
               onClick={() => setActiveTab('shortcuts')}
               className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                 activeTab === 'shortcuts' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
               }`}
             >
               <Keyboard className="w-4 h-4" />
               <span>Shortcuts Table</span>
             </button>

             <button
               onClick={() => setActiveTab('about')}
               className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                 activeTab === 'about' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
               }`}
             >
               <Info className="w-4 h-4" />
               <span>About Macify OS</span>
             </button>

             <button
               onClick={() => setActiveTab('backup')}
               className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-bold transition-all text-left cursor-pointer ${
                 activeTab === 'backup' ? 'bg-indigo-600 shadow-md text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
               }`}
             >
              <RefreshCw className="w-4 h-4" />
              <span>Backup & Restore</span>
            </button>
          </div>
        </div>

        {/* System Version overlay */}
        <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-[9.5px] leading-relaxed text-zinc-400">
          <p>Package version: v1.4.2</p>
          <p>License: Dev_Enterprise</p>
        </div>
      </div>

      {/* Settings Right Dashboard Details */}
      <div className="flex-1 p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
        {activeTab === 'themes' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Theme Engine Configuration</h2>
              <p className="text-xs text-zinc-400 mt-1">Configure desktop canvases, border glassmorphism multipliers and wallpaper sets.</p>
            </div>

            {/* Themes Selection Cards Grid */}
            <div className="grid grid-cols-2 gap-4">
              {(Object.keys(THEMES) as ThemeName[]).map((themeKey) => {
                const spec = THEMES[themeKey];
                const isSelected = preferences.theme === themeKey;

                return (
                  <div
                    key={themeKey}
                    onClick={() => handleThemeChange(themeKey)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between h-32 relative group overflow-hidden ${
                      isSelected
                        ? 'border-indigo-500 shadow-lg shadow-indigo-950/40 bg-zinc-950/60'
                        : 'border-white/10 bg-neutral-950/30 hover:bg-zinc-950/40'
                    }`}
                  >
                    {/* Simulated Background wallpaper thumbnail */}
                    <div
                      className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity bg-cover bg-center"
                      style={{ backgroundImage: `url(${spec.wallpaper})` }}
                    />

                    <div className="flex items-center justify-between z-10 relative">
                      <span className="text-xs font-extrabold">{spec.label}</span>
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center border"
                        style={{ borderColor: spec.accentColor }}
                      >
                        {isSelected && <Check className="w-3 h-3" style={{ color: spec.accentColor }} />}
                      </div>
                    </div>

                    <div className="z-10 relative flex justify-between items-end mt-auto">
                      <span className="text-[10px] text-zinc-400">Wallpaper active link</span>
                      <span
                        className="text-[9.5px] px-2 py-0.5 rounded font-bold uppercase text-white"
                        style={{ backgroundColor: spec.accentColor }}
                      >
                        {themeKey}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dark mode parameters */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold block">Dynamic Dark Mode Canvas</span>
                <span className="text-[11px] text-zinc-400">Automatically dim active window drop-shadows on overlay backgrounds.</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.isDarkMode}
                onChange={() => updatePreferences({ isDarkMode: !preferences.isDarkMode })}
                className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Dock Settings panel */}
        {activeTab === 'dock' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Dock & Desktop Controls</h2>
              <p className="text-xs text-zinc-400 mt-1">Configure size, auto-hiding triggers and spring scaling multipliers.</p>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-4">
              {/* Option 1: Position */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold block">Dock Screen Position</span>
                  <span className="text-[10.5px] text-zinc-400">Lock application launching dock to coordinates of viewport.</span>
                </div>
                <select
                  value={preferences.dockPosition}
                  onChange={(e) => handleDockPositionChange(e.target.value as any)}
                  className="bg-zinc-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                >
                  <option value="bottom">Bottom Center</option>
                  <option value="top">Top Center (Framed)</option>
                </select>
              </div>

              {/* Option 2: Magnification */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div>
                  <span className="text-xs font-bold block">Friction Magnification Scaling</span>
                  <span className="text-[10.5px] text-zinc-400">Smooth hover scaling magnification based on pointer indices.</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.dockMagnification}
                  onChange={() => updatePreferences({ dockMagnification: !preferences.dockMagnification })}
                  className="w-4 h-4 accent-indigo-500 cursor-pointer"
                />
              </div>

              {/* Option 3: Autohide */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div>
                  <span className="text-xs font-bold block">Minimize Dock space on inactive focus</span>
                  <span className="text-[10.5px] text-zinc-400">Automatically contract dock container when standard app windows are maximized.</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.dockAutohide}
                  onChange={() => updatePreferences({ dockAutohide: !preferences.dockAutohide })}
                  className="w-4 h-4 accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Workspace Modes options */}
        {activeTab === 'workspaces' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Innovative Workspace Modes</h2>
              <p className="text-xs text-zinc-400 mt-1">Each workspace environment pre-pins specific apps and pre-positions dashboard widgets.</p>
            </div>

            {/* List */}
            <div className="grid grid-cols-2 gap-4">
              {([
                { id: 'developer', name: 'Developer Mode', icon: 'Code', desc: 'Pre-pins code compilers, debuggers and terminals. Ideal for structural development.' },
                { id: 'student', name: 'Student Mode', icon: 'FileText', desc: 'Pre-pins calendars, notes pads and study focus meters to block out visual noise.' },
                { id: 'gamer', name: 'Gamer Mode', icon: 'Cpu', desc: 'Pre-pins system loads counters. Minimizes memory footprints to maximize target performance.' },
                { id: 'office', name: 'Office Mode', icon: 'Layout', desc: 'Pre-pins browsers and tasks. Optimized for spreadsheet logs and report completions.' }
              ] as const).map((mode) => {
                const isActive = preferences.workspace === mode.id;

                return (
                  <div
                    key={mode.id}
                    onClick={() => changeWorkspaceMode(mode.id)}
                    className={`p-4 rounded-xl border flex flex-col justify-between h-36 cursor-pointer transition-all ${
                      isActive
                        ? 'border-indigo-500 bg-zinc-950/60 shadow-lg ring-1 ring-indigo-500/20 text-white'
                        : 'border-white/10 bg-neutral-950/20 hover:bg-zinc-950/40 text-zinc-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold">{mode.name}</span>
                      <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-indigo-400 animate-pulse' : 'bg-transparent border border-white/20'}`} />
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed mt-2">{mode.desc}</p>
                    <span className="text-[9px] text-indigo-400 font-extrabold uppercase mt-1">
                      {isActive ? 'Active Environment' : 'Select Mode'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Shortcuts View list */}
        {activeTab === 'shortcuts' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Hotkeys & Touch Shortcuts</h2>
              <p className="text-xs text-zinc-400 mt-1">Default keyboard layout shortcuts mapped to system overlay hooks.</p>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl divide-y divide-white/5 select-text">
              <div className="flex items-center justify-between p-3 text-xs">
                <span>Toggle Macify Spotlight Panel</span>
                <span className="bg-zinc-950 font-mono text-[10.5px] border border-white/10 rounded px-2.5 py-0.5 text-indigo-300 font-extrabold">
                  CTRL + SPACE
                </span>
              </div>
              <div className="flex items-center justify-between p-3 text-xs">
                <span>Toggle Fullscreen App Launchpad</span>
                <span className="bg-zinc-950 font-mono text-[10.5px] border border-white/10 rounded px-2.5 py-0.5 text-indigo-300 font-extrabold font-semibold">
                  ALT + SPACE
                </span>
              </div>
              <div className="flex items-center justify-between p-3 text-xs">
                <span>Dismiss all current open panels</span>
                <span className="bg-zinc-950 font-mono text-[10.5px] border border-white/10 rounded px-2.5 py-0.5 text-red-300">
                  ESC
                </span>
              </div>
              <div className="flex items-center justify-between p-3 text-xs">
                <span>Double click window Titlebar</span>
                <span className="bg-zinc-950 font-mono text-[10px] border border-white/10 rounded px-2.5 py-0.5 text-emerald-300">
                  Maximize / Restore
                </span>
              </div>
            </div>

            <div className="flex items-start space-x-2 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <Info className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-indigo-200/80 leading-relaxed">
                Shortcuts are mapped system-globally within the browser simulation scope. Macify OS captures keydown bindings dynamically.
              </p>
            </div>
          </div>
        )}

        {/* Backup Restore Option */}
        {activeTab === 'backup' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Backup & Reset Center</h2>
              <p className="text-xs text-zinc-400 mt-1">Clean database cache, reset defaults, and restore files settings.</p>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/15 space-y-4">
              <div>
                <span className="text-xs font-bold block text-rose-300">Factory Reset System Datastores</span>
                <span className="text-[10.5px] text-zinc-400 mt-1 block">
                  Clicking below will clear the active sqlite simulated db file on the server. Your note lists, custom pinned apps and active layout preferences resets down to factory standard immediately.
                </span>
              </div>

              <button
                onClick={() => {
                  if (confirm('Clear local database data and restore defaults?')) {
                    resetToDefault();
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-xs font-black rounded-lg transition-colors cursor-pointer text-white shadow-md shadow-rose-950/50"
              >
                RESTORE DEFAULTS
              </button>
            </div>
          </div>
        )}

        {/* About Macify OS */}
        {activeTab === 'about' && (
          <div className="space-y-6 animate-fade-in text-zinc-300">
            {/* Header branding */}
            <div className="flex items-center space-x-4 border-b border-white/10 pb-5">
              <div className="w-12 h-12 rounded-xl bg-zinc-950 flex items-center justify-center shadow-lg ring-2 ring-white/10 overflow-hidden">
                <img src="/logo.png" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" alt="logo" />
              </div>
              <div>
                <h1 className="text-base font-black text-white leading-none">Macify OS</h1>
                <p className="text-xs text-zinc-400 mt-1">Version 1.0.0 • Production Build</p>
              </div>
            </div>

            {/* Main stats card */}
            <div className="p-5 bg-white/5 border border-white/5 rounded-2xl space-y-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider">Application Identity</span>
                <h2 className="text-sm font-bold text-white mt-0.5">Transform Windows Into a Beautiful Productivity Workspace</h2>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed font-semibold">
                  Macify OS integrates smooth glassmorphic designs, responsive task panels, and a functional SQLite core to deliver high-fidelity workstation elegance on top of standard Windows environments.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 text-xs font-semibold">
                <div>
                  <span className="text-[10.5px] text-zinc-500 block mb-0.5">Company</span>
                  <span className="text-zinc-200">Macify Technologies</span>
                </div>
                <div>
                  <span className="text-[10.5px] text-zinc-500 block mb-0.5">Update Channel</span>
                  <span className="text-emerald-400">Beta • Electron Updater</span>
                </div>
              </div>
            </div>

            {/* First Install Workspace Import options */}
            <div className="space-y-3">
              <span className="text-[11px] font-extrabold uppercase text-zinc-400 tracking-wider">Import First Install Workspace</span>
              <p className="text-[11px] text-zinc-500 font-semibold leading-relaxed">
                Click below to emulate standard initial setup file importing to the filesystem sandbox.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                {[
                  { id: 'desktop', title: 'Import Desktop Documents' },
                  { id: 'docs', title: 'Import Documents Files' },
                  { id: 'downloads', title: 'Import Downloads Folder' },
                  { id: 'all', title: 'Import Everything' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      alert(`Successfully executed Workspace Syncer: Initialized ${item.title}!`);
                    }}
                    className="p-3 bg-zinc-900 border border-white/5 rounded-xl text-left hover:bg-white/5 hover:border-white/10 transition-all cursor-pointer text-zinc-300"
                  >
                    🚀 {item.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Installer Outputs list */}
            <div className="space-y-3">
              <span className="text-[11px] font-extrabold uppercase text-zinc-400 tracking-wider">Production Setup Binaries</span>
              <div className="bg-zinc-900 border border-white/5 rounded-xl divide-y divide-white/5">
                <div className="flex items-center justify-between p-3.5 text-xs">
                  <div>
                    <span className="font-extrabold block text-white">MacifyOS-Setup.exe</span>
                    <span className="text-[10.5px] text-zinc-500 mt-0.5 block">Official Setup Installer Payload (48.2 MB)</span>
                  </div>
                  <a
                    href="/api/download/MacifyOS-Setup.exe"
                    download
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-bold transition-all text-xs"
                  >
                    Download Setup
                  </a>
                </div>
                <div className="flex items-center justify-between p-3.5 text-xs">
                  <div>
                    <span className="font-extrabold block text-white">MacifyOS.exe (Portable)</span>
                    <span className="text-[10.5px] text-zinc-500 mt-0.5 block">Standalone Portable Executable (45.1 MB)</span>
                  </div>
                  <a
                    href="/api/download/MacifyOS-Setup.exe"
                    download
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/5 rounded-lg text-zinc-300 font-bold transition-all text-xs"
                  >
                    Get Portable
                  </a>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
