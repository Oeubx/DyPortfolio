import React, { useEffect, useState } from 'react';
import { BarChart3, RefreshCw, Calendar, User, Mail, Tag, Trash2, Download } from 'lucide-react';
import { DownloadLogEntry } from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';

type TelemetryConfirm =
  | { type: 'delete-one'; id: string }
  | { type: 'clear-all'; count: number };

export const AnalyticsViewer: React.FC = () => {
  const [logs, setLogs] = useState<DownloadLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pendingConfirm, setPendingConfirm] = useState<TelemetryConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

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

  const executeConfirm = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    try {
      if (pendingConfirm.type === 'delete-one') {
        const ok = await dataService.deleteDownloadLog(pendingConfirm.id);
        if (ok) {
          setLogs((prev) => prev.filter((item) => item.id !== pendingConfirm.id));
        }
      } else {
        const ok = await dataService.clearDownloadLogs();
        if (ok) {
          setLogs([]);
        }
      }
    } finally {
      setConfirmBusy(false);
      setPendingConfirm(null);
    }
  };

  const handleExportCsv = () => {
    if (logs.length === 0) return;
    const escape = (val?: string | number | boolean) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = ['Downloaded At', 'Visitor Name', 'Contact', 'Purpose', 'Preset', 'Items'];
    const rows = logs.map((l) =>
      [
        escape(l.downloadedAt ? new Date(l.downloadedAt).toISOString() : ''),
        escape(l.userName || 'Anonymous'),
        escape(l.userEmail || ''),
        escape(l.downloadReason || 'Direct Download'),
        escape(l.presetName),
        escape(l.selectedItemCount ?? 0),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dyportfolio-download-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setPendingConfirm({ type: 'clear-all', count: logs.length })}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-semibold text-fg-secondary hover:text-status-error hover:border-status-error/50 transition disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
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
                        onClick={() => setPendingConfirm({ type: 'delete-one', id: log.id! })}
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

      <ConfirmModal
        isOpen={pendingConfirm !== null}
        title={
          pendingConfirm?.type === 'clear-all'
            ? `Clear all ${pendingConfirm.count} download logs?`
            : 'Delete download log entry?'
        }
        description={
          pendingConfirm?.type === 'clear-all'
            ? 'All recorded download telemetry and lead feedback entries will be permanently deleted from Supabase. This cannot be undone.'
            : 'This download log entry will be permanently removed from Supabase.'
        }
        confirmLabel={pendingConfirm?.type === 'clear-all' ? 'Clear All Logs' : 'Delete Entry'}
        variant="danger"
        isLoading={confirmBusy}
        onConfirm={executeConfirm}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
