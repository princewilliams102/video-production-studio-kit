import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  Filter,
  Flame,
  Radar,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { FormatBlueprint, ResearchAd } from '../types/ugc';

interface AdSpyViewProps {
  ads: ResearchAd[];
  onAdsChange: () => Promise<void>;
  onCloneBlueprintToFactory: (ad: ResearchAd, blueprint?: FormatBlueprint) => void;
}

type MinDaysFilter = '30' | '60' | 'all';

interface SpySearchResponse {
  items?: ResearchAd[];
  ads?: ResearchAd[];
  source?: string;
}

interface DeconstructResponse {
  blueprint?: FormatBlueprint;
}

function buildFallbackBlueprint(ad: ResearchAd): FormatBlueprint {
  const beats = ad.beatOrder.length > 0 ? ad.beatOrder : ['Hook', 'Problem', 'Proof', 'Offer', 'CTA'];
  const sceneDurations = beats.map((_beat, idx) => {
    if (idx === 0) return '0-3s';
    if (idx === beats.length - 1) return '22-28s';
    const start = 3 + (idx - 1) * 5;
    return `${start}-${start + 5}s`;
  });

  const formatLower = ad.format.toLowerCase();
  const cameraAngles = formatLower.includes('walk')
    ? ['/handheld', '/push-in', '/pov']
    : formatLower.includes('demo') || formatLower.includes('unbox')
      ? ['/macro-detail', '/overhead', '/handheld']
      : ['/handheld', '/tight-mcu', '/snap-zoom'];

  return {
    hookDevice: ad.hook || `${ad.format} pattern interrupt`,
    sceneDurations,
    cameraAngles,
    visualProofStyle: ad.proof || `${ad.format} visual demonstration`,
    ctaTiming: ad.cta ? `Final 4s: "${ad.cta}"` : 'Final 3-4s direct offer CTA',
    pacingNotes: `${ad.platform} ${ad.format} cadence (${beats.join(' -> ')}). Cut every 2.0-2.5s; overlay offer: ${ad.offer || 'primary value prop'}.`,
  };
}

