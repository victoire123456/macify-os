/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { UserPreferences, Task, Note, WidgetLayout, DockApp, WorkspaceMode, ThemeName, AppNotification } from '../types';
import { audioManager } from '../utils/audioManager';

export interface WindowInstance {
  id: string; // e.g., 'settings', 'notes', 'sysmonitor', 'terminal', 'browser', 'explorer', 'vscode'
  title: string;
  isOpen: boolean;
  isMaximized: boolean;
  isMinimized: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
}

interface MacifyState {
  preferences: UserPreferences;
  tasks: Task[];
  notes: Note[];
  widgetLayouts: WidgetLayout[];
  dockApps: DockApp[];
  
  // Windows
  windows: Record<string, WindowInstance>;
  focusedWindow: string | null;
  maxZIndex: number;

  // System statistics
  systemMetrics: {
    cpu: number[];
    ram: number[];
    disk: number;
    networkIn: number[];
    networkOut: number[];
  };
  processes: any[];

  // Shell panels
  isSpotlightOpen: boolean;
  isLaunchpadOpen: boolean;
  isControlCenterOpen: boolean;
  isWidgetCenterOpen: boolean;
  isNotificationCenterOpen: boolean;
  isMissionControlOpen: boolean;
  isLocked: boolean;
  recentItems: string[];

  // Focus mode helper states
  pomodoroTimeRemaining: number; // in seconds
  pomodoroIsRunning: boolean;
  pomodoroType: 'work' | 'break';
  pomodoroTriggerReset: number;

  // Initialization & Synced state
  isLoading: boolean;
  fetchState: () => Promise<void>;
  saveStateToServer: () => Promise<void>;
  resetToDefault: () => Promise<void>;

