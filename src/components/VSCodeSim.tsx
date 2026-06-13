/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { 
  Code, FileCode, Folder, Play, CheckCircle2, Plus, Trash2, 
  Save, AlertCircle, RefreshCw, Terminal
} from 'lucide-react';

interface CodeFile {
  name: string;
  type: string;
  content: string;
}

export default function VSCodeSim() {
  const { preferences } = useMacifyStore();
  const [activeFileName, setActiveFileName] = useState('server.ts');
  const [isCompiling, setIsCompiling] = useState(false);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFilePrompt, setShowNewFilePrompt] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Virtual Project File System
  const [projectFiles, setProjectFiles] = useState<Record<string, CodeFile>>({
    'server.ts': {
      name: 'server.ts',
      type: 'typescript',
      content: `import express from 'express';\nimport fs from 'fs';\nimport path from 'path';\n\nconst app = express();\nconst PORT = 3000;\n\n// SQLite database configuration loader\nconst dbFile = path.resolve('sqlite_sim.db');\nconsole.log(\`Connected successfully to: \${dbFile}\`);\n\napp.get('/api/state', (req, res) => {\n  res.json({ status: "alive", activeTheme: "${preferences.theme}" });\n});\n\napp.listen(PORT, () => {\n  console.log(\`Macify server running on port: \${PORT}\`);\n});`
    },
    'package.json': {
      name: 'package.json',
      type: 'json',
      content: `{\n  "name": "macify-os-desktop",\n  "version": "1.4.2",\n  "type": "module",\n  "dependencies": {\n    "express": "^4.19.2",\n    "react": "^18.3.1",\n    "zustand": "^4.5.2"\n  }\n}`
    },
    'App.tsx': {
      name: 'App.tsx',
      type: 'typescript',
      content: `export default function App() {\n  return (\n    <div className="flex h-screen bg-zinc-950 text-white font-sans">\n      <DesktopOverlay />\n      <MacifyDock />\n    </div>\n  );\n}`
    },
    'styles.css': {
      name: 'styles.css',
      type: 'css',
      content: `@import "tailwindcss";\n\nbody {\n  margin: 0;\n  font-family: 'Inter', sans-serif;\n  background-color: #0c0c0e;\n}`
    }
  });

  const [textareaVal, setTextareaVal] = useState(projectFiles['server.ts'].content);

  // Sync editor when active file changes
  useEffect(() => {
    if (projectFiles[activeFileName]) {
      setTextareaVal(projectFiles[activeFileName].content);
      setSaveStatus('idle');
    }
  }, [activeFileName, projectFiles]);

  const handleSelectFile = (name: string) => {
    // Auto-save current file content first
    setProjectFiles(prev => ({
      ...prev,
      [activeFileName]: {
        ...prev[activeFileName],
        content: textareaVal
      }
    }));
    setActiveFileName(name);
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newFileName.trim();
    if (!cleanName) return;

    if (projectFiles[cleanName]) {
      alert("A file with that name already exists in project explorer.");
      return;
    }

    // Work out dynamic extension/type description
    let type = 'plaintext';
    if (cleanName.endsWith('.ts') || cleanName.endsWith('.tsx')) type = 'typescript';
    else if (cleanName.endsWith('.json')) type = 'json';
    else if (cleanName.endsWith('.css')) type = 'css';
    else if (cleanName.endsWith('.html')) type = 'html';

    const newFileObj: CodeFile = {
      name: cleanName,
      type,
      content: `// Source for: ${cleanName}\n// Authored in Macify VS Code Simulator\n`
    };

    setProjectFiles(prev => ({
      ...prev,
      [cleanName]: newFileObj
    }));
    setActiveFileName(cleanName);
    setNewFileName('');
    setShowNewFilePrompt(false);
  };

  const handleDeleteFile = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (Object.keys(projectFiles).length === 1) {
      alert("Project must contain at least one file!");
      return;
    }
    const filteredFiles = { ...projectFiles };
    delete filteredFiles[name];
    setProjectFiles(filteredFiles);

    if (activeFileName === name) {
      const remainingName = Object.keys(filteredFiles)[0];
      setActiveFileName(remainingName);
    }
  };

  const handleSaveFile = () => {
    setSaveStatus('saving');
    // Store content block
    setProjectFiles(prev => ({
      ...prev,
      [activeFileName]: {
        ...prev[activeFileName],
        content: textareaVal
      }
    }));

    setTimeout(() => {
      setSaveStatus('saved');
    }, 400);
  };

  const handleMockBuild = () => {
    setIsCompiling(true);
    setBuildLogs([
      '[Build] Booting compilers...',
      '[Build] Resolving localized dependencies (Express, Zustand)...',
      `[Build] Formatting sources tree... (${Object.keys(projectFiles).length} files)`,
      `[Build] Building source stream of: "${activeFileName}"...`
    ]);

    setTimeout(() => {
      setBuildLogs(prev => [
        ...prev,
        '[Compiler] Executing syntax tree validation...',
        '[Compiler] esbuild bundling targets outputs -> /dist/bundle.js',
        '[Compiler] Injecting system preferences schema (Theme: ' + preferences.theme.toUpperCase() + ')'
      ]);
    }, 1100);

    setTimeout(() => {
      setBuildLogs(prev => [
        ...prev,
        '✓ Combined production package compiles.',
        '✓ Host is active on port: 3000.'
      ]);
      setIsCompiling(false);
    }, 2400);
  };

  return (
    <div className="flex h-full text-zinc-300 font-mono text-xs select-none">
      
      {/* SIDEBAR FILE NAVIGATOR */}
      <div className="w-52 bg-[#141416]/95 border-r border-white/5 flex flex-col justify-between p-3 flex-shrink-0 select-none">
        <div className="space-y-4">
          
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center space-x-1.5">
              <Folder className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[10px] font-black tracking-wider text-zinc-400 uppercase">EXPLORER</span>
            </div>
            
            <button
              onClick={() => setShowNewFilePrompt(true)}
              className="p-1 hover:bg-white/10 rounded text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="New File"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* New File Inline Form Card */}
          {showNewFilePrompt && (
            <form onSubmit={handleCreateFile} className="p-2 bg-zinc-950/80 border border-indigo-500/15 rounded-lg space-y-2">
              <div className="text-[9.5px] uppercase font-bold text-indigo-400">Add New file</div>
              <input
                type="text"
                autoFocus
                placeholder="e.g. main.tsx"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="w-full bg-zinc-900 border border-white/5 px-2 py-1 text-xs rounded text-white font-mono outline-none focus:border-indigo-500/50"
              />
              <div className="flex justify-end space-x-1.5 pt-1 select-none">
                <button
                  type="button"
                  onClick={() => setShowNewFilePrompt(false)}
                  className="px-2 py-0.5 bg-white/5 hover:bg-white/10 rounded text-[9px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[9px] font-bold"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {/* PROJECT FILE LIST */}
          <div className="space-y-1 max-h-56 overflow-y-auto scrollbar-thin">
            {Object.keys(projectFiles).map((fileName) => {
              const file = projectFiles[fileName];
              const isActive = activeFileName === fileName;
              return (
                <div
                  key={fileName}
                  onClick={() => handleSelectFile(fileName)}
                  className={`group flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
                    isActive 
                      ? 'bg-indigo-600/20 border border-indigo-500/20 text-white' 
                      : 'hover:bg-white/5 text-zinc-400'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate pr-2.5">
                    <FileCode className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`} />
                    <span className="truncate">{fileName}</span>
                  </div>
                  
                  <button
                    onClick={(e) => handleDeleteFile(fileName, e)}
                    className="p-0.5 hover:text-rose-400/80 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete File"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-zinc-550 hover:text-rose-450" />
                  </button>
                </div>
              );
            })}
          </div>

        </div>

        {/* Sync Info footer */}
        <div className="bg-[#121214] p-2.5 rounded-xl border border-white/3 text-[9px] text-zinc-550 leading-relaxed italic">
          Files save inside memory dictionary buffer. Compile runs live compiler simulator.
        </div>

      </div>

      {/* EDITOR CORE CONTROLLER */}
      <div className="flex-grow flex flex-col min-w-0 bg-[#0e0e11]">
        
        {/* Editor Tab bar header */}
        <div className="h-11 border-b border-white/5 bg-[#141416]/80 flex items-center justify-between px-4 select-none flex-shrink-0">
          <div className="flex items-center space-x-2.5 font-bold text-zinc-200">
            <Code className="w-4 h-4 text-indigo-405" />
            <span className="text-zinc-200">{activeFileName}</span>
            <span className="text-[10px] bg-white/5 text-zinc-555 px-1.5 py-0.5 rounded uppercase font-bold text-[9px]">
              {projectFiles[activeFileName]?.type || 'code'}
            </span>
          </div>

          <div className="flex items-center space-x-2 select-none">
            {/* Status light */}
            <span className="text-[10px] text-zinc-500 mr-1.5 flex items-center">
              {saveStatus === 'saving' && <span className="text-amber-400 animate-pulse font-bold flex items-center"><RefreshCw className="w-3 h-3 animate-spin mr-1" /> saving...</span>}
              {saveStatus === 'saved' && <span className="text-emerald-400 font-bold flex items-center">✓ Saved</span>}
              {saveStatus === 'idle' && <span className="opacity-40">✓ Sync Up-to-date</span>}
            </span>

            {/* Save file */}
            <button
              onClick={handleSaveFile}
              className="px-3 py-1 bg-zinc-800 hover:bg-zinc-750 text-white rounded-lg flex items-center space-x-1.5 transition-all text-[10.5px] border border-white/10"
              title="Save File Content"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>

            {/* Compile button */}
            <button
              onClick={handleMockBuild}
              disabled={isCompiling}
              className={`px-3.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg flex items-center space-x-1.5 cursor-pointer shadow-md transition-all ${
                isCompiling ? 'opacity-40' : ''
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isCompiling ? 'Building...' : 'Build'}</span>
            </button>
          </div>
        </div>

        {/* CODE TEXTAREA */}
        <div className="flex-grow relative flex min-h-0 bg-[#0c0c0f]">
          <textarea
            value={textareaVal}
            onChange={(e) => {
              setTextareaVal(e.target.value);
              setSaveStatus('idle');
            }}
            onKeyDown={(e) => {
              // Supports Ctrl+S / Cmd+S saving manually
              if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                handleSaveFile();
              }
            }}
            className="flex-1 p-4 bg-transparent border-none outline-none font-mono text-[11.5px] text-[#cca7ff] placeholder-white/10 resize-none leading-relaxed h-full overflow-y-auto select-text scrollbar-thin scrollbar-thumb-white/5"
            spellCheck={false}
          />
        </div>

        {/* LOG TERMINAL FOR COMPILER PROGRESS */}
        {buildLogs.length > 0 && (
          <div className="h-36 border-t border-white/5 bg-black flex flex-col p-3 select-text flex-shrink-0">
            <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-1.5 select-none">
              <div className="flex items-center space-x-2 text-[9.5px] font-black text-cyan-400 uppercase">
                <Terminal className="w-3.5 h-3.5" />
                <span>VS Code Build Output Console</span>
              </div>
              <button 
                onClick={() => setBuildLogs([])}
                className="text-[9px] text-zinc-500 hover:text-white"
              >
                Clear
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 font-mono text-[10.5px] text-zinc-400 select-text leading-relaxed">
              {buildLogs.map((log, idx) => (
                <p key={idx} className={log.startsWith('✓') ? 'text-emerald-400' : ''}>{log}</p>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
