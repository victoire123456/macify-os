/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMacifyStore } from '../store/macifyStore';
import { THEMES } from '../utils/themeData';
import { ThemeName, WorkspaceMode } from '../types';
import { 
  AppWindow, RefreshCw, Pin, PinOff, X, Minus, Square, 
  Terminal, Palette, ToggleLeft, ToggleRight, Layout, Play,
  Activity, Shield, Laptop, Sliders, Volume2, Globe, Clock, Cpu,
  Plus, FileText, Search, Settings, Clipboard
} from 'lucide-react';

export default function ContextMenu() {
  const {
    dockApps,
    setDockApps,
    windows,
    openWindow,
    closeWindow,
    toggleMinimize,
    toggleMaximize,
    focusWindow,
    preferences,
    updatePreferences,
    isWidgetCenterOpen,
    setWidgetCenterOpen,
    changeWorkspaceMode,
    fetchSystemStats,
    setSpotlightOpen
  } = useMacifyStore();

  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [menuType, setMenuType] = useState<'dock-app' | 'window-title' | 'desktop-bg' | 'desktop-shortcut' | 'widget' | null>(null);
  const [targetData, setTargetData] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [diagnosticApp, setDiagnosticApp] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;

  // Global Context Menu listener
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Find closest element with context type data attribute
      const target = e.target as HTMLElement;
      
      const dockAppEl = target.closest('[data-context-type="dock-app"]') as HTMLElement;
      const windowTitleEl = target.closest('[data-context-type="window-title"]') as HTMLElement;
      const desktopShortcutEl = target.closest('[data-context-type="desktop-shortcut"]') as HTMLElement;
      const widgetEl = target.closest('[data-context-type="widget"]') as HTMLElement;
      const desktopBgEl = target.closest('[data-context-type="desktop-bg"]') as HTMLElement;

      let detectedType: typeof menuType = null;
      let detectedData: Record<string, string> = {};

      if (dockAppEl) {
        e.preventDefault();
        detectedType = 'dock-app';
        detectedData = {
          appId: dockAppEl.getAttribute('data-app-id') || '',
          appName: dockAppEl.getAttribute('data-app-name') || '',
        };
      } else if (windowTitleEl) {
        e.preventDefault();
        detectedType = 'window-title';
        detectedData = {
          windowId: windowTitleEl.getAttribute('data-window-id') || '',
        };
      } else if (desktopShortcutEl) {
        e.preventDefault();
        detectedType = 'desktop-shortcut';
        detectedData = {
          appId: desktopShortcutEl.getAttribute('data-app-id') || '',
          appName: desktopShortcutEl.getAttribute('data-app-name') || '',
        };
      } else if (widgetEl) {
        e.preventDefault();
        detectedType = 'widget';
        detectedData = {
          widgetType: widgetEl.getAttribute('data-widget-type') || '',
        };
      } else if (desktopBgEl || target.id === 'desktop-floor' || target.classList.contains('desktop-grid')) {
        e.preventDefault();
        detectedType = 'desktop-bg';
      }

      if (detectedType) {
        setMenuType(detectedType);
        setTargetData(detectedData);
        setIsOpen(true);

        // Bound menu within window constraints
        const menuWidth = 192;
        const menuHeight = detectedType === 'desktop-bg' ? 280 : 180;
        const x = Math.min(window.innerWidth - menuWidth - 10, e.clientX);
        const y = Math.min(window.innerHeight - menuHeight - 10, e.clientY);
        setPos({ x, y });
      } else {
        setIsOpen(false);
      }
    };

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('mousedown', handleOutsideClick);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [menuType]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  // 1. Desktop background handlers
  const handleRefreshSystem = () => {
    setIsRefreshing(true);
    setIsOpen(false);
    showToast('🔄 Syncing SQLite parameters & sweeping RAM pool...');
    setTimeout(async () => {
      await fetchSystemStats();
      showToast('✓ Memory swept. 14 processes active, Sandbox secure.');
      setIsRefreshing(false);
    }, 1200);
  };

  const handleCreateFolderOnDesktop = async () => {
    setIsOpen(false);
    const folderName = prompt('Enter new folder name on Desktop:', 'Untitled Folder');
    if (!folderName) return;
    try {
      const res = await fetch('/api/files/create-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: 'Desktop', name: folderName })
      });
      if (res.ok) {
        showToast(`📁 Made folder "${folderName}" on your active Desktop!`);
      }
    } catch {
      showToast('❌ Failed creating Desktop folder');
    }
  };

  const handleCreateFileOnDesktop = async () => {
    setIsOpen(false);
    const fileName = prompt('Enter new file name on Desktop:', 'notes.md');
    if (!fileName) return;
    try {
      const res = await fetch('/api/files/create-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: 'Desktop', name: fileName, content: '# Written on Macify Desktop' })
      });
      if (res.ok) {
        showToast(`📝 Made file "${fileName}" on your active Desktop!`);
      }
    } catch {
      showToast('❌ Failed creating Desktop file');
    }
  };

  const handlePasteOnDesktop = async () => {
    setIsOpen(false);
    try {
      const res = await fetch('/api/files/paste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destinationPath: 'Desktop' })
      });
      if (res.ok) {
        const data = await res.json();
        showToast(`📋 Pasted successfully on Desktop: ${data.pastedPath.split(/[/\\]/).pop()}`);
      } else {
        showToast('📋 Clipboard is empty');
      }
    } catch {
      showToast('❌ Paste error');
    }
  };

  const handleChangeTheme = (theme: ThemeName) => {
    updatePreferences({ theme });
    setIsOpen(false);
    showToast(`🎨 Pref theme changed to ${theme.toUpperCase()}`);
  };

  // 2. Dock app items handlers
  const handleTogglePin = (appId: string) => {
    const updatedApps = dockApps.map((app) => 
      app.id === appId ? { ...app, isPinned: !app.isPinned } : app
    );
    setDockApps(updatedApps);
    setIsOpen(false);
    const targetApp = dockApps.find(a => a.id === appId);
    if (targetApp) {
      showToast(targetApp.isPinned ? `📌 Unpinned ${targetApp.name}` : `📌 Pinned ${targetApp.name} to Dock`);
    }
  };

  const getWindowIdByAppName = (appName: string): string => {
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

  // 3. Desktop Shortcut handlers
  const handleDiagnoseShortcut = (appName: string) => {
    setIsOpen(false);
    setDiagnosticApp(appName);
    showToast(`🔍 Initiating thread diagnostics for ${appName}...`);
    setTimeout(() => {
      setDiagnosticApp(null);
      showToast(`✓ Diagnostic pass: ${appName} core container is highly stable.`);
    }, 3000);
  };

  // 4. Widget handlers
  const handleReloadWidget = (type: string) => {
    setIsOpen(false);
    showToast(`⚡ Reloading widget buffer for [${type.toUpperCase()}]`);
    if (type === 'system') {
      fetchSystemStats();
    }
  };

  return (
    <>
      {/* Toast overlay */}
      {toastMsg && (
        <div className="fixed top-12 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-zinc-950/95 backdrop-blur-xl border border-white/10 text-white text-[11px] font-black rounded-full shadow-2xl z-[9999] flex items-center space-x-2 animate-bounce">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Global simulated diagnostic progress overlay */}
      {diagnosticApp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xs p-5 text-center space-y-3.5 shadow-2xl font-mono text-xs">
            <Activity className="w-8 h-8 text-indigo-400 animate-pulse mx-auto" />
            <div className="space-y-1">
              <h3 className="font-bold text-white uppercase tracking-wider text-[11px]">Core Analyzer Thread</h3>
              <p className="text-zinc-400 text-[10px]">Benchmarking {diagnosticApp} socket state...</p>
            </div>
            <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
              <div className="bg-indigo-500 h-1 rounded-full animate-pulse w-3/4 duration-1000" />
            </div>
            <p className="text-[9px] text-zinc-500 italic">Connected erfolgreich on sandbox-container host: 3000</p>
          </div>
        </div>
      )}

      {/* Loading overlay for Refresh */}
      {isRefreshing && (
        <div className="fixed inset-0 z-[9998] pointer-events-auto bg-black/20 flex items-center justify-center">
          <div className="p-3.5 bg-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center space-x-2.5 font-mono text-xs text-indigo-400 shadow-2xl">
            <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
            <span className="font-bold">Syncing SQLite Active Pool...</span>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className={`fixed z-[999] w-48 rounded-2xl p-1.5 font-sans shadow-2xl border ${
              activeTheme.name === 'frost'
                ? 'bg-white/80 border-black/10 text-slate-800'
                : 'bg-zinc-950/85 border-white/10 text-white'
            } backdrop-blur-3xl`}
            style={{
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* --- DOCK APP ACTIONS --- */}
            {menuType === 'dock-app' && (() => {
              const app = dockApps.find(a => a.id === targetData.appId);
              if (!app) return null;
              const winId = getWindowIdByAppName(app.name);
              const isOpen = windows[winId]?.isOpen;

              return (
                <div className="flex flex-col space-y-0.5">
                  <div className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-500 border-b border-white/5 truncate mb-1">
                     {app.name} Actions
                  </div>

                  <button
                    onClick={() => {
                      openWindow(winId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Launch Applet</span>
                  </button>

                  <button
                    onClick={() => handleTogglePin(app.id)}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    {app.isPinned ? (
                      <>
                        <PinOff className="w-3.5 h-3.5 text-rose-400" />
                        <span>Unpin from Dock</span>
                      </>
                    ) : (
                      <>
                        <Pin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Pin to Dock</span>
                      </>
                    )}
                  </button>

                  {isOpen && (
                    <button
                      onClick={() => {
                        closeWindow(winId);
                        setIsOpen(false);
                        showToast(`🚪 Gracefully shut down ${app.name}`);
                      }}
                      className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 text-rose-450 hover:text-rose-400 text-left text-xs transition-all font-bold cursor-pointer border-t border-white/5 mt-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Graceful Quit</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {/* --- WINDOW TITLE ACTIONS --- */}
            {menuType === 'window-title' && (() => {
              const winId = targetData.windowId;
              const win = windows[winId];
              if (!win) return null;

              return (
                <div className="flex flex-col space-y-0.5">
                  <div className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-500 border-b border-white/5 truncate mb-1">
                    ⌘ Frame: {win.title}
                  </div>

                  <button
                    onClick={() => {
                      focusWindow(winId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5 text-indigo-450" />
                    <span>Focus Frame</span>
                  </button>

                  <button
                    onClick={() => {
                      toggleMinimize(winId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 text-amber-500" />
                    <span>Minimize Frame</span>
                  </button>

                  <button
                    onClick={() => {
                      toggleMaximize(winId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 ml-0.5 mr-0.5 text-emerald-500" />
                    <span>{win.isMaximized ? 'Restore Size' : 'Maximize Frame'}</span>
                  </button>

                  <button
                    onClick={() => {
                      closeWindow(winId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 text-rose-455 text-left text-xs transition-all font-bold cursor-pointer border-t border-white/5 mt-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Close Window</span>
                  </button>
                </div>
              );
            })()}

            {/* --- DESKTOP DIRECT SHORTCUT ACTIONS --- */}
            {menuType === 'desktop-shortcut' && (() => {
              const appId = targetData.appId;
              const appName = targetData.appName;

              return (
                <div className="flex flex-col space-y-0.5">
                  <div className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-500 border-b border-white/5 truncate mb-1">
                    📁 Shortcut: {appName}
                  </div>

                  <button
                    onClick={() => {
                      openWindow(appId);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Launch Node App</span>
                  </button>

                  <button
                    onClick={() => handleDiagnoseShortcut(appName)}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Run Diagnostics</span>
                  </button>
                </div>
              );
            })()}

            {/* --- SONOMA DIAL WIDGET ACTIONS --- */}
            {menuType === 'widget' && (() => {
              const widgetType = targetData.widgetType;

              return (
                <div className="flex flex-col space-y-0.5">
                  <div className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-500 border-b border-white/5 truncate mb-1">
                    ☼ Widget: {widgetType.toUpperCase()}
                  </div>

                  <button
                    onClick={() => handleReloadWidget(widgetType)}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Reload Widget Data</span>
                  </button>

                  <button
                    onClick={() => {
                      setWidgetCenterOpen(true);
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-amber-500" />
                    <span>Configure Widgets</span>
                  </button>
                </div>
              );
            })()}

            {/* --- MAIN DESKTOP OVERLAY ACTIONS --- */}
            {menuType === 'desktop-bg' && (
              <div className="flex flex-col space-y-0.5 max-h-[380px] overflow-y-auto">
                <div className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-500 border-b border-white/5 tracking-wider select-none mb-1 text-center">
                  🖥 Desktop Options
                </div>

                <button
                  onClick={handleCreateFolderOnDesktop}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>New Folder</span>
                </button>

                <button
                  onClick={handleCreateFileOnDesktop}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span>New File</span>
                </button>

                <button
                  onClick={handlePasteOnDesktop}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer animate-pulse"
                >
                  <Clipboard className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Paste on Desktop</span>
                </button>

                <div className="border-t border-white/5 my-1" />

                <button
                  onClick={handleRefreshSystem}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Refresh Environment</span>
                </button>

                <button
                  onClick={() => {
                    setSpotlightOpen(true);
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-pink-400" />
                  <span>Spotlight Search</span>
                </button>

                <button
                  onClick={() => {
                    openWindow('terminal');
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-emerald-450" />
                  <span>Open Terminal</span>
                </button>

                <button
                  onClick={() => {
                    openWindow('settings');
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Open Settings</span>
                </button>

                <button
                  onClick={() => {
                    setWidgetCenterOpen(!isWidgetCenterOpen);
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-colors font-bold cursor-pointer"
                >
                  <AppWindow className="w-3.5 h-3.5 text-sky-450" />
                  <span>{isWidgetCenterOpen ? 'Hide Side Widgets' : 'Show Side Widgets'}</span>
                </button>

                <button
                  onClick={() => {
                    updatePreferences({ dockAutohide: !preferences.dockAutohide });
                    setIsOpen(false);
                    showToast(`Autohide Dock: ${!preferences.dockAutohide ? 'ON' : 'OFF'}`);
                  }}
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-left text-xs transition-all font-bold cursor-pointer"
                >
                  <ToggleRight className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Toggle Dock Autohide</span>
                </button>

                <div className="border-t border-white/5 my-1" />

                {/* Subheader category theme lists */}
                <div className="px-2.5 py-1 text-[8.5px] font-black uppercase tracking-wider text-zinc-550 select-none">
                  Preset Theme
                </div>

                <div className="grid grid-cols-2 gap-1 px-1.5 py-1">
                  {(['aurora', 'midnight', 'ocean', 'sunset', 'neon', 'frost', 'vibrant'] as ThemeName[]).map((themeName) => {
                    const isSelected = preferences.theme === themeName;
                    return (
                      <button
                        key={themeName}
                        onClick={() => handleChangeTheme(themeName)}
                        className={`px-1.5 py-1 text-[9px] font-extrabold rounded-md text-center transition-all border uppercase ${
                          isSelected 
                            ? 'bg-indigo-650 text-white border-indigo-500' 
                            : 'bg-white/5 hover:bg-white/10 text-zinc-400 border-transparent'
                        }`}
                      >
                        {themeName}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-white/5 my-0.5" />

                {/* Workspace Selector lists */}
                <div className="px-2.5 py-1 text-[8.5px] font-black uppercase tracking-wider text-zinc-550 select-none">
                  Workspace Layout
                </div>

                <div className="grid grid-cols-2 gap-1 px-1.5 pb-1">
                  {(['developer', 'student', 'gamer', 'office'] as WorkspaceMode[]).map((mode) => {
                    const isSelected = preferences.workspace === mode;
                    return (
                      <button
                        key={mode}
                        onClick={() => {
                          changeWorkspaceMode(mode);
                          setIsOpen(false);
                          showToast(`💻 Layout shifted into: ${mode.toUpperCase()}`);
                        }}
                        className={`px-1.5 py-1 text-[9px] font-extrabold rounded-md text-center transition-all border uppercase ${
                          isSelected 
                            ? 'bg-pink-600 text-white border-pink-500' 
                            : 'bg-white/5 hover:bg-white/10 text-zinc-400 border-transparent'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
