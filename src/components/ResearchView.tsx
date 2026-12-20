import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileJson,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { META_CAPTURE_SCRIPT } from '../lib/promptEngine';
import type {
  AdApprovalStatus,
  AdFormat,
  AdPlatform,
  ResearchAd,
} from '../types/ugc';

interface ResearchViewProps {
  ads: ResearchAd[];
  onChange: () => Promise<void>;
  onCloneToStudio: (ad: ResearchAd) => void;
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

const PLATFORMS: AdPlatform[] = ['Meta', 'TikTok', 'Instagram', 'YouTube'];

const STATUS_STYLE: Record<AdApprovalStatus, string> = {
  approved: 'text-emerald-400',
  revise: 'text-amber-300',
  rejected: 'text-red-400',
  pending: 'text-[#9CA39E]',
};

const STATUS_LABEL: Record<AdApprovalStatus, string> = {
  approved: 'Approved',
  revise: 'Revise',
  rejected: 'Rejected',
  pending: 'Pending',
};

export function ResearchView({
  ads,
  onChange,
  onCloneToStudio,
}: ResearchViewProps) {
  const [query, setQuery] = useState('');
  const [durableOnly, setDurableOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | AdApprovalStatus>('all');
  const [selected, setSelected] = useState<ResearchAd | null>(null);
  const [modal, setModal] = useState<'none' | 'add' | 'import' | 'capture' | 'teardown'>('none');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedCapture, setCopiedCapture] = useState(false);

  // Add Ad form
  const [brand, setBrand] = useState('');
  const [platform, setPlatform] = useState<AdPlatform>('Meta');
  const [format, setFormat] = useState<AdFormat>('Talking Head');
  const [daysRunning, setDaysRunning] = useState('30');
  const [hook, setHook] = useState('');
  const [beatOrder, setBeatOrder] = useState('');
  const [proof, setProof] = useState('');
  const [offer, setOffer] = useState('');
  const [cta, setCta] = useState('');
  const [transcript, setTranscript] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  // Import JSON
  const [importText, setImportText] = useState('');

  // AI Teardown
  const [teardownBrand, setTeardownBrand] = useState('');
  const [teardownInput, setTeardownInput] = useState('');
  const [teardownResult, setTeardownResult] = useState<{
    hook: string;
    format: AdFormat;
    beatOrder: string[];
    proof: string;
    offer: string;
    cta: string;
    reusableTemplate: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ads.filter((ad) => {
      if (durableOnly && ad.daysRunning < 30) return false;
      if (statusFilter !== 'all' && ad.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ad.brand.toLowerCase().includes(q) ||
        ad.hook.toLowerCase().includes(q) ||
        ad.format.toLowerCase().includes(q) ||
        ad.transcript.toLowerCase().includes(q)
      );
    });
  }, [ads, query, durableOnly, statusFilter]);