export function AdSpyView({
  ads,
  onAdsChange,
  onCloneBlueprintToFactory,
}: AdSpyViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [minDaysActive, setMinDaysActive] = useState<MinDaysFilter>('30');
  const [searching, setSearching] = useState(false);
  const [remoteAds, setRemoteAds] = useState<ResearchAd[] | null>(null);
  const [spyNotice, setSpyNotice] = useState<string | null>(null);

  const [selectedAd, setSelectedAd] = useState<ResearchAd | null>(null);
  const [blueprint, setBlueprint] = useState<FormatBlueprint | null>(null);
  const [deconstructingId, setDeconstructingId] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const sourceAds = remoteAds ?? ads;

  const filteredWinners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minDays = minDaysActive === 'all' ? 0 : Number(minDaysActive);

    return [...sourceAds]
      .filter((ad) => {
        if (ad.daysRunning < minDays) return false;
        if (!q) return true;
        return (
          ad.brand.toLowerCase().includes(q) ||
          ad.hook.toLowerCase().includes(q) ||
          ad.format.toLowerCase().includes(q) ||
          (ad.sourceUrl?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.daysRunning - a.daysRunning);
  }, [sourceAds, searchQuery, minDaysActive]);

  async function handleSpySearch(e: React.FormEvent) {
    e.preventDefault();
    setSearching(true);
    setSpyNotice(null);

    try {
      const minDays = minDaysActive === 'all' ? 0 : Number(minDaysActive);
      const res = await apiRequest<SpySearchResponse>('/api/spy/search', {
        method: 'POST',
        body: JSON.stringify({
          query: searchQuery.trim(),
          minDaysActive: minDays,
        }),
      });
      const fetched = res.items ?? res.ads ?? [];
      if (fetched.length > 0) {
        setRemoteAds(fetched);
        await onAdsChange();
        setSpyNotice(`Captured ${fetched.length} real Meta Ad Library ads for "${searchQuery.trim()}".`);
      } else {
        setRemoteAds(null);
        setSpyNotice(
          `No live Meta Ad Library ads matched "${searchQuery.trim()}" with ${minDays}+ days active. Try "All" or open Meta Ad Library directly.`
        );
      }
    } catch {
      setRemoteAds(null);
      setSpyNotice('Live Meta Spy endpoint offline — showing saved Research winners.');
    } finally {
      setSearching(false);
    }
  }

  async function handleDeconstruct(ad: ResearchAd) {
    setSelectedAd(ad);
    setDeconstructingId(ad.id);
    setShowRawJson(false);

    try {
      const res = await apiRequest<DeconstructResponse>('/api/spy/deconstruct', {
        method: 'POST',
        body: JSON.stringify({ adId: ad.id, ad }),
      });
      setBlueprint(res.blueprint ?? buildFallbackBlueprint(ad));
    } catch {
      setBlueprint(buildFallbackBlueprint(ad));
    } finally {
      setDeconstructingId(null);
    }
  }

  async function handleCopyBlueprintJson() {
    if (!blueprint) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(blueprint, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Stage 0 Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#DFFF00]">
            <Radar className="h-3.5 w-3.5" />
            Stage 0 — Competitor Ad Spy &amp; Format Cloner
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F4F3ED]">
            Proven Winners &amp; Format Blueprints
          </h1>
          <p className="mt-1 text-xs text-[#F4F3ED]/60">
            Find long-running Meta ads (30–60+ days active), deconstruct their pacing blueprint, and
            clone the winning format straight into AI Video Factory.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#DFFF00]/25 bg-[#0B0D0C] px-3.5 py-2">
          <Flame className="h-4 w-4 text-[#DFFF00]" />
          <div className="text-xs">
            <span className="font-mono font-bold text-[#F4F3ED] tabular-nums">
              {filteredWinners.length}
            </span>{' '}
            <span className="text-[#F4F3ED]/60">proven ads matched</span>
          </div>
        </div>
      </div>

      {/* Spy Search Bar */}
      <form
        onSubmit={handleSpySearch}
        className="rounded-2xl border border-white/10 bg-[#121513] p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F4F3ED]/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Competitor brand, Facebook Page, or domain (e.g. Ridge, Glossier, ridge.com)..."
              className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] py-2.5 pl-10 pr-4 text-sm text-[#F4F3ED] placeholder:text-[#F4F3ED]/35 focus:border-[#DFFF00]/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0D0C] p-1">
              <span className="flex items-center gap-1 px-2 text-[11px] font-medium text-[#F4F3ED]/55">
                <Filter className="h-3 w-3" />
                Min Days Active:
              </span>
              {(
                [
                  { id: '30', label: '30+' },
                  { id: '60', label: '60+' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMinDaysActive(opt.id)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                    minDaysActive === opt.id
                      ? 'bg-[#DFFF00] text-[#0B0D0C]'
                      : 'text-[#F4F3ED]/70 hover:bg-white/5 hover:text-[#F4F3ED]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-2.5 text-xs font-bold text-[#0B0D0C] transition hover:brightness-95 disabled:opacity-50"
            >
              <Radar className="h-4 w-4" />
              {searching ? 'Spying Meta Ads...' : 'Spy Meta Ads'}
            </button>
          </div>
        </div>

        {spyNotice && (
          <p className="mt-3 rounded-lg border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-[11px] text-[#F4F3ED]/75">
            {spyNotice}
          </p>
        )}
      </form>

      {/* Main Split: Proven Winners Grid + Blueprint Drawer/Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={selectedAd ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {filteredWinners.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#121513] p-10 text-center">
              <p className="text-sm font-medium text-[#F4F3ED]/80">
                No ads match this longevity or brand filter.
              </p>
              <p className="mt-1 text-xs text-[#F4F3ED]/50">
                Try switching Min Days Active to &ldquo;All&rdquo; or run a new Meta Ads Spy search.
              </p>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-4 ${
                selectedAd ? 'md:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'
              }`}
            >
              {filteredWinners.map((ad) => {
                const isSelected = selectedAd?.id === ad.id;
                const is60Plus = ad.daysRunning >= 60;
                const is30Plus = ad.daysRunning >= 30;
                const longevityLabel = is60Plus
                  ? `60+ days (${ad.daysRunning}d)`
                  : is30Plus
                    ? `30+ days (${ad.daysRunning}d)`
                    : `${ad.daysRunning}d active`;

                return (
                  <article
                    key={ad.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      isSelected
                        ? 'border-[#DFFF00] bg-[#161A14]'
                        : 'border-white/10 bg-[#121513] hover:border-white/20'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Meta Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-display text-sm font-bold text-[#F4F3ED]">
                              {ad.brand}
                            </span>
                            {ad.sourceUrl && (
                              <a
                                href={ad.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#F4F3ED]/40 hover:text-[#DFFF00]"
                                title="Open source ad"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F4F3ED]/75">
                              {ad.platform}
                            </span>
                            <span className="rounded-md border border-white/10 bg-[#0B0D0C] px-2 py-0.5 font-mono text-[10px] text-[#DFFF00]">
                              {ad.format}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tabular-nums ${
                            is60Plus
                              ? 'bg-[#DFFF00] text-[#0B0D0C]'
                              : is30Plus
                                ? 'border border-[#DFFF00]/40 bg-[#DFFF00]/15 text-[#DFFF00]'
                                : 'border border-white/15 bg-white/5 text-[#F4F3ED]/75'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {longevityLabel}
                        </span>
                      </div>

                      {/* Hook */}
                      <div className="rounded-xl border border-white/[0.06] bg-[#0B0D0C] p-3">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/45">
                          Hook
                        </div>
                        <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#F4F3ED]">
                          &ldquo;{ad.hook}&rdquo;
                        </p>
                      </div>

                      {/* Proof / Offer summary */}
                      {(ad.proof || ad.offer) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-[#F4F3ED]/65">
                          {ad.proof && (
                            <span className="truncate rounded-md bg-white/[0.04] px-2 py-0.5">
                              Proof: {ad.proof}
                            </span>
                          )}
                          {ad.offer && (
                            <span className="truncate rounded-md bg-white/[0.04] px-2 py-0.5">
                              Offer: {ad.offer}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2 pt-2 border-t border-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => handleDeconstruct(ad)}
                        disabled={deconstructingId === ad.id}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DFFF00]/40 bg-[#DFFF00]/10 px-3 py-2 text-xs font-semibold text-[#DFFF00] transition hover:bg-[#DFFF00] hover:text-[#0B0D0C] disabled:opacity-50"
                      >
                        <Cpu className="h-3.5 w-3.5" />
                        {deconstructingId === ad.id
                          ? 'Deconstructing...'
                          : 'Deconstruct Blueprint'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Format Blueprint Drawer / Panel */}
        {selectedAd && blueprint && (
          <aside className="lg:col-span-5">
            <div className="sticky top-6 space-y-4 rounded-2xl border border-[#DFFF00]/35 bg-[#121513] p-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#DFFF00]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Format Blueprint
                  </div>
                  <h2 className="font-display mt-0.5 text-lg font-bold text-[#F4F3ED]">
                    {selectedAd.brand} · {selectedAd.format}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowRawJson((v) => !v)}
                    className={`rounded-lg border px-2 py-1 font-mono text-[10px] font-medium transition ${
                      showRawJson
                        ? 'border-[#DFFF00]/50 bg-[#DFFF00]/15 text-[#DFFF00]'
                        : 'border-white/10 bg-white/5 text-[#F4F3ED]/70 hover:text-[#F4F3ED]'
                    }`}
                  >
                    <Code2 className="mr-1 inline h-3 w-3" />
                    JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAd(null);
                      setBlueprint(null);
                    }}
                    className="rounded-lg p-1.5 text-[#F4F3ED]/50 hover:bg-white/5 hover:text-[#F4F3ED]"
                    aria-label="Close blueprint panel"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {showRawJson ? (
                <div className="relative rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                  <button
                    type="button"
                    onClick={handleCopyBlueprintJson}
                    className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 font-mono text-[10px] text-[#F4F3ED] hover:bg-white/20"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="h-3 w-3 text-[#DFFF00]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <pre className="max-h-96 overflow-auto font-mono text-[11px] leading-relaxed text-[#DFFF00]/90">
                    {JSON.stringify(blueprint, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                      hookDevice
                    </div>
                    <p className="mt-1 font-medium text-[#F4F3ED]">{blueprint.hookDevice}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                        sceneDurations
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {blueprint.sceneDurations.map((dur, idx) => (
                          <span
                            key={`${dur}-${idx}`}
                            className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-[#DFFF00]"
                          >
                            S{idx + 1}: {dur}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                        cameraAngles
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {blueprint.cameraAngles.map((cam, idx) => (
                          <span
                            key={`${cam}-${idx}`}
                            className="rounded-md border border-white/10 bg-[#121513] px-2 py-0.5 font-mono text-[11px] text-[#F4F3ED]"
                          >
                            {cam}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                      visualProofStyle
                    </div>
                    <p className="mt-1 text-[#F4F3ED]/90">{blueprint.visualProofStyle}</p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                      ctaTiming
                    </div>
                    <p className="mt-1 text-[#F4F3ED]/90">{blueprint.ctaTiming}</p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0B0D0C] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4F3ED]/50">
                      pacingNotes
                    </div>
                    <p className="mt-1 leading-relaxed text-[#F4F3ED]/80">
                      {blueprint.pacingNotes}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onCloneBlueprintToFactory(selectedAd, blueprint)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-3 text-xs font-bold text-[#0B0D0C] transition hover:brightness-95"
              >
                <Wand2 className="h-4 w-4" />
                Clone Format into AI Video Factory
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
