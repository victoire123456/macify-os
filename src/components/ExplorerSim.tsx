/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { 
  Folder, FileText, HardDrive, ShieldCheck, ChevronRight, 
  Search, ArrowLeft, Clock, Code, Settings, Plus, FileCode,
  Play, Volume2, Trash2, Edit3, Clipboard, FileUp, Music, Image as ImageIcon, Video, File, HelpCircle
} from 'lucide-react';

interface FileItem {
  name: string;
  path: string;
  size: string;
  type: 'directory' | 'file' | 'image' | 'music' | 'video' | 'document' | 'code' | 'url';
  mtime: number;
  url: string;
}

export default function ExplorerSim() {
  const { notes, openWindow, preferences, addNotification } = useMacifyStore();
  const [activePath, setActivePath] = useState<string>('Desktop');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentRealPath, setCurrentRealPath] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<FileItem | null>(null);
  
  // Media playback state
  const [activeMedia, setActiveMedia] = useState<FileItem | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Drag and drop overlay
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  // Recent files tracking
  const [recentFiles, setRecentFiles] = useState<FileItem[]>([]);

  // Fetch file list
  const loadFolderContents = async (pathQuery: string) => {
    setIsLoading(true);
    setSelectedItem(null);
    try {
      const encoded = encodeURIComponent(pathQuery);
      const res = await fetch(`/api/files/list?path=${encoded}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.items || []);
        setCurrentRealPath(data.currentPath);
      } else {
        console.warn('Failed to resolve file path directory list');
      }
    } catch (err) {
      console.warn('File fetch exception', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFolderContents(activePath);
  }, [activePath]);

  // Folder Click
  const handleFolderClick = (folderName: string) => {
    setActivePath(prev => prev === 'root' ? folderName : `${prev}/${folderName}`);
  };

  const handleGoBackDir = () => {
    if (activePath === 'root' || !activePath.includes('/')) {
      setActivePath('root');
      return;
    }
    const parts = activePath.split('/');
    parts.pop();
    setActivePath(parts.join('/'));
  };

  // Open file (Text reader or stream launcher)
  const handleOpenFile = (file: FileItem) => {
    // Add to recent files
    setRecentFiles(prev => {
      const filtered = prev.filter(f => f.path !== file.path);
      return [file, ...filtered].slice(0, 8);
    });

    if (file.type === 'directory') {
      handleFolderClick(file.name);
      return;
    }

    // Media file launching inside explorer
    if (file.type === 'image' || file.type === 'music' || file.type === 'video') {
      setActiveMedia(file);
      setIsPlaying(true);
      return;
    }

    // VS Code or text reader launches
    if (file.type === 'code' || file.name.endsWith('.json') || file.name.endsWith('.md')) {
      openWindow('vscode');
      addNotification({
        title: '✏️ File Loaded into VS Code',
        content: `File "${file.name}" was successfully loaded into your work compiler memory.`,
        type: 'system'
      });
      return;
    }

    // Standard document launches inside notes
    openWindow('notes');
    addNotification({
      title: '📖 Document Loaded in Notes',
      content: `File "${file.name}" is ready for reading and editing.`,
      type: 'system'
    });
  };

  // Create Folder action
  const handleCreateFolder = async () => {
    const folderName = prompt('Enter name of new folder:', 'New Project Folder');
    if (!folderName) return;

    try {
      const res = await fetch('/api/files/create-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: currentRealPath, name: folderName })
      });
      if (res.ok) {
        addNotification({
          title: '📁 New Folder Created',
          content: `Successfully made folder: "${folderName}" inside ${activePath}.`,
          type: 'system'
        });
        loadFolderContents(currentRealPath);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create File action
  const handleCreateFile = async () => {
    const fileName = prompt('Enter file name with extension:', 'script.py');
    if (!fileName) return;

    try {
      const res = await fetch('/api/files/create-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: currentRealPath, name: fileName, content: '# Implemented virtual sandbox script' })
      });
      if (res.ok) {
        addNotification({
          title: '📝 New File Written',
          content: `Created file: "${fileName}" in workspace path directory.`,
          type: 'system'
        });
        loadFolderContents(currentRealPath);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Rename action
  const handleRename = async () => {
    if (!selectedItem) return;
    const newName = prompt(`Rename "${selectedItem.name}" to:`, selectedItem.name);
    if (!newName || newName === selectedItem.name) return;

    try {
      const res = await fetch('/api/files/rename', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedItem.path, newName })
      });
      if (res.ok) {
        addNotification({
          title: '🔄 File Renamed',
          content: `Renamed item to "${newName}" successfully.`,
          type: 'system'
        });
        loadFolderContents(currentRealPath);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Action
  const handleDelete = async () => {
    if (!selectedItem) return;
    const confirmDel = confirm(`Are you sure you want to permanently delete "${selectedItem.name}"?`);
    if (!confirmDel) return;

    try {
      const res = await fetch('/api/files/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedItem.path })
      });
      if (res.ok) {
        addNotification({
          title: '🗑 File Cleared',
          content: `Successfully deleted selected node item.`,
          type: 'system'
        });
        loadFolderContents(currentRealPath);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Copy-Paste Clipboard support
  const handleClipboardAction = async (action: 'copy' | 'cut') => {
    if (!selectedItem) return;
    try {
      const res = await fetch(`/api/files/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: selectedItem.path })
      });
      if (res.ok) {
        addNotification({
          title: action === 'copy' ? '📋 Copied to Clipboard' : '✂️ Cut to Clipboard',
          content: `Stashed "${selectedItem.name}" in host buffer. Navigate to target folder to Paste!`,
          type: 'system'
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaste = async () => {
    try {
      const res = await fetch('/api/files/paste', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destinationPath: currentRealPath })
      });
      if (res.ok) {
        addNotification({
          title: '📋 Clipboard Pasted',
          content: `Successfully duplicate pasted stashed items inside ${activePath}.`,
          type: 'system'
        });
        loadFolderContents(currentRealPath);
      } else {
        const errData = await res.json();
        alert(errData.error || 'Clipboard buffer is empty');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Drag over handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    const filesList = e.dataTransfer.files;
    if (!filesList || filesList.length === 0) return;

    const file = filesList[0]; // upload first file
    const reader = new FileReader();
    
    reader.onload = async () => {
      const result = reader.result as string;
      const base64Content = result.split(',')[1];

      try {
        const res = await fetch('/api/files/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            path: currentRealPath,
            fileName: file.name,
            fileBase64: base64Content
          })
        });

        if (res.ok) {
          addNotification({
            title: '📥 Dropped File Copied',
            content: `Uploaded and synced "${file.name}" to Macify files system successfully!`,
            type: 'system'
          });
          loadFolderContents(currentRealPath);
        }
      } catch (err) {
        console.error('File load drop exception', err);
      }
    };

    reader.readAsDataURL(file);
  };

  // Render correct file item visual
  const getFileIcon = (type: string) => {
    switch (type) {
      case 'directory': return <Folder className="w-4.5 h-4.5 text-amber-400" />;
      case 'image': return <ImageIcon className="w-4 h-4 text-rose-400" />;
      case 'music': return <Music className="w-4 h-4 text-emerald-400" />;
      case 'video': return <Video className="w-4 h-4 text-sky-400" />;
      case 'document': return <FileText className="w-4 h-4 text-zinc-300" />;
      case 'code': return <Code className="w-4 h-4 text-indigo-400" />;
      default: return <File className="w-4 h-4 text-zinc-500" />;
    }
  };

  return (
    <div className="flex h-full bg-[#0d0d10] text-zinc-300 select-none overflow-hidden font-sans relative">
      
      {/* 1. EXPLORER SIDEBAR */}
      <div className="w-52 bg-zinc-950/70 border-r border-white/5 p-4 space-y-5 flex-shrink-0 flex flex-col justify-between select-none">
        <div className="space-y-4">
          
          <div className="flex items-center space-x-2 text-[10px] uppercase font-extrabold tracking-widest text-zinc-400">
            <HardDrive className="w-4 h-4 text-indigo-400" />
            <span>STORAGE DRIVES</span>
          </div>

          {/* Quick Access sidebar destinations */}
          <div className="space-y-1 select-none text-xs">
            {[
              { id: 'Desktop', label: 'Desktop', icon: <Folder className="w-4 h-4 text-cyan-400" /> },
              { id: 'Documents', label: 'Documents', icon: <Folder className="w-4 h-4 text-indigo-400" /> },
              { id: 'Downloads', label: 'Downloads', icon: <Folder className="w-4 h-4 text-emerald-400" /> },
              { id: 'Pictures', label: 'Pictures Library', icon: <ImageIcon className="w-4 h-4 text-pink-400" /> },
              { id: 'Videos', label: 'Videos Library', icon: <Video className="w-4 h-4 text-rose-400" /> },
              { id: 'Music', label: 'Music Tracks', icon: <Music className="w-4 h-4 text-amber-400" /> },
              { id: 'Projects', label: 'Developer Projects', icon: <FileCode className="w-4 h-4 text-purple-400" /> },
            ].map(dest => (
              <button
                key={dest.id}
                onClick={() => {
                  setActivePath(dest.id);
                  setSearchQuery('');
                }}
                className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-left font-bold transition-all cursor-pointer ${
                  activePath.startsWith(dest.id) && !searchQuery ? 'bg-indigo-600 font-semibold text-white shadow-md' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {dest.icon}
                <span className="truncate">{dest.label}</span>
              </button>
            ))}
          </div>

          {/* RECENT FILES LOGS */}
          <div className="space-y-2 pt-2 border-t border-white/5 select-none">
            <div className="flex items-center space-x-1 text-[9px] uppercase font-extrabold text-zinc-500 tracking-wider">
              <Clock className="w-3 h-3" />
              <span>Recent Documents</span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {recentFiles.map((ri, index) => (
                <div
                  key={index}
                  onClick={() => handleOpenFile(ri)}
                  className="p-1 px-2 hover:bg-white/5 rounded-lg text-[10px] font-semibold text-zinc-400 hover:text-white cursor-pointer truncate flex items-center space-x-1"
                >
                  {getFileIcon(ri.type)}
                  <span className="truncate">{ri.name}</span>
                </div>
              ))}
              {recentFiles.length === 0 && (
                <p className="text-[9px] text-zinc-600 py-1 italic">Click files to index here</p>
              )}
            </div>
          </div>

        </div>

        {/* Status validation marker */}
        <div className="space-y-1.5 select-none">
          <div className="flex items-center space-x-1.5 p-2 bg-white/5 rounded-xl text-[9px] text-zinc-400 font-bold justify-center border border-white/5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>SQLite Active Pool</span>
          </div>
        </div>

      </div>

      {/* 2. MAIN BROWSE VIEWSPACE */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-grow flex flex-col min-w-0 select-text bg-[#131317]/25 p-5 justify-between relative transition-colors ${
          isDraggingOver ? 'bg-indigo-950/20' : ''
        }`}
      >
        <div className="space-y-4">
          
          {/* Header explorer nav controls + Search bar */}
          <div className="flex items-center justify-between space-x-4 border-b border-white/5 pb-3">
            
            {/* Folder breadcrumbs */}
            <div className="flex items-center space-x-2 text-[11px] font-bold text-zinc-400 select-none">
              <button
                disabled={activePath === 'root' || !activePath.includes('/')}
                onClick={handleGoBackDir}
                className="p-1 hover:bg-white/10 disabled:hover:bg-transparent rounded-lg disabled:opacity-20 flex items-center pr-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                <span>Back</span>
              </button>
              
              <span className="text-zinc-600">Disk C:</span>
              <ChevronRight className="w-3 h-3 text-zinc-650" />
              <span className="text-white bg-white/5 px-2 py-0.5 rounded-md font-mono">{activePath}</span>
            </div>

            {/* File explorer operations toolbar */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={handleCreateFolder}
                className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all"
                title="Create Folder"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCreateFile}
                className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all"
                title="Create File"
              >
                <FileUp className="w-3.5 h-3.5" />
              </button>
              {selectedItem && (
                <>
                  <div className="h-4 w-[1px] bg-white/10" />
                  <button
                    onClick={() => handleClipboardAction('copy')}
                    className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all"
                    title="Copy Item"
                  >
                    <Clipboard className="w-3.5 h-3.5 text-sky-400" />
                  </button>
                  <button
                    onClick={() => handleClipboardAction('cut')}
                    className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all"
                    title="Cut Item"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                  <button
                    onClick={handleRename}
                    className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white cursor-pointer transition-all"
                    title="Rename Item"
                  >
                    <HardDrive className="w-3.5 h-3.5 text-amber-500" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-1.5 bg-zinc-900 border border-white/10 hover:bg-zinc-800/80 rounded-lg text-rose-455 hover:text-rose-400 cursor-pointer transition-all"
                    title="Delete Item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <button
                onClick={handlePaste}
                className="p-1.5 bg-indigo-650 hover:bg-indigo-550 rounded-lg text-white font-extrabold cursor-pointer transition-all text-[11px] px-3.5"
                title="Paste item from clipboard"
              >
                Paste
              </button>
            </div>

          </div>

          {/* DND Drag visual guide overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 bg-indigo-950/30 backdrop-blur-md flex flex-col items-center justify-center border-2 border-dashed border-indigo-500/50 rounded-2xl z-30 font-sans p-6 pointer-events-none">
              <FileUp className="w-12 h-12 text-indigo-400 animate-bounce mb-3" />
              <h3 className="text-white font-black uppercase text-xs tracking-wider text-center">Drag and Drop Workspace copy</h3>
              <p className="text-[10.5px] text-zinc-400 text-center mt-1">Release file anywhere to index it onto Disk C</p>
            </div>
          )}

          {/* Directory grid listing */}
          <div className="space-y-4">
            <div className="text-[10px] font-extrabold tracking-widest text-[#555] uppercase select-none">Active Volume Nodes</div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center p-20 space-y-2 select-none">
                <div className="w-5 h-5 border-t-2 border-indigo-500 rounded-full animate-spin" />
                <p className="text-[10px] text-zinc-500 font-mono">Resolving file indexing tables...</p>
              </div>
            ) : (
              <div className="flex flex-col bg-[#07070a]/40 rounded-2xl border border-white/5 overflow-hidden text-xs">
                {/* Headers */}
                <div className="grid grid-cols-4 px-4 py-2 bg-zinc-950/60 text-[9px] uppercase font-black tracking-wider text-zinc-550 border-b border-white/5 select-none">
                  <span className="col-span-2">Object Name</span>
                  <span className="text-right">Block Size</span>
                  <span className="text-right">Data Type</span>
                </div>

                <div className="divide-y divide-white/5 max-h-[240px] overflow-y-auto">
                  {files.map((file, idx) => {
                    const isSelected = selectedItem?.path === file.path;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedItem(file)}
                        onDoubleClick={() => handleOpenFile(file)}
                        className={`grid grid-cols-4 px-4.5 py-3 cursor-pointer items-center transition-all ${
                          isSelected 
                            ? 'bg-indigo-600/15 border-y border-indigo-500/20 text-white font-bold' 
                            : 'hover:bg-white/2 select-none text-white/95'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 col-span-2 select-none">
                          {getFileIcon(file.type)}
                          <span className="truncate">{file.name}</span>
                        </div>
                        <span className="text-right font-mono text-zinc-500 select-none">{file.size}</span>
                        <span className="text-right text-[10px] font-black uppercase text-zinc-450 select-none">{file.type} Node</span>
                      </div>
                    );
                  })}

                  {files.length === 0 && (
                    <div className="p-16 text-center text-zinc-550 font-semibold text-xs space-y-1">
                      <HardDrive className="w-6 h-6 text-zinc-650 mx-auto opacity-30" />
                      <p>Folder directory is empty.</p>
                      <p className="text-[10px] text-zinc-600">Drag files here from Windows to copy them!</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Integrated Media Player popup widget */}
          {activeMedia && (
            <div className="bg-zinc-950 border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-2xl relative">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center shadow-lg">
                  {activeMedia.type === 'image' && <img src={activeMedia.url} alt="pic" className="w-full h-full object-cover rounded-xl" />}
                  {activeMedia.type === 'music' && <Music className="w-5 h-5 text-emerald-400" />}
                  {activeMedia.type === 'video' && <Video className="w-5 h-5 text-sky-400" />}
                </div>
                <div className="text-left font-sans">
                  <h4 className="text-xs font-black text-white truncate max-w-sm">{activeMedia.name}</h4>
                  <p className="text-[10px] text-zinc-500 uppercase mt-0.5 font-bold tracking-wider">{activeMedia.type} media active stream</p>
                </div>
              </div>

              {/* Streaming element hook */}
              <div className="flex items-center space-x-3 select-none">
                {activeMedia.type === 'music' && (
                  <audio
                    ref={audioRef}
                    src={activeMedia.url}
                    autoPlay={isPlaying}
                    controls
                    className="h-8 max-w-xs"
                  />
                )}
                {activeMedia.type === 'video' && (
                  <div className="fixed inset-0 z-[99999] bg-black/85 flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-3 p-4">
                      <div className="flex items-center justify-between text-white font-bold text-xs">
                        <span>🎥 Stream player: {activeMedia.name}</span>
                        <button onClick={() => setActiveMedia(null)} className="p-1 px-3 bg-rose-600 hover:bg-rose-500 text-white text-[10px] rounded-full transition-colors font-black">X Close Media</button>
                      </div>
                      <video src={activeMedia.url} controls autoPlay className="w-full h-96 rounded-xl bg-black" />
                    </div>
                  </div>
                )}
                {activeMedia.type === 'image' && (
                  <div className="fixed inset-0 z-[99999] bg-black/85 flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between text-white font-bold text-xs">
                        <span>🖼 Image layout: {activeMedia.name}</span>
                        <button onClick={() => setActiveMedia(null)} className="p-1 px-3 bg-zinc-700 hover:bg-zinc-650 text-white text-[10px] rounded-full transition-colors font-black">X Close Media</button>
                      </div>
                      <img src={activeMedia.url} alt={activeMedia.name} className="w-full h-80 object-cover rounded-xl" />
                    </div>
                  </div>
                )}
                <button
                  onClick={() => {
                    setActiveMedia(null);
                    setIsPlaying(false);
                  }}
                  className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] text-zinc-300 font-bold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Disk details metadata */}
        <div className="text-center text-[9px] text-zinc-550 border-t border-white/5 pt-3.5 select-none font-mono">
          Explorer Sync API v2.2 • Host System Nodes Registered • Active Sandbox
        </div>

      </div>

    </div>
  );
}
