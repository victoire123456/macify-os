/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useMacifyStore } from './store/macifyStore';
import DesktopOverlay from './components/DesktopOverlay';
import Dock from './components/Dock';
import Spotlight from './components/Spotlight';
import Launchpad from './components/Launchpad';
import ControlCenter from './components/ControlCenter';
import WidgetCenter from './components/WidgetCenter';
import WindowFrame from './components/WindowFrame';
import ContextMenu from './components/ContextMenu';
import NotificationCenter from './components/NotificationCenter';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';

// Inner Simulated Apps
import SettingsCenter from './components/SettingsCenter';
import SystemMonitor from './components/SystemMonitor';
import ExplorerSim from './components/ExplorerSim';
import BrowserSim from './components/BrowserSim';
import TerminalSim from './components/TerminalSim';
import VSCodeSim from './components/VSCodeSim';
import NotesSim from './components/NotesSim';

export default function App() {
  const { 
    fetchState, 
    isLoading, 
    preferences, 
    isNotificationCenterOpen, 
    setNotificationCenterOpen,
    isLocked,
    setLocked,
    userProfile
  } = useMacifyStore();

  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lockTime, setLockTime] = useState(new Date());

  // Keep lock clock updated
  useEffect(() => {
    if (isLocked) {
      const lockClockTimer = setInterval(() => setLockTime(new Date()), 1000);
      return () => clearInterval(lockClockTimer);
    }
  }, [isLocked]);

  // Load app state from the Express filesystem server on start
  useEffect(() => {
    fetchState();
  }, [fetchState]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-zinc-950 font-sans flex flex-col items-center justify-center text-white space-y-3">
        <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <span className="text-xs font-semibold tracking-wider text-zinc-400">CONNECTING TO MACIFY SQLITE CORE...</span>
      </div>
    );
  }

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Allow any key/password for seamless interactive experience
    setLocked(false);
    setPasswordInput('');
    setErrorMsg('');
  };

  // Dynamic filter multiplier based on focus mode or theme
  const blurStrength = preferences.isFocusModeActive ? 'grayscale-[20%] brightness-[80%]' : '';

  const lockFormattedTime = lockTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const lockFormattedDate = lockTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className={`relative h-screen w-screen select-none overflow-hidden bg-black text-white font-sans ${blurStrength}`}>
      
      {/* 1. LOCK SCREEN OVERLAY PANEL */}
      {isLocked && (
        <div className="fixed inset-0 z-[10000] flex flex-col items-center justify-between p-12 bg-zinc-950/45 text-white animate-fade-in select-none">
          {/* Blurred Background Wallpaper */}
          <div 
            className="absolute inset-0 z-[-1] filter blur-[35px] scale-105 brightness-[45%] transition-all duration-700 bg-cover bg-center"
            style={{
              backgroundImage: `url("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop")`
            }}
          />

          {/* Top Clock Section */}
          <div className="flex flex-col items-center text-center mt-12 space-y-2 select-none">
            <Lock className="w-8 h-8 text-white/50 animate-pulse mb-2" />
            <span className="text-7xl font-extrabold tracking-tighter drop-shadow-lg font-mono">
              {lockFormattedTime}
            </span>
            <span className="text-base font-medium text-white/70 tracking-wide drop-shadow-md">
              {lockFormattedDate}
            </span>
          </div>

          {/* Center Capsule Profile Passcode Login */}
          <div className="flex flex-col items-center space-y-6 w-full max-w-sm mb-16">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 via-pink-500 to-amber-400 flex items-center justify-center text-white text-2xl font-black shadow-2xl border border-white/20 select-none scale-105">
              {userProfile?.initials || 'US'}
            </div>
            
            <div className="text-center space-y-1">
              <h3 className="text-md font-bold tracking-tight text-white/95">{userProfile?.username || 'Macify User'}</h3>
              <p className="text-[10px] text-zinc-400 font-medium">{userProfile?.email || 'user@host.local'}</p>
            </div>

            <form onSubmit={handleUnlockSubmit} className="w-full flex flex-col items-center space-y-3">
              <div className="relative w-64">
                <input
                  type="password"
                  placeholder="Enter passcode to unlock"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoFocus
                  className="w-full px-4 py-2.5 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-center text-xs font-semibold text-white placeholder-white/40 rounded-full border border-white/10 focus:outline-none focus:ring-1 focus:ring-indigo-500 backdrop-blur-xl transition-all shadow-inner"
                />
                <button
                  type="submit"
                  className="absolute right-2.5 top-1/2 transform -translate-y-1/2 w-7 h-7 rounded-full bg-white/20 hover:bg-indigo-650 flex items-center justify-center transition-all cursor-pointer text-white hover:scale-105 active:scale-95"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[9.5px] text-zinc-400/80 font-medium tracking-wide leading-relaxed text-center">
                Type any passcode or click the arrow to return to session.
              </p>
            </form>
          </div>

          {/* Lock Screen footer status */}
          <div className="text-[10.5px] font-bold text-zinc-500 flex items-center space-x-1.5 opacity-60">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Macify Secure Workspace Node Active</span>
          </div>
        </div>
      )}

      {/* 1. Underlying Desktop Layer (Wallpaper, Clock, Desktop widgets, shortcuts) */}
      <DesktopOverlay />

      {/* 2. Draggable floating Application OS Window Panels */}
      <WindowFrame id="settings" title="Macify Settings Center" icon={null}>
        <SettingsCenter />
      </WindowFrame>

      <WindowFrame id="sysmonitor" title="System Load Monitor" icon={null}>
        <SystemMonitor />
      </WindowFrame>

      <WindowFrame id="explorer" title="File Explorer" icon={null}>
        <ExplorerSim />
      </WindowFrame>

      <WindowFrame id="browser" title="DeoBrowser" icon={null}>
        <BrowserSim />
      </WindowFrame>

      <WindowFrame id="terminal" title="Terminal Console" icon={null}>
        <TerminalSim />
      </WindowFrame>

      <WindowFrame id="vscode" title="VS Code Editor" icon={null}>
        <VSCodeSim />
      </WindowFrame>

      <WindowFrame id="notes" title="Notes Companion" icon={null}>
        <NotesSim />
      </WindowFrame>

      {/* 3. Sliding / Popping Screen Panels overlays */}
      <ControlCenter />
      <WidgetCenter />
      <Spotlight />
      <Launchpad />
      <NotificationCenter isOpen={isNotificationCenterOpen} onClose={() => setNotificationCenterOpen(false)} />

      {/* 4. Bottom Main Floating Macify Dock */}
      <Dock />

      {/* Unified Right-Click Context Menu */}
      <ContextMenu />

      {/* Focus Mode Ambient Banner Indicator */}
      {preferences.isFocusModeActive && (
        <div className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-rose-500/10 border border-rose-500/25 px-4 py-2 rounded-full backdrop-blur-xl z-[90] pointer-events-none flex items-center space-x-2 animate-pulse text-xs select-none">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span className="font-extrabold tracking-wider text-rose-300 uppercase">FOCUS INTERVAL IN OPERATION</span>
        </div>
      )}
    </div>
  );
}
