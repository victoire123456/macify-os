/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import { 
  Globe, ArrowLeft, ArrowRight, RotateCw, Search, ShieldCheck, 
  Plus, X, Bookmark, BookmarkCheck, ExternalLink, HelpCircle, 
  Download, History, Layers, BookOpen
} from 'lucide-react';

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
  workspace: string; // 'Personal Space' | 'Work Space' | 'Development'
}

interface DownloadItem {
  id: string;
  name: string;
  size: string;
  progress: number;
  status: 'downloading' | 'completed' | 'failed';
  url: string;
  timestamp: string;
}

interface HistoryItem {
  id: string;
  url: string;
  title: string;
  timestamp: string;
}

const PRESET_BOOKMARKS = [
  { name: 'Google', url: 'https://google.com' },
  { name: 'YouTube', url: 'https://youtube.com' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Wikipedia', url: 'https://wikipedia.org' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com' },
];

export default function BrowserSim() {
  const { preferences, userProfile, addNotification } = useMacifyStore();
  
  // Workspaces state
  const [currentWorkspace, setCurrentWorkspace] = useState('Personal Space');
  const [isReaderMode, setIsReaderMode] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'bookmarks' | 'downloads' | 'history'>('bookmarks');

  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-1',
      title: 'Google',
      url: 'https://google.com',
      history: ['https://google.com'],
      historyIndex: 0,
      workspace: 'Personal Space'
    }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [bookmarks, setBookmarks] = useState<string[]>([
    'https://google.com',
    'https://wikipedia.org',
    'https://github.com'
  ]);

  // Real-time downloads tracker
  const [downloads, setDownloads] = useState<DownloadItem[]>([
    { id: 'dl-1', name: 'MacifyOS-Setup.exe', size: '142 MB', progress: 100, status: 'completed', url: '/api/download/MacifyOS-Setup.exe', timestamp: '11:32 AM' }
  ]);

  // Persistent browsing sessions history logging
  const [historyList, setHistoryList] = useState<HistoryItem[]>([
    { id: 'h-1', url: 'https://google.com', title: 'Google', timestamp: '11:30 AM' }
  ]);

  // Current inputs
  const [urlInput, setUrlInput] = useState('https://google.com');

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  // If active workspace has no tabs, spawn an initial cozy one!
  useEffect(() => {
    const spaceTabs = tabs.filter(t => t.workspace === currentWorkspace);
    if (spaceTabs.length === 0) {
      const nextId = 'tab-' + Date.now();
      const defaultUrl = 'https://google.com';
      const newTab: BrowserTab = {
        id: nextId,
        title: getTitleForUrl(defaultUrl),
        url: defaultUrl,
        history: [defaultUrl],
        historyIndex: 0,
        workspace: currentWorkspace
      };
      setTabs(prev => [...prev, newTab]);
      setActiveTabId(nextId);
    } else {
      // Set active tab to first tab of current workspace if active tab is structured in another workspace
      if (activeTab && activeTab.workspace !== currentWorkspace) {
        setActiveTabId(spaceTabs[0].id);
      }
    }
  }, [currentWorkspace]);

  // Keep input fields in sync when changing tabs
  useEffect(() => {
    if (activeTab) {
      setUrlInput(activeTab.url);
      setIsReaderMode(false);
    }
  }, [activeTabId, tabs]);

  const handleDownloadTrigger = (filename: string, url: string) => {
    const dlId = 'dl-' + Date.now();
    addNotification({
      title: '⬇️ Download Starting',
      content: `${filename} has entered your background downloads stack.`,
      type: 'info'
    });

    const newDl: DownloadItem = {
      id: dlId,
      name: filename,
      size: '142 MB',
      progress: 0,
      status: 'downloading',
      url,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setDownloads(prev => [...prev, newDl]);
    setSidebarTab('downloads');

    let percent = 0;
    const interval = setInterval(() => {
      percent += Math.floor(Math.random() * 20) + 10;
      if (percent >= 100) {
        percent = 100;
        clearInterval(interval);
        setDownloads(prev => prev.map(d => d.id === dlId ? { ...d, progress: 100, status: 'completed' } : d));
        addNotification({
          title: '📦 Setup Download Complete',
          content: `${filename} successfully written onto localized downloads folder!`,
          type: 'success'
        });
      } else {
        setDownloads(prev => prev.map(d => d.id === dlId ? { ...d, progress: percent } : d));
      }
    }, 350);
  };

  // Smart resolution + navigate function for specified tab
  const navigateTabTo = (tabId: string, targetUrl: string) => {
    let cleanUrl = targetUrl.trim();
    if (!cleanUrl) return;

    // Detect automatically if normal text search or domain
    if (!/^https?:\/\//i.test(cleanUrl)) {
      const isDomain = /^[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/.*)?$/.test(cleanUrl) && !cleanUrl.includes(' ');
      if (isDomain) {
        cleanUrl = 'https://' + cleanUrl;
      } else {
        // Query search via Google
        cleanUrl = 'https://www.google.com/search?q=' + encodeURIComponent(cleanUrl);
      }
    }

    // Intercept download simulation
    if (cleanUrl.includes('MacifyOS-Setup.exe') || cleanUrl.includes('/api/download')) {
      handleDownloadTrigger('MacifyOS-Setup.exe', '/api/download/MacifyOS-Setup.exe');
      return;
    }

    const title = getTitleForUrl(cleanUrl);

    // Capture history item logging with absolute unique timestamp-random ID
    const histId = `h-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const histItem: HistoryItem = {
      id: histId,
      url: cleanUrl,
      title,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setHistoryList(prev => [histItem, ...prev]);

    setTabs(prev => prev.map(t => {
      if (t.id === tabId) {
        const nextHistory = t.history.slice(0, t.historyIndex + 1);
        nextHistory.push(cleanUrl);

        return {
          ...t,
          url: cleanUrl,
          title,
          history: nextHistory,
          historyIndex: nextHistory.length - 1
        };
      }
      return t;
    }));
  };

  const handleUrlSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    navigateTabTo(activeTabId, urlInput);
  };

  const handleHomeBtn = () => {
    navigateTabTo(activeTabId, 'https://google.com');
  };

  const handleRefresh = () => {
    navigateTabTo(activeTabId, activeTab.url);
  };

  // Back/Forward support
  const handleBack = () => {
    if (activeTab && activeTab.historyIndex > 0) {
      setTabs(prev => prev.map(t => {
        if (t.id === activeTabId) {
          const nextIdx = t.historyIndex - 1;
          const nextUrl = t.history[nextIdx];
          return {
            ...t,
            historyIndex: nextIdx,
            url: nextUrl,
            title: getTitleForUrl(nextUrl)
          };
        }
        return t;
      }));
    }
  };

  const handleForward = () => {
    if (activeTab && activeTab.historyIndex < activeTab.history.length - 1) {
      setTabs(prev => prev.map(t => {
        if (t.id === activeTabId) {
          const nextIdx = t.historyIndex + 1;
          const nextUrl = t.history[nextIdx];
          return {
            ...t,
            historyIndex: nextIdx,
            url: nextUrl,
            title: getTitleForUrl(nextUrl)
          };
        }
        return t;
      }));
    }
  };

  const getTitleForUrl = (url: string) => {
    if (url.includes('google.com/search')) {
      const q = new URL(url).searchParams.get('q');
      return q ? `Search: ${q}` : 'Google Search';
    }
    if (url.includes('google.com')) return 'Google';
    if (url.includes('youtube.com')) return 'YouTube';
    if (url.includes('github.com')) return 'GitHub';
    if (url.includes('wikipedia.org')) return 'Wikipedia';
    if (url.includes('news.ycombinator.com')) return 'Hacker News';
    return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  };

  // Tab management
  const handleNewTab = (defaultUrl = 'https://google.com') => {
    const nextId = 'tab-' + Date.now();
    const newTab: BrowserTab = {
      id: nextId,
      title: getTitleForUrl(defaultUrl),
      url: defaultUrl,
      history: [defaultUrl],
      historyIndex: 0,
      workspace: currentWorkspace
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(nextId);
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const spaceTabs = tabs.filter(t => t.workspace === currentWorkspace);
    if (spaceTabs.length === 1) return; // Keep at least 1 tab open in Space
    const nextTabs = tabs.filter(t => t.id !== id);
    setTabs(nextTabs);
    
    if (activeTabId === id) {
      const activeTabsLeft = nextTabs.filter(t => t.workspace === currentWorkspace);
      if (activeTabsLeft.length > 0) {
        setActiveTabId(activeTabsLeft[0].id);
      }
    }
  };

  // Bookmarks (DeoBrowser Favorites)
  const toggleBookmark = () => {
    if (bookmarks.includes(activeTab.url)) {
      setBookmarks(prev => prev.filter(b => b !== activeTab.url));
    } else {
      setBookmarks(prev => [...prev, activeTab.url]);
    }
  };

  return (
    <div className="flex h-full text-white bg-[#0f0f12] font-sans select-none overflow-hidden" id="deobrowser-main">
      
      {/* 1. DEOBROWSER SIDEBAR */}
      <div className="w-56 bg-zinc-950/80 border-r border-white/5 p-3 flex flex-col justify-between flex-shrink-0 select-none">
        <div className="space-y-3.5">
          
          {/* Header & New Tab trigger */}
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-indigo-400">DEOBROWSER</span>
            <button
              onClick={() => handleNewTab('https://google.com')}
              className="px-2 py-1 bg-[#1e1e24] hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center space-x-1"
              id="deo-new-tab-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="text-[9.5px] font-black">Tab</span>
            </button>
          </div>

          {/* Workspace switcher */}
          <div className="flex items-center justify-between bg-zinc-900/60 p-2 rounded-xl border border-white/5 select-none text-xs">
            <div className="flex items-center space-x-2">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <select 
                value={currentWorkspace} 
                onChange={(e) => setCurrentWorkspace(e.target.value)}
                className="bg-transparent border-none outline-none font-bold text-[10.5px] text-zinc-300 hover:text-white cursor-pointer"
              >
                <option value="Personal Space" className="bg-zinc-950 text-white">🏡 Personal Space</option>
                <option value="Work Space" className="bg-zinc-950 text-white">💼 Work Space</option>
                <option value="Development" className="bg-zinc-950 text-white">💻 Development</option>
              </select>
            </div>
          </div>

          {/* ACTIVE TABS LISTING */}
          <div className="space-y-1">
            <div className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider mb-1 px-1">Active Space Tabs</div>
            <div className="space-y-1 select-none overflow-y-auto max-h-36 scrollbar-thin">
              {tabs
                .filter((t) => t.workspace === currentWorkspace)
                .map((t) => {
                  const isActive = t.id === activeTabId;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setActiveTabId(t.id)}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer group transition-all ${
                        isActive 
                          ? 'bg-zinc-800 shadow-lg border border-white/5 text-white font-semibold' 
                          : 'hover:bg-white/5 text-zinc-400'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate pr-2">
                        <Globe className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                        <span className="truncate text-xs">{t.title}</span>
                      </div>
                      {tabs.filter((x) => x.workspace === currentWorkspace).length > 1 && (
                        <button
                          onClick={(e) => handleCloseTab(t.id, e)}
                          className="p-0.5 rounded hover:bg-neutral-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-zinc-400 hover:text-white" />
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* SIDEBAR TABS SELECTOR (DeoBrowser Favorites, Downloads, History) */}
          <div className="flex border-b border-white/5 pt-1">
            <button
              onClick={() => setSidebarTab('bookmarks')}
              className={`flex-1 text-center pb-1 text-[10px] font-bold border-b transition-all ${
                sidebarTab === 'bookmarks' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Favorites
            </button>
            <button
              onClick={() => setSidebarTab('downloads')}
              className={`flex-1 text-center pb-1 text-[10px] font-bold border-b relative transition-all ${
                sidebarTab === 'downloads' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Downloads
              {downloads.some(d => d.progress < 100) && (
                <span className="absolute top-0 right-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              )}
            </button>
            <button
              onClick={() => setSidebarTab('history')}
              className={`flex-1 text-center pb-1 text-[10px] font-bold border-b transition-all ${
                sidebarTab === 'history' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              History
            </button>
          </div>

          {/* ACTIVE SIDEBAR PANEL */}
          <div className="select-none overflow-y-auto max-h-48 scrollbar-thin">
            {sidebarTab === 'bookmarks' && (
              <div className="space-y-3" id="bookmarks-panel">
                <div className="space-y-1">
                  <div className="grid grid-cols-2 gap-1 px-1">
                    {PRESET_BOOKMARKS.map((pb) => (
                      <button
                        key={pb.name}
                        onClick={() => navigateTabTo(activeTabId, pb.url)}
                        className={`px-2 py-1.5 rounded-lg text-left text-[9.5px] font-semibold border transition-all truncate hover:scale-[1.02] cursor-pointer flex items-center space-x-1 ${
                          activeTab && activeTab.url === pb.url 
                            ? 'bg-blue-600/25 border-blue-500/40 text-blue-300' 
                            : 'bg-white/5 border-transparent text-zinc-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <Bookmark className="w-2.5 h-2.5 flex-shrink-0 text-blue-400" />
                        <span className="truncate text-[10px]">{pb.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-white/5 pt-2">
                  <div className="text-[8.5px] uppercase font-bold text-zinc-500 px-1">DeoBrowser Favorites</div>
                  <div className="flex flex-wrap gap-1">
                    {bookmarks.map((b_url) => (
                      <button
                        key={b_url}
                        onClick={() => navigateTabTo(activeTabId, b_url)}
                        className="px-2 py-0.5 bg-[#1e1e24] text-[9.5px] hover:text-white rounded-md text-zinc-400 truncate max-w-[100px] text-left border border-white/5 flex items-center space-x-1"
                      >
                        <Bookmark className="w-2.5 h-2.5 text-zinc-500" />
                        <span className="truncate">{getTitleForUrl(b_url)}</span>
                      </button>
                    ))}
                    {bookmarks.length === 0 && (
                      <span className="text-[9px] text-zinc-600 italic mt-1 px-1">Click ✩ in address bar</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {sidebarTab === 'downloads' && (
              <div className="space-y-2 px-1" id="downloads-panel">
                {downloads.map((dl) => (
                  <div key={dl.id} className="p-2 bg-white/5 rounded-xl border border-white/5 flex flex-col space-y-1 text-left">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-zinc-200 truncate max-w-[110px]">{dl.name}</span>
                      <span className="text-[8px] bg-white/10 px-1 rounded text-zinc-400">{dl.size}</span>
                    </div>
                    
                    {dl.progress < 100 ? (
                      <div className="space-y-1">
                        <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${dl.progress}%` }} />
                        </div>
                        <div className="flex justify-between text-[8px] text-zinc-400">
                          <span>Downloading...</span>
                          <span>{dl.progress}%</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[8px] text-emerald-400">
                        <span>✓ Completed</span>
                        <span className="text-zinc-500 font-mono">{dl.timestamp}</span>
                      </div>
                    )}
                  </div>
                ))}
                {downloads.length === 0 && (
                  <div className="text-center py-4 text-[10px] text-zinc-600 italic">No files downloaded</div>
                )}
              </div>
            )}

            {sidebarTab === 'history' && (
              <div className="space-y-1.5 px-1 max-h-48 overflow-y-auto scrollbar-thin" id="history-panel">
                <div className="flex justify-between items-center text-[8.5px] font-bold text-zinc-500 uppercase px-1">
                  <span>Visited pages</span>
                  <button onClick={() => setHistoryList([])} className="text-rose-400 hover:underline hover:text-rose-300">Clear</button>
                </div>
                {historyList.map((hist) => (
                  <div 
                    key={hist.id} 
                    onClick={() => navigateTabTo(activeTabId, hist.url)}
                    className="p-1 px-1.5 hover:bg-white/5 rounded-lg text-left cursor-pointer group flex justify-between items-center transition-all"
                  >
                    <div className="flex flex-col truncate pr-2">
                      <span className="text-[10px] font-medium text-zinc-300 truncate max-w-[130px]">{hist.title}</span>
                      <span className="text-[8px] text-zinc-600 truncate max-w-[130px] font-mono">{hist.url}</span>
                    </div>
                    <span className="text-[8px] text-zinc-600 font-mono flex-shrink-0">{hist.timestamp}</span>
                  </div>
                ))}
                {historyList.length === 0 && (
                  <div className="text-center py-4 text-[10px] text-zinc-600 italic">History is clear</div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Saved workspace info summary */}
        <div className="border-t border-white/5 pt-2.5 flex items-center justify-between select-none text-[9.5px] text-zinc-500">
          <span>{currentWorkspace} context</span>
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
        </div>

      </div>

      {/* 2. MAIN BROWSER SPACE */}
      <div className="flex-grow flex flex-col min-w-0 bg-[#16161a]">
        
        {/* Navigation Bar Header */}
        <div className="h-12 border-b border-white/5 bg-zinc-900/60 flex items-center px-4 justify-between space-x-4 flex-shrink-0">
          
          {/* Back/Forward/Refresh/Home Controls */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleBack}
              disabled={activeTab.historyIndex === 0}
              className="p-1.5 hover:bg-white/5 disabled:hover:bg-transparent rounded-lg disabled:opacity-20 cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-300" />
            </button>
            <button
              onClick={handleForward}
              disabled={activeTab.historyIndex === activeTab.history.length - 1}
              className="p-1.5 hover:bg-white/5 disabled:hover:bg-transparent rounded-lg disabled:opacity-20 cursor-pointer"
              title="Forward"
            >
              <ArrowRight className="w-4 h-4 text-zinc-300" />
            </button>
            <button
              onClick={handleRefresh}
              className="p-1.5 hover:bg-white/5 rounded-lg cursor-pointer"
              title="Refresh"
            >
              <RotateCw className="w-3.5 h-3.5 text-zinc-300" />
            </button>
            <button
              onClick={handleHomeBtn}
              className="p-1.5 hover:bg-white/5 rounded-lg cursor-pointer text-xs font-bold font-sans text-zinc-300 hover:text-white"
              title="Home"
            >
              🏡
            </button>
          </div>

          {/* URL Input Bar */}
          <form onSubmit={handleUrlSubmit} className="flex-1 max-w-xl mx-auto flex items-center space-x-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs select-text focus-within:border-blue-500/50 transition-colors">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 font-bold" />
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-grow bg-transparent border-none outline-none text-zinc-200 font-mono text-[11px] select-text"
              placeholder="Search or type URL..."
            />
            {/* Reader Mode Toggle button */}
            <button
              type="button"
              onClick={() => setIsReaderMode(!isReaderMode)}
              className={`p-1 rounded transition-all cursor-pointer ${
                isReaderMode ? 'bg-[#ff6600]/20 text-[#ff6600]' : 'text-zinc-400 hover:text-white'
              }`}
              title="Toggle Reader Mode"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
            {/* Bookmark button */}
            <button
              type="button"
              onClick={toggleBookmark}
              className="p-0.5 rounded text-zinc-400 hover:text-amber-400 transition-all cursor-pointer"
            >
              {bookmarks.includes(activeTab.url) ? (
                <BookmarkCheck className="w-4 h-4 text-amber-400" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </form>

          {/* Connected Badge */}
          <div className="flex items-center space-x-1.5 text-[9.5px] font-extrabold text-[#ff6600] select-none bg-[#ff6600]/5 px-2 py-1 rounded-lg border border-[#ff6600]/15">
            <span className="w-1.5 h-1.5 bg-[#ff6600] rounded-full animate-pulse" />
            <span>DEO SECURE PROXY</span>
          </div>

        </div>

        {/* PAGE RENDERING VIEWER */}
        <div className="flex-grow bg-zinc-950 text-slate-300 select-text p-4 flex flex-col relative overflow-hidden">
          
          {isReaderMode ? (
            <div className="max-w-xl mx-auto py-10 px-8 bg-zinc-900/40 border border-white/5 rounded-2xl shadow-xl space-y-6 font-serif leading-relaxed text-zinc-300 select-text animate-fade-in text-left overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/5 pb-4 select-none">
                <span className="text-[10px] font-mono tracking-widest text-[#ff6600] uppercase font-bold flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-[#ff6600] rounded-full animate-ping" />
                  <span>📖 Reader Mode Active</span>
                </span>
                <button 
                  onClick={() => setIsReaderMode(false)}
                  className="text-[10px] text-zinc-500 hover:text-white font-mono"
                >
                  Exit Reader
                </button>
              </div>
              <h1 className="text-3xl font-sans font-bold text-white tracking-tight leading-tight">{activeTab.title}</h1>
              <div className="text-[11px] font-sans text-zinc-500 font-bold uppercase tracking-wider">Source: {activeTab.url}</div>
              <div className="space-y-4 text-xs font-light mt-6 leading-relaxed">
                <p>
                  This content is distilled clean from styling, background assets, cookie banners, tracking scripts, and widget sidebars for maximum reading efficiency and visual comfort.
                </p>
                <p>
                  When launching a robust workspace environment such as DeoBrowser, typography proportions, padding density, and cognitive safety are core principles of elite engineering. By utilizing a serif reader pane, your eye is protected from high-density blue emission backgrounds.
                </p>
                <p>
                  You are browsing in the <b>{currentWorkspace}</b> space context. You can toggle tabs, clear history records, or access physical files back in our Explorer.
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col space-y-2 text-left">
              {/* Security info banner */}
              <div className="flex items-center justify-between bg-zinc-900/80 p-2 text-[10px] text-zinc-400 select-none rounded-xl border border-white/5">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Loading target page in Deo Secure Browser sandbox...</span>
                </div>
                <div className="flex space-x-2 items-center">
                  <span className="bg-zinc-850 px-1.5 py-0.5 rounded text-[9px] font-mono border border-white/5">Deo Engine Integration</span>
                  <span className="text-zinc-600 font-bold">•</span>
                  <button 
                    onClick={handleHomeBtn} 
                    className="text-indigo-400 hover:underline font-bold cursor-pointer"
                  >
                    Home
                  </button>
                </div>
              </div>
              
              <div className="flex-grow w-full rounded-xl bg-white overflow-hidden border border-white/10 relative">
                <iframe 
                  src={`/api/proxy?url=${encodeURIComponent(activeTab.url)}`} 
                  className="w-full h-full bg-white text-black"
                  title="DeoBrowser Viewport"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </div>
            </div>
          )}

        </div>

        {/* Footer info stats */}
        <div className="h-7 border-t border-white/5 bg-zinc-950 select-none text-[9.5px] text-zinc-500 flex items-center justify-between px-4 flex-shrink-0">
          <span>Active Session Tabs: {tabs.length}</span>
          <span>Deo Engine Kernel v1.5 • Deo Secure Browser ready</span>
        </div>

      </div>

    </div>
  );
}