  const approvedCount = ads.filter((a) => a.status === 'approved').length;
  const durableCount = ads.filter((a) => a.daysRunning >= 30).length;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiRequest('/api/research', {
        method: 'POST',
        body: JSON.stringify({
          brand,
          platform,
          format,
          daysRunning: Number(daysRunning) || 0,
          hook,
          beatOrder: beatOrder
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          proof,
          offer,
          cta,
          transcript,
          sourceUrl,
        }),
      });
      setBrand('');
      setHook('');
      setBeatOrder('');
      setProof('');
      setOffer('');
      setCta('');
      setTranscript('');
      setSourceUrl('');
      setModal('none');
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save ad');
    } finally {
      setBusy(false);
    }
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const parsed = JSON.parse(importText);
      const items = Array.isArray(parsed) ? parsed : parsed.items;
      await apiRequest('/api/research/import', {
        method: 'POST',
        body: JSON.stringify({ items }),
      });
      setImportText('');
      setModal('none');
      await onChange();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Invalid JSON. Paste an array of captured ads.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleRunTeardown(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await apiRequest<{
        result: {
          hook: string;
          format: AdFormat;
          beatOrder: string[];
          proof: string;
          offer: string;
          cta: string;
          reusableTemplate: string;
        };
      }>('/api/ai/teardown', {
        method: 'POST',
        body: JSON.stringify({
          brand: teardownBrand,
          transcript: teardownInput,
        }),
      });
      setTeardownResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Teardown failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveTeardown() {
    if (!teardownResult) return;
    setError(null);
    setBusy(true);
    try {
      await apiRequest('/api/research', {
        method: 'POST',
        body: JSON.stringify({
          brand: teardownBrand.trim() || 'Captured Ad',
          platform: 'Meta',
          format: FORMATS.includes(teardownResult.format)
            ? teardownResult.format
            : 'Talking Head',
          daysRunning: 30,
          hook: teardownResult.hook,
          beatOrder: teardownResult.beatOrder,
          proof: teardownResult.proof,
          offer: teardownResult.offer,
          cta: teardownResult.cta,
          transcript: teardownInput,
          notes: teardownResult.reusableTemplate,
        }),
      });
      setTeardownBrand('');
      setTeardownInput('');
      setTeardownResult(null);
      setModal('none');
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save teardown');
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(ad: ResearchAd, status: AdApprovalStatus) {
    setError(null);
    try {
      const data = await apiRequest<{ item: ResearchAd }>(`/api/research/${ad.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setSelected(data.item);
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    }
  }

  async function deleteAd(id: string) {
    setError(null);
    try {
      await apiRequest(`/api/research/${id}`, { method: 'DELETE' });
      if (selected?.id === id) setSelected(null);
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  function copyCaptureScript() {
    navigator.clipboard.writeText(META_CAPTURE_SCRIPT);
    setCopiedCapture(true);
    setTimeout(() => setCopiedCapture(false), 1800);
  }

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
            Ad Research
          </h1>
          <div className="mt-1 flex items-center gap-2 text-xs text-[#9CA39E] tabular-nums">
            <span>{ads.length} captured</span>
            <span aria-hidden="true">·</span>
            <span>{durableCount} running 30+ days</span>
            <span aria-hidden="true">·</span>
            <span>{approvedCount} approved</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setModal('capture');
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#131614] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] whitespace-nowrap shrink-0"
          >
            <Code2 className="h-3.5 w-3.5" />
            Capture Script
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setModal('import');
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#131614] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] whitespace-nowrap shrink-0"
          >
            <FileJson className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setTeardownResult(null);
              setModal('teardown');
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#131614] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#DFFF00]" />
            AI Teardown
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setModal('add');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#DFFF00] px-3.5 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Ad
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-md border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B726E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by brand, hook, format, or transcript..."
            className="w-full rounded-md border border-white/[0.1] bg-[#131614] py-2 pl-9 pr-3 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDurableOnly((v) => !v)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              durableOnly
                ? 'border-[#DFFF00] bg-[#DFFF00] text-[#0B0D0C]'
                : 'border-white/[0.1] bg-[#131614] text-[#9CA39E] hover:text-[#F4F3ED]'
            }`}
          >
            30+ Days Only
          </button>

          <div className="inline-flex items-center rounded-md border border-white/[0.08] bg-[#131614] p-0.5">
            {(['all', 'pending', 'approved', 'revise', 'rejected'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === s
                    ? 'bg-[#DFFF00] text-[#0B0D0C]'
                    : 'text-[#9CA39E] hover:text-[#F4F3ED]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Table or Clean Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131614] px-6 py-16 text-center">
          <p className="font-display text-base font-medium text-[#F4F3ED]">
            {ads.length === 0 ? 'No captured ads yet' : 'No ads match current filters'}
          </p>
          <p className="mt-1.5 text-sm text-[#9CA39E]">
            {ads.length === 0
              ? 'Capture running Meta/TikTok ads via JSON, paste a transcript for AI teardown, or log one manually.'
              : 'Clear search terms or relax the 30+ day filter.'}
          </p>
          {ads.length === 0 && (
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setModal('teardown')}
                className="rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] whitespace-nowrap"
              >
                Run AI Teardown
              </button>
              <button
                type="button"
                onClick={() => setModal('import')}
                className="rounded-md border border-white/[0.1] bg-[#181C1A] px-4 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] whitespace-nowrap"
              >
                Import Meta JSON
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#131614]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#181C1A] text-xs font-medium text-[#9CA39E]">
                <th className="py-2.5 pl-4 pr-3 font-medium">Brand</th>
                <th className="px-3 py-2.5 font-medium">Channel · Format</th>
                <th className="px-3 py-2.5 font-medium text-right">Days</th>
                <th className="px-3 py-2.5 font-medium">Opening Hook</th>
                <th className="px-3 py-2.5 font-medium">Gate</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((ad) => (
                <tr
                  key={ad.id}
                  onClick={() => setSelected(ad)}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="py-3 pl-4 pr-3 font-medium text-[#F4F3ED] whitespace-nowrap">
                    {ad.brand}
                  </td>
                  <td className="px-3 py-3 text-xs text-[#9CA39E] whitespace-nowrap">
                    {ad.platform} · {ad.format}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[#DFFF00] whitespace-nowrap">
                    {ad.daysRunning}d
                  </td>
                  <td className="max-w-md px-3 py-3 text-[#E2E4DC] truncate">{ad.hook}</td>
                  <td
                    className={`px-3 py-3 text-xs font-medium whitespace-nowrap ${STATUS_STYLE[ad.status]}`}
                  >
                    {STATUS_LABEL[ad.status]}
                  </td>
                  <td
                    className="py-3 pl-3 pr-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onCloneToStudio(ad)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#DFFF00] hover:underline"
                    >
                      Clone
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-over Inspector Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-[2px]"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#131614]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                  {selected.brand}
                </h2>
                <p className="mt-0.5 text-xs text-[#9CA39E] tabular-nums">
                  {selected.platform} · {selected.format} · {selected.daysRunning} days active
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-md p-1.5 text-[#9CA39E] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
                aria-label="Close inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
              <div>
                <p className="text-xs font-medium text-[#9CA39E]">Opening Hook</p>
                <p className="mt-1 font-medium text-[#F4F3ED]">{selected.hook}</p>
              </div>

              {selected.beatOrder.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#9CA39E]">Beat Order</p>
                  <ol className="mt-1.5 space-y-1 text-[#E2E4DC]">
                    {selected.beatOrder.map((beat, i) => (
                      <li key={i} className="font-mono text-xs">
                        {i + 1}. {beat}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-medium text-[#9CA39E]">Proof</p>
                  <p className="mt-1 text-xs text-[#E2E4DC]">{selected.proof || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#9CA39E]">Offer</p>
                  <p className="mt-1 text-xs text-[#E2E4DC]">{selected.offer || '—'}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#9CA39E]">CTA</p>
                  <p className="mt-1 text-xs text-[#E2E4DC]">{selected.cta || '—'}</p>
                </div>
              </div>

              {selected.notes && (
                <div className="border-t border-white/[0.08] pt-4">
                  <p className="text-xs font-medium text-[#9CA39E]">Reusable Format Template</p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-[#E2E4DC] whitespace-pre-wrap">
                    {selected.notes}
                  </p>
                </div>
              )}

              {selected.transcript && (
                <div className="border-t border-white/[0.08] pt-4">
                  <p className="text-xs font-medium text-[#9CA39E]">Source Transcript</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#E2E4DC] whitespace-pre-wrap">
                    {selected.transcript}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-1.5">
                {(['approved', 'revise', 'rejected'] as AdApprovalStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateStatus(selected, st)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                      selected.status === st
                        ? 'border-[#DFFF00] bg-[#DFFF00] text-[#0B0D0C]'
                        : 'border-white/[0.1] bg-[#181C1A] text-[#9CA39E] hover:text-[#F4F3ED]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => deleteAd(selected.id)}
                  className="rounded-md border border-white/[0.1] p-1.5 text-[#9CA39E] hover:border-red-500/40 hover:text-red-400"
                  aria-label="Delete ad"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onCloneToStudio(selected);
                  setSelected(null);
                }}
                className="rounded-md bg-[#DFFF00] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] whitespace-nowrap"
              >
                Send to Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Ad Modal */}
      {modal === 'add' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModal('none')}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-4 rounded-xl border border-white/[0.1] bg-[#131614] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Log Captured Ad
              </h2>
              <button type="button" onClick={() => setModal('none')}>
                <X className="h-4 w-4 text-[#9CA39E]" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Brand</label>
                <input
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as AdPlatform)}
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Days Active</label>
                <input
                  type="number"
                  min={0}
                  value={daysRunning}
                  onChange={(e) => setDaysRunning(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-sm tabular-nums text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as AdFormat)}
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                >
                  {FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Offer / CTA</label>
                <input
                  value={offer}
                  onChange={(e) => setOffer(e.target.value)}
                  placeholder="e.g. Pay on delivery across Nigeria"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA39E]">Opening Hook (0–3s)</label>
              <input
                required
                value={hook}
                onChange={(e) => setHook(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA39E]">
                Beat Order (one per line)
              </label>
              <textarea
                rows={3}
                value={beatOrder}
                onChange={(e) => setBeatOrder(e.target.value)}
                placeholder={'0-3s Hook\n3-9s Demo\n9-15s Proof + CTA'}
                className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA39E]">Transcript</label>
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModal('none')}
                className="rounded-md border border-white/[0.1] px-4 py-2 text-xs font-medium text-[#9CA39E] hover:text-[#F4F3ED]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save Ad'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* AI Teardown Modal */}
      {modal === 'teardown' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModal('none')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-4 rounded-xl border border-white/[0.1] bg-[#131614] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                AI Winning Ad Teardown
              </h2>
              <button type="button" onClick={() => setModal('none')}>
                <X className="h-4 w-4 text-[#9CA39E]" />
              </button>
            </div>

            <form onSubmit={handleRunTeardown} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">Brand (optional)</label>
                <input
                  value={teardownBrand}
                  onChange={(e) => setTeardownBrand(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#9CA39E]">
                  Paste Ad Transcript or Copy
                </label>
                <textarea
                  required
                  rows={5}
                  value={teardownInput}
                  onChange={(e) => setTeardownInput(e.target.value)}
                  placeholder="Paste the spoken transcript of a 30+ day winning ad..."
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50"
                >
                  {busy ? 'Analyzing...' : 'Extract Structure'}
                </button>
              </div>
            </form>

            {teardownResult && (
              <div className="space-y-3 border-t border-white/[0.08] pt-4 text-xs">
                <div>
                  <span className="font-medium text-[#9CA39E]">Hook: </span>
                  <span className="font-medium text-[#F4F3ED]">{teardownResult.hook}</span>
                </div>
                <div>
                  <span className="font-medium text-[#9CA39E]">Format: </span>
                  <span className="text-[#DFFF00]">{teardownResult.format}</span>
                </div>
                <div>
                  <span className="font-medium text-[#9CA39E]">Beats:</span>
                  <ul className="mt-1 space-y-0.5 font-mono text-[#E2E4DC]">
                    {teardownResult.beatOrder.map((b, i) => (
                      <li key={i}>
                        {i + 1}. {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-medium text-[#9CA39E]">Reusable Template: </span>
                  <p className="mt-1 font-mono text-[#E2E4DC]">{teardownResult.reusableTemplate}</p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleSaveTeardown}
                    disabled={busy}
                    className="rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50"
                  >
                    Save to Research
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Import JSON Modal */}
      {modal === 'import' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModal('none')}
        >
          <form
            onSubmit={handleImport}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-4 rounded-xl border border-white/[0.1] bg-[#131614] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Import Captured JSON
              </h2>
              <button type="button" onClick={() => setModal('none')}>
                <X className="h-4 w-4 text-[#9CA39E]" />
              </button>
            </div>
            <textarea
              required
              rows={8}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='[{"brand":"...", "daysRunning":45, "hook":"...", "transcript":"..."}]'
              className="w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModal('none')}
                className="rounded-md border border-white/[0.1] px-4 py-2 text-xs font-medium text-[#9CA39E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50"
              >
                {busy ? 'Importing...' : 'Import Ads'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Capture Script Modal */}
      {modal === 'capture' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModal('none')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl space-y-4 rounded-xl border border-white/[0.1] bg-[#131614] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Meta Ad Library Capture Script
              </h2>
              <button type="button" onClick={() => setModal('none')}>
                <X className="h-4 w-4 text-[#9CA39E]" />
              </button>
            </div>
            <p className="text-xs text-[#9CA39E]">
              Open Meta Ad Library, filter for active ads, paste this into DevTools Console, then
              paste the copied JSON into Import JSON.
            </p>
            <pre className="max-h-72 overflow-auto rounded-lg border border-white/[0.08] bg-[#0B0D0C] p-3 font-mono text-xs text-[#E2E4DC]">
              {META_CAPTURE_SCRIPT}
            </pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={copyCaptureScript}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000]"
              >
                {copiedCapture ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCapture ? 'Copied' : 'Copy Script'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
