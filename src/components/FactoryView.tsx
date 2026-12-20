import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Columns3,
  Copy,
  Download,
  Film,
  FolderOpen,
  Link2,
  List,
  PauseCircle,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { NIGERIAN_AUDIO_PRESETS } from '../lib/creatorCast';
import { VISUAL_STYLE_MODES } from '../lib/promptEngine';
import type {
  CreatorPersona,
  InfraConfig,
  MediaAsset,
  MediaAssetKind,
  PipelineStage,
  RenderResolution,
  SceneItem,
  StudioDraft,
  VideoBatch,
} from '../types/ugc';

interface FactoryViewProps {
  batches: VideoBatch[];
  creators: CreatorPersona[];
  infra: InfraConfig;
  mediaAssets?: MediaAsset[];
  lastWatchdogAt: string | null;
  initialDraft?: StudioDraft;
  initialSelectedBatchId?: string;
  onChange: () => Promise<void>;
  onMediaChange?: () => void;
  onLogToTracker: (scene: SceneItem) => Promise<void>;
}

const PIPELINE_STAGES: Array<{
  id: PipelineStage;
  label: string;
  progressPct: number;
  activeTrack: boolean;
}> = [
  { id: 'SCRIPTING', label: '1 · Script (OpenRouter)', progressPct: 20, activeTrack: true },
  { id: 'PROMPT_EXPAND', label: '2 · Wan 4.0 Expand', progressPct: 40, activeTrack: true },
  { id: 'MINIMAX_H3', label: '3 · Vast.ai MiniMax H3', progressPct: 60, activeTrack: true },
  { id: 'VPS_EDIT', label: '4 · VPS (TTS + Qwen 4 + FFmpeg)', progressPct: 80, activeTrack: true },
  { id: 'READY', label: '5 · R2 Ready', progressPct: 100, activeTrack: false },
  { id: 'DLQ', label: 'Needs Retry', progressPct: 100, activeTrack: false },
];

const NEXT_STAGE_MAP: Partial<Record<PipelineStage, PipelineStage>> = {
  SCRIPTING: 'PROMPT_EXPAND',
  PROMPT_EXPAND: 'MINIMAX_H3',
  MINIMAX_H3: 'VPS_EDIT',
  TTS_AUDIO: 'VPS_EDIT',
  VPS_EDIT: 'READY',
};

const STAGE_LABEL: Record<PipelineStage, string> = {
  SCRIPTING: '1 · Script (OpenRouter)',
  PROMPT_EXPAND: '2 · Wan 4.0 Expand',
  MINIMAX_H3: '3 · Vast.ai MiniMax H3',
  TTS_AUDIO: '4 · VPS Audio (Gemini TTS)',
  VPS_EDIT: '4 · VPS (TTS + Qwen 4 + FFmpeg)',
  READY: '5 · R2 Ready',
  DLQ: 'Needs Retry',
};

const STAGE_STYLE: Record<PipelineStage, string> = {
  SCRIPTING: 'text-[#949C97]',
  TTS_AUDIO: 'text-amber-300',
  PROMPT_EXPAND: 'text-[#DFFF00]',
  MINIMAX_H3: 'text-amber-300',
  VPS_EDIT: 'text-sky-300',
  READY: 'text-emerald-400',
  DLQ: 'text-red-400',
};

const MEDIA_KIND_LABELS: Record<MediaAssetKind, string> = {
  product: 'Product',
  broll: 'B-Roll',
  before: 'Before',
  after: 'After',
};

function getMediaPreviewUrl(asset: MediaAsset): string {
  if (asset.url) return asset.url;
  return asset.r2Key ? `/api/media/file/${asset.r2Key}` : '';
}

function isVideoAsset(url: string): boolean {
  return /\.(mp4|mov|webm|m4v)(\?|$)/i.test(url) || url.startsWith('data:video/');
}

type EnrichedScene = SceneItem & {
  batchTitle: string;
  batchStatus: VideoBatch['status'];
  product: string;
  creatorName?: string;
  creatorAvatarUrl?: string;
  renderResolution?: RenderResolution;
};

const RESOLUTION_OPTIONS: Array<{ value: RenderResolution; label: string }> = [
  { value: '480p', label: '480p Draft' },
  { value: '720p', label: '720p HD' },
  { value: '1080p', label: '1080p Final' },
];

function getVisualStyleLabel(styleId?: string): string {
  if (!styleId) return 'Photoreal';
  const match = VISUAL_STYLE_MODES.find((m) => m.id === styleId);
  return match ? match.shortLabel : styleId;
}

