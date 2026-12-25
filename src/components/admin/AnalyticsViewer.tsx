import React, { useEffect, useState } from 'react';
import { BarChart3, RefreshCw, Calendar, User, Mail, Tag, Trash2 } from 'lucide-react';
import { DownloadLogEntry } from '../../types';
import { dataService } from '../../lib/supabaseClient';

export const AnalyticsViewer: React.FC = () => {
  const [logs, setLogs] = useState<DownloadLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await dataService.getDownloadLogs();
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch download logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLog = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('Delete this download log entry?')) return;
    const ok = await dataService.deleteDownloadLog(id);
    if (ok) {
      setLogs((prev) => prev.filter((item) => item.id !== id));
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <span>Resume Download Telemetry</span>
          </h4>
          <p className="text-xs text-fg-muted">
            Real-time audit log of resume downloads, visitor contact leads, and stated purposes.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl border border-border-default bg-bg-surface">
          <div className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider">
            Total Downloads
          </div>
          <div className="text-2xl font-black text-fg-primary mt-1">
            {logs.length}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-border-default bg-bg-surface">
          <div className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider">
            Identified Leads
          </div>
          <div className="text-2xl font-black text-fg-primary mt-1">
            {logs.filter((l) => l.userName || l.userEmail).length}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-border-default bg-bg-surface">
          <div className="text-[11px] font-semibold text-fg-muted uppercase tracking-wider">
            Primary Reason
          </div>
          <div className="text-sm font-bold text-fg-primary mt-2 truncate">
            {logs[0]?.downloadReason || 'Hiring / Review'}
          </div>
        </div>
      </div>

      {/* Table Stack */}
      {logs.length === 0 ? (
        <div className="text-center py-12 text-xs text-fg-muted border border-dashed border-border-default rounded-xl">
          No download events recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto border border-border-default rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-default bg-bg-surface/60 font-semibold text-fg-secondary">
              <tr>
                <th className="px-4 py-2.5">Date & Time</th>
                <th className="px-4 py-2.5">Visitor / Lead</th>
                <th className="px-4 py-2.5">Contact</th>
                <th className="px-4 py-2.5">Purpose ("Why")</th>
                <th className="px-4 py-2.5">Preset</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default bg-bg-primary">
              {logs.map((log, idx) => (
                <tr key={log.id || idx} className="hover:bg-bg-surface/40 transition">
                  <td className="px-4 py-3 whitespace-nowrap text-fg-muted font-mono text-[11px]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-fg-muted" />
                      {log.downloadedAt ? new Date(log.downloadedAt).toLocaleString() : 'Just now'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-medium text-fg-primary">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-fg-muted" />
                      {log.userName || <span className="text-fg-muted italic">Anonymous Visitor</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-fg-secondary">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-fg-muted" />
                      {log.userEmail || <span className="text-fg-muted">—</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate text-fg-secondary">
                    {log.downloadReason || <span className="text-fg-muted italic">Direct Download</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border border-border-default text-fg-secondary bg-bg-surface">
                      <Tag className="w-2.5 h-2.5" />
                      {log.presetName}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    {log.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-1 rounded text-fg-muted hover:text-status-error transition"
                        title="Delete log entry"
                        aria-label="Delete log entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
