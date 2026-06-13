/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { Search, Monitor, Terminal, FileText, Cpu, Settings, Calculator, HelpCircle, ArrowRight } from 'lucide-react';
import { THEMES } from '../utils/themeData';

interface SearchResultItem {
  id: string;
  title: string;
  description: string;
  category: 'applications' | 'files' | 'settings' | 'calculator';
  action: () => void;
  icon: React.ReactNode;
}

export default function Spotlight() {
  const {
    isSpotlightOpen,
    setSpotlightOpen,
    openWindow,
    updatePreferences,
    preferences,
    addTask,
    dockApps,
    launchHostApp
  } = useMacifyStore();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [workspaceFiles, setWorkspaceFiles] = useState<any[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Automatically fetch root files once Spotlight mounts / opens
  useEffect(() => {
    if (isSpotlightOpen) {
      fetch('/api/files/list')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setWorkspaceFiles(data);
          }
        })
        .catch((err) => console.error('Error fetching spotlight files:', err));
    }
  }, [isSpotlightOpen]);

  // Toggle Spotlight with hotkey: CTRL + SPACE or CTRL + SHIFT + P (Command Palette)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        setSpotlightOpen(!isSpotlightOpen);
        setQuery('');
        setSelectedIndex(0);
      } else if (e.ctrlKey && e.shiftKey && e.code === 'KeyP') {
        e.preventDefault();
        setSpotlightOpen(true);
        setQuery('>');
        setSelectedIndex(0);
      } else if (e.key === 'Escape' && isSpotlightOpen) {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSpotlightOpen, setSpotlightOpen]);

  const activeTheme = THEMES[preferences.theme] || THEMES.aurora;

  // Scroll active item into view
  useEffect(() => {
    if (isSpotlightOpen) {
      const activeEl = document.getElementById(`spotlight-item-${selectedIndex}`);
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [selectedIndex, isSpotlightOpen]);

  // Handle focus when panel opens
  useEffect(() => {
    if (isSpotlightOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isSpotlightOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSpotlightOpen(false);
      }
    };
    if (isSpotlightOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSpotlightOpen, setSpotlightOpen]);

  // List of search index items
  const getSearchIndex = (): SearchResultItem[] => {
    const items: SearchResultItem[] = [
      // Applications
      {
        id: 'app-explorer',
        title: 'File Explorer',
        description: 'Browse workspace folders and local file system structures',
        category: 'applications',
        icon: <Monitor className="w-4 h-4 text-amber-400" />,
        action: () => openWindow('explorer'),
      },
      {
        id: 'app-browser',
        title: 'DeoBrowser',
        description: 'Internet web browser with simulated search grounding',
        category: 'applications',
        icon: <Monitor className="w-4 h-4 text-blue-400" />,
        action: () => openWindow('browser'),
      },
      {
        id: 'app-terminal',
        title: 'Terminal Console',
        description: 'Execute shell commands, compile and test applications',
        category: 'applications',
        icon: <Terminal className="w-4 h-4 text-emerald-400" />,
        action: () => openWindow('terminal'),
      },
      {
        id: 'app-vscode',
        title: 'VS Code Editor',
        description: 'Modern development IDE with TypeScript compiler configuration',
        category: 'applications',
        icon: <Terminal className="w-4 h-4 text-cyan-400" />,
        action: () => openWindow('vscode'),
      },
      {
        id: 'app-sysmonitor',
        title: 'System Load Monitor',
        description: 'Track CPU cores, RAM load, dynamic networks and processes',
        category: 'applications',
        icon: <Cpu className="w-4 h-4 text-rose-400" />,
        action: () => openWindow('sysmonitor'),
      },
      {
        id: 'app-settings',
        title: 'Macify Settings Center',
        description: 'Customize dock height, layouts, workspace modes, and themes',
        category: 'applications',
        icon: <Settings className="w-4 h-4 text-slate-400" />,
        action: () => openWindow('settings'),
      },
      {
        id: 'app-notes',
        title: 'Notes Companion',
        description: 'Interactive offline rich text notepad editor',
        category: 'applications',
        icon: <FileText className="w-4 h-4 text-indigo-400" />,
        action: () => openWindow('notes'),
      },

      // Discovered Native Applications (e.g. VS Code, Steam, Spotify, Discord, Chrome, Edge)
      ...dockApps.map((da) => ({
        id: `dockapp-${da.id}`,
        title: da.name,
        description: `Launch native program: ${da.name}`,
        category: 'applications' as const,
        icon: <Monitor className="w-4 h-4 text-pink-400 font-bold" />,
        action: () => launchHostApp(da.id),
      })),

      // Real Workspace Files & Folders
      ...workspaceFiles.map((file) => ({
        id: `file-${file.path || file.name}`,
        title: file.name,
        description: `Locate ${file.type || (file.isDirectory ? 'directory' : 'file')}: ${file.path || file.name}`,
        category: 'files' as const,
        icon: file.isDirectory ? <Monitor className="w-3.5 h-3.5 text-amber-500" /> : <FileText className="w-3.5 h-3.5 text-indigo-400" />,
        action: () => openWindow('explorer'),
      })),

      // Functional Quick toggles
      {
        id: 'set-focus',
        title: 'Toggle Focus Mode',
        description: preferences.isFocusModeActive ? 'Deactivate Pomodoro tracking' : 'Hide notifications and widgets',
        category: 'settings',
        icon: <Settings className="w-4 h-4 text-rose-500" />,
        action: () => updatePreferences({ isFocusModeActive: !preferences.isFocusModeActive }),
      },
      {
        id: 'set-dark',
        title: 'Toggle Dark / Light Theme Mode',
        description: `Switch aesthetics to ${preferences.isDarkMode ? 'Frosted Light' : 'Transparent Deep Dark'} layout`,
        category: 'settings',
        icon: <Settings className="w-4 h-4 text-yellow-400" />,
        action: () => updatePreferences({ isDarkMode: !preferences.isDarkMode }),
      },
    ];

    // Math Evaluation Check
    const cleanMathQuery = query.trim();
    if (/^[0-9+\-*/().\s]+$/.test(cleanMathQuery) && /[0-9]/.test(cleanMathQuery)) {
      try {
        // Safe evaluation function approach
        const mathFn = new Function(`return (${cleanMathQuery})`);
        const result = parseFloat(mathFn().toFixed(4));
        if (!isNaN(result)) {
          items.unshift({
            id: 'calc-result',
            title: `= ${result}`,
            description: `Calculator output for: "${cleanMathQuery}"`,
            category: 'calculator',
            icon: <Calculator className="w-4 h-4 text-amber-500 animate-bounce" />,
            action: () => {
              navigator.clipboard?.writeText(String(result));
              setSpotlightOpen(false);
            },
          });
        }
      } catch (err) {
        // Syntax math error, ignore silently
      }
    }

    // Default: Add quick command to append query as task!
    if (query.trim() && !items.some(item => item.id === 'calc-result')) {
      items.unshift({
        id: 'quick-add-task',
        title: `Add Task: "${query}"`,
        description: 'Append this query directly into your active checklist',
        category: 'settings',
        icon: <ArrowRight className="w-4 h-4 text-emerald-400" />,
        action: () => {
          addTask(query);
          setQuery('');
        },
      });
    }

    return items;
  };

  // Filter outputs
  const filteredResults = getSearchIndex().filter((item) => {
    if (item.id === 'calc-result' || item.id === 'quick-add-task') return true;
    const cleanQuery = query.startsWith('>') ? query.slice(1).trim() : query;
    if (!cleanQuery) return item.category === 'settings' || item.category === 'applications';
    return (
      item.title.toLowerCase().includes(cleanQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(cleanQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(cleanQuery.toLowerCase())
    );
  });

  // Keyboard navigation listeners
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!filteredResults.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredResults.length) % filteredResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filteredResults[selectedIndex]?.action();
      setSpotlightOpen(false);
    }
  };

  if (!isSpotlightOpen) return null;

  return (
    <div className="fixed inset-0 bg-transparent z-[999] flex items-start justify-center pt-[15vh] px-4 pointer-events-none">
      {/* Search Bar Container */}
      <div
        ref={containerRef}
        onKeyDown={handleKeyDown}
        className="w-full max-w-[560px] rounded-2xl bg-zinc-950/75 backdrop-blur-3xl border border-white/10 shadow-2xl p-2 flex flex-col pointer-events-auto select-none overflow-hidden"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.9)',
        }}
      >
        {/* Search Input Area */}
        <div className="flex items-center space-x-3 px-3.5 py-3 border-b border-white/10">
          <Search className="w-5 h-5 text-indigo-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search applications, files, or evaluate mathematics (⌘Space)..."
            className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-white/40 font-medium font-sans"
          />
          <div className="text-[10px] text-zinc-500 font-extrabold uppercase bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">
            ESC
          </div>
        </div>

        {/* Results Stream */}
        <div className="max-h-[340px] overflow-y-auto p-1.5 space-y-1 scrollbar-thin scrollbar-thumb-white/10">
          {filteredResults.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <div
                key={item.id}
                id={`spotlight-item-${idx}`}
                onClick={() => {
                  item.action();
                  setSpotlightOpen(false);
                }}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex items-center justify-between p-2.5 rounded-xl transition-all duration-150 cursor-pointer ${
                  isSelected 
                    ? 'shadow-lg border scale-[1.01]' 
                    : 'bg-transparent border border-transparent'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: activeTheme.name === 'frost' 
                          ? 'rgba(2, 132, 199, 0.15)' 
                          : `${activeTheme.accentColor}35`,
                        borderColor: activeTheme.accentColor,
                        boxShadow: `0 4px 12px ${activeTheme.glowColor}`,
                      }
                    : {}
                }
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div 
                    className="p-2 rounded-lg transition-all"
                    style={{
                      backgroundColor: isSelected ? activeTheme.accentColor : 'rgba(255, 255, 255, 0.05)',
                      color: isSelected ? '#ffffff' : 'inherit'
                    }}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                    <p className={`text-[10.5px] truncate mt-0.5 ${
                      isSelected ? 'text-white/70' : 'text-white/50'
                    }`}>{item.description}</p>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <span className="text-[8.5px] font-extrabold tracking-widest text-[#FFF] uppercase opacity-40 bg-white/5 border border-white/5 px-2 py-0.5 rounded">
                    {item.category}
                  </span>
                  {isSelected && (
                    <span 
                      className="text-[10px] font-extrabold transition-colors animate-pulse"
                      style={{ color: activeTheme.accentColor }}
                    >
                      ⏎
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {filteredResults.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-zinc-500 text-center">
              <HelpCircle className="w-8 h-8 text-zinc-600 mb-2" />
              <p className="text-xs font-semibold">No indexing files or apps found</p>
              <p className="text-[10px] opacity-60">Try searching "VS Code", "Terminal" or math equations like "24 * 7"</p>
            </div>
          )}
        </div>

        {/* Bottom Help Tips */}
        <div className="px-4 py-2 border-t border-white/5 bg-white/2 flex items-center justify-between text-[9.5px] text-zinc-500 select-none">
          <span>Use <b>↑ ↓</b> keys to scroll, <b>Enter</b> to active shell</span>
          <span>Macify Spotlight Engine v2.4</span>
        </div>
      </div>
    </div>
  );
}