export function FactoryView({
  batches,
  creators,
  infra,
  mediaAssets = [],
  initialDraft,
  initialSelectedBatchId,
  onChange,
  onMediaChange,
  onLogToTracker,
}: FactoryViewProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [showLauncher, setShowLauncher] = useState(batches.length === 0);
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    initialSelectedBatchId || 'all'
  );
  const [stageFilter, setStageFilter] = useState<'all' | PipelineStage>('all');
  const [inspectScene, setInspectScene] = useState<EnrichedScene | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyLaunch, setBusyLaunch] = useState(false);
  const [busySceneId, setBusySceneId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<
    'voice' | 'reroll' | 'advance' | 'keyframes' | 'approve-keyframes' | 'render' | null
  >(null);
  const [busyPause, setBusyPause] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [batchResolutionOverrides, setBatchResolutionOverrides] = useState<
    Record<string, RenderResolution>
  >({});
  const [sceneResolutionOverrides, setSceneResolutionOverrides] = useState<
    Record<string, RenderResolution>
  >({});
  const [keyframeTargetResolution, setKeyframeTargetResolution] =
    useState<RenderResolution>('480p');
  const [applyResolutionToBatch, setApplyResolutionToBatch] = useState(false);

  // Media Library Bin state
  const [mediaDrawerOpen, setMediaDrawerOpen] = useState(false);
  const [mediaFilter, setMediaFilter] = useState<'all' | MediaAssetKind>('all');
  const [mediaKind, setMediaKind] = useState<MediaAssetKind>('product');
  const [mediaLabel, setMediaLabel] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaTagsInput, setMediaTagsInput] = useState('');
  const [busyMedia, setBusyMedia] = useState(false);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Friendly Batch Maker state
  const [product, setProduct] = useState(initialDraft?.product || '');
  const [audience, setAudience] = useState('');
  const [offer, setOffer] = useState('');
  const [targetCount, setTargetCount] = useState(10);
  const [speedServers, setSpeedServers] = useState(infra.vastServers || 6);
  const [durationSec, setDurationSec] = useState<15 | 20 | 30>(15);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [creatorId, setCreatorId] = useState(initialDraft?.creatorId || creators[0]?.id || '');
  const [audioPresetId, setAudioPresetId] = useState(NIGERIAN_AUDIO_PRESETS[0].id);

  useEffect(() => {
    if (initialSelectedBatchId) {
      setSelectedBatchId(initialSelectedBatchId);
    }
  }, [initialSelectedBatchId]);

  useEffect(() => {
    if (inspectScene) {
      const effective =
        sceneResolutionOverrides[inspectScene.id] ||
        batchResolutionOverrides[inspectScene.batchId] ||
        inspectScene.renderResolution ||
        '480p';
      setKeyframeTargetResolution(effective);
      setApplyResolutionToBatch(false);
    }
  }, [inspectScene?.id]);

  const selectedCreator = useMemo(
    () => creators.find((c) => c.id === creatorId),
    [creators, creatorId]
  );

  const selectedAudioPreset = useMemo(
    () =>
      NIGERIAN_AUDIO_PRESETS.find((p) => p.id === audioPresetId) || NIGERIAN_AUDIO_PRESETS[0],
    [audioPresetId]
  );

  const perVideoNgn = Math.round(500 * (durationSec / 15));
  const projectedNgn = targetCount * perVideoNgn;

  const allScenes = useMemo(() => {
    const list: EnrichedScene[] = [];
    for (const b of batches) {
      if (selectedBatchId !== 'all' && b.id !== selectedBatchId) continue;
      const effectiveBatchRes: RenderResolution =
        batchResolutionOverrides[b.id] || b.renderResolution || '480p';
      for (const s of b.scenes) {
        if (viewMode === 'table' && stageFilter !== 'all' && s.stage !== stageFilter) continue;
        list.push({
          ...s,
          batchTitle: b.title,
          batchStatus: b.status,
          product: b.product,
          creatorName: b.creatorName,
          creatorAvatarUrl: b.creatorAvatarUrl,
          renderResolution: effectiveBatchRes,
          visualStyle: s.visualStyle || b.visualStyle,
        });
      }
    }
    return list;
  }, [batches, selectedBatchId, stageFilter, viewMode, batchResolutionOverrides]);

  const visibleBatches = useMemo(
    () =>
      selectedBatchId === 'all'
        ? batches
        : batches.filter((b) => b.id === selectedBatchId),
    [batches, selectedBatchId]
  );

  function getEffectiveBatchResolution(batch: VideoBatch): RenderResolution {
    return batchResolutionOverrides[batch.id] || batch.renderResolution || '480p';
  }

  function getEffectiveSceneResolution(scene: EnrichedScene): RenderResolution {
    return (
      sceneResolutionOverrides[scene.id] ||
      batchResolutionOverrides[scene.batchId] ||
      scene.renderResolution ||
      '480p'
    );
  }

  const scenesByStage = useMemo(() => {
    const map: Record<PipelineStage, EnrichedScene[]> = {
      SCRIPTING: [],
      TTS_AUDIO: [],
      PROMPT_EXPAND: [],
      MINIMAX_H3: [],
      VPS_EDIT: [],
      READY: [],
      DLQ: [],
    };
    for (const s of allScenes) {
      if (map[s.stage]) {
        map[s.stage].push(s);
      } else {
        map.PROMPT_EXPAND.push(s);
      }
    }
    return map;
  }, [allScenes]);

  const visibleKanbanStages = useMemo(() => {
    return PIPELINE_STAGES.filter(
      (st) => st.id !== 'DLQ' || scenesByStage.DLQ.length > 0
    );
  }, [scenesByStage.DLQ.length]);

  const totalScenes = batches.reduce((acc, b) => acc + b.scenes.length, 0);
  const readyScenes = batches.reduce(
    (acc, b) => acc + b.scenes.filter((s) => s.stage === 'READY').length,
    0
  );

  async function handleLaunchBatch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusyLaunch(true);
    try {
      const data = await apiRequest<{ batch: VideoBatch }>('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          product,
          audience,
          offer,
          objection: 'Needs real proof',
          targetCount,
          vastServers: speedServers,
          durationSec,
          aspectRatio,
          budgetCapNgn: projectedNgn + 5000,
          creatorId: selectedCreator?.id || undefined,
          creatorName: selectedCreator?.name,
          creatorAvatarUrl: selectedCreator?.avatarUrl,
          creatorIdentity: selectedCreator?.identity || initialDraft?.identity,
          creatorWardrobe: selectedCreator?.wardrobe || initialDraft?.wardrobe,
          audioPreset: selectedAudioPreset.label,
        }),
      });
      setSelectedBatchId(data.batch.id);
      setShowLauncher(false);
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start video batch');
    } finally {
      setBusyLaunch(false);
    }
  }

  async function handleAdvanceStage(scene: EnrichedScene, targetStage: PipelineStage) {
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('advance');
    try {
      const data = await apiRequest<{ scene: SceneItem }>(`/api/scenes/${scene.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage: targetStage }),
      });
      if (inspectScene?.id === scene.id) {
        setInspectScene({ ...inspectScene, ...data.scene });
      }
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update video stage');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  async function handleReroll(scene: EnrichedScene) {
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('reroll');
    try {
      const data = await apiRequest<{ scene: SceneItem }>(`/api/scenes/${scene.id}/reroll`, {
        method: 'POST',
      });
      if (inspectScene?.id === scene.id) {
        setInspectScene({ ...inspectScene, ...data.scene });
      }
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not rewrite scene');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  async function handleVoice(scene: EnrichedScene) {
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('voice');
    try {
      const data = await apiRequest<{ scene: SceneItem }>(`/api/scenes/${scene.id}/voice`, {
        method: 'POST',
      });
      if (inspectScene?.id === scene.id) {
        setInspectScene({ ...inspectScene, ...data.scene });
      }
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create voiceover');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  async function handleRenderVideo(scene: EnrichedScene) {
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('render');
    try {
      const frameImages = [scene.keyframeAUrl, scene.keyframeBUrl, scene.keyframeCUrl].filter(
        (u): u is string => Boolean(u && u.trim())
      );
      await apiRequest('/api/openrouter/generate-video', {
        method: 'POST',
        body: JSON.stringify({
          sceneId: scene.id,
          batchId: scene.batchId,
          prompt: scene.shotAPrompt || scene.spokenScript,
          frameImages,
        }),
      });
      await handleAdvanceStage(scene, 'MINIMAX_H3');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OpenRouter video render request failed');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  async function handleGenerateKeyframes(scene: EnrichedScene) {
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('keyframes');
    try {
      const data = await apiRequest<{ scene: SceneItem }>(`/api/scenes/${scene.id}/keyframes`, {
        method: 'POST',
      });
      if (inspectScene?.id === scene.id) {
        setInspectScene({ ...inspectScene, ...data.scene });
      }
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate keyframes');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  async function handleApproveKeyframes(
    scene: EnrichedScene,
    targetResolution?: RenderResolution,
    applyToBatch?: boolean
  ) {
    const resolvedResolution = targetResolution || getEffectiveSceneResolution(scene);
    setError(null);
    setBusySceneId(scene.id);
    setBusyAction('approve-keyframes');
    try {
      const data = await apiRequest<{ scene: SceneItem }>(
        `/api/scenes/${scene.id}/approve-keyframes`,
        {
          method: 'POST',
          body: JSON.stringify({ renderResolution: resolvedResolution }),
        }
      );
      setSceneResolutionOverrides((prev) => ({
        ...prev,
        [scene.id]: resolvedResolution,
      }));
      if (applyToBatch) {
        setBatchResolutionOverrides((prev) => ({
          ...prev,
          [scene.batchId]: resolvedResolution,
        }));
      }
      if (inspectScene?.id === scene.id) {
        setInspectScene({
          ...inspectScene,
          ...data.scene,
          renderResolution: resolvedResolution,
        });
      }
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve keyframes');
    } finally {
      setBusySceneId(null);
      setBusyAction(null);
    }
  }

  const filteredMediaAssets = useMemo(() => {
    if (mediaFilter === 'all') return mediaAssets;
    return mediaAssets.filter((m) => m.kind === mediaFilter);
  }, [mediaAssets, mediaFilter]);

  async function handleUploadMediaFile(file: File) {
    setMediaError(null);
    setBusyMedia(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('kind', mediaKind);
      formData.append('label', mediaLabel.trim() || file.name);
      if (mediaTagsInput.trim()) {
        formData.append('tags', mediaTagsInput.trim());
      }
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Upload failed (${res.status})`);
      }
      setMediaLabel('');
      setMediaTagsInput('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (onMediaChange) {
        await onMediaChange();
      } else {
        await onChange();
      }
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not upload media file');
    } finally {
      setBusyMedia(false);
    }
  }

  async function handleAddMediaUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!mediaUrlInput.trim()) return;
    setMediaError(null);
    setBusyMedia(true);
    try {
      const tags = mediaTagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await apiRequest('/api/media', {
        method: 'POST',
        body: JSON.stringify({
          kind: mediaKind,
          label: mediaLabel.trim() || 'Media Asset',
          url: mediaUrlInput.trim(),
          tags,
        }),
      });
      setMediaLabel('');
      setMediaUrlInput('');
      setMediaTagsInput('');
      if (onMediaChange) {
        await onMediaChange();
      } else {
        await onChange();
      }
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not add media URL');
    } finally {
      setBusyMedia(false);
    }
  }

  async function handleDeleteMedia(id: string) {
    setMediaError(null);
    setDeletingMediaId(id);
    try {
      await apiRequest(`/api/media/${id}`, { method: 'DELETE' });
      if (onMediaChange) {
        await onMediaChange();
      } else {
        await onChange();
      }
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Could not delete media asset');
    } finally {
      setDeletingMediaId(null);
    }
  }

  async function handlePauseQueue() {
    setError(null);
    setBusyPause(true);
    try {
      await apiRequest('/api/pods/kill-idle', { method: 'POST' });
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not pause queue');
    } finally {
      setBusyPause(false);
    }
  }

  async function handleDeleteBatch(id: string) {
    setError(null);
    try {
      await apiRequest(`/api/batches/${id}`, { method: 'DELETE' });
      if (selectedBatchId === id) setSelectedBatchId('all');
      await onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete batch');
    }
  }

  function copyScript(scene: EnrichedScene) {
    navigator.clipboard.writeText(`${scene.hookLine}\n\n${scene.spokenScript}`);
    setCopiedId(scene.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  function downloadBatchSummary() {
    const target =
      selectedBatchId === 'all'
        ? batches
        : batches.filter((b) => b.id === selectedBatchId);
    const blob = new Blob([JSON.stringify(target, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adfoundry-videos.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Friendly Header */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
            Video Queue
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#949C97] tabular-nums">
            <span>{batches.length} batches</span>
            <span aria-hidden="true">·</span>
            <span>
              {readyScenes} of {totalScenes} videos ready
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMediaDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 whitespace-nowrap shrink-0"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#DFFF00]" />
            Media Bin
            <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#DFFF00]">
              {mediaAssets.length}
            </span>
          </button>
          {batches.length > 0 && (
            <>
              <button
                type="button"
                onClick={downloadBatchSummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Export All
              </button>
              <button
                type="button"
                onClick={handlePauseQueue}
                disabled={busyPause}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#949C97] hover:text-[#F4F3ED] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <PauseCircle className="h-3.5 w-3.5" />
                {busyPause ? 'Pausing...' : 'Pause Idle'}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowLauncher((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            {showLauncher ? 'Hide Form' : 'New Video Batch'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Simple Batch Creator */}
      {showLauncher && (
        <form
          onSubmit={handleLaunchBatch}
          className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#151917] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
            <h2 className="font-display text-sm font-semibold text-[#F4F3ED]">
              Create Multiple Videos at Once
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#DFFF00]">
              Est. ₦{projectedNgn.toLocaleString()} for {targetCount} videos (~₦{perVideoNgn}/video)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#949C97]">What are you selling?</label>
              <input
                required
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder="Product name"
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#949C97]">Who is it for?</label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="Target audience"
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#949C97]">Offer / Delivery</label>
              <input
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                placeholder="Offer or delivery perk"
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#949C97]">Videos</label>
                <div className="flex gap-1">
                  {[5, 10, 20].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTargetCount(n)}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        targetCount === n
                          ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                          : 'bg-[#101311] text-[#949C97] hover:text-[#F4F3ED]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={1}
                max={20}
                value={targetCount}
                onChange={(e) =>
                  setTargetCount(Math.min(20, Math.max(1, Number(e.target.value) || 1)))
                }
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 font-mono text-sm tabular-nums text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#949C97]">Creator</label>
              <select
                value={creatorId}
                onChange={(e) => setCreatorId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                {creators.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#949C97]">Voice</label>
              <select
                value={audioPresetId}
                onChange={(e) => setAudioPresetId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                {NIGERIAN_AUDIO_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#949C97]">Speed</label>
              <select
                value={speedServers}
                onChange={(e) => setSpeedServers(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                <option value={1}>Standard (1×)</option>
                <option value={3}>Fast (3×)</option>
                <option value={6}>Turbo (6× Parallel)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#949C97]">Format</label>
              <select
                value={`${aspectRatio}-${durationSec}`}
                onChange={(e) => {
                  const [ar, dur] = e.target.value.split('-');
                  setAspectRatio(ar as '9:16' | '16:9' | '1:1');
                  setDurationSec(Number(dur) as 15 | 20 | 30);
                }}
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-2.5 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                <option value="9:16-15">Vertical 15s (Reels/TikTok)</option>
                <option value="9:16-20">Vertical 20s</option>
                <option value="9:16-30">Vertical 30s</option>
                <option value="16:9-15">Landscape 15s (YouTube)</option>
                <option value="1:1-15">Square 15s (Feed)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
            <div className="flex items-center gap-2.5 text-xs text-[#949C97]">
              {selectedCreator?.avatarUrl && (
                <img
                  src={selectedCreator.avatarUrl}
                  alt={selectedCreator.name}
                  className="h-6 w-6 rounded-full object-cover object-top"
                />
              )}
              <span>
                Everything — scripts, Nigerian voice, video rendering, captions & editing — runs
                automatically.
              </span>
            </div>
            <button
              type="submit"
              disabled={busyLaunch}
              className="rounded-xl bg-[#DFFF00] px-5 py-2.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50 whitespace-nowrap"
            >
              {busyLaunch ? `Starting ${targetCount} Videos...` : `Generate ${targetCount} Videos`}
            </button>
          </div>
        </form>
      )}

      {/* Batch Filter + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMediaDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 whitespace-nowrap shrink-0"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#DFFF00]" />
            Media Bin
            <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#DFFF00]">
              {mediaAssets.length}
            </span>
          </button>
          {batches.length > 0 && (
            <>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              >
                <option value="all">All Batches ({batches.length})</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.scenes.length} videos)
                  </option>
                ))}
              </select>

              {selectedBatchId !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleDeleteBatch(selectedBatchId)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#151917] px-2.5 py-1.5 text-xs text-[#949C97] hover:border-red-500/40 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {viewMode === 'table' && batches.length > 0 && (
            <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#151917] p-0.5">
              {(
                [
                  ['all', 'All'],
                  ['PROMPT_EXPAND', 'Scene Plan'],
                  ['MINIMAX_H3', 'Generating'],
                  ['VPS_EDIT', 'Editing'],
                  ['READY', 'Ready'],
                ] as const
              ).map(([stage, label]) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setStageFilter(stage)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    stageFilter === stage
                      ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                      : 'text-[#949C97] hover:text-[#F4F3ED]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#151917] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'kanban'
                  ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                  : 'text-[#949C97] hover:text-[#F4F3ED]'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                  : 'text-[#949C97] hover:text-[#F4F3ED]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
        </div>
      </div>

      {/* Batch Header Strip(s): renderResolution, hookVariants, visualStyle */}
      {visibleBatches.length > 0 && (
        <div className="space-y-2">
          {visibleBatches.map((batch) => {
            const batchRes = getEffectiveBatchResolution(batch);
            const hookCount = batch.hookVariants ?? 1;
            const styleLabel = getVisualStyleLabel(batch.visualStyle);
            const batchReadyCount = batch.scenes.filter((s) => s.stage === 'READY').length;
            return (
              <div
                key={batch.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#151917] px-4 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedBatchId((prev) => (prev === batch.id ? 'all' : batch.id))
                    }
                    className="truncate font-display font-semibold text-[#F4F3ED] hover:text-[#DFFF00] transition-colors text-left"
                    title={selectedBatchId === batch.id ? 'Show all batches' : 'Filter to this batch'}
                  >
                    {batch.title}
                  </button>
                  <span className="font-mono text-[11px] tabular-nums text-[#949C97]">
                    {batchReadyCount}/{batch.scenes.length} ready
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Visual Style Badge */}
                  <span className="inline-flex items-center rounded-md border border-white/[0.1] bg-[#090B0A] px-2 py-0.5 text-[11px] font-medium text-[#E2E4DC]">
                    {styleLabel}
                  </span>

                  {/* Hook Variants Badge */}
                  <span className="inline-flex items-center rounded-md border border-white/[0.1] bg-[#090B0A] px-2 py-0.5 font-mono text-[11px] text-[#C7CDC9]">
                    1 body + {hookCount} {hookCount === 1 ? 'hook' : 'hooks'}
                  </span>

                  {/* Editable Render Resolution Badge */}
                  <label className="inline-flex items-center gap-1 rounded-md border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-2 py-0.5 text-[11px] font-semibold text-[#DFFF00]">
                    <span className="sr-only">Batch render resolution</span>
                    <select
                      value={batchRes}
                      onChange={(e) =>
                        setBatchResolutionOverrides((prev) => ({
                          ...prev,
                          [batch.id]: e.target.value as RenderResolution,
                        }))
                      }
                      aria-label={`Render resolution for ${batch.title}`}
                      className="cursor-pointer bg-transparent font-mono text-[11px] font-semibold text-[#DFFF00] focus:outline-none"
                    >
                      {RESOLUTION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#151917] text-[#F4F3ED]">
                          {opt.value}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIVE BOARD VIEW */}
      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-2">
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${visibleKanbanStages.length}, minmax(200px, 1fr))`,
            }}
          >
            {visibleKanbanStages.map((stage) => {
              const items = scenesByStage[stage.id];
              const hasActiveBatchItems = items.some((s) => s.batchStatus === 'active');
              const isProcessingInColumn =
                (stage.id === 'SCRIPTING' && busyLaunch) ||
                (stage.id === 'TTS_AUDIO' && busyAction === 'voice') ||
                (stage.id === 'PROMPT_EXPAND' && busyAction === 'reroll') ||
                items.some((s) => s.id === busySceneId);
              const isLiveStage =
                isProcessingInColumn || (stage.activeTrack && hasActiveBatchItems);

              const nextStage = NEXT_STAGE_MAP[stage.id];

              return (
                <div
                  key={stage.id}
                  className={`relative flex min-h-[380px] flex-col overflow-hidden rounded-2xl border bg-[#151917] transition-colors ${
                    isLiveStage
                      ? 'border-[#DFFF00]/35 shadow-[0_0_24px_rgba(223,255,0,0.05)]'
                      : 'border-white/[0.08]'
                  }`}
                >
                  {/* Animated progress track across top of active stage */}
                  <div className="h-0.5 w-full overflow-hidden bg-white/[0.06]">
                    {isLiveStage ? (
                      <div className="h-full w-1/3 bg-[#DFFF00] animate-cutline-progress" />
                    ) : stage.id === 'READY' && items.length > 0 ? (
                      <div className="h-full w-full bg-emerald-400" />
                    ) : stage.id === 'DLQ' && items.length > 0 ? (
                      <div className="h-full w-full bg-red-500" />
                    ) : null}
                  </div>

                  {/* Column Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-3.5 py-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {isLiveStage && (
                        <span
                          className="relative flex h-2 w-2 shrink-0"
                          aria-label="Live active stage"
                        >
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DFFF00] opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#DFFF00]" />
                        </span>
                      )}
                      <span className="truncate font-display text-xs font-semibold text-[#F4F3ED]">
                        {stage.label}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#949C97]">
                      {items.length}
                    </span>
                  </div>

                  {/* Subtle Live Progress Indicator Subbar */}
                  {isLiveStage && (
                    <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#DFFF00]/[0.07] px-3.5 py-1 text-[10px] text-[#DFFF00]">
                      <span className="font-medium">
                        {isProcessingInColumn ? 'Working...' : 'In progress'}
                      </span>
                      <span className="font-mono tabular-nums">{stage.progressPct}%</span>
                    </div>
                  )}

                  {/* Cards */}
                  <div className="flex-1 space-y-2.5 p-2.5">
                    {stage.id === 'SCRIPTING' && busyLaunch && (
                      <div className="rounded-xl border border-[#DFFF00]/30 bg-[#DFFF00]/[0.06] p-3 text-xs">
                        <div className="flex items-center justify-between text-[#DFFF00]">
                          <span className="font-medium">Creating {targetCount} ads</span>
                        </div>
                        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                          <div className="h-full w-1/3 rounded-full bg-[#DFFF00] animate-cutline-progress" />
                        </div>
                      </div>
                    )}

                    {items.length === 0 && !(stage.id === 'SCRIPTING' && busyLaunch) ? (
                      <div className="flex h-28 items-center justify-center text-[11px] text-[#5C635E]">
                        —
                      </div>
                    ) : (
                      items.map((scene) => {
                        const isCardBusy = busySceneId === scene.id;
                        const isCardActive = stage.activeTrack && scene.batchStatus === 'active';
                        return (
                          <div
                            key={scene.id}
                            onClick={() => setInspectScene(scene)}
                            className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                              isCardBusy
                                ? 'border-[#DFFF00]/50 bg-[#1B2019]'
                                : 'border-white/[0.08] bg-[#101311] hover:border-white/[0.2]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 text-[11px] text-[#949C97]">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {scene.creatorAvatarUrl && (
                                  <img
                                    src={scene.creatorAvatarUrl}
                                    alt={scene.creatorName || 'Creator'}
                                    className="h-4 w-4 rounded-full object-cover object-top shrink-0"
                                  />
                                )}
                                <span className="truncate font-medium text-[#C7CDC9]">
                                  {scene.creatorName || `Video ${scene.index}`}
                                </span>
                              </div>
                              <span className="font-mono text-[10px] tabular-nums shrink-0">
                                {scene.estimatedSeconds}s
                              </span>
                            </div>

                            <p className="mt-2 line-clamp-2 text-xs font-medium leading-snug text-[#F4F3ED]">
                              {scene.hookLine}
                            </p>

                            <div className="mt-1.5 truncate text-[10px] text-[#7D8580]">
                              {scene.videoStyle || 'Talking Head'}
                            </div>

                            {/* Keyframe Gate Preview Strip */}
                            {(scene.stage === 'PROMPT_EXPAND' || scene.stage === 'MINIMAX_H3') && (
                              <div
                                className="mt-2 rounded-lg border border-white/[0.08] bg-[#090B0A] p-2"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {(scene.keyframeAUrl || scene.keyframeBUrl || scene.keyframeCUrl) ? (
                                  <div className="grid grid-cols-3 gap-1">
                                    {[
                                      { label: 'A', url: scene.keyframeAUrl },
                                      { label: 'B', url: scene.keyframeBUrl },
                                      { label: 'C', url: scene.keyframeCUrl },
                                    ].map((kf) => (
                                      <div
                                        key={kf.label}
                                        className="relative aspect-square overflow-hidden rounded bg-[#151917]"
                                      >
                                        {kf.url ? (
                                          <img
                                            src={kf.url}
                                            alt={`Shot ${kf.label}`}
                                            className="h-full w-full object-cover"
                                          />
                                        ) : (
                                          <div className="flex h-full items-center justify-center font-mono text-[9px] text-[#5C635E]">
                                            {kf.label}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-[#7D8580]">
                                    No keyframes yet
                                  </p>
                                )}

                                <div className="mt-1.5 flex items-center justify-between gap-1">
                                  <button
                                    type="button"
                                    disabled={isCardBusy}
                                    onClick={() => handleGenerateKeyframes(scene)}
                                    className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-[#F4F3ED] hover:bg-white/[0.12] disabled:opacity-40"
                                  >
                                    <Sparkles className="h-2.5 w-2.5 text-[#DFFF00]" />
                                    {scene.keyframeAUrl ? 'Re-gen' : 'Generate Keyframes'}
                                  </button>

                                  {scene.keyframeApproved ? (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                      <Check className="h-2.5 w-2.5" />
                                      Approved · {getEffectiveSceneResolution(scene)}
                                    </span>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <select
                                        value={getEffectiveSceneResolution(scene)}
                                        onChange={(e) =>
                                          setSceneResolutionOverrides((prev) => ({
                                            ...prev,
                                            [scene.id]: e.target.value as RenderResolution,
                                          }))
                                        }
                                        aria-label={`Render resolution for video ${scene.index}`}
                                        className="rounded border border-white/[0.12] bg-[#151917] px-1 py-0.5 font-mono text-[10px] text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                                      >
                                        {RESOLUTION_OPTIONS.map((opt) => (
                                          <option key={opt.value} value={opt.value}>
                                            {opt.value}
                                          </option>
                                        ))}
                                      </select>
                                      <button
                                        type="button"
                                        disabled={isCardBusy}
                                        onClick={() =>
                                          handleApproveKeyframes(
                                            scene,
                                            getEffectiveSceneResolution(scene)
                                          )
                                        }
                                        className="rounded bg-[#DFFF00] px-1.5 py-0.5 text-[10px] font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-40"
                                      >
                                        Approve & Render
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Subtle Card Progress Bar */}
                            <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                              {isCardBusy ? (
                                <div className="h-full w-1/3 rounded-full bg-[#DFFF00] animate-cutline-progress" />
                              ) : (
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    stage.id === 'READY'
                                      ? 'bg-emerald-400'
                                      : stage.id === 'DLQ'
                                        ? 'bg-red-500'
                                        : isCardActive
                                          ? 'bg-[#DFFF00]'
                                          : 'bg-[#6B726E]'
                                  }`}
                                  style={{ width: `${stage.progressPct}%` }}
                                />
                              )}
                            </div>

                            {/* Compact Action Row */}
                            <div
                              className="mt-2.5 flex items-center justify-between gap-1 border-t border-white/[0.06] pt-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isCardBusy}
                                  onClick={() => handleVoice(scene)}
                                  className="text-[11px] font-medium text-[#949C97] hover:text-[#F4F3ED] disabled:opacity-40"
                                >
                                  {scene.audioDataUrl ? 'Voice ✓' : 'Voice'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isCardBusy}
                                  onClick={() => handleReroll(scene)}
                                  className="text-[11px] font-medium text-[#949C97] hover:text-[#F4F3ED] disabled:opacity-40"
                                >
                                  Rewrite
                                </button>
                              </div>

                              {nextStage ? (
                                <button
                                  type="button"
                                  disabled={isCardBusy}
                                  onClick={() => handleAdvanceStage(scene, nextStage)}
                                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#DFFF00] hover:underline disabled:opacity-40"
                                >
                                  Next
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              ) : (
                                <div className="flex items-center gap-2">
                                  {(scene.finalVideoUrl || scene.stage === 'READY') && (
                                    <button
                                      type="button"
                                      onClick={() => setInspectScene(scene)}
                                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#DFFF00] hover:underline"
                                    >
                                      <Play className="h-2.5 w-2.5" />
                                      Play
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => onLogToTracker(scene)}
                                    className="text-[11px] font-semibold text-emerald-400 hover:underline"
                                  >
                                    Track
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : allScenes.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#151917] px-6 py-14 text-center">
          <p className="font-display text-base font-medium text-[#F4F3ED]">
            {batches.length === 0 ? 'No videos in the queue yet' : 'No videos in this step'}
          </p>
          <p className="mt-1 text-sm text-[#949C97]">
            Create a batch above or start from the Create page to generate 10 or 20 video ads.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#151917]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#101311] text-xs font-medium text-[#949C97]">
                <th className="py-2.5 pl-4 pr-2 font-medium">#</th>
                <th className="px-3 py-2.5 font-medium">Opening Hook</th>
                <th className="px-3 py-2.5 font-medium">Style</th>
                <th className="px-3 py-2.5 font-medium text-right">Length</th>
                <th className="px-3 py-2.5 font-medium">Step</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {allScenes.map((scene) => {
                const isBusy = busySceneId === scene.id;
                return (
                  <tr
                    key={scene.id}
                    onClick={() => setInspectScene(scene)}
                    className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="py-3 pl-4 pr-2 font-mono text-xs tabular-nums text-[#7D8580]">
                      {String(scene.index).padStart(2, '0')}
                    </td>
                    <td className="max-w-md px-3 py-3 font-medium text-[#F4F3ED] truncate">
                      {scene.hookLine}
                    </td>
                    <td className="px-3 py-3 text-xs text-[#949C97] whitespace-nowrap">
                      {scene.videoStyle || 'Talking Head'}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs tabular-nums text-[#949C97] whitespace-nowrap">
                      {scene.estimatedSeconds}s
                    </td>
                    <td
                      className={`px-3 py-3 text-xs font-medium whitespace-nowrap ${STAGE_STYLE[scene.stage]}`}
                    >
                      {STAGE_LABEL[scene.stage]}
                    </td>
                    <td
                      className="py-3 pl-3 pr-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleVoice(scene)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#101311] px-2.5 py-1 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] disabled:opacity-50"
                        >
                          <Volume2 className="h-3 w-3 text-[#DFFF00]" />
                          Voice
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReroll(scene)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#101311] px-2.5 py-1 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] disabled:opacity-50"
                        >
                          <RefreshCw className={`h-3 w-3 ${isBusy ? 'animate-spin' : ''}`} />
                          Rewrite
                        </button>
                        <button
                          type="button"
                          onClick={() => onLogToTracker(scene)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#101311] px-2.5 py-1 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
                        >
                          <TrendingUp className="h-3 w-3" />
                          Track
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

      {/* Clean Video Preview Drawer */}
      {inspectScene && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-[2px]"
          onClick={() => setInspectScene(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col border-l border-white/[0.1] bg-[#151917]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                  Video #{inspectScene.index} · {inspectScene.videoStyle || 'Talking Head'}
                </h2>
                <p className="mt-0.5 text-xs text-[#949C97]">
                  {inspectScene.creatorName || 'Creator'} · ~{inspectScene.estimatedSeconds}s ·{' '}
                  {STAGE_LABEL[inspectScene.stage]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectScene(null)}
                className="rounded-lg p-1.5 text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
              {/* Inline Video Player (READY / finalVideoUrl) */}
              {(inspectScene.finalVideoUrl || inspectScene.stage === 'READY') && (
                <div className="space-y-2.5 rounded-xl border border-[#DFFF00]/25 bg-[#090B0A] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#DFFF00]">
                      <Film className="h-3.5 w-3.5" />
                      Final Rendered Video
                    </span>
                    <div className="flex items-center gap-2">
                      {inspectScene.finalVideoUrl && (
                        <a
                          href={inspectScene.finalVideoUrl}
                          download={`video-${inspectScene.index}.mp4`}
                          className="inline-flex items-center gap-1 rounded-md bg-[#DFFF00] px-2.5 py-1 text-[11px] font-semibold text-[#090B0A] hover:bg-[#d2f000]"
                        >
                          <Download className="h-3 w-3" />
                          Download
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busySceneId === inspectScene.id}
                        onClick={() => handleReroll(inspectScene)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151917] px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] hover:border-white/[0.25] disabled:opacity-40"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Re-roll
                      </button>
                    </div>
                  </div>
                  {inspectScene.finalVideoUrl ? (
                    <video
                      controls
                      playsInline
                      src={inspectScene.finalVideoUrl}
                      className="max-h-72 w-full rounded-lg bg-black object-contain"
                    />
                  ) : (
                    <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-white/[0.1] text-[#7D8580]">
                      Video URL pending from render server
                    </div>
                  )}
                </div>
              )}

              {/* Keyframe Approval Gate */}
              {(inspectScene.stage === 'PROMPT_EXPAND' ||
                inspectScene.stage === 'MINIMAX_H3' ||
                inspectScene.keyframeAUrl ||
                inspectScene.keyframeBUrl ||
                inspectScene.keyframeCUrl) && (
                <div className="space-y-3 rounded-xl border border-white/[0.1] bg-[#101311] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#F4F3ED]">Keyframe Approval Gate</p>
                      <p className="text-[11px] text-[#949C97]">
                        Preview Shot A/B/C keyframes before GPU video rendering proceeds.
                      </p>
                    </div>
                    {inspectScene.keyframeApproved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <Check className="h-3 w-3" />
                        Approved
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Shot A', url: inspectScene.keyframeAUrl },
                      { label: 'Shot B', url: inspectScene.keyframeBUrl },
                      { label: 'Shot C', url: inspectScene.keyframeCUrl },
                    ].map((kf) => (
                      <div
                        key={kf.label}
                        className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#090B0A]"
                      >
                        {kf.url ? (
                          <img
                            src={kf.url}
                            alt={kf.label}
                            className="aspect-[9/16] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[9/16] items-center justify-center text-[10px] text-[#5C635E]">
                            {kf.label}
                          </div>
                        )}
                        <div className="border-t border-white/[0.06] px-2 py-1 text-center font-mono text-[10px] text-[#949C97]">
                          {kf.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busySceneId === inspectScene.id}
                      onClick={() => handleGenerateKeyframes(inspectScene)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#151917] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.25] disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#DFFF00]" />
                      {busySceneId === inspectScene.id && busyAction === 'keyframes'
                        ? 'Generating...'
                        : inspectScene.keyframeAUrl
                          ? 'Regenerate Keyframes'
                          : 'Generate Keyframes'}
                    </button>

                    {inspectScene.keyframeApproved ? (
                      <span className="font-mono text-[11px] text-emerald-300">
                        Render Tier: {getEffectiveSceneResolution(inspectScene)}
                      </span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={keyframeTargetResolution}
                          onChange={(e) =>
                            setKeyframeTargetResolution(e.target.value as RenderResolution)
                          }
                          aria-label="Upgrade render resolution"
                          className="rounded-lg border border-white/[0.14] bg-[#090B0A] px-2.5 py-1.5 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                        >
                          {RESOLUTION_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#949C97]">
                          <input
                            type="checkbox"
                            checked={applyResolutionToBatch}
                            onChange={(e) => setApplyResolutionToBatch(e.target.checked)}
                            className="h-3.5 w-3.5 accent-[#DFFF00]"
                          />
                          Apply to batch
                        </label>

                        <button
                          type="button"
                          disabled={busySceneId === inspectScene.id}
                          onClick={() =>
                            handleApproveKeyframes(
                              inspectScene,
                              keyframeTargetResolution,
                              applyResolutionToBatch
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3.5 py-1.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {busySceneId === inspectScene.id && busyAction === 'approve-keyframes'
                            ? 'Approving...'
                            : `Approve & Render Video (${keyframeTargetResolution})`}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="font-semibold text-[#DFFF00]">Spoken Script</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F3ED]">
                  "{inspectScene.spokenScript}"
                </p>
              </div>

              {inspectScene.audioDataUrl && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.1] bg-[#090B0A] px-3 py-2.5">
                  <audio controls src={inspectScene.audioDataUrl} className="h-8 flex-1" />
                  <a
                    href={inspectScene.audioDataUrl}
                    download={`video-${inspectScene.index}-voice.wav`}
                    className="font-semibold text-[#DFFF00] hover:underline whitespace-nowrap"
                  >
                    Download Audio
                  </a>
                </div>
              )}

              <div className="space-y-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#101311] p-3.5">
                  <p className="font-semibold text-[#F4F3ED]">Scene 1 · Opening</p>
                  <p className="mt-1 leading-relaxed text-[#B2BAB5]">{inspectScene.shotAPrompt}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#101311] p-3.5">
                  <p className="font-semibold text-[#F4F3ED]">
                    Scene 2 · Product Shot {inspectScene.captionB ? `("${inspectScene.captionB}")` : ''}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#B2BAB5]">{inspectScene.shotBPrompt}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#101311] p-3.5">
                  <p className="font-semibold text-[#F4F3ED]">
                    Scene 3 · Result & Offer {inspectScene.captionC ? `("${inspectScene.captionC}")` : ''}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#B2BAB5]">{inspectScene.shotCPrompt}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={() => copyScript(inspectScene)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
              >
                {copiedId === inspectScene.id ? (
                  <Check className="h-3.5 w-3.5 text-[#DFFF00]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === inspectScene.id ? 'Copied' : 'Copy Script'}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busySceneId === inspectScene.id}
                  onClick={() => handleVoice(inspectScene)}
                  className="rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] disabled:opacity-50"
                >
                  Record Voice
                </button>
                <button
                  type="button"
                  disabled={busySceneId === inspectScene.id}
                  onClick={() => handleRenderVideo(inspectScene)}
                  className="rounded-lg border border-[#DFFF00]/40 bg-[#DFFF00]/10 px-3 py-2 text-xs font-semibold text-[#DFFF00] hover:bg-[#DFFF00]/20 disabled:opacity-50"
                >
                  {busySceneId === inspectScene.id && busyAction === 'render'
                    ? 'Submitting...'
                    : 'Render Video'}
                </button>
                <button
                  type="button"
                  disabled={busySceneId === inspectScene.id}
                  onClick={() => handleReroll(inspectScene)}
                  className="rounded-lg bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
                >
                  Rewrite Video
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Media Library Bin Drawer */}
      {mediaDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-[2px]"
          onClick={() => setMediaDrawerOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-xl flex-col border-l border-white/[0.1] bg-[#151917]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                  Media Library Bin
                </h2>
                <p className="mt-0.5 text-xs text-[#949C97]">
                  Product shots, B-roll clips, and Before/After assets for your batches.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMediaDrawerOpen(false)}
                className="rounded-lg p-1.5 text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
                aria-label="Close media library"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
              {mediaError && (
                <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-red-200">
                  <span>{mediaError}</span>
                  <button
                    type="button"
                    onClick={() => setMediaError(null)}
                    aria-label="Dismiss media error"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Upload / Add Media Form */}
              <form
                onSubmit={handleAddMediaUrl}
                className="space-y-3 rounded-xl border border-white/[0.08] bg-[#101311] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#F4F3ED]">Add Media Asset</span>
                  <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#090B0A] p-0.5">
                    {(['product', 'broll', 'before', 'after'] as MediaAssetKind[]).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setMediaKind(k)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          mediaKind === k
                            ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                            : 'text-[#949C97] hover:text-[#F4F3ED]'
                        }`}
                      >
                        {MEDIA_KIND_LABELS[k]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    value={mediaLabel}
                    onChange={(e) => setMediaLabel(e.target.value)}
                    placeholder="Asset label"
                    className="rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                  />
                  <input
                    value={mediaTagsInput}
                    onChange={(e) => setMediaTagsInput(e.target.value)}
                    placeholder="Tags (comma-separated)"
                    className="rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadMediaFile(file);
                    }}
                  />
                  <button
                    type="button"
                    disabled={busyMedia}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3.5 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {busyMedia ? 'Uploading...' : 'Upload File'}
                  </button>

                  <div className="flex flex-1 items-center gap-1.5 min-w-[200px]">
                    <div className="relative flex-1">
                      <Link2 className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#6B726E]" />
                      <input
                        value={mediaUrlInput}
                        onChange={(e) => setMediaUrlInput(e.target.value)}
                        placeholder="Paste image or video URL"
                        className="w-full rounded-lg border border-white/[0.1] bg-[#090B0A] py-2 pl-8 pr-3 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busyMedia || !mediaUrlInput.trim()}
                      className="rounded-lg border border-white/[0.12] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.25] disabled:opacity-40"
                    >
                      Add URL
                    </button>
                  </div>
                </div>
              </form>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'All'],
                    ['product', 'Product'],
                    ['broll', 'B-Roll'],
                    ['before', 'Before'],
                    ['after', 'After'],
                  ] as const
                ).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setMediaFilter(kind)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      mediaFilter === kind
                        ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                        : 'border border-white/[0.08] bg-[#101311] text-[#949C97] hover:text-[#F4F3ED]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Media Grid */}
              {filteredMediaAssets.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#101311] px-6 py-10 text-center text-[#7D8580]">
                  No media assets in this category yet. Upload an image/video or paste a URL above.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {filteredMediaAssets.map((asset) => {
                    const previewUrl = getMediaPreviewUrl(asset);
                    const isVideo = isVideoAsset(previewUrl);
                    return (
                      <div
                        key={asset.id}
                        className="group overflow-hidden rounded-xl border border-white/[0.08] bg-[#101311]"
                      >
                        <div className="relative h-28 bg-[#090B0A]">
                          {isVideo ? (
                            <video
                              src={previewUrl}
                              muted
                              playsInline
                              controls
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={previewUrl}
                              alt={asset.label}
                              className="h-full w-full object-cover"
                            />
                          )}
                          <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-[#DFFF00]">
                            {MEDIA_KIND_LABELS[asset.kind]}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 p-2.5">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#F4F3ED]">{asset.label}</p>
                            {asset.tags?.length > 0 && (
                              <p className="truncate text-[10px] text-[#7D8580]">
                                {asset.tags.join(', ')}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={deletingMediaId === asset.id}
                            onClick={() => handleDeleteMedia(asset.id)}
                            className="rounded p-1 text-[#7D8580] hover:bg-red-500/15 hover:text-red-300 disabled:opacity-40"
                            aria-label={`Delete ${asset.label}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
