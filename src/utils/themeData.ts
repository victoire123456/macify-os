/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ThemeConfig, ThemeName } from '../types';

export const THEMES: Record<ThemeName, ThemeConfig> = {
  aurora: {
    name: 'aurora',
    label: 'Aurora Green-Purple',
    wallpaper: 'https://images.unsplash.com/photo-1540317585644-e2d7797e59c0?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#10b981',
    bgGradient: 'from-emerald-950/40 via-zinc-950/40 to-indigo-950/40',
    blurIntensity: 'backdrop-blur-2xl',
    glowColor: 'rgba(16,185,129,0.3)',
    glassStyle: 'bg-emerald-950/20 border-emerald-500/20 text-white',
  },
  midnight: {
    name: 'midnight',
    label: 'Midnight Charcoal',
    wallpaper: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#3b82f6',
    bgGradient: 'from-neutral-900/50 via-zinc-950/50 to-stone-900/50',
    blurIntensity: 'backdrop-blur-3xl',
    glowColor: 'rgba(59,130,246,0.3)',
    glassStyle: 'bg-zinc-950/30 border-blue-500/25 text-white',
  },
  ocean: {
    name: 'ocean',
    label: 'Ocean Blue-Teal',
    wallpaper: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#06b6d4',
    bgGradient: 'from-cyan-950/40 via-zinc-950/40 to-blue-950/40',
    blurIntensity: 'backdrop-blur-xl',
    glowColor: 'rgba(6,182,212,0.3)',
    glassStyle: 'bg-cyan-950/20 border-cyan-500/20 text-white',
  },
  sunset: {
    name: 'sunset',
    label: 'Sunset Pink-Volt',
    wallpaper: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#d946ef',
    bgGradient: 'from-purple-950/40 via-zinc-950/40 to-pink-950/40',
    blurIntensity: 'backdrop-blur-2xl',
    glowColor: 'rgba(217,70,239,0.3)',
    glassStyle: 'bg-pink-950/20 border-pink-500/20 text-white',
  },
  neon: {
    name: 'neon',
    label: 'Cyberpunk Neon Red',
    wallpaper: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#f43f5e',
    bgGradient: 'from-fuchsia-950/40 via-neutral-950/40 to-rose-950/40',
    blurIntensity: 'backdrop-blur-3xl',
    glowColor: 'rgba(244,63,94,0.35)',
    glassStyle: 'bg-fuchsia-950/15 border-rose-500/20 text-white',
  },
  frost: {
    name: 'frost',
    label: 'Polar Ice Frosted',
    wallpaper: 'https://images.unsplash.com/photo-1485594050903-8e8ee7b071a8?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#0284c7',
    bgGradient: 'from-sky-100/30 via-slate-50/20 to-indigo-100/30',
    blurIntensity: 'backdrop-blur-3xl',
    glowColor: 'rgba(2,132,199,0.1)',
    glassStyle: 'bg-white/60 border-white/40 shadow-xl shadow-slate-200/40 text-slate-800',
  },
  vibrant: {
    name: 'vibrant',
    label: 'Vibrant Palette',
    wallpaper: 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1920&auto=format&fit=crop',
    accentColor: '#3b82f6',
    bgGradient: 'from-[#1a1a2e] via-[#16213e] to-[#0f3460]',
    blurIntensity: 'backdrop-blur-xl',
    glowColor: 'rgba(59,130,246,0.4)',
    glassStyle: 'bg-white/10 border-white/20 text-white',
  }
};
