/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import {
  Folder,
  Monitor,
  Calendar,
  Terminal,
  Cpu,
  Settings as SettingsIcon,
  BookOpen,
  Volume2,
  VolumeX,
  Battery,
  Wifi,
  Sliders,
  Play,
  RotateCcw,
  CheckCircle,
  Clock,
  ExternalLink,
  Info,
  Bell,
  Lock,
  Power,
  RefreshCw
} from 'lucide-react';
import { THEMES } from '../utils/themeData';

export default function DesktopOverlay() {
  const {
    preferences,
    updatePreferences,
    isWidgetCenterOpen,
    setWidgetCenterOpen,
    isControlCenterOpen,
    setControlCenterOpen,
    openWindow,
    tasks,
    toggleTask,
    addTask,
    notes,
    pomodoroTimeRemaining,
    pomodoroIsRunning,
    pomodoroType,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    tickPomodoro,
    systemMetrics,
    fetchSystemStats,
    windows,
    notifications,
    isNotificationCenterOpen,
    setNotificationCenterOpen,
    isMissionControlOpen,
    setMissionControlOpen,
    isLocked,
    setLocked,
    recentItems,
    addRecentItem,
    closeWindow,
    focusWindow,
    focusedWindow,
    changeWorkspaceMode,
    userProfile,
    wifiStatus,
    batteryStatus,
    audioSettings,
    setAudioSettings
  } = useMacifyStore();

  const [currentTime, setCurrentTime] = useState(new Date());
  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;
  const isDark = preferences.isDarkMode;

  // Sync clock time
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // System stats polling of CPU/RAM reports
  useEffect(() => {
    fetchSystemStats();
    const statsTimer = setInterval(() => {
      fetchSystemStats();
    }, 2000);
    return () => clearInterval(statsTimer);
  }, [fetchSystemStats]);

  // Pomodoro tracker ticking loop
  useEffect(() => {
    const pomodoroTimer = setInterval(() => {
      tickPomodoro();
    }, 1000);
    return () => clearInterval(pomodoroTimer);
  }, [tickPomodoro]);

  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const timeZoneAbbr = currentTime.toLocaleTimeString('en-US', { hour: 'numeric', timeZoneName: 'short' }).split(' ').pop();

  // Standard interactive tasks input state
  const [taskInput, setTaskInput] = useState('');
  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    addTask(taskInput);
    setTaskInput('');
  };

  // Draggable icons on desktop
  const desktopApps = [
    { id: 'explorer', name: 'File Explorer', icon: <Folder className="w-8 h-8 text-yellow-400" /> },
    { id: 'browser', name: 'DeoBrowser', icon: <Monitor className="w-8 h-8 text-blue-400" /> },
    { id: 'terminal', name: 'Terminal Console', icon: <Terminal className="w-8 h-8 text-emerald-400" /> },
    { id: 'vscode', name: 'VS Code Editor', icon: <BookOpen className="w-8 h-8 text-cyan-400" /> },
    { id: 'sysmonitor', name: 'System Load Monitor', icon: <Cpu className="w-8 h-8 text-rose-400" /> },
    { id: 'settings', name: 'Macify Settings Center', icon: <SettingsIcon className="w-8 h-8 text-slate-400" /> },
  ];

  const [activeMenu, setActiveMenu] = useState<'macify' | 'file' | 'edit' | 'view' | 'window' | 'help' | null>(null);
  const [activeRightMenu, setActiveRightMenu] = useState<'wifi' | 'battery' | 'volume' | 'profile' | null>(null);
  const [isAboutOpen, setAboutOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  // App Switcher state
  const [isSwitcherActive, setSwitcherActive] = useState(false);
  const [switcherIndex, setSwitcherIndex] = useState(0);

  // Close menus on clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest('.menu-trigger') && 
        !target.closest('.menu-dropdown') &&
        !target.closest('.right-menu-trigger') &&
        !target.closest('.right-menu-dropdown')
      ) {
        setActiveMenu(null);
        setActiveRightMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Macify Keyboard Input Layer (macOS key behavior mapping)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if locked - bypass standard keystroke mappings
      const { isLocked, isMissionControlOpen, setMissionControlOpen } = useMacifyStore.getState();
      if (isLocked) {
        if (e.key === 'Escape') {
          // Allow ESC in locked screens
        } else {
          return; // swallow keyboard input
        }
      }

      // Map Win key (Meta) and Control Key interchangeably to Command (⌘) behaviors
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // F3: Toggle Mission Control
      if (e.key === 'F3') {
        e.preventDefault();
        setMissionControlOpen(!isMissionControlOpen);
        setToastMsg(!isMissionControlOpen ? '🥞 Mission Control Active' : '🚪 Exited Mission Control');
        setTimeout(() => setToastMsg(''), 2000);
        return;
      }

      if (isCmdOrCtrl) {
        // Spotlight Search (⌘ + Space)
        if (e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          const { isSpotlightOpen, setSpotlightOpen } = useMacifyStore.getState();
          setSpotlightOpen(!isSpotlightOpen);
          return;
        }

        // Control Center (⌘ + Shift + P)
        if (e.shiftKey && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          const { isControlCenterOpen, setControlCenterOpen } = useMacifyStore.getState();
          setControlCenterOpen(!isControlCenterOpen);
          return;
        }

        // App Switcher (⌘ + Tab)
        if (e.key === 'Tab') {
          e.preventDefault();
          const openApps = Object.entries(useMacifyStore.getState().windows)
            .filter(([_, win]) => win.isOpen)
            .map(([id, win]) => ({ id, title: win.title }));

          if (openApps.length > 0) {
            setSwitcherActive(true);
            setSwitcherIndex((prev) => (prev + 1) % openApps.length);
          } else {
            setToastMsg('ℹ️ No active application windows to switch.');
            setTimeout(() => setToastMsg(''), 2000);
          }
          return;
        }

        // New Note/Companion (⌘ + N)
        if (e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          openWindow('notes');
          setToastMsg('📝 New Note Companion Loaded! [⌘+N]');
          setTimeout(() => setToastMsg(''), 2000);
          return;
        }

        // Close Window (⌘ + W)
        if (e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          const currentFocused = useMacifyStore.getState().focusedWindow;
          if (currentFocused) {
            closeWindow(currentFocused);
            setToastMsg(`❌ Closed Window: ${useMacifyStore.getState().windows[currentFocused]?.title}`);
          } else {
            setToastMsg('ℹ️ Focus a window panel to close it [⌘+W]');
          }
          setTimeout(() => setToastMsg(''), 2500);
          return;
        }

        // Quit App (⌘ + Q)
        if (e.key === 'q' || e.key === 'Q') {
          e.preventDefault();
          const currentFocused = useMacifyStore.getState().focusedWindow;
          if (currentFocused) {
            closeWindow(currentFocused);
            setToastMsg(`🚪 Quit application: ${useMacifyStore.getState().windows[currentFocused]?.title}`);
          } else {
            setToastMsg('ℹ️ Focus an application frame to quit [⌘+Q]');
          }
          setTimeout(() => setToastMsg(''), 2500);
          return;
        }

        // Save State (⌘ + S)
        if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleSaveStateAction();
          return;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // release of Win/Ctrl keys ends App Switching
      const isSwitchTerminator = e.key === 'Meta' || e.key === 'Control' || e.key === 'OS';
      if (isSwitchTerminator) {
        setSwitcherActive((active) => {
          if (active) {
            const { windows, focusWindow } = useMacifyStore.getState();
            const openApps = Object.entries(windows)
              .filter(([_, win]) => win.isOpen)
              .map(([id, _]) => id);

            setSwitcherIndex((index) => {
              const targetId = openApps[index];
              if (targetId) {
                focusWindow(targetId);
              }
              return index;
            });
          }
          return false;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleCloseFocused = () => {
    setActiveMenu(null);
    const { focusedWindow, closeWindow } = useMacifyStore.getState();
    if (focusedWindow) {
      closeWindow(focusedWindow);
    } else {
      setToastMsg('ℹ️ Focus a window first to close it!');
      setTimeout(() => setToastMsg(''), 2000);
    }
  };

  const handleSaveStateAction = async () => {
    setActiveMenu(null);
    const { saveStateToServer } = useMacifyStore.getState();
    try {
      await saveStateToServer();
      setToastMsg('💾 Desktop preferences & SQLite state synced successfully.');
      setTimeout(() => setToastMsg(''), 3000);
    } catch {
      setToastMsg('❌ State sync timeout. Retrying in background...');
      setTimeout(() => setToastMsg(''), 3000);
    }
  };

  const handleClipboardAction = async (action: string) => {
    setActiveMenu(null);
    try {
      if (action === 'copy' || action === 'cut') {
        const text = window.getSelection()?.toString();
        if (text) {
          await navigator.clipboard.writeText(text);
          setToastMsg(`📋 Copied text to clipboard: "${text.slice(0, 15)}..."`);
        } else {
          setToastMsg('📋 Highlight any text in Terminal, Notes or VS Code to copy/cut!');
        }
      } else if (action === 'paste') {
        const text = await navigator.clipboard.readText();
        setToastMsg(`📋 Pasted text from clipboard: "${text.slice(0, 15)}..."`);
      }
    } catch {
      setToastMsg(`📋 Highlight any text on screen to perform clipboard action!`);
    }
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleToggleFullscreen = () => {
    setActiveMenu(null);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        setToastMsg('🖥️ Fullscreen requires manual browser action or separate tab usage.');
        setTimeout(() => setToastMsg(''), 2500);
      });
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div
      data-context-type="desktop-bg"
      className="absolute inset-0 select-none overflow-hidden flex flex-col transition-all duration-500 ease-out"
      style={{
        backgroundImage: `url(${activeTheme.wallpaper})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Background Gradient Accent Overlay */}
      <div className={`absolute inset-0 opacity-40 bg-gradient-to-br ${activeTheme.bgGradient}`} />

      {/* Ambient Glow Circles for Vibrant Palette Theme */}
      {activeTheme.name === 'vibrant' && (
        <div className="absolute inset-0 opacity-40 pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600 rounded-full blur-[120px]" />
        </div>
      )}

      {/* FLOATING STATUS TOAST NOTIFIER */}
      {toastMsg && (
        <div className="fixed top-10 left-1/2 transform -translate-x-1/2 px-4.5 py-2.5 bg-zinc-950/90 backdrop-blur-xl border border-white/15 text-white text-[11px] font-bold rounded-full shadow-2xl z-[999] flex items-center space-x-2 animate-bounce">
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-ping" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* --- ABOUT MACIFY OVERLAY MODAL --- */}
      {isAboutOpen && (
        <div className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 select-none">
          <div className="bg-zinc-900 border border-white/10 rounded-[28px] w-full max-w-sm p-6 space-y-4 shadow-2xl select-text">
            <div className="text-center space-y-2 flex flex-col items-center">
              <img src="/logo.png" className="w-16 h-16 object-contain rounded-2xl shadow-xl ring-2 ring-white/10" referrerPolicy="no-referrer" alt="logo" />
              <h2 className="text-lg font-black text-white">MACIFY OS Desktop</h2>
              <p className="text-[10px] uppercase font-black tracking-widest text-[#ff6600]">Release v1.5.0 Stable</p>
            </div>
            
            <div className="space-y-2 text-xs py-2 border-y border-white/5 text-zinc-400 font-sans leading-relaxed">
              <p><b>Renderer Framework:</b> Vitereact + Tailwind css integration.</p>
              <p><b>Storage Volume:</b> Local state syncing with a persistent JSON file serving SQL schema constraints.</p>
              <p><b>Aesthetic Presets:</b> Frost glass, Midnight cobalt, Aurora cyan.</p>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setAboutOpen(false)}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 font-extrabold text-[#fff] text-xs rounded-xl cursor-pointer transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TOP MENU BAR --- */}
      <div className={`h-7 w-full border-b backdrop-blur-md flex items-center justify-between px-4 z-[99] text-xs font-medium cursor-default transition-all duration-500 ${
        activeTheme.name === 'frost'
          ? 'border-black/5 bg-white/40 text-slate-800 shadow-sm'
          : 'border-white/5 bg-zinc-950/20 text-white shadow-sm'
      }`}>
        {/* Left Side: System Logo, App Menus */}
        <div className="flex items-center space-x-4">
          
          {/* Apple Dropdown toggle */}
          <div className="relative menu-trigger">
            <span
              onClick={() => setActiveMenu(activeMenu === 'macify' ? null : 'macify')}
              className={`font-black flex items-center space-x-1.5 cursor-pointer hover:opacity-80 transition-opacity ${
                activeTheme.name === 'frost' ? 'text-sky-600' : 'text-indigo-400'
              }`}
            >
              <img src="/logo.png" className="w-[15px] h-[15px] object-contain rounded-sm" referrerPolicy="no-referrer" alt="logo" />
              <span className={`font-sans text-[11px] font-extrabold tracking-widest transition-colors duration-500 ${
                activeTheme.name === 'frost' ? 'text-slate-800' : 'text-white'
              }`}>Macify Menu</span>
            </span>

            {activeMenu === 'macify' && (
              <div className="absolute left-0 mt-1.5 w-52 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1 z-[999] menu-dropdown text-white flex flex-col text-left">
                <button 
                  onClick={() => { setAboutOpen(true); setActiveMenu(null); }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                >
                  <img src="/logo.png" className="w-3.5 h-3.5 object-contain rounded-xs" referrerPolicy="no-referrer" alt="logo" />
                  <span>About Macify OS</span>
                </button>
                <button 
                  onClick={() => { openWindow('settings'); setActiveMenu(null); }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                >
                  <SettingsIcon className="w-3 h-3 text-zinc-400" />
                  <span>System Settings</span>
                </button>
                
                <div className="border-t border-white/5 my-1" />

                {/* Recent Items Submenu */}
                <div className="relative group px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center justify-between cursor-pointer">
                  <span className="flex items-center space-x-2">
                    <Clock className="w-3 h-3 text-zinc-400" />
                    <span>Recent Items</span>
                  </span>
                  <span className="text-[9px] text-zinc-500">▶</span>
                  
                  {/* Floating nested dropdown */}
                  <div className="hidden group-hover:block absolute left-full top-0 ml-1 w-48 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1 z-[1000] flex flex-col">
                    {recentItems.length === 0 ? (
                      <span className="px-3 py-1.5 text-zinc-500 text-[10px] block">No recent applets</span>
                    ) : (
                      recentItems.map((id) => {
                        const winTitle = windows[id]?.title || id;
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              openWindow(id);
                              setActiveMenu(null);
                            }}
                            className="w-full px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[10.5px] truncate font-semibold block text-indigo-400"
                          >
                            💻 {winTitle}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Workspace Modes Submenu */}
                <div className="relative group px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center justify-between cursor-pointer">
                  <span className="flex items-center space-x-2">
                    <Sliders className="w-3 h-3 text-zinc-400" />
                    <span>Workspace Modes</span>
                  </span>
                  <span className="text-[9px] text-zinc-500">▶</span>
                  
                  <div className="hidden group-hover:block absolute left-full top-0 ml-1 w-44 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1 z-[1000] flex flex-col">
                    {(['developer', 'student', 'gamer', 'office'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => {
                          changeWorkspaceMode(mode);
                          setActiveMenu(null);
                          setToastMsg(`🚀 swap to ${mode.toUpperCase()} preset.`);
                          setTimeout(() => setToastMsg(''), 2500);
                        }}
                        className={`w-full px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold block ${
                          preferences.workspace === mode ? 'text-indigo-400 bg-white/5' : 'text-zinc-300'
                        }`}
                      >
                        {mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/5 my-1" />

                <button 
                  onClick={() => { setWidgetCenterOpen(!isWidgetCenterOpen); setActiveMenu(null); }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                >
                  <Calendar className="w-3 h-3 text-zinc-400" />
                  <span>Widgets</span>
                </button>
                <button 
                  onClick={() => { setControlCenterOpen(!isControlCenterOpen); setActiveMenu(null); }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                >
                  <Sliders className="w-3 h-3 text-zinc-400" />
                  <span>Control Center</span>
                </button>
                <button 
                  onClick={() => { setLocked(true); setActiveMenu(null); }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2 text-yellow-400"
                >
                  <Lock className="w-3 h-3 text-yellow-400" />
                  <span>Lock Workspace</span>
                </button>

                <div className="border-t border-white/5 my-1" />

                <button 
                  onClick={async () => {
                    setActiveMenu(null);
                    window.location.reload();
                  }}
                  className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold text-sky-400 flex items-center space-x-2"
                >
                  <RefreshCw className="w-3 h-3 text-sky-400" />
                  <span>Restart Macify</span>
                </button>
                <button 
                  onClick={() => {
                    setActiveMenu(null);
                    const { windows, closeWindow } = useMacifyStore.getState();
                    Object.keys(windows).forEach((key) => closeWindow(key));
                    setToastMsg('🚪 Quitted all active system panels.');
                    setTimeout(() => setToastMsg(''), 2000);
                  }}
                  className="px-3 py-1.5 hover:bg-rose-600 hover:text-white rounded-lg text-left text-[11px] font-semibold text-rose-400 flex items-center space-x-2"
                >
                  <Power className="w-3 h-3 text-rose-455" />
                  <span>Quit Macify</span>
                </button>
              </div>
            )}
          </div>
          
          <div className="opacity-20">|</div>

          {/* Context Menus */}
          <div className="flex items-center space-x-2.5 relative">
            
            {/* FILE MENU */}
            <div className="relative menu-trigger">
              <span 
                onClick={() => setActiveMenu(activeMenu === 'file' ? null : 'file')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-705' : 'hover:bg-white/10 text-white/90'
                } ${activeMenu === 'file' ? 'bg-white/10' : ''}`}
              >
                File
              </span>
              {activeMenu === 'file' && (
                <div className="absolute left-0 mt-1.5 w-52 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1.5 z-[999] menu-dropdown text-white flex flex-col text-left">
                  <div className="px-2.5 py-1 text-[8.5px] uppercase font-bold text-zinc-500 tracking-wider">Launch Applet</div>
                  <button onClick={() => { openWindow('explorer'); setActiveMenu(null); }} className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold">Folder Explorer</button>
                  <button onClick={() => { openWindow('browser'); setActiveMenu(null); }} className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold">DeoBrowser</button>
                  <button onClick={() => { openWindow('terminal'); setActiveMenu(null); }} className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold">Terminal Console</button>
                  <button onClick={() => { openWindow('vscode'); setActiveMenu(null); }} className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold">VS Code Editor</button>
                  
                  <div className="border-t border-white/5 my-1" />
                  
                  <button 
                    onClick={() => { openWindow('notes'); setActiveMenu(null); }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex items-center justify-between font-semibold"
                  >
                    <span>New Window</span>
                    <span className="text-[9px] opacity-60">⌘N</span>
                  </button>

                  <button 
                    onClick={handleSaveStateAction}
                    className="px-2.5 py-1.5 hover:bg-blue-600 hover:text-white rounded-lg text-left text-[11px] flex items-center justify-between font-semibold text-blue-400"
                  >
                    <span>Save Desktop State</span>
                    <span className="text-[9px] opacity-60">⌘S</span>
                  </button>

                  <button 
                    onClick={handleCloseFocused}
                    className="px-2.5 py-1.5 hover:bg-rose-600 hover:text-white rounded-lg text-left text-[11px] font-semibold text-rose-400 flex items-center justify-between"
                  >
                    <span>Close Window</span>
                    <span className="text-[9px] opacity-65">⌘W</span>
                  </button>
                </div>
              )}
            </div>

            {/* EDIT MENU */}
            <div className="relative menu-trigger">
              <span 
                onClick={() => setActiveMenu(activeMenu === 'edit' ? null : 'edit')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-705' : 'hover:bg-white/10 text-white/90'
                } ${activeMenu === 'edit' ? 'bg-white/10' : ''}`}
              >
                Edit
              </span>
              {activeMenu === 'edit' && (
                <div className="absolute left-0 mt-1.5 w-44 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1.5 z-[999] menu-dropdown text-white flex flex-col text-left">
                  <button 
                    onClick={() => handleClipboardAction('copy')}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between font-semibold"
                  >
                    <span>Copy Text</span>
                    <span className="text-[9px] opacity-40">⌘C</span>
                  </button>
                  <button 
                    onClick={() => handleClipboardAction('paste')}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between font-semibold"
                  >
                    <span>Paste Clipboard</span>
                    <span className="text-[9px] opacity-40">⌘V</span>
                  </button>
                  <button 
                    onClick={() => handleClipboardAction('cut')}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between font-semibold"
                  >
                    <span>Cut Text</span>
                    <span className="text-[9px] opacity-40">⌘X</span>
                  </button>
                  
                  <div className="border-t border-white/5 my-1" />
                  
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      setToastMsg('↩️ Action undo buffer registered.');
                      setTimeout(() => setToastMsg(''), 2050);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between font-semibold"
                  >
                    <span>Undo Typing</span>
                    <span className="text-[9px] opacity-40">⌘Z</span>
                  </button>
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      setToastMsg('↪️ Action redo buffer parsed.');
                      setTimeout(() => setToastMsg(''), 2050);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold"
                  >
                    Redo Typing
                  </button>
                </div>
              )}
            </div>

            {/* VIEW MENU */}
            <div className="relative menu-trigger">
              <span 
                onClick={() => setActiveMenu(activeMenu === 'view' ? null : 'view')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-705' : 'hover:bg-white/10 text-white/90'
                } ${activeMenu === 'view' ? 'bg-white/10' : ''}`}
              >
                View
              </span>
              {activeMenu === 'view' && (
                <div className="absolute left-0 mt-1.5 w-48 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1.5 z-[999] menu-dropdown text-white flex flex-col text-left">
                  <button 
                    onClick={() => {
                      setWidgetCenterOpen(!isWidgetCenterOpen);
                      setActiveMenu(null);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between items-center font-semibold"
                  >
                    <span>Toggle Side Widgets</span>
                    <span className="text-[8px] bg-white/10 px-1 py-0.2 rounded font-mono">
                      {isWidgetCenterOpen ? 'ON' : 'OFF'}
                    </span>
                  </button>
                  
                  <button 
                    onClick={() => {
                      updatePreferences({ dockAutohide: !preferences.dockAutohide });
                      setActiveMenu(null);
                      setToastMsg(`Dock autohide: ${!preferences.dockAutohide ? 'ENABLED' : 'DISABLED'}`);
                      setTimeout(() => setToastMsg(''), 2000);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] flex justify-between items-center font-semibold"
                  >
                    <span>Toggle Dock Autohide</span>
                    <span className="text-[8px] bg-white/10 px-1 py-0.2 rounded font-mono">
                      {preferences.dockAutohide ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <div className="border-t border-white/5 my-1" />

                  <button 
                    onClick={handleToggleFullscreen} 
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold text-indigo-400"
                  >
                    Toggle Fullscreen
                  </button>
                </div>
              )}
            </div>

            {/* WINDOW MENU */}
            <div className="relative menu-trigger">
              <span 
                onClick={() => setActiveMenu(activeMenu === 'window' ? null : 'window')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-705' : 'hover:bg-white/10 text-white/90'
                } ${activeMenu === 'window' ? 'bg-white/10' : ''}`}
              >
                Window
              </span>
              {activeMenu === 'window' && (
                <div className="absolute left-0 mt-1.5 w-48 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1.5 z-[999] menu-dropdown text-white flex flex-col text-left">
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      if (focusedWindow) {
                        useMacifyStore.getState().toggleMinimize(focusedWindow);
                      }
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex justify-between"
                  >
                    <span>Minimize Window</span>
                    <span className="text-[9px] opacity-40">⌘M</span>
                  </button>
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      if (focusedWindow) {
                        useMacifyStore.getState().toggleMaximize(focusedWindow);
                      }
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex justify-between"
                  >
                    <span>Zoom maximize</span>
                    <span className="text-[9px] opacity-40">⌘⌥M</span>
                  </button>
                  
                  <div className="border-t border-white/5 my-1" />

                  <button 
                    onClick={() => {
                      setMissionControlOpen(true);
                      setActiveMenu(null);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex justify-between text-indigo-400"
                  >
                    <span>Mission Control Grid</span>
                    <span className="text-[9px] opacity-60">F3</span>
                  </button>
                </div>
              )}
            </div>

            {/* HELP MENU */}
            <div className="relative menu-trigger">
              <span 
                onClick={() => setActiveMenu(activeMenu === 'help' ? null : 'help')}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-705' : 'hover:bg-white/10 text-white/90'
                } ${activeMenu === 'help' ? 'bg-white/10' : ''}`}
              >
                Help
              </span>
              {activeMenu === 'help' && (
                <div className="absolute left-0 mt-1.5 w-52 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-1.5 z-[999] menu-dropdown text-white flex flex-col text-left">
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      setToastMsg('📘 Open help logs directory.');
                      setTimeout(() => setToastMsg(''), 2000);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                  >
                    <BookOpen className="w-3 h-3 text-indigo-400" />
                    <span>Macify OS Manual</span>
                  </button>
                  <button 
                    onClick={() => {
                      setActiveMenu(null);
                      setToastMsg('🎹 Keyboard Mapping: Win layout maps to macOS Command (⌘) seamlessly!');
                      setTimeout(() => setToastMsg(''), 3000);
                    }}
                    className="px-2.5 py-1.5 hover:bg-white/5 rounded-lg text-left text-[11px] font-semibold flex items-center space-x-2"
                  >
                    <SettingsIcon className="w-3 h-3 text-emerald-400" />
                    <span>Keyboard Shortcuts</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Side: Status Items, Settings Trigger, Clock */}
        <div className="flex items-center space-x-4">
          
          {/* MUTE VOLUME TRIGGER */}
          <div className="relative right-menu-trigger flex items-center">
            <button
              onClick={() => setActiveRightMenu(activeRightMenu === 'volume' ? null : 'volume')}
              className={`p-1 rounded transition-colors cursor-pointer ${
                activeTheme.name === 'frost' ? 'hover:bg-black/5' : 'hover:bg-white/10'
              }`}
            >
              {preferences.isVolumeMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
              )}
            </button>
            {activeRightMenu === 'volume' && (
              <div className="absolute right-0 mt-28 w-44 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-3 z-[999] right-menu-dropdown text-white flex flex-col text-left space-y-2">
                <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">Volume level</span>
                <div className="flex items-center space-x-2">
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={preferences.isVolumeMuted ? 0 : preferences.volume} 
                    onChange={(e) => updatePreferences({ volume: parseInt(e.target.value), isVolumeMuted: false })}
                    className="w-full accent-indigo-500 cursor-pointer h-1 bg-white/20 rounded-lg outline-none"
                  />
                  <span className="text-[10px] font-bold font-mono">{preferences.isVolumeMuted ? '0%' : `${preferences.volume}%`}</span>
                </div>
                <button
                  onClick={() => updatePreferences({ isVolumeMuted: !preferences.isVolumeMuted })}
                  className="w-full py-1 bg-white/10 rounded-lg hover:bg-white/15 text-[10px] font-bold text-center cursor-pointer"
                >
                  {preferences.isVolumeMuted ? 'Unmute' : 'Mute'} Audio
                </button>
              </div>
            )}
          </div>

          {/* WI-FI SYSTEM STATUS TRIGGER */}
          <div className="relative right-menu-trigger flex items-center">
            <button
              onClick={() => setActiveRightMenu(activeRightMenu === 'wifi' ? null : 'wifi')}
              className={`p-1 rounded transition-colors cursor-pointer ${
                activeTheme.name === 'frost' ? 'hover:bg-black/5' : 'hover:bg-white/10'
              }`}
            >
              <Wifi className="w-3.5 h-3.5 text-emerald-500" />
            </button>
            {activeRightMenu === 'wifi' && (
              <div className="absolute right-0 mt-36 w-56 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-3 z-[999] right-menu-dropdown text-white flex flex-col text-left space-y-2">
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">Wi-Fi Wireless</span>
                  <span className="text-[9px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.2 rounded font-black font-mono">{wifiStatus?.status?.toUpperCase() || 'CONNECTED'}</span>
                </div>
                <div className="space-y-1.5 py-1">
                  <div className="text-[11px] font-bold flex justify-between items-center text-indigo-400">
                    <span className="truncate max-w-[130px]">✓ {wifiStatus?.ssid || 'Wired Connection'}</span>
                    <span className="text-[9px] opacity-65 font-mono">{wifiStatus?.signal}%</span>
                  </div>
                  <div className="text-[10px] font-semibold text-zinc-400 leading-relaxed border-t border-white/5 pt-1 space-y-0.5">
                    <p>IP Address: <b className="font-mono text-zinc-300">{wifiStatus?.ip || '127.0.0.1'}</b></p>
                    <p>Adapter: <b className="text-zinc-300">{wifiStatus?.type || 'Wired Ethernet'}</b></p>
                  </div>
                </div>
                <div className="border-t border-white/5 pt-1.5 text-center">
                  <span className="text-[9.5px] font-bold text-zinc-500 hover:text-indigo-400 cursor-pointer">System Active Link</span>
                </div>
              </div>
            )}
          </div>

          {/* BATTERY SYSTEM STATUS TRIGGER */}
          <div className="relative right-menu-trigger flex items-center">
            <button
              onClick={() => setActiveRightMenu(activeRightMenu === 'battery' ? null : 'battery')}
              className={`flex items-center space-x-1 p-1 rounded transition-colors cursor-pointer ${
                activeTheme.name === 'frost' ? 'hover:bg-black/5' : 'hover:bg-white/10'
              }`}
            >
              <Battery className={`w-4 h-4 ${activeTheme.name === 'frost' ? 'text-slate-700' : 'text-white/80'}`} />
              <span className="text-[10px] opacity-80 md:inline-block hidden">{batteryStatus?.percent || 100}%</span>
            </button>
            {activeRightMenu === 'battery' && (
              <div className="absolute right-0 mt-28 w-52 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-3 z-[999] right-menu-dropdown text-white flex flex-col text-left space-y-2">
                <span className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">Battery Power</span>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold">Charge state:</span>
                  <span className="text-[11px] font-black text-emerald-400 font-mono">
                    {batteryStatus?.percent}% {batteryStatus?.charging ? '(Charging)' : ''}
                  </span>
                </div>
                <div className="text-[10.5px] font-semibold text-zinc-400 leading-relaxed space-y-0.5 pt-0.5 border-t border-white/5 mt-1">
                  <p>Power Source: {batteryStatus?.charging ? 'AC Wall Adapter' : 'Battery (Internal)'}</p>
                  <p>Estimated remaining: {batteryStatus?.remainingMinutes > 0 ? `${Math.floor(batteryStatus?.remainingMinutes / 60)}h ${batteryStatus?.remainingMinutes % 60}m` : 'Plugged into Power Source'}</p>
                  <p>Condition: {batteryStatus?.health || 'Normal Health'}</p>
                </div>
              </div>
            )}
          </div>

          <div className="opacity-20">|</div>

          {/* Control Center Toggle */}
          <button
            onClick={() => {
              setControlCenterOpen(!isControlCenterOpen);
              setWidgetCenterOpen(false);
              setNotificationCenterOpen(false);
            }}
            className={`p-1 rounded cursor-pointer transition-colors ${
              isControlCenterOpen 
                ? 'bg-indigo-600 text-white' 
                : activeTheme.name === 'frost' 
                ? 'hover:bg-black/5 text-slate-707' 
                : 'hover:bg-white/10 text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {/* Alert Center Trigger */}
          <button
            onClick={() => {
              setNotificationCenterOpen(!isNotificationCenterOpen);
              setControlCenterOpen(false);
              setWidgetCenterOpen(false);
            }}
            className={`p-1 rounded cursor-pointer relative bell-trigger transition-colors ${
              isNotificationCenterOpen
                ? 'bg-indigo-600 text-white'
                : activeTheme.name === 'frost'
                ? 'hover:bg-black/5 text-slate-707'
                : 'hover:bg-white/10 text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5 animate-bounce-slow" />
            {notifications.length > 0 && (
              <span className="absolute -top-[1px] -right-[1px] w-2 h-2 bg-rose-500 rounded-full animate-pulse border border-zinc-950" />
            )}
          </button>

          {/* Live digital time */}
          <div
            onClick={() => {
              setWidgetCenterOpen(!isWidgetCenterOpen);
              setControlCenterOpen(false);
              setNotificationCenterOpen(false);
            }}
            className={`flex items-center space-x-2 px-2 py-0.5 rounded cursor-pointer font-semibold font-mono ${
              activeTheme.name === 'frost' ? 'hover:bg-black/5 text-slate-800' : 'hover:bg-white/15 text-white'
            }`}
          >
            <span>{formattedDate}</span>
            <span style={{ color: activeTheme.accentColor }}>{formattedTime} ({timeZoneAbbr})</span>
          </div>

          <div className="opacity-20">|</div>

          {/* USER PROFILE AVATAR BADGE */}
          <div className="relative right-menu-trigger flex items-center">
            <button
              onClick={() => setActiveRightMenu(activeRightMenu === 'profile' ? null : 'profile')}
              className="w-5.5 h-5.5 rounded-full bg-gradient-to-tr from-indigo-500 via-pink-500 to-amber-400 flex items-center justify-center p-0.5 hover:scale-105 active:scale-95 transition-all text-white text-[9.5px] font-black cursor-pointer shadow border border-white/10"
            >
              {userProfile?.initials || 'US'}
            </button>
            {activeRightMenu === 'profile' && (
              <div className="absolute right-0 mt-36 w-56 bg-zinc-950/95 border border-white/10 rounded-xl shadow-2xl p-3 z-[999] right-menu-dropdown text-white flex flex-col text-left space-y-2">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-black animate-scale-up">
                    {userProfile?.initials || 'US'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-white leading-tight">{userProfile?.username || 'Macify User'}</span>
                    <span className="text-[8.5px] text-zinc-500 leading-tight">{userProfile?.email || 'user@host.local'}</span>
                  </div>
                </div>
                <div className="border-t border-white/5 pt-1.5 flex flex-col space-y-1">
                  <button
                    onClick={() => {
                      setLocked(true);
                      setActiveRightMenu(null);
                    }}
                    className="w-full text-left px-2 py-1 text-[10px] font-bold text-zinc-300 hover:text-yellow-400 hover:bg-white/5 rounded-lg"
                  >
                    🔐 Lock Desktop Session
                  </button>
                  <button
                    onClick={() => {
                      setActiveRightMenu(null);
                      const { windows, closeWindow } = useMacifyStore.getState();
                      Object.keys(windows).forEach((key) => closeWindow(key));
                      setToastMsg('👋 Logged out. Active applets suspended.');
                      setTimeout(() => setToastMsg(''), 2000);
                    }}
                    className="w-full text-left px-2 py-1 text-[10px] font-bold text-rose-400 hover:bg-rose-500/10 rounded-lg"
                  >
                    👋 Log Out {userProfile?.username || 'User'}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* --- DESKTOP VIRTUAL ENVIRONMENT FLOOR --- */}
      <div className="flex-1 w-full relative p-6 flex flex-row">
        {/* Left Side: Desktop shortcut icons */}
        <div className="flex flex-col flex-wrap gap-6 items-center h-[calc(100vh-160px)] z-10 w-fit">
          {desktopApps.map((app) => (
            <div
              key={app.id}
              onDoubleClick={() => openWindow(app.id)}
              onClick={() => openWindow(app.id)} // Desktop single click launch supported on web
              data-context-type="desktop-shortcut"
              data-app-id={app.id}
              data-app-name={app.name}
              className="flex flex-col items-center justify-center p-2 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 active:bg-white/10 transition-all w-20 h-20 text-center cursor-pointer group"
            >
              <div className="transform group-hover:scale-105 group-active:scale-95 transition-transform">
                {app.icon}
              </div>
              <span className="text-[10.5px] font-bold text-white mt-1.5 leading-tight drop-shadow-md tracking-wide">
                {app.name}
              </span>
            </div>
          ))}

          {/* Instructions note overlay */}
          <div className="mt-auto hidden lg:flex flex-col p-4 bg-zinc-950/45 backdrop-blur-lg border border-white/5 rounded-xl text-white/75 text-[10px] leading-relaxed max-w-[210px] pointer-events-auto">
            <div className="flex items-center space-x-1.5 font-bold text-rose-400 mb-1">
              <Info className="w-3.5 h-3.5" />
              <span>MACIFY TIPS</span>
            </div>
            <p>
              Double-click any item or dock app to launch its floating windows. Drag headers to reposition, or bottom-right corner to resize.
            </p>
            <div className="mt-2 text-white/50 border-t border-white/5 pt-2">
              <p>⚡ <span className="text-pink-400 font-bold">CTRL + SPACE</span> opens Spotlight.</p>
              <p>🚀 <span className="text-cyan-400 font-bold">ALT + SPACE</span> opens Launchpad.</p>
            </div>
          </div>
        </div>

        {/* Desktop Widgets Area (Direct Overlay widget panel inspired by macOS Sonoma) */}
        {!preferences.isFocusModeActive && (
          <div className="absolute top-1/2 right-12 transform -translate-y-1/2 hidden xl:grid grid-cols-2 gap-4 max-w-sm pointer-events-auto z-0 opacity-75 hover:opacity-100 transition-opacity duration-300">
            {/* Widget 1: Digital Clock Face */}
            <div 
              data-context-type="widget"
              data-widget-type="clock"
              className={`p-4 rounded-[24px] flex flex-col justify-between w-40 h-40 shadow-xl transition-all ${
                activeTheme.name === 'vibrant'
                  ? 'bg-white/10 backdrop-blur-xl border border-white/20'
                  : 'bg-zinc-950/40 backdrop-blur-xl border border-white/10'
              }`}
            >
              <div className="text-[10px] tracking-wider font-extrabold uppercase flex items-center justify-between opacity-60">
                <span>Clock</span>
                <Clock className="w-3.5 h-3.5" />
              </div>
              <div className="my-auto text-center">
                <span className="text-3xl font-extrabold tracking-tight font-mono">{formattedTime}</span>
                <span className="block text-[11px] opacity-75 mt-1">{formattedDate}</span>
              </div>
              <div className="text-[9px] opacity-50 text-center">Pacific Standard Time</div>
            </div>

            {/* Widget 2: Focus Pomodoro Dial */}
            <div 
              data-context-type="widget"
              data-widget-type="focus"
              className={`p-4 rounded-[24px] flex flex-col justify-between w-40 h-40 shadow-xl transition-all ${
                activeTheme.name === 'vibrant'
                  ? 'bg-gradient-to-br from-orange-400 via-pink-500 to-rose-600 border border-white/20'
                  : 'bg-zinc-950/40 backdrop-blur-xl border border-white/10'
              }`}
            >
              <div className="text-[10px] tracking-wider font-extrabold uppercase flex items-center justify-between opacity-80">
                <span>{pomodoroType.toUpperCase()} TIMER</span>
                <span className={`w-1.5 h-1.5 rounded-full ${pomodoroIsRunning ? 'bg-white animate-pulse' : 'bg-white/45'}`} />
              </div>
              <div className="my-auto text-center text-white">
                <div className="text-3xl font-mono font-extrabold tracking-tight drop-shadow-md">
                  {Math.floor(pomodoroTimeRemaining / 60)}:
                  {String(pomodoroTimeRemaining % 60).padStart(2, '0')}
                </div>
                <div className="text-[9.5px] opacity-90 mt-1 uppercase font-black text-white/95">
                  {pomodoroType === 'work' ? 'Focus Interval' : 'Rest Break'}
                </div>
              </div>
              <div className="flex justify-center space-x-1.5">
                {pomodoroIsRunning ? (
                  <button
                    onClick={pausePomodoro}
                    className={`p-1 rounded text-[9px] transition-all font-extrabold px-2.5 cursor-pointer ${
                      activeTheme.name === 'vibrant'
                        ? 'bg-white/20 text-white hover:bg-white/30 text-[9px]'
                        : 'bg-rose-600/30 text-rose-300 hover:bg-rose-600/50'
                    }`}
                  >
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={startPomodoro}
                    className={`p-1 rounded text-[9px] transition-all font-extrabold px-2.5 cursor-pointer ${
                      activeTheme.name === 'vibrant'
                        ? 'bg-white/20 text-white hover:bg-white/30 text-[9px]'
                        : 'bg-emerald-600/30 text-emerald-300 hover:bg-emerald-600/50'
                    }`}
                  >
                    Start
                  </button>
                )}
                <button
                  onClick={resetPomodoro}
                  className={`p-1 rounded transition-all font-bold cursor-pointer ${
                    activeTheme.name === 'vibrant'
                      ? 'bg-white/20 text-white hover:bg-white/30'
                      : 'bg-zinc-800/40 text-zinc-400 hover:bg-zinc-800/70'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Widget 3: Mini Tasks checklists */}
            <div 
              data-context-type="widget"
              data-widget-type="tasks"
              className={`p-4 rounded-[24px] flex flex-col w-40 h-40 shadow-xl transition-all ${
                activeTheme.name === 'vibrant'
                  ? 'bg-white/10 backdrop-blur-xl border border-white/20'
                  : 'bg-zinc-950/40 backdrop-blur-xl border border-white/10'
              }`}
            >
              <div className="text-[10px] tracking-wider font-extrabold uppercase flex items-center justify-between opacity-60">
                <span>Todo List</span>
                <span className="bg-white/10 text-white font-mono px-1.5 py-0.2 rounded-full text-[8px]">
                  {tasks.filter((t) => !t.completed).length} Left
                </span>
              </div>
              <div className="flex-1 overflow-y-auto mt-2 space-y-1.5 scrollbar-thin scrollbar-thumb-white/10">
                {tasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className="flex items-center space-x-1.5 cursor-pointer text-[10px] hover:text-white transition-colors"
                  >
                    <CheckCircle className={`w-3.5 h-3.5 flex-shrink-0 ${task.completed ? 'text-emerald-400' : 'text-zinc-500/80'}`} />
                    <span className={`truncate ${task.completed ? 'line-through opacity-40' : ''}`}>
                      {task.text}
                    </span>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-[9px] opacity-40 text-center py-4">No tasks pending</p>
                )}
              </div>
            </div>

            {/* Widget 4: Quick CPU monitoring loadout */}
            <div 
              data-context-type="widget"
              data-widget-type="system"
              className={`p-4 rounded-[24px] flex flex-col justify-between w-40 h-40 shadow-xl transition-all ${
                activeTheme.name === 'vibrant'
                  ? 'bg-white/10 backdrop-blur-xl border border-white/20'
                  : 'bg-zinc-950/40 backdrop-blur-xl border border-white/10'
              }`}
            >
              <div className="text-[10px] tracking-wider font-extrabold uppercase flex items-center justify-between opacity-60">
                <span>System Usage</span>
                <Cpu className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <div className="space-y-2 mt-2">
                <div>
                  <div className="flex justify-between text-[10px] font-bold mb-0.5 opacity-80">
                    <span>CPU Core</span>
                    <span>{systemMetrics.cpu[systemMetrics.cpu.length - 1] || '12'}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1">
                    <div
                      className="bg-blue-400 h-1 rounded-full transition-all duration-1000"
                      style={{ width: `${systemMetrics.cpu[systemMetrics.cpu.length - 1] || 12}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] font-bold mb-0.5 opacity-80">
                    <span>RAM Load</span>
                    <span>{systemMetrics.ram[systemMetrics.ram.length - 1] || '45'}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1">
                    <div
                      className="bg-purple-400 h-1 rounded-full transition-all duration-1000"
                      style={{ width: `${systemMetrics.ram[systemMetrics.ram.length - 1] || 45}%` }}
                    />
                  </div>
                </div>

                <div className="text-[9px] opacity-60 flex items-center justify-between pt-1">
                  <span>Disk size: {systemMetrics.disk}%</span>
                  <span className="text-[8px]">Live 2s</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