  // Utility state modifiers
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  addTask: (text: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addNote: (title: string, content: string) => string;
  updateNote: (id: string, title: string, content: string) => void;
  deleteNote: (id: string) => void;
  
  // Workspace management
  changeWorkspaceMode: (mode: WorkspaceMode) => void;

  // Windows management
  openWindow: (id: string) => void;
  closeWindow: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  focusWindow: (id: string) => void;
  setWindowPosition: (id: string, x: number, y: number) => void;
  setWindowSize: (id: string, w: number, h: number) => void;

  // Shell panels modifiers
  setSpotlightOpen: (isOpen: boolean) => void;
  setLaunchpadOpen: (isOpen: boolean) => void;
  setControlCenterOpen: (isOpen: boolean) => void;
  setWidgetCenterOpen: (isOpen: boolean) => void;
  setNotificationCenterOpen: (isOpen: boolean) => void;
  setMissionControlOpen: (isOpen: boolean) => void;
  setLocked: (isLocked: boolean) => void;
  addRecentItem: (id: string) => void;

  // Focus Timer actions
  startPomodoro: () => void;
  pausePomodoro: () => void;
  resetPomodoro: () => void;
  tickPomodoro: () => void;

  // Dock items
  setDockApps: (apps: DockApp[]) => void;
  setWidgetLayouts: (layouts: WidgetLayout[]) => void;
  fetchSystemStats: () => Promise<void>;
  discoverHostApps: () => Promise<void>;
  launchHostApp: (appId: string, launchPath?: string) => Promise<void>;

  // Real Hardware device layers
  userProfile: { username: string; email: string; hostname: string; initials: string };
  wifiStatus: { ssid: string; signal: number; status: string; ip: string; type: string };
  batteryStatus: { percent: number; charging: boolean; remainingMinutes: number; health: string };
  audioSettings: { volume: number; muted: boolean; activeDevice: string; devices: string[] };
  fetchUserProfile: () => Promise<void>;
  fetchWifiStatus: () => Promise<void>;
  fetchBatteryStatus: () => Promise<void>;
  fetchAudioSettings: () => Promise<void>;
  setAudioSettings: (settings: { volume?: number; muted?: boolean; activeDevice?: string }) => Promise<void>;

  // Notifications
  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
}

const DEFAULT_WINDOWS: Record<string, WindowInstance> = {
  explorer: { id: 'explorer', title: 'File Explorer', isOpen: false, isMaximized: false, isMinimized: false, x: 80, y: 80, w: 750, h: 480, zIndex: 10 },
  browser: { id: 'browser', title: 'DeoBrowser', isOpen: false, isMaximized: false, isMinimized: false, x: 120, y: 60, w: 850, h: 540, zIndex: 11 },
  terminal: { id: 'terminal', title: 'Terminal Console', isOpen: false, isMaximized: false, isMinimized: false, x: 150, y: 150, w: 640, h: 400, zIndex: 12 },
  vscode: { id: 'vscode', title: 'VS Code Editor', isOpen: false, isMaximized: false, isMinimized: false, x: 180, y: 100, w: 900, h: 580, zIndex: 13 },
  settings: { id: 'settings', title: 'Macify Settings Center', isOpen: false, isMaximized: false, isMinimized: false, x: 220, y: 80, w: 820, h: 560, zIndex: 14 },
  notes: { id: 'notes', title: 'Notes Companion', isOpen: false, isMaximized: false, isMinimized: false, x: 300, y: 120, w: 600, h: 460, zIndex: 15 },
  sysmonitor: { id: 'sysmonitor', title: 'System Load Monitor', isOpen: false, isMaximized: false, isMinimized: false, x: 100, y: 180, w: 780, h: 460, zIndex: 16 },
};

export const useMacifyStore = create<MacifyState>((set, get) => ({
  preferences: {
    theme: 'aurora',
    workspace: 'developer',
    dockPosition: 'bottom',
    dockMagnification: true,
    dockAutohide: false,
    isVolumeMuted: false,
    volume: 75,
    brightness: 80,
    isDarkMode: true,
    isFocusModeActive: false,
    pomodoroWorkDuration: 25,
    pomodoroBreakDuration: 5,
  },
  tasks: [],
  notes: [],
  widgetLayouts: [],
  dockApps: [],
  notifications: [],

  // Default values for real system integration layers
  userProfile: { username: 'User', email: 'user@host.local', hostname: 'host', initials: 'US' },
  wifiStatus: { ssid: 'Wired Connection', signal: 100, status: 'connected', ip: '127.0.0.1', type: 'Wired Connection' },
  batteryStatus: { percent: 100, charging: true, remainingMinutes: -1, health: '100% Health' },
  audioSettings: { volume: 75, muted: false, activeDevice: 'Built-in Speaker Output (Realtek Audio)', devices: [] },

  windows: { ...DEFAULT_WINDOWS },
  focusedWindow: null,
  maxZIndex: 20,

  systemMetrics: {
    cpu: Array(15).fill(0),
    ram: Array(15).fill(0),
    disk: 50,
    networkIn: Array(15).fill(0),
    networkOut: Array(15).fill(0),
  },
  processes: [],

  isSpotlightOpen: false,
  isLaunchpadOpen: false,
  isControlCenterOpen: false,
  isWidgetCenterOpen: false,
  isNotificationCenterOpen: false,
  isMissionControlOpen: false,
  isLocked: false,
  recentItems: ['vscode', 'terminal', 'browser'],

  pomodoroTimeRemaining: 25 * 60,
  pomodoroIsRunning: false,
  pomodoroType: 'work',
  pomodoroTriggerReset: 0,

  isLoading: true,

  fetchState: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        set({
          preferences: data.preferences,
          tasks: data.tasks,
          notes: data.notes,
          widgetLayouts: data.widgetLayouts || [],
          dockApps: data.dockApps || [],
          pomodoroTimeRemaining: data.preferences.pomodoroWorkDuration * 60,
        });

        // Trigger welcoming demo notifications if list is currently empty
        setTimeout(() => {
          const state = get();
          if (state.notifications.length === 0) {
            state.addNotification({
              title: ' Welcome to Macify OS!',
              content: 'Experience highly fluid window frames, customized workspace layouts & real-time telemetry diagnostics.',
              type: 'system'
            });
            setTimeout(() => {
              state.addNotification({
                title: '📦 Windows Snapping Added',
                content: 'Dragging windows to the Left, Right, or Corners triggers clean snaps!',
                type: 'snap'
              });
            }, 1000);
          }
        }, 800);

        // Dynamic Host Application Discovery Scan!
        get().discoverHostApps();
        get().fetchUserProfile();
        get().fetchWifiStatus();
        get().fetchBatteryStatus();
        get().fetchAudioSettings();
      }
    } catch (err) {
      console.warn('Failed to fetch applet state', err);
    } finally {
      set({ isLoading: false });
    }
  },

