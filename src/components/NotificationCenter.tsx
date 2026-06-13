/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMacifyStore } from '../store/macifyStore';
import { AppNotification } from '../types';
import { THEMES } from '../utils/themeData';
import { 
  Bell, BellOff, X, Cpu, Info, CheckCircle, ShieldAlert, 
  Clock, Layout, Slash, Trash2, Sliders, Settings
} from 'lucide-react';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { 
    notifications, 
    dismissNotification, 
    clearNotifications,
    preferences,
    updatePreferences,
    openWindow
  } = useMacifyStore();

  const [activeToasts, setActiveToasts] = useState<AppNotification[]>([]);
  const prevNotificationsRef = useRef<AppNotification[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;

  // 1. Toast logic: Detect newly added notifications and display them briefly in top-right
  useEffect(() => {
    // Check if a new notification has been added
    if (notifications.length > prevNotificationsRef.current.length) {
      const addedNotifs = notifications.filter(
        (notif) => !prevNotificationsRef.current.some((prev) => prev.id === notif.id)
      );

      addedNotifs.forEach((newNotif) => {
        // Add to active toast display list
        setActiveToasts((prev) => [...prev, newNotif]);

        // Auto-remove after 4.5 seconds
        setTimeout(() => {
          setActiveToasts((prev) => prev.filter((t) => t.id !== newNotif.id));
        }, 4500);
      });
    }
    prevNotificationsRef.current = notifications;
  }, [notifications]);

  // Click outside listener for Panel
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        isOpen && 
        panelRef.current && 
        !panelRef.current.contains(e.target as Node) &&
        !target.closest('.bell-trigger')
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen, onClose]);

  // Map categorical types to icons & borders
  const getCategoryStyles = (type: AppNotification['type']) => {
    switch (type) {
      case 'system':
        return {
          icon: <Cpu className="w-4 h-4 text-indigo-400" />,
          accentColor: 'border-l-4 border-l-indigo-500',
          bgLight: 'bg-indigo-500/10',
        };
      case 'info':
        return {
          icon: <Info className="w-4 h-4 text-sky-400" />,
          accentColor: 'border-l-4 border-l-sky-500',
          bgLight: 'bg-sky-500/10',
        };
      case 'success':
        return {
          icon: <CheckCircle className="w-4 h-4 text-emerald-400" />,
          accentColor: 'border-l-4 border-l-emerald-500',
          bgLight: 'bg-emerald-500/10',
        };
      case 'alert':
        return {
          icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
          accentColor: 'border-l-4 border-l-rose-500',
          bgLight: 'bg-rose-500/10',
        };
      case 'timer':
        return {
          icon: <Clock className="w-4 h-4 text-pink-500 animate-pulse" />,
          accentColor: 'border-l-4 border-l-pink-500',
          bgLight: 'bg-pink-500/10',
        };
      case 'snap':
        return {
          icon: <Layout className="w-4 h-4 text-teal-400" />,
          accentColor: 'border-l-4 border-l-teal-500',
          bgLight: 'bg-teal-500/10',
        };
      default:
        return {
          icon: <Bell className="w-4 h-4 text-zinc-400" />,
          accentColor: 'border-l-4 border-l-zinc-500',
          bgLight: 'bg-white/5',
        };
    }
  };

  const handleShortcutClick = (notif: AppNotification) => {
    // Route user directly to relevant simulated app if applicable
    if (notif.type === 'timer') {
      openWindow('settings'); // focus settings/pomodoro controls
    } else if (notif.type === 'system') {
      openWindow('sysmonitor');
    }
    // Dismiss toast or close panel optionally
    setActiveToasts((prev) => prev.filter((t) => t.id !== notif.id));
  };

  return (
    <>
      {/* 1. FLOATING TOAST STACK (TOP-RIGHT COVERAGE) */}
      <div className="fixed top-12 right-4 z-[9999] pointer-events-none flex flex-col space-y-2 max-w-xs w-full">
        <AnimatePresence>
          {activeToasts.map((toast) => {
            const styleProps = getCategoryStyles(toast.type);
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 120, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 120, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                className={`pointer-events-auto w-full rounded-2xl border ${
                  activeTheme.name === 'frost'
                    ? 'bg-white/95 border-slate-200 shadow-xl text-slate-800'
                    : 'bg-zinc-950/90 border-white/10 shadow-2xl text-white'
                } backdrop-blur-2xl p-3.5 flex items-start space-x-3 cursor-default active:scale-95 transition-transform ${styleProps.accentColor}`}
              >
                <div className={`p-2 rounded-lg ${styleProps.bgLight} shrink-0`}>
                  {styleProps.icon}
                </div>
                
                <div className="flex-1 min-w-0 pr-1" onClick={() => handleShortcutClick(toast)}>
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-black tracking-wide truncate max-w-[150px]">
                      {toast.title}
                    </h4>
                    <span className="text-[8px] opacity-45 font-mono">{toast.timestamp}</span>
                  </div>
                  <p className="text-[10px] leading-relaxed opacity-75 mt-0.5 line-clamp-2">
                    {toast.content}
                  </p>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveToasts((prev) => prev.filter((t) => t.id !== toast.id));
                  }}
                  className="p-1 rounded-full hover:bg-white/10 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 2. PERSISTENT SYSTEM NOTIFICATION CENTER PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, x: 280, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 280, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className={`fixed top-11 right-3 z-[990] w-80 rounded-[24px] max-h-[82vh] flex flex-col shadow-2xl border p-4 backdrop-blur-3xl overflow-hidden ${
              activeTheme.name === 'frost'
                ? 'bg-slate-50/90 border-slate-200 text-slate-800'
                : 'bg-zinc-950/85 border-white/10 text-white'
            }`}
            style={{
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
            }}
          >
            {/* Header section */}
            <div className="flex items-center justify-between pb-3.5 border-b border-white/5 select-none shrink-0">
              <div className="flex items-center space-x-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-black uppercase tracking-wider">Alert Center</span>
                {notifications.length > 0 && (
                  <span className="bg-rose-500 text-white px-2 py-0.5 text-[8.5px] font-black rounded-full shadow-md">
                    {notifications.length}
                  </span>
                )}
              </div>

              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="flex items-center space-x-1.5 px-2 py-1 hover:bg-rose-500/10 text-rose-455 hover:text-rose-400 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              )}
            </div>

            {/* Scrollable list content */}
            <div className="flex-1 overflow-y-auto space-y-2 py-3 pr-1">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 px-6 space-y-3.5 select-none opacity-60">
                  <div className="p-4 bg-white/5 rounded-full border border-white/5">
                    <BellOff className="w-6 h-6 text-zinc-500" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-[11px] font-black tracking-wide uppercase">All Cleared</h5>
                    <p className="text-[10px] leading-relaxed text-zinc-400 max-w-[180px]">
                      No persistent alert streams. System updates and Pomodoro triggers report here.
                    </p>
                  </div>
                </div>
              ) : (
                notifications.map((notif) => {
                  const props = getCategoryStyles(notif.type);
                  return (
                    <div
                      key={notif.id}
                      onClick={() => handleShortcutClick(notif)}
                      className={`group relative p-3 rounded-xl border flex items-start space-x-3 cursor-default transition-all duration-200 ${
                        activeTheme.name === 'frost'
                          ? 'bg-white border-slate-150 hover:bg-slate-50 text-slate-800'
                          : 'bg-white/5 border-transparent hover:bg-white/10 hover:border-white/5 text-white'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg shrink-0 ${props.bgLight}`}>
                        {props.icon}
                      </div>

                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center justify-between">
                          <h6 className="text-[10.5px] font-extrabold truncate pr-2">
                            {notif.title}
                          </h6>
                          <span className="text-[8px] opacity-40 font-mono shrink-0 select-none">
                            {notif.timestamp}
                          </span>
                        </div>
                        <p className="text-[10px] leading-relaxed opacity-70 mt-0.5 font-sans">
                          {notif.content}
                        </p>
                      </div>

                      {/* Explicit dismiss click */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissNotification(notif.id);
                        }}
                        className="absolute right-2 top-2 p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-white/10 text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Workspace Quick Info */}
            <div className="pt-3 border-t border-white/5 shrink-0 flex items-center justify-between text-[9px] font-bold text-zinc-500 tracking-wider uppercase select-none">
              <span>Sandbox host: 3000</span>
              <span className="animate-pulse text-emerald-400">● Core Online</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
