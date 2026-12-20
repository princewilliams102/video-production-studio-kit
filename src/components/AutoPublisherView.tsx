import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Film,
  Link2,
  Loader2,
  Plug,
  Rocket,
  Send,
  Share2,
  Tag,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type {
  EditorJob,
  PublishJob,
  PublishPlatform,
  VideoBatch,
} from '../types/ugc';

interface AutoPublisherViewProps {
  batches: VideoBatch[];
  editorJobs: EditorJob[];
  activeSection?: 'all' | 'compose' | 'channels' | 'queue';
  prefillAsset?: { videoUrl: string; thumbUrl?: string; title?: string } | null;
  publishJobs?: PublishJob[];
  onRefresh?: () => Promise<void>;
}

interface PublishAccountStatus {
  platform: PublishPlatform;
  connected: boolean;
  accountLabel?: string;
  pageId?: string;
  updatedAt?: string;
}

interface PlatformMeta {
  id: PublishPlatform;
  name: string;
  apiLabel: string;
  idPlaceholder: string;
  tokenPlaceholder: string;
}

interface ReadyAssetOption {
  id: string;
  source: 'Mode A' | 'Mode B';
  label: string;
  videoUrl: string;
  thumbUrl?: string;
}

const PLATFORMS: PlatformMeta[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    apiLabel: 'YouTube Data API v3',
    idPlaceholder: 'Channel ID (e.g. UC_x5XG1OV2P6uZZ5FSM9Ttw)',
    tokenPlaceholder: 'OAuth Refresh Token / Access Token',
  },
  {
    id: 'instagram',
    name: 'Instagram Reels',
    apiLabel: 'Meta Graph v27.0',
    idPlaceholder: 'IG Business Account ID',
    tokenPlaceholder: 'Meta System User / Page Token',
  },
  {
    id: 'facebook',
    name: 'Facebook Reels',
    apiLabel: 'Meta Graph v27.0',
    idPlaceholder: 'Facebook Page ID',
    tokenPlaceholder: 'Meta Page Access Token',
  },
  {
    id: 'postiz',
    name: 'Postiz',
    apiLabel: 'Self-Hosted',
    idPlaceholder: 'Postiz Instance URL (e.g. https://postiz.yourdomain.com)',
    tokenPlaceholder: 'Postiz API Key',
  },
];

