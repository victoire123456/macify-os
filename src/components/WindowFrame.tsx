/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMacifyStore } from '../store/macifyStore';
import { X, Minus, Square } from 'lucide-react';
import { THEMES } from '../utils/themeData';

interface WindowFrameProps {
  id: string;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export default function WindowFrame({ id, title, icon, children }: WindowFrameProps) {
  const { windows, focusedWindow, focusWindow, closeWindow, toggleMinimize, toggleMaximize, setWindowPosition, setWindowSize, preferences, isMissionControlOpen } = useMacifyStore();
  const win = windows[id];
  const isFocused = focusedWindow === id;
  const frameRef = useRef<HTMLDivElement>(null);
  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [initialSize, setInitialSize] = useState({ w: 0, h: 0 });
  const [initialPos, setInitialPos] = useState({ x: 0, y: 0 });
  const [snapTarget, setSnapTarget] = useState<string | null>(null);

  if (!win || !win.isOpen || win.isMinimized) {
    return null;
  }

  // Handle Drag Start
  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized || isMissionControlOpen) return;
    
    // Don't drag if clicking buttons
    if ((e.target as HTMLElement).closest('.traffic-light-button')) {
      return;
    }

    focusWindow(id);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - win.x,
      y: e.clientY - win.y,
    });
    frameRef.current?.setPointerCapture(e.pointerId);
  };

  const getSnapTarget = (clientX: number, clientY: number): string | null => {
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    
    // Boundary offsets
    const margin = 28; // edge threshold pixels
    
    if (clientX < margin) {
      if (clientY < 185) return 'top-left-quadrant';
      if (clientY > screenH - 225) return 'bottom-left-quadrant';
      return 'left-half';
    }
    
    if (clientX > screenW - margin) {
      if (clientY < 185) return 'top-right-quadrant';
      if (clientY > screenH - 225) return 'bottom-right-quadrant';
      return 'right-half';
    }
    
    if (clientY < margin + 14) {
      if (clientX < 220) return 'top-left-quadrant';
      if (clientX > screenW - 220) return 'top-right-quadrant';
      return 'full';
    }
    
    return null;
  };

  const getSnapBounds = (target: string) => {
    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    const topH = 28;
    const dockH = 68;
    const usableH = screenH - topH - dockH;

    switch (target) {
      case 'full':
        return { left: 0, top: topH, width: screenW, height: usableH };
      case 'left-half':
        return { left: 0, top: topH, width: screenW / 2, height: usableH };
      case 'right-half':
        return { left: screenW / 2, top: topH, width: screenW / 2, height: usableH };
      case 'top-left-quadrant':
        return { left: 0, top: topH, width: screenW / 2, height: usableH / 2 };
      case 'top-right-quadrant':
        return { left: screenW / 2, top: topH, width: screenW / 2, height: usableH / 2 };
      case 'bottom-left-quadrant':
        return { left: 0, top: topH + usableH / 2, width: screenW / 2, height: usableH / 2 };
      case 'bottom-right-quadrant':
        return { left: screenW / 2, top: topH + usableH / 2, width: screenW / 2, height: usableH / 2 };
      default:
        return null;
    }
  };

  // Handle Drag Move
  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    const newX = Math.max(0, Math.min(window.innerWidth - 100, e.clientX - dragOffset.x));
    const newY = Math.max(28, Math.min(window.innerHeight - 100, e.clientY - dragOffset.y));
    
    setWindowPosition(id, newX, newY);

    const target = getSnapTarget(e.clientX, e.clientY);
    setSnapTarget(target);
  };

  // Handle Drag End
  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    frameRef.current?.releasePointerCapture(e.pointerId);

    if (snapTarget) {
      const bounds = getSnapBounds(snapTarget);
      if (bounds) {
        if (snapTarget === 'full') {
          if (!win.isMaximized) {
            toggleMaximize(id);
          }
        } else {
          setWindowPosition(id, bounds.left, bounds.top);
          setWindowSize(id, bounds.width, bounds.height);
          if (win.isMaximized) {
            toggleMaximize(id);
          }
        }

        // Push dynamic alert update to status panel
        const { addNotification } = useMacifyStore.getState();
        const readableLabel = snapTarget.replace('-', ' ');
        addNotification({
          title: `⚡ Snap: ${title}`,
          content: `Frame auto-aligned to the ${readableLabel} zone successfully.`,
          type: 'snap',
        });
      }
      setSnapTarget(null);
    }
  };

  // Handle Resize Start
  const handleResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMissionControlOpen) return;
    e.stopPropagation();
    focusWindow(id);
    setIsResizing(true);
    setInitialSize({ w: win.w, h: win.h });
    setInitialPos({ x: e.clientX, y: e.clientY });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  // Handle Resize Move
  const handleResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isResizing) return;
    
    const deltaW = e.clientX - initialPos.x;
    const deltaH = e.clientY - initialPos.y;
    
    const newW = Math.max(300, initialSize.w + deltaW);
    const newH = Math.max(250, initialSize.h + deltaH);
    
    setWindowSize(id, newW, newH);
  };

  // Handle Resize End
  const handleResizeEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsResizing(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  // Click on Window triggers focus
  const handleWindowClick = () => {
    if (isMissionControlOpen) {
      focusWindow(id);
      useMacifyStore.getState().setMissionControlOpen(false);
      return;
    }
    focusWindow(id);
  };

  // Style calculations based on maximised state
  const windowStyle: React.CSSProperties = win.isMaximized
    ? {
        position: 'absolute',
        top: '28px', // offset for the Top Bar
        left: 0,
        width: '100vw',
        height: 'calc(100vh - 28px - 68px)', // offset for topbar and dock
        zIndex: win.zIndex,
      }
    : {
        position: 'absolute',
        left: `${win.x}px`,
        top: `${win.y}px`,
        width: `${win.w}px`,
        height: `${win.h}px`,
        zIndex: win.zIndex,
      };

  // Mission Control grid positioning calculations
  const openWindowsList = Object.keys(windows).filter(key => windows[key].isOpen && !windows[key].isMinimized);
  const winIdx = openWindowsList.indexOf(id);

  let missionControlStyle: React.CSSProperties | null = null;
  if (isMissionControlOpen && winIdx !== -1) {
    const numApps = openWindowsList.length;
    const cols = numApps <= 1 ? 1 : numApps <= 4 ? 2 : 3;
    const col = winIdx % cols;
    const row = Math.floor(winIdx / cols);
    const rows = Math.ceil(numApps / cols);

    const screenW = window.innerWidth;
    const screenH = window.innerHeight;
    
    // Grid measurements
    const startY = 120; // preserve room for workspaces top panel
    const areaW = screenW - 120;
    const areaH = screenH - startY - 140;
    
    const cellW = areaW / cols;
    const cellH = areaH / rows;
    
    // Fit window within the cellular slot
    const maxWinW = cellW - 40;
    const maxWinH = cellH - 40;
    
    // Scale factor to fit inside the cell
    const scaleFactor = Math.min(maxWinW / win.w, maxWinH / win.h, 0.7);
    
    const posX = 60 + col * cellW + (cellW - win.w * scaleFactor) / 2;
    const posY = startY + row * cellH + (cellH - win.h * scaleFactor) / 2;
    
    missionControlStyle = {
      position: 'absolute',
      left: `${posX}px`,
      top: `${posY}px`,
      width: `${win.w}px`,
      height: `${win.h}px`,
      transform: `scale(${scaleFactor})`,
      transformOrigin: 'top left',
      zIndex: win.zIndex + 100,
      cursor: 'pointer',
      borderWidth: '2px',
      borderColor: isFocused ? activeTheme.accentColor : 'rgba(255,255,255,0.4)',
    };
  }

  const dynamicStyles: React.CSSProperties = {
    ...(missionControlStyle || windowStyle),
    transition: isMissionControlOpen 
      ? 'all 500ms cubic-bezier(0.16, 1, 0.3, 1)' 
      : 'background-color 400ms, border-color 400ms, box-shadow 400ms, color 400ms',
    borderColor: isFocused ? activeTheme.accentColor : 'rgba(255, 255, 255, 0.08)',
    boxShadow: isFocused 
      ? `0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 16px ${activeTheme.glowColor}` 
      : activeTheme.name === 'frost'
      ? '0 10px 25px -5px rgba(100, 116, 139, 0.1)'
      : '0 10px 25px -5px rgba(0, 0, 0, 0.4)'
  };

  return (
    <>
      <div
        ref={frameRef}
      id={`window-${id}`}
      style={dynamicStyles}
      onClick={handleWindowClick}
      className={`flex flex-col rounded-xl overflow-hidden cursor-default border transition-all ${
        activeTheme.name === 'frost'
          ? 'bg-white/85 text-slate-800'
          : 'bg-zinc-950/80 text-white'
      } backdrop-blur-2xl`}
    >
      {/* OS Header / Titlebar */}
      <div
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onDoubleClick={() => toggleMaximize(id)}
        data-context-type="window-title"
        data-window-id={id}
        className={`flex items-center justify-between px-4 h-10 select-none border-b transition-all duration-300 ${
          activeTheme.name === 'frost'
            ? isFocused
              ? 'bg-slate-100/75 border-slate-200'
              : 'bg-slate-50/50 border-slate-100'
            : isFocused
            ? 'bg-white/10 border-white/10'
            : 'bg-white/5 border-transparent'
        }`}
      >
        {/* macOS Traffic Lights */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => closeWindow(id)}
            className="traffic-light-button w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors flex items-center justify-center group"
          >
            <X className="w-2 h-2 text-red-950/0 group-hover:text-red-950 transition-colors" />
          </button>
          <button
            onClick={() => toggleMinimize(id)}
            className="traffic-light-button w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 transition-colors flex items-center justify-center group"
          >
            <Minus className="w-2 h-2 text-yellow-950/0 group-hover:text-yellow-950 transition-colors" />
          </button>
          <button
            onClick={() => toggleMaximize(id)}
            className="traffic-light-button w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 transition-colors flex items-center justify-center group"
          >
            <Square className="w-1.5 h-1.5 text-green-950/0 group-hover:text-green-950 transition-colors" />
          </button>
        </div>

        {/* Title */}
        <div className={`flex items-center space-x-2 text-xs font-semibold select-none cursor-default max-w-sm truncate ${
          activeTheme.name === 'frost' ? 'text-slate-800/90' : 'text-white/80'
        }`}>
          {icon && <span className="opacity-70">{icon}</span>}
          <span>{title}</span>
        </div>

        {/* Spacing element to match traffic lights layout */}
        <div className="w-14"></div>
      </div>

      {/* Embedded Window Content Viewport */}
      <div className={`flex-1 overflow-auto bg-zinc-900/10 text-inherit select-text`}>
        {children}
      </div>

      {/* Resize Handle (only if not maximized) */}
      {!win.isMaximized && (
        <div
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5"
        >
          <svg width="8" height="8" viewBox="0 0 10 10" className="text-white/30 fill-current">
            <path d="M10,0 L0,10 L10,10 Z" />
          </svg>
        </div>
      )}
    </div>

    {/* DRAG EDGE SNAPPING VISUAL GUIDE (FROST GLASS OVERLAY PREVIEW) */}
    <AnimatePresence>
      {snapTarget && (() => {
        const bounds = getSnapBounds(snapTarget);
        if (!bounds) return null;
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            style={{
              position: 'fixed',
              left: `${bounds.left}px`,
              top: `${bounds.top}px`,
              width: `${bounds.width}px`,
              height: `${bounds.height}px`,
              boxShadow: `0 0 35px ${activeTheme.glowColor}40`,
              borderColor: activeTheme.accentColor,
            }}
            className="z-[85] pointer-events-none rounded-[18px] border-2 bg-indigo-500/10 backdrop-blur-[3px] border-dashed border-sky-400/50"
          />
        );
      })()}
    </AnimatePresence>
  </>
);
}