  saveStateToServer: async () => {
    const { preferences, tasks, notes, widgetLayouts, dockApps } = get();
    try {
      await fetch('/api/save-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences, tasks, notes, widgetLayouts, dockApps }),
      });
    } catch (err) {
      console.warn('Failed to sync state to server', err);
    }
  },

  resetToDefault: async () => {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        set({
          preferences: data.state.preferences,
          tasks: data.state.tasks,
          notes: data.state.notes,
          widgetLayouts: data.state.widgetLayouts,
          dockApps: data.state.dockApps,
          isSpotlightOpen: false,
          isLaunchpadOpen: false,
          isControlCenterOpen: false,
          isWidgetCenterOpen: false,
          pomodoroTimeRemaining: data.state.preferences.pomodoroWorkDuration * 60,
          pomodoroIsRunning: false,
          windows: { ...DEFAULT_WINDOWS },
        });
      }
    } catch (err) {
      console.error('Error resetting preferences', err);
    }
  },

  updatePreferences: (newPrefs) => {
    set((state) => {
      const updatedPrefs = { ...state.preferences, ...newPrefs };
      
      // Sync Pomodoro remaining if duration changed
      let extra = {};
      if (newPrefs.pomodoroWorkDuration !== undefined && !state.pomodoroIsRunning) {
        extra = { pomodoroTimeRemaining: newPrefs.pomodoroWorkDuration * 60 };
      }

      return {
        preferences: updatedPrefs,
        ...extra,
      };
    });
    get().saveStateToServer();
  },

  addTask: (text) => {
    const newTask: Task = {
      id: 'task_' + Date.now(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
    get().saveStateToServer();
  },

  toggleTask: (id) => {
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
    get().saveStateToServer();
  },

  deleteTask: (id) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));
    get().saveStateToServer();
  },

  addNote: (title, content) => {
    const newNote: Note = {
      id: 'note_' + Date.now(),
      title,
      content,
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ notes: [newNote, ...state.notes] }));
    get().saveStateToServer();
    return newNote.id;
  },

  updateNote: (id, title, content) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, title, content, updatedAt: new Date().toISOString() } : n
      ),
    }));
    get().saveStateToServer();
  },

  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }));
    get().saveStateToServer();
  },

  changeWorkspaceMode: (mode: WorkspaceMode) => {
    set((state) => {
      let workspaceApps: string[] = [];
      let defaultWidgets: string[] = [];
      let tagline = '';

      switch (mode) {
        case 'developer':
          workspaceApps = ['da-code', 'da-terminal', 'da-explorer', 'da-settings', 'da-notes'];
          defaultWidgets = ['clock', 'system', 'tasks', 'notes'];
          tagline = 'Optimize for high performance coding environments.';
          break;
        case 'student':
          workspaceApps = ['da-notes', 'da-browser', 'da-settings', 'da-explorer'];
          defaultWidgets = ['clock', 'focus', 'tasks', 'notes'];
          tagline = 'Minimize noise, maximize reading and task completions.';
          break;
        case 'gamer':
          workspaceApps = ['da-settings', 'da-browser', 'da-terminal'];
          defaultWidgets = ['system', 'clock'];
          tagline = 'Allocation of ultimate graphics and system load readouts.';
          break;
        case 'office':
          workspaceApps = ['da-browser', 'da-notes', 'da-explorer', 'da-settings'];
          defaultWidgets = ['clock', 'tasks', 'notes', 'system'];
          tagline = 'Power office utility templates and calendar logs.';
          break;
      }

      // Reconfigure pinned status on existing apps
      const updatedDockApps = state.dockApps.map((app) => {
        const matchMode = workspaceApps.some((nameId) => {
          if (nameId === 'da-code' && app.name === 'VS Code') return true;
          if (nameId === 'da-terminal' && app.name === 'Terminal') return true;
          if (nameId === 'da-explorer' && app.name === 'File Explorer') return true;
          if (nameId === 'da-browser' && app.name === 'Browser') return true;
          if (nameId === 'da-settings' && app.name === 'Settings') return true;
          if (nameId === 'da-notes' && app.name === 'Notes') return true;
          return false;
        });
        return { ...app, isPinned: matchMode };
      });

      return {
        preferences: {
          ...state.preferences,
          workspace: mode,
        },
        dockApps: updatedDockApps,
      };
    });
    get().saveStateToServer();
  },

  openWindow: (id) => {
    const { maxZIndex, windows } = get();
    const targetZ = maxZIndex + 1;

    // Check if window exists in configuration
    if (!windows[id]) return;

    audioManager.playWindowOpen();

    set((state) => {
      const filteredRecents = state.recentItems.filter((item) => item !== id);
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...state.windows[id],
            isOpen: true,
            isMinimized: false,
            zIndex: targetZ,
          },
        },
        focusedWindow: id,
        maxZIndex: targetZ,
        recentItems: [id, ...filteredRecents].slice(0, 5),
      };
    });
  },

  closeWindow: (id) => {
    audioManager.playDismiss();
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], isOpen: false },
      },
      focusedWindow: state.focusedWindow === id ? null : state.focusedWindow,
    }));
  },

  toggleMinimize: (id) => {
    set((state) => {
      const isCurrentlyMinimized = state.windows[id].isMinimized;
      const targetZ = isCurrentlyMinimized ? state.maxZIndex + 1 : state.windows[id].zIndex;
      return {
        windows: {
          ...state.windows,
          [id]: {
            ...state.windows[id],
            isMinimized: !isCurrentlyMinimized,
            zIndex: targetZ,
          },
        },
        focusedWindow: !isCurrentlyMinimized ? id : state.focusedWindow,
        maxZIndex: isCurrentlyMinimized ? targetZ : state.maxZIndex,
      };
    });
  },

  toggleMaximize: (id) => {
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], isMaximized: !state.windows[id].isMaximized },
      },
    }));
  },

  focusWindow: (id) => {
    const { maxZIndex, windows } = get();
    if (!windows[id] || get().focusedWindow === id) return;
    const targetZ = maxZIndex + 1;

    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], zIndex: targetZ, isMinimized: false },
      },
      focusedWindow: id,
      maxZIndex: targetZ,
    }));
  },

  setWindowPosition: (id, x, y) => {
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], x, y },
      },
    }));
  },

  setWindowSize: (id, w, h) => {
    set((state) => ({
      windows: {
        ...state.windows,
        [id]: { ...state.windows[id], w, h },
      },
    }));
  },

  setSpotlightOpen: (isOpen) => {
    audioManager.playClick();
    set({ isSpotlightOpen: isOpen });
  },
  setLaunchpadOpen: (isOpen) => {
    audioManager.playClick();
    set({ isLaunchpadOpen: isOpen });
  },
  setControlCenterOpen: (isOpen) => {
    audioManager.playClick();
    set({ isControlCenterOpen: isOpen });
  },
  setWidgetCenterOpen: (isOpen) => {
    audioManager.playClick();
    set({ isWidgetCenterOpen: isOpen });
  },
  setNotificationCenterOpen: (isOpen) => {
    audioManager.playClick();
    set({ isNotificationCenterOpen: isOpen });
  },
  setMissionControlOpen: (isOpen) => {
    audioManager.playClick();
    set({ isMissionControlOpen: isOpen });
  },
  setLocked: (isLocked) => {
    audioManager.playClick();
    set({ isLocked });
  },
  addRecentItem: (id) => {
    set((state) => {
      const filtered = state.recentItems.filter((item) => item !== id);
      return { recentItems: [id, ...filtered].slice(0, 5) };
    });
  },

  // Pomodoro Actions
  startPomodoro: () => set({ pomodoroIsRunning: true }),
  pausePomodoro: () => set({ pomodoroIsRunning: false }),
  resetPomodoro: () => {
    const { preferences, pomodoroType } = get();
    const durationMins = pomodoroType === 'work' ? preferences.pomodoroWorkDuration : preferences.pomodoroBreakDuration;
    set({
      pomodoroIsRunning: false,
      pomodoroTimeRemaining: durationMins * 60,
      pomodoroTriggerReset: Date.now(),
    });
  },
  tickPomodoro: () => {
    const { pomodoroTimeRemaining, pomodoroIsRunning, pomodoroType, preferences } = get();
    if (!pomodoroIsRunning) return;

    if (pomodoroTimeRemaining <= 1) {
      // Transition session
      const nextType = pomodoroType === 'work' ? 'break' : 'work';
      const durationMins = nextType === 'work' ? preferences.pomodoroWorkDuration : preferences.pomodoroBreakDuration;
      
      // Visual feedback trigger can be a desktop notification simulated
      set({
        pomodoroType: nextType,
        pomodoroTimeRemaining: durationMins * 60,
        pomodoroIsRunning: false, // Wait for user to trigger next
      });

      const isWorkEnding = pomodoroType === 'work';
      get().addNotification({
        title: isWorkEnding ? '🍅 Focus Session Complete!' : '🌸 Break Completed!',
        content: isWorkEnding
          ? 'Legendary focus! Transitioning into a Break session. Take 5 minutes to restore.'
          : 'Break session finished. Let\'s step back into deep workflow!',
        type: 'timer',
      });
    } else {
      set({ pomodoroTimeRemaining: pomodoroTimeRemaining - 1 });
    }
  },

  // Dock customization and persistence
  setDockApps: (apps) => {
    set({ dockApps: apps });
    get().saveStateToServer();
  },

  setWidgetLayouts: (layouts) => {
    set({ widgetLayouts: layouts });
    get().saveStateToServer();
  },

  fetchSystemStats: async () => {
    try {
      const res = await fetch('/api/system-stats');
      if (res.ok) {
        const data = await res.json();
        set({
          systemMetrics: data.metrics,
          processes: data.processes,
        });
      }
      
      // Also poll other hardware properties background-style
      get().fetchWifiStatus();
      get().fetchBatteryStatus();
      get().fetchAudioSettings();
    } catch (err) {
      console.warn('Error polling system monitoring stats', err);
    }
  },

  fetchUserProfile: async () => {
    try {
      const res = await fetch('/api/user-profile');
      if (res.ok) {
        const data = await res.json();
        set({ userProfile: data });
      }
    } catch (e) {
      console.warn('Error fetching user profile', e);
    }
  },

  fetchWifiStatus: async () => {
    try {
      const res = await fetch('/api/network/wifi');
      if (res.ok) {
        const data = await res.json();
        set({ wifiStatus: data });
      }
    } catch (e) {
      console.warn('Error fetching wifi status', e);
    }
  },

  fetchBatteryStatus: async () => {
    try {
      const res = await fetch('/api/system-battery');
      if (res.ok) {
        const data = await res.json();
        set({ batteryStatus: data });
      }
    } catch (e) {
      console.warn('Error fetching battery status', e);
    }
  },

  fetchAudioSettings: async () => {
    try {
      const res = await fetch('/api/system-audio');
      if (res.ok) {
        const data = await res.json();
        set({ audioSettings: data });
      }
    } catch (e) {
      console.warn('Error fetching audio settings', e);
    }
  },

  setAudioSettings: async (settings) => {
    try {
      const res = await fetch('/api/system-audio/set', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        const data = await res.json();
        set({ audioSettings: data.audioSettings });
        if (settings.volume !== undefined) {
          set(state => ({ preferences: { ...state.preferences, volume: settings.volume! } }));
        }
        if (settings.muted !== undefined) {
          set(state => ({ preferences: { ...state.preferences, isVolumeMuted: settings.muted! } }));
        }
      }
    } catch (e) {
      console.warn('Error setting audio settings', e);
    }
  },

  addNotification: (notification) => {
    audioManager.playDismiss();
    const id = 'notif_' + Math.random().toString(36).substring(2, 9);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newNotif: AppNotification = {
      ...notification,
      id,
      timestamp,
      isRead: false,
    };
    set((state) => {
      // Keep up to 20 notifications active in history
      const updated = [newNotif, ...state.notifications].slice(0, 20);
      return { notifications: updated };
    });
  },

  dismissNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotifications: () => {
    set({ notifications: [] });
  },

  discoverHostApps: async () => {
    try {
      const res = await fetch('/api/apps/discover');
      if (res.ok) {
        const data = await res.json();
        const state = get();
        const currentDockApps = [...state.dockApps];
        let mergedCount = 0;

        data.apps.forEach((app: any) => {
          const existsInDock = currentDockApps.some(da => da.id === app.id || da.name.toLowerCase() === app.name.toLowerCase());
          if (app.existsOnHost && !existsInDock) {
            currentDockApps.push({
              id: app.id,
              name: app.name,
              icon: app.icon,
              isOpen: false,
              isPinned: true,
              category: app.category,
              isDiscovered: true,
              launchPath: app.launchPath
            } as any);
            mergedCount++;
          }
        });

        if (mergedCount > 0) {
          set({ dockApps: currentDockApps });
          state.saveStateToServer();
          state.addNotification({
            title: ' System Discovery',
            content: `Discovered and indexed ${mergedCount} local host application${mergedCount > 1 ? 's' : ''} in the Launchpad and Dock!`,
            type: 'system'
          });
        }
      }
    } catch (err) {
      console.warn('Failed to discover host apps', err);
    }
  },

  launchHostApp: async (appId: string, launchPath?: string) => {
    try {
      const res = await fetch('/api/apps/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId, launchPath }),
      });
      if (res.ok) {
        const data = await res.json();
        const state = get();
        if (data.launchedOnHost) {
          state.addNotification({
            title: '🚀 App Launched Natively',
            content: `The actual program was successfully started on your local Windows system. Check your process bar!`,
            type: 'system'
          });
        } else {
          // Fallback to in-app simulation
          let simWinId = 'browser';
          if (appId === 'da-code') simWinId = 'vscode';
          if (appId === 'da-spotify') simWinId = 'browser';
          state.openWindow(simWinId);
          state.addNotification({
            title: '🖥 App Launched (Simulated)',
            content: `The host process is in Cloud Mode. Booted an interactive nested layout inside Macify OS!`,
            type: 'system'
          });
        }
      }
    } catch (err) {
      console.warn('Failed to launch host app', err);
    }
  }
}));
