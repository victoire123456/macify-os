/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useMacifyStore } from '../store/macifyStore';
import {
  FolderOpen,
  Globe,
  Terminal as TermIcon,
  Code as CodeIcon,
  Settings as CustomSettingsIcon,
  FileText,
  MousePointerClick
} from 'lucide-react';

export default function Dock() {
  const {
    dockApps,
    openWindow,
    toggleMinimize,
    windows,
    preferences
  } = useMacifyStore();

  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Map icon strings to actual Lucide component elements
  const getAppIcon = (iconName: string) => {
    switch (iconName) {
      case 'FolderOpen':
        return <FolderOpen className="w-full h-full text-amber-400" />;
      case 'Globe':
        return <Globe className="w-full h-full text-sky-400 animate-pulse" />;
      case 'Terminal':
        return <TermIcon className="w-full h-full text-emerald-400" />;
      case 'Code':
        return <CodeIcon className="w-full h-full text-cyan-400" />;
      case 'Settings':
        return <CustomSettingsIcon className="w-full h-full text-slate-300" />;
      case 'FileText':
        return <FileText className="w-full h-full text-indigo-400" />;
      default:
        return <MousePointerClick className="w-full h-full text-zinc-300" />;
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

  const handleAppClick = (appId: string, appName: string) => {
    const winId = getWindowIdByApp(appName);
    const winState = windows[winId];
    if (winState?.isOpen) {
      // Toggle minimize state if already open
      toggleMinimize(winId);
    } else {
      openWindow(winId);
    }
  };

  // Magnification index scaling maths
  const getScaleFactor = (index: number) => {
    if (!preferences.dockMagnification || hoverIndex === null) return 1.0;
    const distance = Math.abs(index - hoverIndex);
    if (distance === 0) return 1.45;  // Core hover item
    if (distance === 1) return 1.25;  // Neighboring items
    if (distance === 2) return 1.05;  // Edge neighbor items
    return 1.0;
  };

  const activeApps = dockApps.filter(app => app.isPinned || windows[getWindowIdByApp(app.name)]?.isOpen);

  return (
    <div className="absolute bottom-3 left-0 right-0 flex justify-center z-[95] pointer-events-none select-none">
      {/* Outer Dock Glass Overlay */}
      <div
        className="flex items-end px-4.5 py-2.5 rounded-3xl bg-zinc-950/20 backdrop-blur-3xl border border-white/10 shadow-2xl pointer-events-auto transition-all duration-300 hover:py-3 cursor-default"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        }}
      >
        <div
          className="flex items-end space-x-3.5"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {activeApps.map((app, index) => {
            const winId = getWindowIdByApp(app.name);
            const win = windows[winId];
            const isOpen = win?.isOpen;
            const isFront = isOpen && !win.isMinimized;
            
            const scale = getScaleFactor(index);

            return (
              <motion.div
                key={app.id}
                onMouseEnter={() => setHoverIndex(index)}
                data-context-type="dock-app"
                data-app-id={app.id}
                data-app-name={app.name}
                onClick={() => handleAppClick(app.id, app.name)}
                className="relative flex flex-col items-center cursor-pointer group pointer-events-auto"
                animate={{
                  y: hoverIndex !== null ? -6 * (scale - 1) : 0,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 180,
                  damping: 12,
                  mass: 0.1,
                }}
              >
                {/* Visual tooltip label */}
                <div className="absolute -top-10 scale-0 group-hover:scale-100 bg-zinc-950/90 text-white border border-white/5 font-semibold text-[10px] px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-all pointer-events-none whitespace-nowrap shadow-lg">
                  {app.name}
                  {app.isPinned && <span className="ml-1 text-[8px] text-pink-400 font-black">★</span>}
                </div>

                {/* Simulated bounce animation on click */}
                <motion.div
                  className="rounded-xl overflow-visible flex items-center justify-center p-1.5 active:scale-90"
                  animate={{
                    width: 44 * scale,
                    height: 44 * scale,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 180,
                    damping: 12,
                    mass: 0.1,
                  }}
                >
                  <div className="w-full h-full transform transition-transform duration-300 group-active:translate-y-[-10px]">
                    {getAppIcon(app.icon)}
                  </div>
                </motion.div>

                {/* Open Indicator Dot under icon (Inspired by macOS Dock) */}
                <div className="h-4 flex items-center justify-center mt-0.5 w-[2px]">
                  {isOpen && (
                    <span
                      className={`h-1 rounded-full transition-all duration-300 ${
                        isFront ? 'w-2 bg-[#FFF]' : 'w-1 bg-white/40'
                      }`}
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
