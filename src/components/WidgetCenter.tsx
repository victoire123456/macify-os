/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import {
  Clock,
  Calendar,
  Zap,
  CheckCircle,
  Cpu,
  FileText,
  RotateCcw,
  Sparkles,
  Plus,
  Trash2,
  Bookmark,
  PanelRightClose
} from 'lucide-react';

export default function WidgetCenter() {
  const {
    isWidgetCenterOpen,
    setWidgetCenterOpen,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    notes,
    addNote,
    updateNote,
    systemMetrics,
    pomodoroTimeRemaining,
    pomodoroIsRunning,
    pomodoroType,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    preferences,
    updatePreferences,
    openWindow
  } = useMacifyStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [taskText, setTaskText] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  // Load first note initially
  useEffect(() => {
    if (notes.length > 0 && !activeNoteId) {
      setActiveNoteId(notes[0].id);
      setNoteTitle(notes[0].title);
      setNoteContent(notes[0].content);
    }
  }, [notes, activeNoteId]);

  // Click outside listener to dismiss
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Don't auto-close if clicking on the clock in top header
      if ((e.target as HTMLElement).closest('.clock-date-topbar-click')) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setWidgetCenterOpen(false);
      }
    };
    if (isWidgetCenterOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isWidgetCenterOpen, setWidgetCenterOpen]);

  if (!isWidgetCenterOpen) return null;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskText.trim()) return;
    addTask(taskText.trim());
    setTaskText('');
  };

  const handleUpdateNote = (field: 'title' | 'content', val: string) => {
    if (!activeNoteId) {
      // Create first
      const newId = addNote('Untitled Memo', '');
      setActiveNoteId(newId);
      if (field === 'title') {
        setNoteTitle(val);
        updateNote(newId, val, '');
      } else {
        setNoteContent(val);
        updateNote(newId, 'Untitled Memo', val);
      }
    } else {
      if (field === 'title') {
        setNoteTitle(val);
        updateNote(activeNoteId, val, noteContent);
      } else {
        setNoteContent(val);
        updateNote(activeNoteId, noteTitle, val);
      }
    }
  };

  const handleSelectNote = (id: string) => {
    const note = notes.find(n => n.id === id);
    if (note) {
      setActiveNoteId(id);
      setNoteTitle(note.title);
      setNoteContent(note.content);
    }
  };

  const handleCreateNewMemo = () => {
    const newId = addNote('New Quick Memo', '');
    setActiveNoteId(newId);
    setNoteTitle('New Quick Memo');
    setNoteContent('');
  };

  return (
    <div
      ref={containerRef}
      className={`fixed top-0 right-0 h-screen w-96 rounded-l-3xl bg-zinc-950/85 backdrop-blur-3xl border-l border-white/10 p-5.5 z-[997] text-white flex flex-col select-none overflow-y-auto scrollbar-thin scrollbar-thumb-white/10`}
      style={{
        boxShadow: '-10px 0 35px -10px rgba(0, 0, 0, 0.9)',
      }}
    >
      {/* Sidebar Close Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span className="text-xs font-bold uppercase tracking-wider">Macify Widget Deck</span>
        </div>
        <button
          onClick={() => setWidgetCenterOpen(false)}
          className="p-1.5 hover:bg-white/15 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <PanelRightClose className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Widgets list stacked nicely */}
      <div className="space-y-6">
        {/* --- WIDGET 1: FOCUS POMODORO TIMER --- */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-rose-400 font-extrabold tracking-widest uppercase flex items-center space-x-1">
              <Zap className="w-3 h-3 animate-bounce" />
              <span>Pomodoro {pomodoroType.toUpperCase()} interval</span>
            </span>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${pomodoroIsRunning ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`} />
              <span className="text-[10px] text-zinc-400 font-semibold">{pomodoroIsRunning ? 'Running' : 'Paused'}</span>
            </div>
          </div>

          <div className="text-center py-1">
            <span className="text-4xl font-extrabold font-mono tracking-tight text-white select-all">
              {Math.floor(pomodoroTimeRemaining / 60)}:
              {String(pomodoroTimeRemaining % 60).padStart(2, '0')}
            </span>
          </div>

          <div className="flex space-x-1.5 pb-1 border-b border-white/5">
            {pomodoroIsRunning ? (
              <button
                onClick={pausePomodoro}
                className="flex-1 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-bold text-white transition-all cursor-pointer"
              >
                Pause
              </button>
            ) : (
              <button
                onClick={startPomodoro}
                className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-all cursor-pointer"
              >
                Start Timer
              </button>
            )}
            <button
              onClick={resetPomodoro}
              className="px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-zinc-300 transition-all cursor-pointer flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Configuration for durations */}
          <div className="grid grid-cols-2 gap-2 text-[10.5px]">
            <div>
              <span className="text-zinc-400 block mb-1">Work Min:</span>
              <input
                type="number"
                min="5"
                max="60"
                value={preferences.pomodoroWorkDuration}
                onChange={(e) => updatePreferences({ pomodoroWorkDuration: parseInt(e.target.value) || 25 })}
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-0.5 text-center outline-none text-white focus:border-indigo-500 font-bold"
              />
            </div>
            <div>
              <span className="text-zinc-400 block mb-1">Break Min:</span>
              <input
                type="number"
                min="1"
                max="30"
                value={preferences.pomodoroBreakDuration}
                onChange={(e) => updatePreferences({ pomodoroBreakDuration: parseInt(e.target.value) || 5 })}
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-0.5 text-center outline-none text-white focus:border-indigo-500 font-bold"
              />
            </div>
          </div>
        </div>

        {/* --- WIDGET 2: checklist TASK LIST --- */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] text-cyan-400 font-extrabold tracking-widest uppercase flex items-center space-x-1">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Workspace Checklist</span>
            </span>
            <span className="bg-white/10 text-white font-mono px-2 py-0.2 rounded-full text-[9px] font-bold">
              {tasks.filter(t => !t.completed).length} Pending
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex space-x-1.5">
            <input
              type="text"
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              placeholder="Add quick widget task..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-white/30 outline-none focus:border-indigo-500/50"
            />
            <button
              type="submit"
              className="p-1 px-2 hover:bg-indigo-600 bg-indigo-500 text-white font-bold rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* List display */}
          <div className="space-y-1.5 max-h-[160px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/15">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between group p-1 hover:bg-white/5 rounded-md transition-colors"
              >
                <div
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center space-x-2.5 cursor-pointer text-xs flex-1 select-none min-w-0"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {}}
                    className="accent-indigo-500 w-3.5 h-3.5 rounded"
                  />
                  <span className={`truncate leading-snug ${task.completed ? 'line-through text-zinc-500 opacity-60' : 'text-white/90'}`}>
                    {task.text}
                  </span>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1 text-zinc-500 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-[10px] text-zinc-500 text-center py-6 leading-relaxed">No tasks. Great job!</p>
            )}
          </div>
        </div>

        {/* --- WIDGET 3: PERSISTENT MEMO PAD EDITOR --- */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col space-y-2.5">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] text-amber-400 font-extrabold tracking-widest uppercase flex items-center space-x-1">
              <Bookmark className="w-3.5 h-3.5" />
              <span>Workspace Note Memos</span>
            </span>
            <button
              onClick={handleCreateNewMemo}
              className="p-1 text-[9px] bg-white/5 hover:bg-indigo-600 rounded-md transition-colors border border-white/10 font-black cursor-pointer text-amber-300 hover:text-white"
            >
              + NEW MEMO
            </button>
          </div>

          {/* Quick Notes Selector */}
          {notes.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-thin scrollbar-thumb-white/10">
              {notes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleSelectNote(n.id)}
                  className={`px-2 py-0.5 rounded text-[9.5px] font-bold whitespace-nowrap border cursor-pointer transition-colors ${
                    activeNoteId === n.id
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                      : 'bg-white/2 border-transparent text-zinc-400'
                  }`}
                >
                  {n.title || 'Untitled Memo'}
                </button>
              ))}
            </div>
          )}

          {/* Editable areas */}
          <div className="flex flex-col space-y-2">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => handleUpdateNote('title', e.target.value)}
              placeholder="Memo title..."
              className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white placeholder-white/30 outline-none focus:border-amber-400/50 font-bold"
            />
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => handleUpdateNote('content', e.target.value)}
              placeholder="Type dynamic markdown or notes here. Your edits sync immediately onto the SQLite mock layer."
              className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 placeholder-white/30 outline-none focus:border-amber-400/50 font-mono resize-none h-28 leading-relaxed scrollbar-thin scrollbar-thumb-white/10 focus:ring-1 focus:ring-amber-400/30"
            />
          </div>
          <div className="text-[8.5px] text-zinc-500 text-right">
            Auto-persisting to sqlite file DB
          </div>
        </div>

        {/* --- WIDGET 4: CORE LIVE CPU DYNAMIC DIAL --- */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <span className="text-[10px] text-pink-400 font-extrabold tracking-widest uppercase flex items-center space-x-1">
              <Cpu className="w-3.5 h-3.5" />
              <span>Core Telemetries</span>
            </span>
            <button
              onClick={() => openWindow('sysmonitor')}
              className="text-[9px] text-[#22c55e] hover:underline cursor-pointer font-extrabold"
            >
              Graphs ↗
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* CPU loader dial */}
            <div className="flex flex-col items-center justify-center bg-zinc-950/40 p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] text-zinc-400 tracking-wider font-extrabold uppercase mb-1">CPU Load</span>
              <span className="text-xl font-bold font-mono text-zinc-200">
                {systemMetrics.cpu[systemMetrics.cpu.length - 1] || '0'}%
              </span>
              <div className="w-full bg-white/10 rounded-full h-1.5 mt-2">
                <div
                  className="bg-rose-500 h-1.5 rounded-full transition-all duration-1000"
                  style={{ width: `${systemMetrics.cpu[systemMetrics.cpu.length - 1] || 12}%` }}
                />
              </div>
            </div>

            {/* RAM load */}
            <div className="flex flex-col items-center justify-center bg-zinc-950/40 p-2.5 rounded-xl border border-white/5">
              <span className="text-[10px] text-zinc-400 tracking-wider font-extrabold uppercase mb-1">RAM Alloc</span>
              <span className="text-xl font-bold font-mono text-zinc-200">
                {systemMetrics.ram[systemMetrics.ram.length - 1] || '0'}%
              </span>
              <div className="w-full bg-white/10 rounded-full h-1.5 mt-2">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all duration-1000"
                  style={{ width: `${systemMetrics.ram[systemMetrics.ram.length - 1] || 45}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Credits / Stats */}
      <div className="text-center text-[9.5px] text-zinc-500 mt-12 pt-4 border-t border-white/5">
        <p>Macify Widget Hub • Persisted using Node SQLite-Sim Engine</p>
      </div>
    </div>
  );
}
