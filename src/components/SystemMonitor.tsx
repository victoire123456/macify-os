/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useMacifyStore } from '../store/macifyStore';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { Cpu, HardDrive, Network, Layers, AlertCircle, XCircle } from 'lucide-react';

export default function SystemMonitor() {
  const { systemMetrics, processes, fetchSystemStats } = useMacifyStore();
  const [activeTab, setActiveTab] = useState<'cpu' | 'ram' | 'network' | 'processes'>('cpu');
  const [localProcesses, setLocalProcesses] = useState<any[]>([]);

  // Periodically synchronize state locally
  useEffect(() => {
    setLocalProcesses(processes);
  }, [processes]);

  // Kill Process Event Handler
  const handleKillProcess = (id: string, name: string) => {
    setLocalProcesses((prev) => prev.filter((p) => p.id !== id));
    // Trigger visual toast or flash can be done simply
  };

  // Safe formatting helpers as data loaders
  const formatChartData = (dataArray: number[]) => {
    return dataArray.map((val, idx) => ({
      time: `${idx * 2}s`,
      value: val,
    }));
  };

  const formattedCpu = formatChartData(systemMetrics.cpu);
  const formattedRam = formatChartData(systemMetrics.ram);
  const formattedNet = systemMetrics.networkIn.map((inc, i) => ({
    time: `${i * 2}s`,
    incoming: inc,
    outgoing: systemMetrics.networkOut[i] || 10,
  }));

  const activeCpuVal = systemMetrics.cpu[systemMetrics.cpu.length - 1] || 18.4;
  const activeRamVal = systemMetrics.ram[systemMetrics.ram.length - 1] || 42.1;
  const totalDiskUsed = systemMetrics.disk;

  return (
    <div className="flex flex-col h-full bg-zinc-950/20 text-white select-none">
      {/* Metrics Mini-Headers Row */}
      <div className="grid grid-cols-4 border-b border-white/10 select-none bg-zinc-950/40 divide-x divide-white/10">
        {/* CPU Tab Select */}
        <button
          onClick={() => setActiveTab('cpu')}
          className={`flex flex-col p-4.5 text-left cursor-pointer transition-colors ${
            activeTab === 'cpu' ? 'bg-white/5 border-b-2 border-indigo-500' : 'hover:bg-white/2'
          }`}
        >
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-extrabold text-zinc-400 tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-rose-500" />
            <span>CPU Active</span>
          </div>
          <span className="text-xl font-bold font-mono mt-1 text-zinc-100">{activeCpuVal}%</span>
          <span className="text-[9px] opacity-60 mt-0.5">8 Cores active (HyperThread)</span>
        </button>

        {/* RAM Tab Select */}
        <button
          onClick={() => setActiveTab('ram')}
          className={`flex flex-col p-4.5 text-left cursor-pointer transition-colors ${
            activeTab === 'ram' ? 'bg-white/5 border-b-2 border-indigo-500' : 'hover:bg-white/2'
          }`}
        >
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-extrabold text-zinc-400 tracking-wider">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>RAM commit</span>
          </div>
          <span className="text-xl font-bold font-mono mt-1 text-zinc-100">{activeRamVal}%</span>
          <span className="text-[9px] opacity-60 mt-0.5">Using 7.4 GB of 16.0 GB</span>
        </button>

        {/* Network Connections */}
        <button
          onClick={() => setActiveTab('network')}
          className={`flex flex-col p-4.5 text-left cursor-pointer transition-colors ${
            activeTab === 'network' ? 'bg-white/5 border-b-2 border-slate-500' : 'hover:bg-white/2'
          }`}
        >
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-extrabold text-zinc-400 tracking-wider">
            <Network className="w-3.5 h-3.5 text-emerald-400" />
            <span>Network Link</span>
          </div>
          <span className="text-xl font-bold font-mono mt-1 text-zinc-100">
            {systemMetrics.networkIn[systemMetrics.networkIn.length - 1] || '120'} Mbps
          </span>
          <span className="text-[9px] opacity-60 mt-0.5">Ingress latency: 12ms</span>
        </button>

        {/* Process Lists */}
        <button
          onClick={() => setActiveTab('processes')}
          className={`flex flex-col p-4.5 text-left cursor-pointer transition-colors ${
            activeTab === 'processes' ? 'bg-white/5 border-b-2 border-slate-500' : 'hover:bg-white/2'
          }`}
        >
          <div className="flex items-center space-x-1.5 text-[10px] uppercase font-extrabold text-zinc-400 tracking-wider">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>Processes Thread</span>
          </div>
          <span className="text-xl font-bold font-mono mt-1 text-zinc-100">{localProcesses.length} Running</span>
          <span className="text-[9px] opacity-60 mt-0.5">SQLite & kernel processes active</span>
        </button>
      </div>

      {/* Primary Chart Visualization Space */}
      <div className="flex-1 p-6 relative flex flex-col justify-between">
        {activeTab === 'cpu' && (
          <div className="flex flex-col h-full justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">Processor load history</h3>
              <p className="text-[10px] text-zinc-500 mt-1">Real-time live CPU activity graph plotted at 2s polling loops.</p>
            </div>

            <div className="flex-1 h-64 mt-4 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedCpu} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={9} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(9,9,11,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#f43f5e" strokeWidth={1.5} fillOpacity={1} fill="url(#colorCpu)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'ram' && (
          <div className="flex flex-col h-full justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">Memory commit load history</h3>
              <p className="text-[10px] text-zinc-500 mt-1">Symmetrical allocation curves monitoring heap & swap space.</p>
            </div>

            <div className="flex-1 h-64 mt-4 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedRam} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={9} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(9,9,11,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={1.5} fillOpacity={1} fill="url(#colorRam)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'network' && (
          <div className="flex flex-col h-full justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">Network activity graph (ingress/egress)</h3>
              <p className="text-[10px] text-zinc-500 mt-1">Measuring socket bandwidth and dynamic stream packets in real-time.</p>
            </div>

            <div className="flex-1 h-64 mt-4 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedNet} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={9} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(9,9,11,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px' }}
                  />
                  <Line type="monotone" dataKey="incoming" stroke="#10b981" strokeWidth={1.5} dot={false} name="Incoming Packets" />
                  <Line type="monotone" dataKey="outgoing" stroke="#f43f5e" strokeWidth={1.5} dot={false} name="Outgoing Packets" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'processes' && (
          <div className="flex flex-col flex-1 min-h-0 bg-zinc-950/30 rounded-xl border border-white/5 select-none overflow-hidden h-64">
            {/* Header process */}
            <div className="grid grid-cols-5 px-4.5 py-2.5 bg-zinc-950/60 text-[9.5px] uppercase font-extrabold text-zinc-400 tracking-wider border-b border-white/5">
              <span className="col-span-2">Task Name</span>
              <span className="text-right">CPU Loading</span>
              <span className="text-right">Memory (MB)</span>
              <span className="text-right">Operations</span>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto divide-y divide-white/5 scrollbar-thin scrollbar-thumb-white/5">
              {localProcesses.map((p) => (
                <div
                  key={p.id}
                  className="grid grid-cols-5 px-4.5 py-3 text-xs text-white/90 items-center hover:bg-white/2 transition-colors group"
                >
                  <span className="col-span-2 font-bold truncate pr-3">{p.name}</span>
                  <span className="text-right font-mono text-zinc-300 font-semibold">{p.cpu}%</span>
                  <span className="text-right font-mono text-zinc-300">{p.ram} MB</span>
                  <div className="text-right flex items-center justify-end">
                    <button
                      onClick={() => handleKillProcess(p.id, p.name)}
                      className="px-2 py-0.8 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 rounded text-[9.5px] font-extrabold text-rose-400 hover:text-white transition-all cursor-pointer inline-flex items-center space-x-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>End Task</span>
                    </button>
                  </div>
                </div>
              ))}
              {localProcesses.length === 0 && (
                <p className="text-zinc-500 text-center py-20 text-xs">All simulated processes suspended.</p>
              )}
            </div>
          </div>
        )}

        {/* Disk statistics footer */}
        <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4 select-none">
          <div className="flex items-center space-x-2 text-xs text-zinc-400">
            <HardDrive className="w-4 h-4 text-zinc-500" />
            <span>NVMe Storage Partition (C: Pool): <b>262 GB Free</b> of 512 GB</span>
          </div>

          <div className="text-[10px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-md text-zinc-400 font-mono">
            SQLite Database File: <b>34 KB</b> (Ready)
          </div>
        </div>
      </div>
    </div>
  );
}