function getDefaultScheduleValue(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AutoPublisherView({
  batches,
  editorJobs,
  activeSection = 'all',
  prefillAsset,
  publishJobs: externalJobs,
  onRefresh,
}: AutoPublisherViewProps) {
  const [localJobs, setLocalJobs] = useState<PublishJob[]>([]);
  const [accounts, setAccounts] = useState<PublishAccountStatus[]>([]);
  const [connectingPlatform, setConnectingPlatform] = useState<PublishPlatform | null>(null);
  const [accountToken, setAccountToken] = useState('');
  const [accountPageId, setAccountPageId] = useState('');
  const [accountLabel, setAccountLabel] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountNotice, setAccountNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Composer state
  const [r2VideoUrl, setR2VideoUrl] = useState('');
  const [r2ThumbnailUrl, setR2ThumbnailUrl] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<PublishPlatform[]>([
    'youtube',
    'instagram',
  ]);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [tagsText, setTagsText] = useState('ugc, shorts, viral');
  const [scheduleTime, setScheduleTime] = useState(getDefaultScheduleValue);
  const [submittingAction, setSubmittingAction] = useState<'schedule' | 'now' | null>(null);
  const [composerNotice, setComposerNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PublishJob['status']>('ALL');

  const jobs = externalJobs ?? localJobs;

  const loadAccountsAndJobs = useCallback(async () => {
    try {
      const [acctRes, jobsRes] = await Promise.all([
        apiRequest<{ items: PublishAccountStatus[] }>('/api/publish/accounts').catch(() => ({
          items: [] as PublishAccountStatus[],
        })),
        externalJobs
          ? Promise.resolve(null)
          : apiRequest<{ items: PublishJob[] }>('/api/publish/jobs').catch(() => ({
              items: [] as PublishJob[],
            })),
      ]);
      setAccounts(acctRes.items || []);
      if (jobsRes) setLocalJobs(jobsRes.items || []);
    } catch {
      // Non-fatal if backend endpoints are not yet configured
    }
  }, [externalJobs]);

  useEffect(() => {
    loadAccountsAndJobs();
  }, [loadAccountsAndJobs]);

  // Apply prefillAsset when routed from Mode B VideoEditorView
  useEffect(() => {
    if (!prefillAsset) return;
    setR2VideoUrl(prefillAsset.videoUrl);
    if (prefillAsset.thumbUrl) setR2ThumbnailUrl(prefillAsset.thumbUrl);
    if (prefillAsset.title) setTitle(prefillAsset.title);
  }, [prefillAsset]);

  // Collect all finished R2 assets from Mode A (batches) and Mode B (editorJobs)
  const readyAssets = useMemo<ReadyAssetOption[]>(() => {
    const items: ReadyAssetOption[] = [];
    for (const batch of batches) {
      for (const scene of batch.scenes) {
        if (scene.stage === 'READY' && scene.finalVideoUrl) {
          items.push({
            id: `batch-${scene.id}`,
            source: 'Mode A',
            label: `${batch.title || batch.product} — Scene #${scene.index + 1}`,
            videoUrl: scene.finalVideoUrl,
            thumbUrl: scene.keyframeAUrl,
          });
        }
      }
    }
    for (const job of editorJobs) {
      if (job.status === 'READY' && job.outputVideos.length > 0) {
        const baseTitle = job.sourceUrl || job.sourceR2Key || `Editor ${job.id.slice(0, 6)}`;
        job.outputVideos.forEach((url, idx) => {
          items.push({
            id: `editor-${job.id}-${idx}`,
            source: 'Mode B',
            label: `${baseTitle} — Cut #${idx + 1}`,
            videoUrl: url,
            thumbUrl: job.thumbnails[0]?.r2Url,
          });
        });
      }
    }
    return items;
  }, [batches, editorJobs]);

  const filteredJobs = useMemo(
    () =>
      statusFilter === 'ALL'
        ? jobs
        : jobs.filter((job) => job.status === statusFilter),
    [jobs, statusFilter]
  );

  function togglePlatform(platform: PublishPlatform) {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  }

  async function handleConnectAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!connectingPlatform) return;
    if (!accountToken.trim() || !accountPageId.trim()) {
      setAccountNotice({
        ok: false,
        text: 'Both ID / URL and Access Token / API Key are required.',
      });
      return;
    }
    setSavingAccount(true);
    setAccountNotice(null);
    try {
      await apiRequest('/api/publish/accounts', {
        method: 'POST',
        body: JSON.stringify({
          platform: connectingPlatform,
          accessToken: accountToken.trim(),
          pageId: accountPageId.trim(),
          accountLabel: accountLabel.trim() || undefined,
        }),
      });
      setAccountToken('');
      setAccountPageId('');
      setAccountLabel('');
      setConnectingPlatform(null);
      await loadAccountsAndJobs();
      setAccountNotice({ ok: true, text: `Connected ${connectingPlatform} account.` });
    } catch (err) {
      setAccountNotice({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed to save account.',
      });
    } finally {
      setSavingAccount(false);
    }
  }

  async function submitPublish(mode: 'schedule' | 'now') {
    if (!r2VideoUrl.trim()) {
      setComposerNotice({ ok: false, text: 'Select a finished video or paste an R2 Video URL.' });
      return;
    }
    if (selectedPlatforms.length === 0) {
      setComposerNotice({ ok: false, text: 'Select at least one target platform.' });
      return;
    }
    if (!title.trim()) {
      setComposerNotice({ ok: false, text: 'Enter a video title before publishing.' });
      return;
    }

    setSubmittingAction(mode);
    setComposerNotice(null);
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const endpoint = mode === 'now' ? '/api/publish/now' : '/api/publish/jobs';
      await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          r2VideoUrl: r2VideoUrl.trim(),
          r2ThumbnailUrl: r2ThumbnailUrl.trim() || undefined,
          platforms: selectedPlatforms,
          title: title.trim(),
          caption: caption.trim(),
          tags: parsedTags,
          scheduleTime: mode === 'schedule' && scheduleTime ? new Date(scheduleTime).toISOString() : undefined,
        }),
      });
      if (onRefresh) await onRefresh();
      await loadAccountsAndJobs();
      setComposerNotice({
        ok: true,
        text:
          mode === 'now'
            ? 'Publishing dispatched across selected platforms!'
            : 'Post scheduled in your Auto-Publisher calendar.',
      });
    } catch (err) {
      setComposerNotice({
        ok: false,
        text: err instanceof Error ? err.message : 'Publish request failed.',
      });
    } finally {
      setSubmittingAction(null);
    }
  }

  const activePlatformMeta = PLATFORMS.find((p) => p.id === connectingPlatform);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#DFFF00]">
          <Share2 className="h-3.5 w-3.5" />
          Mode C • Multi-Platform Distribution
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F3ED] sm:text-3xl">
          Auto-Publisher &amp; Calendar
        </h1>
        <p className="mt-1 text-sm text-[#949C97]">
          Schedule or publish finished Mode A &amp; Mode B R2 renders directly to YouTube, Instagram Reels, Facebook Reels, and Postiz.
        </p>
      </div>

      {/* Section 1: Connected Accounts Bar */}
      {(activeSection === 'all' || activeSection === 'channels') && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#101311] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-[#DFFF00]" />
            <h2 className="text-sm font-semibold text-[#F4F3ED]">Connected Accounts Bar</h2>
          </div>
          {accountNotice && (
            <span className={`text-xs ${accountNotice.ok ? 'text-[#DFFF00]' : 'text-red-400'}`}>
              {accountNotice.text}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map((platform) => {
            const status = accounts.find((a) => a.platform === platform.id);
            const connected = Boolean(status?.connected);
            const isEditing = connectingPlatform === platform.id;

            return (
              <div
                key={platform.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                  isEditing
                    ? 'border-[#DFFF00] bg-[#DFFF00]/[0.06]'
                    : 'border-white/[0.08] bg-[#0B0D0C]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F4F3ED]">{platform.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        connected
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-white/[0.06] text-[#949C97]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          connected ? 'bg-emerald-400' : 'bg-[#949C97]'
                        }`}
                      />
                      {connected ? 'Connected' : 'Not linked'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#949C97]">{platform.apiLabel}</p>
                  {status?.accountLabel && (
                    <p className="mt-1 truncate text-xs text-[#F4F3ED]/80">{status.accountLabel}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setConnectingPlatform(isEditing ? null : platform.id);
                    setAccountNotice(null);
                  }}
                  className="mt-3 w-full rounded-lg border border-white/[0.1] bg-[#151917] py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 hover:text-[#DFFF00] transition-colors"
                >
                  {isEditing ? 'Close' : connected ? 'Update Token' : 'Quick Connect'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Quick Token / Page-ID Connect Form */}
        {connectingPlatform && activePlatformMeta && (
          <form
            onSubmit={handleConnectAccount}
            className="rounded-xl border border-[#DFFF00]/30 bg-[#0B0D0C] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#DFFF00]">
                Connect {activePlatformMeta.name} ({activePlatformMeta.apiLabel})
              </span>
              <button
                type="button"
                onClick={() => setConnectingPlatform(null)}
                className="text-xs text-[#949C97] hover:text-[#F4F3ED]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={accountPageId}
                onChange={(e) => setAccountPageId(e.target.value)}
                placeholder={activePlatformMeta.idPlaceholder}
                className="rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
              <input
                type="password"
                value={accountToken}
                onChange={(e) => setAccountToken(e.target.value)}
                placeholder={activePlatformMeta.tokenPlaceholder}
                className="rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={accountLabel}
                  onChange={(e) => setAccountLabel(e.target.value)}
                  placeholder="Display label (optional)"
                  className="w-full rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingAccount}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f200] disabled:opacity-50"
                >
                  {savingAccount && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
      )}

      {/* Section 2: Publish Composer */}
      {(activeSection === 'all' || activeSection === 'compose') && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#101311] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFFF00]/10 text-[#DFFF00]">
            <Send className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#F4F3ED]">Publish Composer</h2>
            <p className="text-xs text-[#949C97]">
              Pick a rendered R2 video from Mode A or Mode B, or paste any R2 asset URL.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Form */}
          <div className="space-y-4 lg:col-span-2">
            {/* Asset Picker */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">
                Pick Finished Video (Mode A / Mode B)
              </span>
              <select
                value=""
                onChange={(e) => {
                  const chosen = readyAssets.find((a) => a.id === e.target.value);
                  if (!chosen) return;
                  setR2VideoUrl(chosen.videoUrl);
                  if (chosen.thumbUrl) setR2ThumbnailUrl(chosen.thumbUrl);
                  if (!title) setTitle(chosen.label);
                }}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2.5 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                <option value="">
                  {readyAssets.length > 0
                    ? `Select from ${readyAssets.length} ready R2 renders...`
                    : 'No ready renders yet — paste R2 URL below'}
                </option>
                {readyAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    [{asset.source}] {asset.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                  <Link2 className="h-3.5 w-3.5" />
                  R2 Video URL
                </span>
                <input
                  type="url"
                  value={r2VideoUrl}
                  onChange={(e) => setR2VideoUrl(e.target.value)}
                  placeholder="https://r2.yourdomain.com/renders/final.mp4"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                  <Film className="h-3.5 w-3.5" />
                  R2 Thumbnail URL (Optional)
                </span>
                <input
                  type="url"
                  value={r2ThumbnailUrl}
                  onChange={(e) => setR2ThumbnailUrl(e.target.value)}
                  placeholder="https://r2.yourdomain.com/thumbs/variant-a.png"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                />
              </label>
            </div>

            {/* Target Platforms Multi-Select */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Target Platforms</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PLATFORMS.map((p) => {
                  const selected = selectedPlatforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlatform(p.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#DFFF00] bg-[#DFFF00]/10 text-[#DFFF00]'
                          : 'border-white/[0.08] bg-[#0B0D0C] text-[#949C97] hover:text-[#F4F3ED]'
                      }`}
                    >
                      <span>{p.name}</span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title & Caption */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Hook-driven title for YouTube / Reels"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Caption / Description</span>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write your post caption, CTA, and hashtags..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                  <Tag className="h-3.5 w-3.5" />
                  Tags (comma-separated)
                </span>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="ugc, shorts, lagos, productdemo"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                  <Clock className="h-3.5 w-3.5" />
                  Schedule Time
                </span>
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Right Column: Live Preview & Actions */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-4 space-y-4">
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                Asset Preview
              </span>
              {r2VideoUrl ? (
                <video
                  src={r2VideoUrl}
                  poster={r2ThumbnailUrl || undefined}
                  controls
                  className="aspect-[9/16] max-h-64 w-full rounded-lg bg-black object-contain"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-white/[0.1] bg-[#101311] text-xs text-[#949C97]">
                  No video selected
                </div>
              )}

              {r2ThumbnailUrl && (
                <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#101311] p-2">
                  <img
                    src={r2ThumbnailUrl}
                    alt="Selected thumbnail"
                    className="h-10 w-16 rounded object-cover"
                  />
                  <span className="truncate text-[11px] text-[#949C97]">Custom thumbnail attached</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              {composerNotice && (
                <p
                  className={`text-xs ${
                    composerNotice.ok ? 'text-[#DFFF00]' : 'text-red-400'
                  }`}
                >
                  {composerNotice.text}
                </p>
              )}

              <button
                type="button"
                disabled={submittingAction !== null}
                onClick={() => submitPublish('schedule')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#151917] px-4 py-2.5 text-xs font-semibold text-[#F4F3ED] hover:border-[#DFFF00] hover:text-[#DFFF00] disabled:opacity-50 transition-colors"
              >
                {submittingAction === 'schedule' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Calendar className="h-4 w-4" />
                )}
                Schedule Post
              </button>

              <button
                type="button"
                disabled={submittingAction !== null}
                onClick={() => submitPublish('now')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-2.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f200] disabled:opacity-50 transition-colors"
              >
                {submittingAction === 'now' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Rocket className="h-4 w-4" />
                )}
                Publish Now
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Section 3: Publish Calendar & Queue */}
      {(activeSection === 'all' || activeSection === 'queue') && (
        <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#DFFF00]" />
            <h2 className="text-base font-semibold text-[#F4F3ED]">
              Publish Calendar &amp; Queue
            </h2>
            <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-xs text-[#949C97]">
              {filteredJobs.length}
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#101311] p-1">
            {(['ALL', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'FAILED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                    : 'text-[#949C97] hover:text-[#F4F3ED]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#101311] p-10 text-center">
            <Calendar className="mx-auto h-8 w-8 text-[#949C97]/60" />
            <p className="mt-3 text-sm font-medium text-[#F4F3ED]">No scheduled or published jobs</p>
            <p className="mt-1 text-xs text-[#949C97]">
              Use the Publish Composer above to schedule or push your first video.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="rounded-2xl border border-white/[0.08] bg-[#101311] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3 min-w-0">
                    {job.r2ThumbnailUrl ? (
                      <img
                        src={job.r2ThumbnailUrl}
                        alt={job.title}
                        className="h-14 w-24 shrink-0 rounded-lg border border-white/[0.08] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B0D0C]">
                        <Film className="h-5 w-5 text-[#949C97]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#F4F3ED]">{job.title}</h3>
                      {job.caption && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#949C97]">{job.caption}</p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#949C97]">
                        <span>
                          {job.scheduleTime
                            ? `Scheduled: ${new Date(job.scheduleTime).toLocaleString()}`
                            : `Created: ${new Date(job.createdAt).toLocaleString()}`}
                        </span>
                        {job.tags.length > 0 && (
                          <span className="font-mono text-[#DFFF00]/80">
                            {job.tags.map((t) => `#${t}`).join(' ')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                      job.status === 'PUBLISHED'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : job.status === 'FAILED'
                          ? 'bg-red-500/15 text-red-300'
                          : job.status === 'PUBLISHING'
                            ? 'bg-[#DFFF00]/15 text-[#DFFF00]'
                            : 'bg-white/[0.08] text-[#F4F3ED]'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                {/* Per-Platform Status & Links */}
                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2 lg:grid-cols-4">
                  {job.platforms.map((platform) => {
                    const result = job.platformResults?.[platform];
                    return (
                      <div
                        key={platform}
                        className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0D0C] px-3 py-2 text-xs"
                      >
                        <span className="font-medium capitalize text-[#F4F3ED]">{platform}</span>
                        {result ? (
                          result.ok ? (
                            result.url ? (
                              <a
                                href={result.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#DFFF00] hover:underline"
                              >
                                Live <ExternalLink className="h-3 w-3" />
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <Check className="h-3 w-3" /> Posted
                              </span>
                            )
                          ) : (
                            <span
                              title={result.error}
                              className="inline-flex items-center gap-1 text-red-400"
                            >
                              <XCircle className="h-3 w-3" /> Failed
                            </span>
                          )
                        ) : (
                          <span className="text-[#949C97]">Pending</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      )}
    </div>
  );
}
