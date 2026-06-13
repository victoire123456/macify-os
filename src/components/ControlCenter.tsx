/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Bell,
  Eye,
  Settings as SettingIcon,
  Sparkles,
  Wifi,
  Power,
  RotateCcw,
  Sliders,
  ShieldCheck,
  Zap,
  Flame
} from 'lucide-react';
import { THEMES } from '../utils/themeData';

export default function ControlCenter() {
  const {
    isControlCenterOpen,
    setControlCenterOpen,
    preferences,
    updatePreferences,
    openWindow,
    resetToDefault
  } = useMacifyStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Don't close if clicking the topbar slider trigger button
      if ((e.target as HTMLElement).closest('.topbar-control-trigger')) return;
      
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setControlCenterOpen(false);
      }
    };
    if (isControlCenterOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isControlCenterOpen, setControlCenterOpen]);

  if (!isControlCenterOpen) return null;

  const handleModeToggle = (mode: 'isDarkMode' | 'isFocusModeActive') => {
    updatePreferences({ [mode]: !preferences[mode] });
  };

  return (
    <div
      ref={containerRef}
      className={`fixed top-10 right-4 w-80 rounded-2xl bg-zinc-950/80 backdrop-blur-3xl border border-white/10 shadow-2xl p-4.5 z-[100] text-white flex flex-col select-none`}
      style={{
        boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.8)',
      }}
    >
      {/* Title */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center space-x-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold leading-none select-none">Control Center</span>
        </div>
        <div className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded uppercase">
          Workspace Tools
        </div>
      </div>

      {/* Grid of Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {/* Dark Mode toggle */}
        <div
          onClick={() => handleModeToggle('isDarkMode')}
          className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
            preferences.isDarkMode
              ? 'bg-zinc-900 border-indigo-500/30 shadow-indigo-950/50 hover:bg-neutral-900'
              : 'bg-white/5 border-white/5 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            {preferences.isDarkMode ? (
              <Moon className="w-5 h-5 text-indigo-400 animate-pulse" />
            ) : (
              <Sun className="w-5 h-5 text-amber-400" />
            )}
            <span className={`w-2 h-2 rounded-full ${preferences.isDarkMode ? 'bg-indigo-400' : 'bg-transparent'}`} />
          </div>
          <div>
            <span className="text-[11px] font-bold block leading-snug">Dark Mode</span>
            <span className="text-[9px] text-zinc-400">{preferences.isDarkMode ? 'Active' : 'Disabled'}</span>
          </div>
        </div>

        {/* Focus Mode toggle */}
        <div
          onClick={() => handleModeToggle('isFocusModeActive')}
          className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
            preferences.isFocusModeActive
              ? 'bg-zinc-900 border-rose-500/30 shadow-rose-950/50 hover:bg-neutral-900'
              : 'bg-white/5 border-white/5 hover:bg-white/10'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Flame className={`w-5 h-5 ${preferences.isFocusModeActive ? 'text-rose-500 animate-pulse' : 'text-zinc-400'}`} />
            <span className={`w-2 h-2 rounded-full ${preferences.isFocusModeActive ? 'bg-rose-500' : 'bg-transparent'}`} />
          </div>
          <div>
            <span className="text-[11px] font-bold block leading-snug">Focus Mode</span>
            <span className="text-[9px] text-zinc-400">{preferences.isFocusModeActive ? 'Enabled' : 'Off'}</span>
          </div>
        </div>
      </div>

      {/* System Sliders Layout */}
      <div className="space-y-3.5 mb-3 px-1">
        {/* Volume Sliders */}
        <div className="flex flex-col space-y-1.5">
          <div className="flex items-center justify-between text-[10.5px] font-bold">
            <span className="flex items-center space-x-1.5">
              {preferences.isVolumeMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-zinc-300" />
              )}
              <span>System Volume</span>
            </span>
            <span className="font-mono text-indigo-300">{preferences.isVolumeMuted ? 'Muted' : `${preferences.volume}%`}</span>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="range"
              min="0"
              max="100"
              value={preferences.isVolumeMuted ? 0 : preferences.volume}
              onChange={(e) => updatePreferences({ volume: parseInt(e.target.value), isVolumeMuted: false })}
              className="w-full h-1.5 bg-white/10 accent-indigo-500 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Brightness Simulators */}
        <div className="flex flex-col space-y-1.5">
          <div className="flex items-center justify-between text-[10.5px] font-bold">
            <span className="flex items-center space-x-1.5">
              <Sun className="w-3.5 h-3.5 text-zinc-300" />
              <span>Backlight Brightness</span>
            </span>
            <span className="font-mono text-zinc-300">{preferences.brightness}%</span>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="range"
              min="10"
              max="100"
              value={preferences.brightness}
              onChange={(e) => updatePreferences({ brightness: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-white/10 accent-indigo-500 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Core status indicators list */}
      <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-2 mb-3.5">
        <div className="flex items-center justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest border-b border-white/5 pb-1.5 mb-1.5">
          <span>Active Connections</span>
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
        </div>
        
        <div className="flex items-center justify-between text-xs text-white/80">
          <span className="flex items-center space-x-2">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span>Studio_Enterprise_WiFi</span>
          </span>
          <span className="font-bold text-emerald-400 text-[10px]">Connected</span>
        </div>

        <div className="flex items-center justify-between text-xs text-white/80">
          <span className="flex items-center space-x-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#ffc107]" />
            <span>Windows Defender Integration</span>
          </span>
          <span className="font-bold text-[#ffc107] text-[10px]">Guarded</span>
        </div>
      </div>

      {/* Settings Panel launch quick actions */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
        <button
          onClick={() => {
            resetToDefault();
            setControlCenterOpen(false);
          }}
          className="flex items-center space-x-1 text-[10px] text-zinc-500 hover:text-rose-400 font-bold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Factory</span>
        </button>

        <button
          onClick={() => {
            openWindow('settings');
            setControlCenterOpen(false);
          }}
          className="flex items-center space-x-1 text-[10px] bg-indigo-600 hover:bg-indigo-500 font-bold px-3 py-1.5 rounded-lg text-white transition-all cursor-pointer"
        >
          <SettingIcon className="w-3.5 h-3.5" />
          <span>Open Settings</span>
        </button>
      </div>
    </div>
  );
}
