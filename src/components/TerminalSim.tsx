/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { ThemeName } from '../types';
import { Terminal, Plus, X, Folder, FileText } from 'lucide-react';

interface TerminalTab {
  id: string;
  title: string;
  currentDir: string; // e.g. "MacifyOS" or "MacifyOS/src"
  logs: string[];
  commandHistory: string[];
}

export default function TerminalSim() {
  const { preferences, updatePreferences, notes } = useMacifyStore();
  
  // Terminal tabs tracker
  const [tabs, setTabs] = useState<TerminalTab[]>([
    {
      id: 'term-1',
      title: 'bash #1',
      currentDir: 'MacifyOS',
      logs: [
        'Macify OS Shell v1.5.0 (X64 CLI Core)',
        'Type "help" to view high tier console terminal controls.',
        'Supports standard "ls", "cat", "cd", "mkdir" memory traversal files.',
        ''
      ],
      commandHistory: []
    }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('term-1');
  const [currentCommand, setCurrentCommand] = useState('');
  
  // Track pointer for arrow terminal navigation
  const [historyPointer, setHistoryPointer] = useState<number>(-1);

  const bottomRef = useRef<HTMLDivElement>(null);
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  // Auto-scroll on logs addition
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setHistoryPointer(-1);
  }, [activeTab.logs, activeTabId]);

  // Sync core input focus when tab changes
  useEffect(() => {
    document.getElementById(`terminal-input-${activeTabId}`)?.focus();
  }, [activeTabId]);

  // Memory virtual filesystem mapping
  const fileSystem: Record<string, { files: string[], folders: string[] }> = {
    'MacifyOS': {
      files: ['package.json', 'server.ts', 'db.json', '.env.example'],
      folders: ['src', 'widgets', 'assets']
    },
    'MacifyOS/src': {
      files: ['App.tsx', 'main.tsx', 'types.ts'],
      folders: ['store', 'components']
    },
    'MacifyOS/src/store': {
      files: ['macifyStore.ts'],
      folders: []
    },
    'MacifyOS/src/components': {
      files: ['Dock.tsx', 'Spotlight.tsx', 'Launchpad.tsx', 'WindowFrame.tsx', 'BrowserSim.tsx'],
      folders: []
    },
    'MacifyOS/widgets': {
      files: ['ClockWidget.tsx', 'TodoWidget.tsx', 'SystemStats.tsx'],
      folders: []
    },
    'MacifyOS/assets': {
      files: ['wallpaper_aurora.png', 'wallpaper_midnight.png'],
      folders: []
    }
  };

  const getSubFoldersAndFiles = (path: string) => {
    return fileSystem[path] || { files: [], folders: [] };
  };

  // Keyboard Command History Up/Down triggers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const history = activeTab.commandHistory;
    if (history.length === 0) return;

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextPointer = historyPointer === -1 
        ? history.length - 1 
        : Math.max(0, historyPointer - 1);
      
      setHistoryPointer(nextPointer);
      setCurrentCommand(history[nextPointer]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyPointer === -1) return;
      if (historyPointer === history.length - 1) {
        setHistoryPointer(-1);
        setCurrentCommand('');
      } else {
        const nextPointer = historyPointer + 1;
        setHistoryPointer(nextPointer);
        setCurrentCommand(history[nextPointer]);
      }
    }
  };

  const executeCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmdStr = currentCommand.trim();
    if (!cmdStr) return;

    const parts = cmdStr.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    let shellOutput: string[] = [`macify-shell:${activeTab.currentDir.replace('MacifyOS', '~')} usr$ ${cmdStr}`];
    let nextDir = activeTab.currentDir;

    // Command Parser Switch
    switch (cmd) {
      case 'help':
        shellOutput.push(
          'Macify OS CLI Engine Console. Available instructions:',
          '  help               Output instructions menu',
          '  neofetch           Report comprehensive OS system specifications',
          '  clear              Wipe logs buffer lines completely',
          '  ls                 Print files/folders in current path directory',
          '  cd <directory>     Traverse files (e.g. "cd src", "cd ..")',
          '  cat <file>         Print code file content stream onto terminal',
          '  mkdir <name>       Create memory sub-folder template',
          '  tree               Display high levels tree hierarchies',
          '  theme <vibe>       Change theme system (aurora, midnight, ocean, sunset, neon, frost)',
          '  echo <message>     Print text onto stdout',
          '  uptime             Report container node uptime metrics'
        );
        break;

      case 'neofetch':
        shellOutput.push(
          '   _  _     _               OS: MACIFY OS macOSreplica v1.5.0',
          '  | \\/ | __| |___ _ __      Kernel: Node Sandbox / Express SQLite server',
          '  | |\\/| / _` / _ \\ \'_ \\     Theme preset: ' + preferences.theme.toUpperCase(),
          '  |_|  |_\\__,_\\___/ .__/     Shell Architecture: macify-bash terminal',
          '                  |_|        Display resolution: 1920x1080 Full HD',
          '                             Memory footprint: ' + (preferences.isFocusModeActive ? 'Optimized focus Mode' : 'Standard 16.0 GB Swap'),
          '                             Active Paper notes: ' + notes.length
        );
        break;

      case 'clear':
        setTabs(prev => prev.map(t => {
          if (t.id === activeTabId) {
            return { ...t, logs: [] };
          }
          return t;
        }));
        setCurrentCommand('');
        return;

      case 'ls':
        const dirContents = getSubFoldersAndFiles(activeTab.currentDir);
        if (dirContents.folders.length === 0 && dirContents.files.length === 0) {
          shellOutput.push('(empty directory)');
        } else {
          const folderLines = dirContents.folders.map(f => `📁 ${f}/`);
          const fileLines = dirContents.files.map(f => `📄 ${f}`);
          shellOutput.push(...folderLines, ...fileLines);
        }
        break;

      case 'cd':
        const targetDir = arg.trim();
        if (!targetDir || targetDir === '.') {
          // Do nothing
        } else if (targetDir === '..') {
          if (activeTab.currentDir === 'MacifyOS') {
            shellOutput.push('[Warning] Already at roots volume directory.');
          } else {
            const parts = activeTab.currentDir.split('/');
            parts.pop();
            nextDir = parts.join('/');
          }
        } else {
          const currentContents = getSubFoldersAndFiles(activeTab.currentDir);
          if (currentContents.folders.some(f => f.toLowerCase() === targetDir.toLowerCase())) {
            const folderName = currentContents.folders.find(f => f.toLowerCase() === targetDir.toLowerCase());
            nextDir = `${activeTab.currentDir}/${folderName}`;
          } else {
            shellOutput.push(`[Err] path directory "${targetDir}" not found in current namespace.`);
          }
        }
        break;

      case 'cat':
        const fileTarget = arg.trim().toLowerCase();
        if (!fileTarget) {
          shellOutput.push('[Err] Provide target file: cat <file_name>');
        } else {
          const currentContents = getSubFoldersAndFiles(activeTab.currentDir);
          const matchedFile = currentContents.files.find(f => f.toLowerCase() === fileTarget);
          if (matchedFile) {
            // Serve mock contents based on name
            if (matchedFile === 'package.json') {
              shellOutput.push(
                '{',
                '  "name": "macify-os-desktop",',
                '  "version": "1.5.0",',
                '  "dependencies": { "express": "^4.19", "recharts": "^2.12" }',
                '}'
              );
            } else if (matchedFile === 'server.ts') {
              shellOutput.push(
                "import express from 'express';",
                "import sqlite3 from 'sqlite3';",
                "const app = express();",
                "app.listen(3000, () => console.log('Server started'));"
              );
            } else if (matchedFile === 'db.json') {
              shellOutput.push(`{ "preferences": { "theme": "${preferences.theme}" }, "notes_saved": ${notes.length} }`);
            } else {
              shellOutput.push(`// Content of ${matchedFile}`, `// Authored securely on Macify virtual volume disk.`);
            }
          } else {
            shellOutput.push(`[Err] File "${arg}" not found in directory.`);
          }
        }
        break;

      case 'mkdir':
        const folderNameInput = arg.trim();
        if (!folderNameInput) {
          shellOutput.push('[Err] Provide directory layout name.');
        } else {
          // Add back to memory tree
          if (!fileSystem[activeTab.currentDir]) {
            fileSystem[activeTab.currentDir] = { files: [], folders: [] };
          }
          fileSystem[activeTab.currentDir].folders.push(folderNameInput);
          const newPathKey = `${activeTab.currentDir}/${folderNameInput}`;
          fileSystem[newPathKey] = { files: [], folders: [] };
          shellOutput.push(`✓ Successfully created folder subdirectory: "${folderNameInput}"`);
        }
        break;

      case 'tree':
        shellOutput.push(
          'MacifyOS/',
          '├── .env.example',
          '├── package.json',
          '├── server.ts',
          '├── db.json (SQLite schema File)',
          '└── src/',
          '    ├── App.tsx',
          '    ├── types.ts',
          '    ├── main.tsx',
          '    ├── store/',
          '    │   └── macifyStore.ts',
          '    └── components/',
          '        ├── Dock.tsx',
          '        ├── Spotlight.tsx',
          '        ├── Launchpad.tsx',
          '        └── WindowFrame.tsx'
        );
        break;

      case 'theme':
        const targetTheme = arg.toLowerCase() as ThemeName;
        if (['aurora', 'midnight', 'ocean', 'sunset', 'neon', 'frost'].includes(targetTheme)) {
          updatePreferences({ theme: targetTheme });
          shellOutput.push(`[Success] Theme dynamically altered to: ${targetTheme.toUpperCase()}`);
        } else {
          shellOutput.push(`[Err] Theme "${themeNameVal()}" not recognized. Choose aurora, midnight, ocean, sunset, neon, or frost.`);
        }
        break;

      case 'echo':
        shellOutput.push(arg || '(empty pipeline echo)');
        break;

      case 'uptime':
        shellOutput.push('System container thread reports: uptime 12m 42s inside secure Linux Cloud Run environment.');
        break;

      default:
        shellOutput.push(`[Err] command "${cmd}" not recognized. Type "help" to display operational tools list.`);
        break;
    }

    shellOutput.push(''); // add empty space row spacer

    // Update active tab values
    setTabs(prev => prev.map(t => {
      if (t.id === activeTabId) {
        return {
          ...t,
          currentDir: nextDir,
          logs: [...t.logs, ...shellOutput],
          commandHistory: [...t.commandHistory, cmdStr]
        };
      }
      return t;
    }));

    setCurrentCommand('');
  };

  const handleNewTab = () => {
    const nextTabId = 'term-' + Date.now();
    const nextTab: TerminalTab = {
      id: nextTabId,
      title: `bash #${tabs.length + 1}`,
      currentDir: 'MacifyOS',
      logs: [
        `Terminal Tab #${tabs.length + 1} initialized.`,
        'Type "help" to view controls list.',
        ''
      ],
      commandHistory: []
    };
    setTabs(prev => [...prev, nextTab]);
    setActiveTabId(nextTabId);
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const closedIdx = tabs.findIndex(t => t.id === id);
    const nextTabs = tabs.filter(t => t.id !== id);
    setTabs(nextTabs);

    if (activeTabId === id) {
      const fallbackTab = nextTabs[Math.max(0, closedIdx - 1)];
      setActiveTabId(fallbackTab.id);
    }
  };

  const themeNameVal = () => {
    return preferences.theme;
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0d]/95 font-mono text-xs text-emerald-400 select-text overflow-hidden">
      
      {/* TERMINAL HEADER SHEET FOR TABS */}
      <div className="h-10 border-b border-white/5 bg-zinc-950/70 p-2 flex items-center justify-between select-none flex-shrink-0">
        <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none pr-4">
          {tabs.map(t => {
            const isActive = t.id === activeTabId;
            return (
              <div
                key={t.id}
                onClick={() => setActiveTabId(t.id)}
                className={`px-3 py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-all flex items-center space-x-2 truncate min-w-[85px] max-w-[120px] ${
                  isActive 
                    ? 'bg-zinc-800 text-white border border-white/5 shadow' 
                    : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span className="truncate">{t.title}</span>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => handleCloseTab(t.id, e)}
                    className="p-0.5 rounded hover:bg-neutral-750 text-zinc-500 hover:text-white transition-colors"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            onClick={handleNewTab}
            className="p-1 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer"
            id="terminal-new-tab-btn"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Directory header prompt */}
        <span className="text-[10px] text-zinc-550 mr-2 uppercase tracking-wide md:block hidden">
          WorkDir: {activeTab.currentDir}
        </span>
      </div>

      {/* TERMINAL BODY PRINT LOGS */}
      <div 
        onClick={() => {
          document.getElementById(`terminal-input-${activeTabId}`)?.focus();
        }}
        className="flex-1 p-4 flex flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-white/5 min-h-0 select-text"
      >
        <div className="flex-1 space-y-1">
          {activeTab.logs.map((line, idx) => (
            <div key={idx} className="whitespace-pre-wrap select-text leading-relaxed">
              {line}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* PROMPT INPUT LINE */}
        <form onSubmit={executeCommand} className="flex items-center space-x-2 mt-3 select-text border-t border-white/5 pt-2 flex-shrink-0">
          <span className="text-zinc-500 font-extrabold flex-shrink-0 select-none">
            macify-usr@studio:{activeTab.currentDir.replace('MacifyOS', '~')}# 
          </span>
          <input
            id={`terminal-input-${activeTabId}`}
            type="text"
            value={currentCommand}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setCurrentCommand(e.target.value);
              setHistoryPointer(-1); // Reset key pointer
            }}
            className="flex-grow bg-transparent border-none outline-none text-emerald-400 font-mono text-xs select-text"
            autoComplete="off"
            autoFocus
          />
        </form>
      </div>

      {/* System prompt notification */}
      <div className="h-6 bg-zinc-950 text-[9px] text-[#555] flex items-center justify-between px-3.5 select-none border-t border-white/5">
        <span>Terminal Instances Active: {tabs.length}</span>
        <span>Press UP/DOWN to load history commands</span>
      </div>

    </div>
  );
}
