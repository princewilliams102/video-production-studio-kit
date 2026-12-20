import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Globe,
  Layers,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ALL_34_VIDEO_FORMATS, NIGERIAN_AUDIO_PRESETS } from '../lib/creatorCast';
import { VISUAL_STYLE_MODES } from '../lib/promptEngine';
import type {
  AdFormat,
  ContentMode,
  CreatorPersona,
  InfraConfig,
  RenderResolution,
  UrlCopyVariation,
  UrlScanResult,
  VideoBatch,
  VisualStyleMode,
} from '../types/ugc';

interface CopyEngineViewProps {
  scans: UrlScanResult[];
  creators: CreatorPersona[];
  infra: InfraConfig;
  initialUrl?: string;
  onScanSaved: () => Promise<void>;
  onOpenCopyInStudio: (copy: UrlCopyVariation, productTitle: string) => void;
  onBatchCreated: (batch: VideoBatch) => void;
}

const COPY_COUNTS = [10, 25, 50, 100] as const;

const FORMAT_CATEGORIES = Array.from(
  new Set(ALL_34_VIDEO_FORMATS.map((f) => f.category))
);

export function CopyEngineView({
  scans,
  creators,
  infra,
  initialUrl,
  onScanSaved,
  onOpenCopyInStudio,
  onBatchCreated,
}: CopyEngineViewProps) {
  const [url, setUrl] = useState(initialUrl || '');
  const [count, setCount] = useState<number>(25);
  const [toneId, setToneId] = useState(NIGERIAN_AUDIO_PRESETS[0].id);
  const [customTone, setCustomTone] = useState('');
  const [contentMode, setContentMode] = useState<ContentMode>('branded-ad');
  const [visualStyle, setVisualStyle] = useState<VisualStyleMode>('photoreal-ugc');
  const [customVisualMode, setCustomVisualMode] = useState(false);
  const [customVisualInput, setCustomVisualInput] = useState('');
  const [renderResolution, setRenderResolution] = useState<RenderResolution>('480p');
  const [customSystemInstruction, setCustomSystemInstruction] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string>('auto-mix');
  const [customStyleInput, setCustomStyleInput] = useState('');
  const selectedStyles: AdFormat[] = useMemo(() => {
    if (selectedFormat === 'auto-mix') {
      return [
        'Talking Head',
        'Plain UGC + VO',
        'Animated Graphics',
        'Doctor Authority',
        'Demo First',
      ];
    }
    if (selectedFormat === 'custom') {
      return [customStyleInput.trim() || 'Custom Format'];
    }
    return [selectedFormat];
  }, [selectedFormat, customStyleInput]);
  const [activeScanId, setActiveScanId] = useState<string>(scans[0]?.id || '');
  const [formatFilter, setFormatFilter] = useState<string>('All');
  const [selectedCopyIds, setSelectedCopyIds] = useState<string[]>([]);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>(creators[0]?.id || '');
  const [busyScan, setBusyScan] = useState(false);
  const [busyPush, setBusyPush] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialUrl) setUrl(initialUrl);
  }, [initialUrl]);

  const activeScan = useMemo(
    () => scans.find((s) => s.id === activeScanId) || scans[0] || null,
    [scans, activeScanId]
  );

  const filteredCopies = useMemo(() => {
    if (!activeScan) return [];
    if (formatFilter === 'All') return activeScan.copies;
    return activeScan.copies.filter((c) => c.format === formatFilter);
  }, [activeScan, formatFilter]);

  const resolvedTone = useMemo(() => {
    if (toneId === 'custom') {
      return customTone.trim() || 'Nigerian Plain English';
    }
    return NIGERIAN_AUDIO_PRESETS.find((t) => t.id === toneId)?.label || 'Nigerian Plain English';
  }, [toneId, customTone]);

  function toggleCopySelection(id: string) {
    setSelectedCopyIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleScanUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    const safeCount = Math.max(1, Math.min(100, Math.round(count) || 1));
    setError(null);
    setBusyScan(true);
    try {
      const data = await apiRequest<{ scan: UrlScanResult }>('/api/ai/scan-url', {
        method: 'POST',
        body: JSON.stringify({
          url: url.trim(),
          count: safeCount,
          styles: selectedStyles,
          tone: resolvedTone,
          contentMode,
          visualStyle,
          renderResolution,
          customSystemInstruction: customSystemInstruction.trim() || undefined,
        }),
      });
      await onScanSaved();
      setActiveScanId(data.scan.id);
      setSelectedCopyIds([]);
      setFormatFilter('All');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not scan that website link');
    } finally {
      setBusyScan(false);
    }
  }

  async function handlePushToQueue(maxCount?: number) {
    if (!activeScan) return;
    const picked =
      selectedCopyIds.length > 0
        ? activeScan.copies.filter((c) => selectedCopyIds.includes(c.id))
        : filteredCopies.slice(0, maxCount || 10);

    if (picked.length === 0) return;

    const batchItems = picked.slice(0, 100);
    const creator = creators.find((c) => c.id === selectedCreatorId) || creators[0];

    setError(null);
    setBusyPush(true);
    try {
      const data = await apiRequest<{ batch: VideoBatch }>('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          product: activeScan.pageTitle || activeScan.url,
          audience: activeScan.targetAudience,
          offer: activeScan.coreOffer,
          objection: activeScan.painPoints[0] || '',
          targetCount: batchItems.length,
          vastServers: infra.vastServers || 6,
          durationSec: 15,
          aspectRatio: '9:16',
          budgetCapNgn: batchItems.length * 650,
          creatorId: creator?.id,
          creatorName: creator?.name,
          creatorAvatarUrl: creator?.avatarUrl,
          creatorIdentity: creator?.identity,
          creatorWardrobe: creator?.wardrobe,
          audioPreset: resolvedTone,
          contentMode,
          visualStyle,
          renderResolution,
          customSystemInstruction: customSystemInstruction.trim() || undefined,
          prefilledCopies: batchItems,
        }),
      });
      onBatchCreated(data.batch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send scripts to video queue');
    } finally {
      setBusyPush(false);
    }
  }

  function exportCsv() {
    if (!activeScan) return;
    const header = ['#', 'Style', 'Angle', 'Hook', 'Script', 'Visual Idea', 'CTA'];
    const rows = activeScan.copies.map((c) => [
      c.index,
      `"${c.format}"`,
      `"${c.angle.replace(/"/g, '""')}"`,
      `"${c.hook.replace(/"/g, '""')}"`,
      `"${c.script.replace(/"/g, '""')}"`,
      `"${c.visualDirection.replace(/"/g, '""')}"`,
      `"${c.cta.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const linkUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = linkUrl;
    a.download = `adfoundry-scripts-${activeScan.copies.length}.csv`;
    a.click();
    URL.revokeObjectURL(linkUrl);
  }

  function copyOne(c: UrlCopyVariation) {
    navigator.clipboard.writeText(`${c.hook}\n\n${c.script}\n\nCTA: ${c.cta}`);
    setCopiedId(c.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
            Website to Ad Scripts
          </h1>
          <p className="mt-1 text-sm text-[#949C97]">
            Drop any product link and automatically get up to 100 ready-to-shoot Nigerian ad scripts.
          </p>
        </div>

        {scans.length > 0 && (
          <select
            value={activeScan?.id || ''}
            onChange={(e) => {
              setActiveScanId(e.target.value);
              setSelectedCopyIds([]);
              setFormatFilter('All');
            }}
            className="rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
          >
            {scans.map((s) => (
              <option key={s.id} value={s.id}>
                {s.pageTitle || s.url} ({s.copies.length} scripts)
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean URL Input Card */}
      <form
        onSubmit={handleScanUrl}
        className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#151917] p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B726E]" />
            <input
              required
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={
                contentMode === 'organic-influencer'
                  ? 'Paste article or inspiration URL'
                  : 'Paste product or sales URL'
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#090B0A] py-3 pl-10 pr-4 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#090B0A] p-1">
              {COPY_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    count === n
                      ? 'bg-[#DFFF00] text-[#090B0A]'
                      : 'text-[#949C97] hover:text-[#F4F3ED]'
                  }`}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) =>
                  setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                }
                aria-label="Custom script count (1-100)"
                className="ml-1 w-14 rounded-lg border border-white/[0.1] bg-[#151917] px-2 py-1 text-center font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busyScan}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DFFF00] px-5 py-3 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles className={`h-4 w-4 ${busyScan ? 'animate-pulse' : ''}`} />
              {busyScan ? `Writing ${count} Scripts...` : `Generate ${count} Scripts`}
            </button>
          </div>
        </div>

        {/* Clean 2-Dropdown Row: All 36 Video Formats + Voice/Accent + Advanced Toggle */}
        <div className="grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-3.5 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
              Video Format (36 Styles)
            </label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
            >
              <option value="auto-mix">Auto-Mix Top 5 Formats (Recommended)</option>
              {FORMAT_CATEGORIES.map((cat) => (
                <optgroup key={cat} label={cat}>
                  {ALL_34_VIDEO_FORMATS.filter((f) => f.category === cat).map((fmt) => (
                    <option key={fmt.id} value={fmt.id}>
                      {fmt.label} — {fmt.note}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="custom">Custom Format...</option>
            </select>
            {selectedFormat === 'custom' && (
              <input
                type="text"
                value={customStyleInput}
                onChange={(e) => setCustomStyleInput(e.target.value)}
                placeholder="Custom format name"
                className="mt-2 w-full rounded-lg border border-[#DFFF00]/40 bg-[#090B0A] px-3 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            )}
          </div>

          <div className="md:col-span-4">
            <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
              Voice & Accent
            </label>
            <select
              value={toneId}
              onChange={(e) => setToneId(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
            >
              {NIGERIAN_AUDIO_PRESETS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
              <option value="custom">Custom Tone...</option>
            </select>
            {toneId === 'custom' && (
              <input
                type="text"
                value={customTone}
                onChange={(e) => setCustomTone(e.target.value)}
                placeholder="Custom voice or accent"
                className="mt-2 w-full rounded-lg border border-[#DFFF00]/40 bg-[#090B0A] px-3 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            )}
          </div>

          <div className="md:col-span-3 md:self-end">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5 text-[#DFFF00]" />
                Advanced
              </span>
              {showAdvanced ? (
                <ChevronUp className="h-3.5 w-3.5 text-[#949C97]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#949C97]" />
              )}
            </button>
          </div>
        </div>

        {showAdvanced && (
          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090B0A] p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#151917] p-1">
                <button
                  type="button"
                  onClick={() => setContentMode('branded-ad')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    contentMode === 'branded-ad'
                      ? 'bg-[#DFFF00] text-[#090B0A]'
                      : 'text-[#949C97] hover:text-[#F4F3ED]'
                  }`}
                >
                  Branded Ad
                </button>
                <button
                  type="button"
                  onClick={() => setContentMode('organic-influencer')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    contentMode === 'organic-influencer'
                      ? 'bg-[#DFFF00] text-[#090B0A]'
                      : 'text-[#949C97] hover:text-[#F4F3ED]'
                  }`}
                >
                  Organic Influencer
                </button>
              </div>

              <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#151917] p-1">
                {(
                  [
                    { id: '480p', label: '480p Draft' },
                    { id: '720p', label: '720p Final' },
                    { id: '1080p', label: '1080p Final' },
                  ] as const
                ).map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setRenderResolution(res.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      renderResolution === res.id
                        ? 'bg-[#DFFF00] text-[#090B0A]'
                        : 'text-[#949C97] hover:text-[#F4F3ED]'
                    }`}
                  >
                    {res.label}
                  </button>
                ))}
              </div>

              <select
                value={customVisualMode ? '__custom__' : visualStyle}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setCustomVisualMode(true);
                  } else {
                    setCustomVisualMode(false);
                    setVisualStyle(e.target.value);
                  }
                }}
                className="rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-1.5 text-xs text-[#F4F3ED]"
              >
                {VISUAL_STYLE_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    Engine: {m.label}
                  </option>
                ))}
                <option value="__custom__">Custom Visual Engine...</option>
              </select>
            </div>

            {customVisualMode && (
              <input
                type="text"
                value={customVisualInput}
                onChange={(e) => {
                  setCustomVisualInput(e.target.value);
                  setVisualStyle(e.target.value || 'custom-style');
                }}
                placeholder="Custom visual style"
                className="w-full rounded-lg border border-[#DFFF00]/40 bg-[#151917] px-3 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            )}

            <textarea
              rows={2}
              value={customSystemInstruction}
              onChange={(e) => setCustomSystemInstruction(e.target.value)}
              placeholder="Custom system prompt (optional)"
              className="w-full rounded-xl border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
          </div>
        )}
      </form>

      {/* Results */}
      {!activeScan ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#151917] px-6 py-16 text-center">
          <p className="font-display text-base font-semibold text-[#F4F3ED]">
            Ready to scan your landing page
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#949C97]">
            Paste a store or sales page link above to generate ad scripts.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Page Summary + Turn into Videos Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#151917] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1 max-w-2xl">
              <div className="font-display text-base font-semibold text-[#F4F3ED]">
                {activeScan.pageTitle}
              </div>
              <p className="text-xs text-[#949C97]">{activeScan.productSummary}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#B8C0BA]">
                <span>Audience: {activeScan.targetAudience}</span>
                <span>·</span>
                <span>Offer: {activeScan.coreOffer}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={selectedCreatorId}
                onChange={(e) => setSelectedCreatorId(e.target.value)}
                className="rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                {creators.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={busyPush}
                onClick={() => handlePushToQueue(selectedCopyIds.length || 10)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50 whitespace-nowrap"
              >
                <Layers className="h-3.5 w-3.5" />
                {busyPush
                  ? 'Sending...'
                  : selectedCopyIds.length > 0
                    ? `Make ${selectedCopyIds.length} Videos`
                    : 'Make 10 Videos'}
              </button>

              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
              >
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>
            </div>
          </div>

          {/* Format Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...Array.from(new Set(activeScan.copies.map((c) => c.format)))].map(
                (fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormatFilter(fmt)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      formatFilter === fmt
                        ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                        : 'border border-white/[0.08] bg-[#151917] text-[#949C97] hover:text-[#F4F3ED]'
                    }`}
                  >
                    {fmt}
                  </button>
                )
              )}
            </div>

            <span className="text-xs text-[#949C97] tabular-nums">
              {filteredCopies.length} scripts · {selectedCopyIds.length} selected
            </span>
          </div>

          {/* Script Cards Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredCopies.map((item) => {
              const checked = selectedCopyIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleCopySelection(item.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    checked
                      ? 'border-[#DFFF00] bg-[#DFFF00]/[0.06]'
                      : 'border-white/[0.08] bg-[#151917] hover:border-white/[0.2]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#949C97]">
                    <span className="font-medium text-[#DFFF00]">
                      #{item.index} · {item.format}
                    </span>
                    <span>
                      {item.angle} · {item.durationSec}s
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-sm font-semibold text-[#F4F3ED]">
                    "{item.hook}"
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D0D5D2]">{item.script}</p>
                  <p className="mt-2 text-[11px] text-[#8A928D]">Visual: {item.visualDirection}</p>

                  <div
                    className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="truncate text-[11px] text-[#949C97]">CTA: {item.cta}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyOne(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#101311] px-2.5 py-1 text-[11px] text-[#F4F3ED] hover:border-white/[0.2]"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3 w-3 text-[#DFFF00]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCopyInStudio(item, activeScan.pageTitle)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#DFFF00]/15 px-2.5 py-1 text-[11px] font-semibold text-[#DFFF00] hover:bg-[#DFFF00]/25"
                      >
                        Edit in Create
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
