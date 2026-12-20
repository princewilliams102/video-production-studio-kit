import { useMemo, useState } from 'react';
import { ArrowUpRight, Download, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type {
  AdFormat,
  AdPlatform,
  TrackerEntry,
  TrackerStatus,
} from '../types/ugc';

interface TrackerViewProps {
  entries: TrackerEntry[];
  onChange: () => Promise<void>;
  onRemakeWinner: (entry: TrackerEntry) => void;
}

const FORMATS: AdFormat[] = [
  'Talking Head',
  'Plain UGC + VO',
  'Animated Graphics',
  'Doctor Authority',
  'Demo First',
  'Before / After',
  'Unboxing',
  'Walk & Talk',
  'Reaction',
];
const PLATFORMS: AdPlatform[] = ['TikTok', 'Instagram', 'Meta', 'YouTube'];
const STATUSES: TrackerStatus[] = ['Testing', 'Live', 'Winner', 'Killed'];

const STATUS_COLOR: Record<TrackerStatus, string> = {
  Winner: 'text-emerald-400',
  Live: 'text-[#F4F3ED]',
  Testing: 'text-amber-300',
  Killed: 'text-red-400',
};

export function TrackerView({
  entries,
  onChange,
  onRemakeWinner,
}: TrackerViewProps) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [hook, setHook] = useState('');
  const [format, setFormat] = useState<AdFormat>('Talking Head');
  const [platform, setPlatform] = useState<AdPlatform>('TikTok');
  const [views, setViews] = useState('');
  const [status, setStatus] = useState<TrackerStatus>('Live');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avgViews = useMemo(() => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, e) => acc + e.views, 0);
    return Math.round(sum / entries.length);
  }, [entries]);

  const remakeThreshold = avgViews * 2;
  const flaggedCount = useMemo(
    () =>
      remakeThreshold > 0
        ? entries.filter((e) => e.views >= remakeThreshold).length
        : 0,
    [entries, remakeThreshold]
  );

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiRequest('/api/tracker', {
        method: 'POST',
        body: JSON.stringify({
          date,
          hook,
          format,
          platform,
          views: Number(views) || 0,
          status,
        }),
      });
      setHook('');
      setViews('');
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log ad');
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange(entry: TrackerEntry, nextStatus: TrackerStatus) {
    try {
      await apiRequest(`/api/tracker/${entry.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status');
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiRequest(`/api/tracker/${id}`, { method: 'DELETE' });
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  function exportCsv() {
    const header = ['Date', 'Hook', 'Format', 'Platform', 'Views', 'Status', 'RemakeFlag'];
    const rows = entries.map((e) => [
      e.date,
      `"${e.hook.replace(/"/g, '""')}"`,
      e.format,
      e.platform,
      e.views,
      e.status,
      remakeThreshold > 0 && e.views >= remakeThreshold ? 'Remake x5' : '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'adfoundry-ad-tracker.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
            Ad Tracker
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#9CA39E] tabular-nums">
            <span>{entries.length} logged</span>
            <span aria-hidden="true">·</span>
            <span>Avg {avgViews.toLocaleString()} views</span>
            <span aria-hidden="true">·</span>
            <span>2× threshold {remakeThreshold.toLocaleString()}</span>
            <span aria-hidden="true">·</span>
            <span className={flaggedCount > 0 ? 'font-medium text-[#DFFF00]' : ''}>
              {flaggedCount} flagged Remake ×5
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={entries.length === 0}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#131614] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-md border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Quick Log Bar */}
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.08] bg-[#131614] p-4 sm:grid-cols-12"
      >
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-2 font-mono text-xs tabular-nums text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none sm:col-span-2"
        />
        <input
          required
          value={hook}
          onChange={(e) => setHook(e.target.value)}
          placeholder="Opening hook shipped..."
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none sm:col-span-4"
        />
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as AdFormat)}
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none sm:col-span-2"
        >
          {FORMATS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value as AdPlatform)}
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none sm:col-span-1"
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          value={views}
          onChange={(e) => setViews(e.target.value)}
          placeholder="Views"
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-2 font-mono text-xs tabular-nums text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none sm:col-span-1"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as TrackerStatus)}
          className="rounded-md border border-white/[0.1] bg-[#0B0D0C] px-2 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none sm:col-span-1"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-1 rounded-md bg-[#DFFF00] px-3 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50 sm:col-span-1"
        >
          <Plus className="h-3.5 w-3.5" />
          Log
        </button>
      </form>

      {/* Tracker Table */}
      {entries.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131614] px-6 py-14 text-center">
          <p className="font-display text-base font-medium text-[#F4F3ED]">
            No shipped ads logged
          </p>
          <p className="mt-1 text-sm text-[#9CA39E]">
            Log views after posting. Any ad exceeding 2× your average views is flagged to remake
            with 5 new hooks on the same body.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#131614]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#181C1A] text-xs font-medium text-[#9CA39E]">
                <th className="py-2.5 pl-4 pr-3 font-medium">Date</th>
                <th className="px-3 py-2.5 font-medium">Hook</th>
                <th className="px-3 py-2.5 font-medium">Format · Channel</th>
                <th className="px-3 py-2.5 font-medium text-right">Views</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {entries.map((entry) => {
                const isWinner = remakeThreshold > 0 && entry.views >= remakeThreshold;
                return (
                  <tr key={entry.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 pl-4 pr-3 font-mono text-xs tabular-nums text-[#9CA39E] whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="max-w-md px-3 py-3">
                      <div className="font-medium text-[#F4F3ED]">{entry.hook}</div>
                      {isWinner && (
                        <div className="mt-0.5 text-xs font-medium text-[#DFFF00]">
                          Remake ×5 — above 2× average ({remakeThreshold.toLocaleString()})
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-[#9CA39E] whitespace-nowrap">
                      {entry.format} · {entry.platform}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs font-medium tabular-nums text-[#F4F3ED] whitespace-nowrap">
                      {entry.views.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <select
                        value={entry.status}
                        onChange={(e) =>
                          handleStatusChange(entry, e.target.value as TrackerStatus)
                        }
                        className={`bg-[#131614] text-xs font-medium focus:outline-none ${STATUS_COLOR[entry.status]}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onRemakeWinner(entry)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#DFFF00] hover:underline"
                        >
                          Remake ×5
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          className="text-[#7F8782] hover:text-red-400"
                          aria-label="Delete tracker entry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
