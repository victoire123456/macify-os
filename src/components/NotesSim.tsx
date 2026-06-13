/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { FileText, Plus, Trash2, Edit2, Check, BookOpen } from 'lucide-react';

export default function NotesSim() {
  const { notes, addNote, updateNote, deleteNote } = useMacifyStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (notes.length > 0 && !activeId) {
      setActiveId(notes[0].id);
      setTitle(notes[0].title);
      setContent(notes[0].content);
    }
  }, [notes, activeId]);

  const handleSelectNote = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (note) {
      setActiveId(id);
      setTitle(note.title);
      setContent(note.content);
    }
  };

  const handleCreateNew = () => {
    const newId = addNote('New Untilted Paper', 'Start writing workspace note memos...');
    setActiveId(newId);
    setTitle('New Untilted Paper');
    setContent('Start writing workspace note memos...');
  };

  const handleSave = () => {
    if (activeId) {
      updateNote(activeId, title, content);
    }
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    if (activeId === id) {
      setActiveId(null);
      setTitle('');
      setContent('');
    }
  };

  return (
    <div className="flex h-full bg-zinc-950/20 text-white select-none">
      {/* Sidebar List */}
      <div className="w-52 border-r border-white/5 bg-zinc-950/40 p-3.5 flex flex-col justify-between flex-shrink-0">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-zinc-400">Paper Stack</span>
            <button
              onClick={handleCreateNew}
              className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 rounded text-[9.5px] font-bold text-white transition-colors cursor-pointer"
            >
              + ADD Note
            </button>
          </div>

          <div className="space-y-1 overflow-y-auto max-h-[300px] scrollbar-thin scrollbar-thumb-white/10">
            {notes.map((n) => (
              <div
                key={n.id}
                onClick={() => handleSelectNote(n.id)}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors group ${
                  activeId === n.id ? 'bg-indigo-600/30 border border-indigo-500/20 text-white' : 'hover:bg-white/5 text-zinc-400'
                }`}
              >
                <div className="flex items-center space-x-2 truncate pr-2">
                  <FileText className="w-3.5 h-3.5 flex-shrink-0 text-indigo-400" />
                  <span className="truncate text-xs font-semibold leading-tight">{n.title || 'Untitled'}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(n.id);
                  }}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3" />
                </button>
              </div>
            ))}
            {notes.length === 0 && (
              <p className="text-[10px] text-zinc-500 text-center py-10">No notes. Add paper above!</p>
            )}
          </div>
        </div>

        <div className="p-2.5 bg-white/5 border border-white/5 rounded-lg text-[9.5px] text-zinc-500 text-center leading-relaxed">
          Saves locally on node server disk filesystem
        </div>
      </div>

      {/* Editor Main */}
      <div className="flex-grow flex flex-col p-5 bg-neutral-900/10 space-y-4">
        {activeId ? (
          <>
            <div className="flex items-center space-x-3.5">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  updateNote(activeId, e.target.value, content);
                }}
                className="flex-grow bg-transparent border-none outline-none font-sans text-lg font-bold text-white placeholder-white/40"
                placeholder="Paper title header..."
              />

              <button
                onClick={handleSave}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1 cursor-pointer transition-all active:scale-95 shadow-md"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save state</span>
              </button>
            </div>

            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                updateNote(activeId, title, e.target.value);
              }}
              placeholder="Start drafting notes or markdown..."
              className="flex-grow bg-transparent border-none outline-none font-mono text-xs select-text leading-relaxed text-zinc-300 resize-none h-full focus:ring-1 focus:ring-indigo-500/15 p-2 rounded-xl"
            />
          </>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center text-zinc-500 py-20 text-center">
            <BookOpen className="w-10 h-10 mb-2.5 text-zinc-600 animate-pulse" />
            <p className="text-xs font-semibold">Select a paper note first</p>
            <p className="text-[10px] opacity-60">Or click "+ ADD Note" in left stack pane.</p>
          </div>
        )}
      </div>
    </div>
  );
}
