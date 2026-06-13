/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface DockApp {
  id: string;
  name: string;
  icon: string; // Lucide icon string
  url?: string;
  isOpen: boolean; // Running state
  isPinned: boolean;
  category: string;
}

export interface WidgetLayout {
  id: string;
  type: 'clock' | 'calendar' | 'system' | 'notes' | 'tasks' | 'focus';
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ThemeName = 'aurora' | 'midnight' | 'ocean' | 'sunset' | 'neon' | 'frost' | 'vibrant';

export interface ThemeConfig {
  name: ThemeName;
  label: string;
  wallpaper: string;
  accentColor: string; // e.g., 'rgb(99, 102, 241)'
  bgGradient: string;
  blurIntensity: string; // e.g., 'backdrop-blur-md'
  glowColor: string;
  glassStyle: string;
}

export type WorkspaceMode = 'developer' | 'student' | 'gamer' | 'office';

export interface WorkspaceConfig {
  mode: WorkspaceMode;
  label: string;
  dockApps: string[]; // ids of default apps
  widgets: string[]; // types of widgets to show
  shortcut: string;
  tagline: string;
}

export interface UserPreferences {
  theme: ThemeName;
  workspace: WorkspaceMode;
  dockPosition: 'bottom' | 'top' | 'left' | 'right';
  dockMagnification: boolean;
  dockAutohide: boolean;
  isVolumeMuted: boolean;
  volume: number;
  brightness: number;
  isDarkMode: boolean;
  isFocusModeActive: boolean;
  pomodoroWorkDuration: number; // minutes
  pomodoroBreakDuration: number; // minutes
}

export interface ProcessItem {
  id: string;
  name: string;
  cpu: number;
  ram: number; // MB
  status: 'Running' | 'Suspended';
}

export interface SystemStats {
  cpu: number[];
  ram: number[];
  disk: number;
  networkIn: number[];
  networkOut: number[];
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  type: 'system' | 'info' | 'success' | 'alert' | 'timer' | 'snap';
  timestamp: string;
  isRead?: boolean;
}
