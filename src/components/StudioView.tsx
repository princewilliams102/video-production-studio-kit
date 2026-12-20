import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Film,
  Globe,
  Image as ImageIcon,
  Layers,
  Plus,
  Send,
  Shirt,
  Sliders,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  InlineSamplePreview,
  StyleSamplePlayer,
  type SamplePreviewSpec,
} from './StyleSamplePlayer';
import { NIGERIAN_AUDIO_PRESETS } from '../lib/creatorCast';
import {
  buildCharacterSheetPrompt,
  CAMERA_MOVES,
  VISUAL_STYLE_MODES,
} from '../lib/promptEngine';
import {
  findCatalogStyle,
  STYLE_CATEGORIES,
  UNIFIED_STYLE_CATALOG,
  type StyleCategoryId,
} from '../lib/styleCatalog';
import type {
  AdFormat,
  ContentMode,
  CreatorCategory,
  CreatorPersona,
  InfraConfig,
  MediaAsset,
  MediaAssetKind,
  RenderResolution,
  StudioDraft,
  VideoBatch,
  VisualStyleMode,
} from '../types/ugc';

interface StudioViewProps {
  creators: CreatorPersona[];
  draft: StudioDraft;
  infra: InfraConfig;
  mediaAssets?: MediaAsset[];
  onDraftChange: (next: StudioDraft) => void;
  onCreatorsChange: () => Promise<void>;
  onMediaChange?: () => Promise<void> | void;
  onBatchCreated: (batch: VideoBatch) => void;
  onOpenWebsiteScanner?: (prefillUrl?: string) => void;
  onOpenCreatorsGallery: () => void;
}

interface StoryboardResult {
  id: string;
  userPrompt: string;
  creatorName: string;
  creatorRole: string;
  creatorAvatarUrl?: string;
  videoStyle: AdFormat;
  voiceLabel: string;
  title: string;
  hookLine: string;
  spokenScript: string;
  estimatedSeconds: number;
  scene1: string;
  scene2: string;
  scene3: string;
  onScreenText1: string;
  onScreenText2: string;
  audioDataUrl?: string;
}

const MEDIA_UPLOAD_BUTTONS: Array<{ kind: MediaAssetKind; label: string }> = [
  { kind: 'product', label: 'Upload Product Image' },
  { kind: 'broll', label: 'Upload B-Roll' },
  { kind: 'before', label: 'Upload Before' },
  { kind: 'after', label: 'Upload After' },
];

const GOLD_PIPELINE_STEPS = [
  '1. Script / URL',
  '2. Wan 4.0 Prompt Expander',
  '3. MiniMax H3 (Vast.ai 1MP Draft)',
  '4. VPS Qwen 4 + FFmpeg Edit',
  '5. Cloud Drive R2',
];

const FOLLOW_UP_CHIPS = [
  'Make it shorter & punchier',
  'Add Pay on Delivery CTA',
  'Make the tone more conversational',
  'Switch to a stronger hook',
];

async function resizePhoto(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 400;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(raw);
      const scale = Math.max(size / img.width, size / img.height);
      const sw = size / scale;
      const sh = size / scale;
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => reject(new Error('Invalid image'));
    img.src = raw;
  });
}

export function StudioView({
  creators,
  draft,
  infra,
  mediaAssets = [],
  onDraftChange,
  onCreatorsChange,
  onMediaChange,
  onBatchCreated,
  onOpenWebsiteScanner,
  onOpenCreatorsGallery,
}: StudioViewProps) {
  const [category, setCategory] = useState<CreatorCategory>('All');
  const [videoStyle, setVideoStyle] = useState<AdFormat>(
    (draft.adBeat as AdFormat) || 'Talking Head'
  );
  const [contentMode, setContentMode] = useState<ContentMode>(draft.contentMode || 'branded-ad');
  const [visualStyle, setVisualStyle] = useState<VisualStyleMode>(
    draft.visualStyle || 'photoreal-ugc'
  );
  const [customVisualInput, setCustomVisualInput] = useState<string>(
    () =>
      draft.visualStyle === 'custom-style' ? draft.customStylePrompt || '' : ''
  );
  const [customCameraMode, setCustomCameraMode] = useState<boolean>(
    () => !CAMERA_MOVES.some((c) => c.tag === (draft.cameraTag || '/handheld'))
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [mediaFilter, setMediaFilter] = useState<'all' | MediaAssetKind>('all');
  const [uploadingMediaKind, setUploadingMediaKind] = useState<MediaAssetKind | null>(null);
  const [optionalTopic, setOptionalTopic] = useState('');
  const [audioPresetId, setAudioPresetId] = useState(NIGERIAN_AUDIO_PRESETS[0].id);
  const [customToneText, setCustomToneText] = useState('');
  const [renderState, setRenderState] = useState('');
  const [batchSize, setBatchSize] = useState<number>(1);
  const [promptInput, setPromptInput] = useState(
    draft.spokenLine || (draft.product ? `Create a high-converting ad for ${draft.product}` : '')
  );

  useEffect(() => {
    if (draft.spokenLine) {
      setPromptInput(draft.spokenLine);
    }
  }, [draft.spokenLine]);

  useEffect(() => {
    if (draft.adBeat) {
      setVideoStyle(draft.adBeat);
    }
  }, [draft.adBeat]);

  useEffect(() => {
    if (draft.visualStyle) {
      setVisualStyle(draft.visualStyle);
      setStyleCategory(findCatalogStyle(draft.visualStyle)?.categoryId || 'custom');
    }
  }, [draft.visualStyle]);

  const renderResolution: RenderResolution = draft.renderResolution || '480p';
  const hookVariants = Math.max(1, draft.hookVariants || 1);
  const startFrameAsymmetry = draft.startFrameAsymmetry ?? true;
  const customStylePrompt = draft.customStylePrompt || '';
  const customSystemInstruction = draft.customSystemInstruction || '';
  const cameraTag = draft.cameraTag || '/handheld';

  const [results, setResults] = useState<StoryboardResult[]>([]);
  const [busyCreate, setBusyCreate] = useState(false);
  const [sampleSpec, setSampleSpec] = useState<SamplePreviewSpec | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [styleCategory, setStyleCategory] = useState<StyleCategoryId>(
    () => findCatalogStyle(draft.visualStyle || draft.adBeat)?.categoryId || 'talking-ugc'
  );
  const [cuts, setCuts] = useState([0, 6, 21, 48, 60]);
  const durationSec = cuts[4];
  const [beatLabels, setBeatLabels] = useState(['Hook', 'Problem', 'Demo / Proof', 'CTA']);
  const beats = beatLabels.map((name, i) =>
    `${name.trim() || 'Beat ' + (i+1)} (${cuts[i]}–${cuts[i+1]}s)`);
  const beatStarts = cuts.slice(0,4).map(t => t / durationSec);
  function resizeTimeline(seconds: number) {
    const next = [0];
    for (let i = 1; i < 4; i++) {
      next.push(Math.max(next[i-1]+1, Math.min(seconds-4+i, Math.round(seconds*beatStarts[i]))));
    }
    setCuts([...next, seconds]);
  }
  const [busyBatchId, setBusyBatchId] = useState<string | null>(null);
  const [busyVoiceId, setBusyVoiceId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick inline face + outfit upload
  const [quickUploadOpen, setQuickUploadOpen] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [uploadAvatar, setUploadAvatar] = useState('');
  const [uploadOutfit, setUploadOutfit] = useState('');
  const [uploadWardrobe, setUploadWardrobe] = useState('');
  const [copiedSheetPrompt, setCopiedSheetPrompt] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const outfitFileRef = useRef<HTMLInputElement | null>(null);

  const activeCreator = useMemo(
    () => creators.find((c) => c.id === draft.creatorId) || creators[0],
    [creators, draft.creatorId]
  );

  const visibleCreators = useMemo(() => {
    if (category === 'All') return creators;
    return creators.filter((c) => c.category === category);
  }, [creators, category]);

  const activeVoice = useMemo(() => {
    if (audioPresetId === 'custom') {
      const text = customToneText.trim() || 'Natural conversational Nigerian voice';
      return { id: 'custom', label: text, instruction: text };
    }
    return NIGERIAN_AUDIO_PRESETS.find((p) => p.id === audioPresetId) || NIGERIAN_AUDIO_PRESETS[0];
  }, [audioPresetId, customToneText]);

  const detectedUrl = useMemo(() => {
    const match = promptInput.trim().match(/https?:\/\/[^\s]+/i);
    return match ? match[0] : null;
  }, [promptInput]);

  const activeVisualMeta = useMemo(() => {
    const found = findCatalogStyle(visualStyle) || VISUAL_STYLE_MODES.find((m) => m.id === visualStyle);
    if (found) return found;
    return {
      id: visualStyle || 'custom',
      label: visualStyle || 'Custom Visual Style',
      shortLabel: visualStyle || 'Custom',
      description: 'Custom user-defined visual style',
      aspectHint: '9:16 custom',
      promptPrefix: customStylePrompt || visualStyle,
      negativePrompt: '',
      isAnimated: false,
      isRetention: true,
    };
  }, [visualStyle, customStylePrompt]);

  const plan = { visualStyle, aspectRatio, durationSec, cuts, labels: beatLabels };
  async function renderExample() {
    setRenderState('rendering');
    try {
      const response = await fetch('/local-3d', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(plan)});
      const job = await response.json();
      if (!response.ok) throw Error(job.error);
      for (;;) {
        await new Promise(resolve => setTimeout(resolve, 2500));
        const state = await (await fetch('/local-3d')).json();
        if (state.id !== job.id || state.status === 'failed') throw Error('Local render failed');
        if (state.status === 'ready') { setRenderState('ready'); return; }
      }
    } catch (e) { setRenderState(''); setError(String(e)); }
  }
  const direction = [
    aspectRatio + ' · ' + durationSec + 's. Follow these exact beats in order: ' + beats.join(' → '),
    'Include timed directions for beats 1 and 2 in shot A, beat 3 in B and beat 4 in C.',
    customStylePrompt.trim() || activeVisualMeta.promptPrefix,
    activeVisualMeta.negativePrompt && 'Avoid: ' + activeVisualMeta.negativePrompt,
  ].filter(Boolean).join(' ');

  const filteredMedia = useMemo(() => {
    if (mediaFilter === 'all') return mediaAssets;
    if (mediaFilter === 'before') {
      return mediaAssets.filter((m) => m.kind === 'before' || m.kind === 'after');
    }
    return mediaAssets.filter((m) => m.kind === mediaFilter);
  }, [mediaAssets, mediaFilter]);

  const compiledCharacterSheetPrompt = useMemo(() => {
    const name = uploadName.trim() || activeCreator?.name || 'Custom Creator';
    const wardrobeDesc =
      uploadWardrobe.trim() ||
      (uploadOutfit
        ? 'Exact outfit from uploaded outfit reference photo'
        : 'Clean everyday outfit');
    return buildCharacterSheetPrompt({
      ...draft,
      identity: `Nigerian creator matching uploaded face photo of ${name}, natural skin texture`,
      wardrobe: wardrobeDesc,
    });
  }, [draft, uploadName, uploadWardrobe, uploadOutfit, activeCreator?.name]);

  function handleContentModeChange(nextMode: ContentMode) {
    setContentMode(nextMode);
    onDraftChange({ ...draft, contentMode: nextMode });
  }

  function handleVisualStyleChange(nextStyle: VisualStyleMode) {
    setVisualStyle(nextStyle);
    onDraftChange({ ...draft, visualStyle: nextStyle });
  }

  function toggleMediaAsset(id: string) {
    setSelectedMediaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleQuickWardrobeSwitch(itemId: string) {
    if (!activeCreator) return;
    const picked = (activeCreator.wardrobeCloset || []).find((w) => w.id === itemId);
    if (!picked) return;
    onDraftChange({ ...draft, wardrobe: picked.description });
    try {
      await apiRequest('/api/creators', {
        method: 'POST',
        body: JSON.stringify({
          ...activeCreator,
          activeWardrobeId: picked.id,
          wardrobe: picked.description,
        }),
      });
      await onCreatorsChange();
    } catch {
      // keep local draft wardrobe updated even if background persist fails
    }
  }

  function selectCreator(c: CreatorPersona) {
    onDraftChange({
      ...draft,
      creatorId: c.id,
      avatarUrl: c.avatarUrl,
      outfitImageUrl: c.outfitImageUrl,
      identity: c.identity,
      wardrobe: c.wardrobe,
      setting: c.setting,
      voiceStyle: c.voiceStyle,
      voiceName: c.voiceName,
    });
    if (c.category === 'Doctors' && videoStyle === 'Talking Head') {
      setVideoStyle('Doctor Authority');
      setAudioPresetId('ng_doctor');
    }
  }

  async function handleRun(customPrompt?: string, overrideStyle?: AdFormat) {
    const text = (customPrompt ?? promptInput).trim();
    if (!text) return;
    if (styleCategory === 'custom' && !customStylePrompt.trim()) {
      setError('Describe your custom style before generating.');
      return;
    }

    const chosenStyle = overrideStyle || videoStyle;
    setError(null);

    // If user chose 10 or 20 videos right away, send directly to background video production
    if (batchSize !== 1 && !customPrompt) {
      await launchBatchVideos(text, batchSize, chosenStyle);
      return;
    }

    setBusyCreate(true);
    try {
      const data = await apiRequest<{
        result: {
          title: string;
          hookLine: string;
          spokenScript: string;
          estimatedSeconds: number;
          shotAPrompt: string;
          shotBPrompt: string;
          shotCPrompt: string;
          captionB: string;
          captionC: string;
        };
      }>('/api/ai/chat-expand', {
        method: 'POST',
        body: JSON.stringify({
          prompt: text,
          durationSec,
          direction, plan,
          creatorName: activeCreator?.name || 'Nigerian Creator',
          creatorIdentity: activeCreator?.identity || draft.identity,
          creatorWardrobe: draft.wardrobe || activeCreator?.wardrobe,
          creatorSetting: activeCreator?.setting || draft.setting,
          videoStyle: chosenStyle,
          visualStyle,
          contentMode,
          mediaAssetIds: selectedMediaIds,
          topic: optionalTopic.trim() || undefined,
          audioPreset: activeVoice.instruction,
          cameraTag,
          renderResolution,
          hookVariants,
          startFrameAsymmetry,
          customSystemInstruction: customSystemInstruction.trim() || undefined,
        }),
      });

      const entry: StoryboardResult = {
        id: `sb_${Date.now()}`,
        userPrompt: text,
        creatorName: activeCreator?.name || 'Creator',
        creatorRole: activeCreator?.role || 'AI Actor',
        creatorAvatarUrl: activeCreator?.avatarUrl,
        videoStyle: chosenStyle,
        voiceLabel: activeVoice.label,
        title: data.result.title,
        hookLine: data.result.hookLine,
        spokenScript: data.result.spokenScript,
        estimatedSeconds: data.result.estimatedSeconds || durationSec,
        scene1: data.result.shotAPrompt,
        scene2: data.result.shotBPrompt,
        scene3: data.result.shotCPrompt,
        onScreenText1: data.result.captionB,
        onScreenText2: data.result.captionC,
      };

      setResults((prev) => [entry, ...prev]);
      onDraftChange({
        ...draft,
        product: data.result.title,
        spokenLine: data.result.spokenScript,
        adBeat: chosenStyle,
      });
      if (!customPrompt) setPromptInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusyCreate(false);
    }
  }

  async function launchBatchVideos(
    brief: string,
    count: number,
    style: AdFormat,
    sourceId?: string
  ) {
    const safeCount = Math.max(1, Math.min(100, Math.round(count) || 1));
    setError(null);
    setBusyBatchId(sourceId || 'composer');
    try {
      const data = await apiRequest<{ batch: VideoBatch }>('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          product:
            contentMode === 'organic-influencer'
              ? (optionalTopic.trim() || brief.slice(0, 90))
              : brief.slice(0, 90),
          audience:
            contentMode === 'organic-influencer'
              ? 'Social media followers'
              : 'Nigerian buyers',
          offer: contentMode === 'organic-influencer' ? '' : brief,
          objection:
            contentMode === 'organic-influencer' ? '' : 'Needs trust and real proof',
          targetCount: safeCount,
          vastServers: infra.vastServers || 6,
          durationSec,
          aspectRatio,
          budgetCapNgn: safeCount * 650,
          customStylePrompt: direction, plan,
          creatorId: activeCreator?.id,
          creatorName: activeCreator?.name,
          creatorAvatarUrl: activeCreator?.avatarUrl,
          creatorIdentity: activeCreator?.identity,
          creatorWardrobe: draft.wardrobe || activeCreator?.wardrobe,
          audioPreset: activeVoice.label,
          videoStyle: style,
          visualStyle,
          contentMode,
          mediaAssetIds: selectedMediaIds,
          cameraTag,
          renderResolution,
          hookVariants,
          startFrameAsymmetry,
          customSystemInstruction: customSystemInstruction.trim() || undefined,
        }),
      });
      onBatchCreated(data.batch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start video batch');
    } finally {
      setBusyBatchId(null);
    }
  }

  async function handleGenerateVoice(item: StoryboardResult) {
    setBusyVoiceId(item.id);
    setError(null);
    try {
      const res = await apiRequest<{ audioDataUrl: string }>('/api/ai/voice', {
        method: 'POST',
        body: JSON.stringify({
          text: item.spokenScript,
          voiceName: activeCreator?.voiceName || 'Kore',
          voiceStyle: `${activeCreator?.voiceStyle || ''}. ${activeVoice.instruction}`,
        }),
      });
      setResults((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, audioDataUrl: res.audioDataUrl } : r))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create voiceover');
    } finally {
      setBusyVoiceId(null);
    }
  }

  async function handleInlineMediaUpload(kind: MediaAssetKind, file: File) {
    setError(null);
    setUploadingMediaKind(kind);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('kind', kind);
      formData.append('label', file.name);
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Upload failed (${res.status})`);
      }
      if (data?.item?.id) {
        setSelectedMediaIds((prev) =>
          prev.includes(data.item.id) ? prev : [...prev, data.item.id]
        );
      }
      await onMediaChange?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload media file');
    } finally {
      setUploadingMediaKind(null);
    }
  }

  async function handleQuickPhotoFile(
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'face' | 'outfit'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await resizePhoto(file);
      if (target === 'face') {
        setUploadAvatar(url);
      } else {
        setUploadOutfit(url);
      }
    } catch {
      setError('Please choose a valid photo');
    } finally {
      e.target.value = '';
    }
  }

  async function handleSaveQuickAvatar(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadName.trim()) return;
    setSavingAvatar(true);
    try {
      const wardrobeText =
        uploadWardrobe.trim() ||
        (uploadOutfit
          ? 'Exact outfit from uploaded outfit reference photo'
          : 'Clean everyday outfit');
      const res = await apiRequest<{ item: CreatorPersona }>('/api/creators', {
        method: 'POST',
        body: JSON.stringify({
          name: uploadName.trim(),
          role: 'My Creator',
          category: 'Custom',
          identity: `Nigerian creator matching uploaded photo of ${uploadName.trim()}, natural skin texture`,
          wardrobe: wardrobeText,
          setting: 'Bright sunlit room',
          voiceStyle: activeVoice.instruction,
          voiceName: 'Kore',
          avatarUrl: uploadAvatar || undefined,
          outfitImageUrl: uploadOutfit || undefined,
        }),
      });
      await onCreatorsChange();
      selectCreator(res.item);
      setQuickUploadOpen(false);
      setUploadName('');
      setUploadAvatar('');
      setUploadOutfit('');
      setUploadWardrobe('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save face');
    } finally {
      setSavingAvatar(false);
    }
  }

  function copyCharacterSheetPrompt() {
    navigator.clipboard.writeText(compiledCharacterSheetPrompt);
    setCopiedSheetPrompt(true);
    setTimeout(() => setCopiedSheetPrompt(false), 1600);
  }

  function copyScript(item: StoryboardResult) {
    navigator.clipboard.writeText(`${item.hookLine}\n\n${item.spokenScript}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      {/* Studio Header with Visual Avatar Upload & Quick Creator Switcher */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Interactive Active Creator Avatar Upload Trigger */}
          <button
            type="button"
            onClick={() => setQuickUploadOpen(true)}
            title="Upload a custom creator photo"
            className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-[#DFFF00] transition-transform hover:scale-105"
          >
            {activeCreator?.avatarUrl ? (
              <img
                src={activeCreator.avatarUrl}
                alt={activeCreator.name}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#181D1A] text-xs font-bold text-[#F4F3ED]">
                {(activeCreator?.name || 'AI').slice(0, 2).toUpperCase()}
              </div>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
              <Upload className="h-4 w-4 text-[#DFFF00]" />
            </span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
              {contentMode === 'organic-influencer' ? 'Create Influencer Reels' : 'Create Video Ads'}
            </h1>
            <p className="mt-0.5 truncate text-xs text-[#949C97]">
              Active creator:{' '}
              <span className="font-medium text-[#F4F3ED]">{activeCreator?.name}</span> ·{' '}
              {activeCreator?.role} · {activeVisualMeta.shortLabel}
            </p>
          </div>
        </div>

        {/* Visual Avatar Selector & Upload Control in Header */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Content Mode Toggle */}
          <div className="inline-flex items-center rounded-xl border border-white/[0.08] bg-[#151917] p-1">
            <button
              type="button"
              onClick={() => handleContentModeChange('branded-ad')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                contentMode === 'branded-ad'
                  ? 'bg-[#DFFF00] text-[#090B0A]'
                  : 'text-[#949C97] hover:text-[#F4F3ED]'
              }`}
            >
              Branded Ad
            </button>
            <button
              type="button"
              onClick={() => handleContentModeChange('organic-influencer')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                contentMode === 'organic-influencer'
                  ? 'bg-[#DFFF00] text-[#090B0A]'
                  : 'text-[#949C97] hover:text-[#F4F3ED]'
              }`}
            >
              Organic Influencer
            </button>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#151917] px-2 py-1.5">
            {creators.slice(0, 7).map((creator) => {
              const isSelected = creator.id === activeCreator?.id;
              return (
                <button
                  key={creator.id}
                  type="button"
                  onClick={() => selectCreator(creator)}
                  title={`${creator.name} — ${creator.role}`}
                  className={`relative h-8 w-8 overflow-hidden rounded-full transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#DFFF00] scale-105 z-10'
                      : 'opacity-70 ring-1 ring-white/15 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creator.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#101311] text-[10px] font-bold text-[#F4F3ED]">
                      {creator.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setQuickUploadOpen(true)}
              title="Upload new creator face"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-white/[0.2] bg-[#101311] text-[#949C97] hover:border-[#DFFF00] hover:text-[#DFFF00] transition-colors"
              aria-label="Upload new creator avatar"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
          </div>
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

      {/* Guided Visual Control Deck */}
      <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#151917] p-5">
        {/* 1 · Format & Voice */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
              1 · Style, Ratio &amp; Voice
            </span>
            <span className="text-[11px] text-[#949C97]">
              {aspectRatio} • {findCatalogStyle(visualStyle)?.label || activeVisualMeta.shortLabel}
            </span>
          </div>

          {(() => {
            const categoryStyles =
              styleCategory === 'custom'
                ? []
                : UNIFIED_STYLE_CATALOG.filter((s) => s.categoryId === styleCategory);
            const activeCatalogStyle =
              findCatalogStyle(visualStyle) || categoryStyles[0] || UNIFIED_STYLE_CATALOG[0];

            return (
              <>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                  {/* 1. Subject / Category */}
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
                      Video Type
                    </label>
                    <select
                      value={styleCategory}
                      onChange={(e) => {
                        const nextCat = e.target.value as StyleCategoryId;
                        setStyleCategory(nextCat);
                        if (nextCat === 'custom') {
                          onDraftChange({ ...draft, visualStyle: 'custom-style', customStylePrompt: customVisualInput });
                          return;
                        }
                        const firstInCat = UNIFIED_STYLE_CATALOG.find(
                          (s) => s.categoryId === nextCat
                        );
                        if (firstInCat) {
                          handleVisualStyleChange(firstInCat.id);
                          setVideoStyle(firstInCat.adBeatValue);
                          onDraftChange({
                            ...draft,
                            visualStyle: firstInCat.id,
                            adBeat: firstInCat.adBeatValue,
                            customStylePrompt: firstInCat.promptPrefix,
                          });
                        }
                      }}
                      aria-label="Video Type"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                    >
                      {STYLE_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. Specific Style inside Category */}
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
                      Specific Style ({categoryStyles.length})
                    </label>
                    {styleCategory === 'custom' ? (
                      <input
                        type="text"
                        value={customVisualInput}
                        onChange={(e) => {
                          setCustomVisualInput(e.target.value);

                          onDraftChange({
                            ...draft,
                            visualStyle: 'custom-style', customStylePrompt: e.target.value,
                          });
                        }}
                        placeholder="Describe exact style & pacing..."
                        className="w-full rounded-xl border border-[#DFFF00]/50 bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                      />
                    ) : (
                      <select
                        value={activeCatalogStyle.id}
                        onChange={(e) => {
                          const chosen = UNIFIED_STYLE_CATALOG.find(
                            (s) => s.id === e.target.value
                          );
                          if (!chosen) return;
                          handleVisualStyleChange(chosen.id);
                          setVideoStyle(chosen.adBeatValue);
                          onDraftChange({
                            ...draft,
                            visualStyle: chosen.id,
                            adBeat: chosen.adBeatValue,
                            customStylePrompt: chosen.promptPrefix,
                          });
                        }}
                        aria-label="Specific Style"
                        className="w-full rounded-xl border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                      >
                        {categoryStyles.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* 3. Aspect Ratio (9:16 Default | 16:9) */}
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
                      Frame Ratio
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.1] bg-[#101311] p-1">
                      {(['9:16', '16:9'] as const).map((ratio) => {
                        const active = aspectRatio === ratio;
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setAspectRatio(ratio)}
                            className={`rounded-lg py-1.5 font-mono text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-[#DFFF00] text-[#090B0A]'
                                : 'text-[#949C97] hover:text-[#F4F3ED]'
                            }`}
                          >
                            {ratio} {ratio === '9:16' ? 'Reels' : 'Wide'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Voice & Accent */}
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#949C97]">
                      Voice &amp; Accent
                    </label>
                    <select
                      value={audioPresetId}
                      onChange={(e) => setAudioPresetId(e.target.value)}
                      aria-label="Voice and Accent"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#101311] px-3 py-2 text-xs font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                    >
                      {NIGERIAN_AUDIO_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                      <option value="custom">Custom...</option>
                    </select>
                  </div>
                </div>

                {/* Category Selection Bin (Always attached to the chosen Video Type) */}
                {styleCategory !== 'custom' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#949C97]">
                        {STYLE_CATEGORIES.find((c) => c.id === styleCategory)?.label} Selection Bin ({categoryStyles.length})
                      </span>
                      <span className="font-mono text-[10px] text-[#DFFF00]">
                        {activeCatalogStyle.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
                      {categoryStyles.map((mode) => {
                        const active = activeCatalogStyle.id === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => {
                              handleVisualStyleChange(mode.id);
                              setVideoStyle(mode.adBeatValue);
                              onDraftChange({
                                ...draft,
                                visualStyle: mode.id,
                                adBeat: mode.adBeatValue,
                                customStylePrompt: mode.promptPrefix,
                              });
                            }}
                            aria-pressed={active}
                            className={`group relative min-w-0 overflow-hidden rounded-xl border p-1.5 text-left transition-all ${
                              active
                                ? 'border-[#DFFF00] bg-[#DFFF00]/[0.08]'
                                : 'border-white/[0.08] bg-[#101311] hover:border-white/25'
                            }`}
                          >
                            <div className="relative h-20 w-full overflow-hidden rounded-lg bg-[#090B0A]">
                              {mode.samplePosterUrl ? (
                                <img
                                  src={mode.samplePosterUrl}
                                  alt={mode.label}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#171C19] to-[#0B0D0C] px-2 text-center">
                                  <Film className="h-4 w-4 text-[#DFFF00]/80" />
                                  <span className="mt-1 font-mono text-[9px] font-semibold uppercase text-[#949C97]">
                                    {mode.shortLabel}
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="mt-1.5 px-0.5 text-[11px] font-semibold text-[#F4F3ED]">
                              {mode.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* User-Controlled Ad Duration & Beat Timeline (Defaults to ~60s) */}
                <div className="rounded-xl border border-white/[0.08] bg-[#101311] p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#949C97]">
                      Ad Timeline &amp; Beats <span className="text-[#6B726E]">{durationSec}s · ~{Math.round(durationSec * 2.3)} words</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {[15, 30, 45, 60, 90].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => resizeTimeline(sec)}
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                            durationSec === sec
                              ? 'bg-[#DFFF00] text-[#090B0A]'
                              : 'bg-white/[0.06] text-[#949C97] hover:text-[#F4F3ED]'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-3 text-xs text-white">
                    Length
                    <input type="range" min="10" max="180" value={durationSec}
                      className="min-w-0 flex-1 accent-[#DFFF00]"
                      onChange={e => resizeTimeline(Number(e.target.value))}/>
                    <output className="font-mono text-[#DFFF00]">{durationSec}s</output>
                  </label>
                  <div className="flex h-3 overflow-hidden rounded-full">
                    {beats.map((beat,i) => <div key={i} title={beat} style={{
                      width: (cuts[i+1]-cuts[i])*100/durationSec+'%',
                      background: ['#dfff00','#7bdac6','#a09df9','#ffab73'][i]
                    }}/>)}
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {beatLabels.map((_,idx) => (
                      <div key={idx} className="space-y-1">
                        <span className="block font-mono text-[10px] text-[#949C97]">
                          {cuts[idx]}–{cuts[idx+1]}s
                        </span>
                        <input
                          type="text"
                          aria-label={`Beat ${idx+1} name`}
                          value={beatLabels[idx]}
                          onChange={(e) => {
                            const next = [...beatLabels] as [string, string, string, string];
                            next[idx] = e.target.value;
                            setBeatLabels(next);
                          }}
                          className="w-full rounded-lg border border-white/[0.08] bg-[#0B0D0C] px-2 py-1 text-[11px] font-medium text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                        />
                        {idx < 3 ? <label className="block text-xs text-[#bbc4be]">
                          End at {cuts[idx+1]}s
                          <input type="range" className="block w-full accent-[#DFFF00]"
                            aria-label={`Beat ${idx+1} end`} min={cuts[idx]+1} max={cuts[idx+2]-1}
                            value={cuts[idx+1]} onChange={e => setCuts(cuts.map((v,i) =>
                              i === idx+1 ? Number(e.target.value) : v))}/>
                        </label> : <button type="button" className="text-xs text-[#DFFF00]"
                          onClick={() => setCuts([0,6,21,48,60])}>Reset timing</button>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Focused Live Sample Preview (shows ONLY the selected style in 9:16 or 16:9) */}
                {styleCategory !== 'custom' && (
                  <InlineSamplePreview
                    spec={{
                      kind: 'visual-style',
                      id: activeCatalogStyle.id,
                      title: `${activeCatalogStyle.label} (${aspectRatio} • ${durationSec}s)`,
                      subtitle: activeCatalogStyle.description,
                      category: STYLE_CATEGORIES.find((c) => c.id === styleCategory)?.label,
                      aspect: aspectRatio,
                      visualStyleId: activeCatalogStyle.id,
                      videoUrl: activeCatalogStyle.sampleVideoUrl,
                      posterUrl: activeCatalogStyle.samplePosterUrl,
                      beats, beatStarts,
                    }}
                    onExpand={() =>
                      setSampleSpec({
                        kind: 'visual-style',
                        id: activeCatalogStyle.id,
                        title: activeCatalogStyle.label,
                        subtitle: activeCatalogStyle.description,
                        category: STYLE_CATEGORIES.find((c) => c.id === styleCategory)?.label,
                        aspect: aspectRatio,
                        visualStyleId: activeCatalogStyle.id,
                        videoUrl: activeCatalogStyle.sampleVideoUrl,
                        posterUrl: activeCatalogStyle.samplePosterUrl,
                        beats, beatStarts,
                      })
                    }
                  />
                )}
              </>
            );
          })()}

          {audioPresetId === 'custom' && (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              <input
                type="text"
                value={customToneText}
                onChange={(e) => setCustomToneText(e.target.value)}
                placeholder="Describe custom voice or accent"
                className="w-full rounded-xl border border-[#DFFF00]/40 bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* 2 · Pick Creator (Optional) */}
        <div className="space-y-2.5 border-t border-white/[0.06] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
              2 · Pick Creator (Optional)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Doctors', 'Women', 'Men', 'Custom'] as CreatorCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    category === cat
                      ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                      : 'text-[#949C97] hover:bg-white/[0.05] hover:text-[#F4F3ED]'
                  }`}
                >
                  {cat === 'Custom' ? 'Mine' : cat}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenCreatorsGallery}
                className="ml-1 text-[11px] font-medium text-[#DFFF00] hover:underline"
              >
                See All
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {visibleCreators.map((creator) => {
              const selected = creator.id === activeCreator?.id;
              return (
                <button
                  key={creator.id}
                  type="button"
                  onClick={() => selectCreator(creator)}
                  className={`group flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-all ${
                    selected
                      ? 'border-[#DFFF00] bg-[#DFFF00]/[0.08]'
                      : 'border-white/[0.08] bg-[#101311] hover:border-white/[0.2]'
                  }`}
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-white/15">
                    {creator.avatarUrl ? (
                      <img
                        src={creator.avatarUrl}
                        alt={creator.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#181D1A] text-[10px] font-bold text-[#F4F3ED]">
                        {creator.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    {selected && (
                      <span className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#DFFF00] text-[#090B0A]">
                        <Check className="h-2 w-2 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 max-w-[96px]">
                    <div className="truncate text-xs font-semibold text-[#F4F3ED]">
                      {creator.name}
                    </div>
                    <div className="truncate text-[10px] text-[#949C97]">
                      {creator.category === 'Doctors' ? 'Doctor' : creator.category}
                    </div>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setQuickUploadOpen(true)}
              className="inline-flex h-[46px] shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-white/[0.16] bg-[#101311] px-3 text-xs font-medium text-[#949C97] hover:border-[#DFFF00] hover:text-[#DFFF00] transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Upload Face / Outfit
            </button>
          </div>

          {activeCreator && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#101311] px-3 py-1.5">
              <div className="flex items-center gap-2 min-w-0">
                {activeCreator.outfitImageUrl ? (
                  <img
                    src={activeCreator.outfitImageUrl}
                    alt={`${activeCreator.name} outfit`}
                    className="h-5 w-5 shrink-0 rounded object-cover ring-1 ring-[#DFFF00]/40"
                  />
                ) : (
                  <Shirt className="h-3.5 w-3.5 shrink-0 text-[#DFFF00]" />
                )}
                <span className="text-[11px] font-medium text-[#949C97]">Outfit:</span>
                <span className="truncate rounded-md bg-[#DFFF00]/10 px-2 py-0.5 text-[11px] font-medium text-[#DFFF00]">
                  {draft.wardrobe || activeCreator.wardrobe}
                </span>
              </div>
              {activeCreator.wardrobeCloset && activeCreator.wardrobeCloset.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeCreator.wardrobeCloset.map((w) => {
                    const isCurrent =
                      activeCreator.activeWardrobeId === w.id ||
                      (draft.wardrobe || activeCreator.wardrobe) === w.description;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => handleQuickWardrobeSwitch(w.id)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          isCurrent
                            ? 'bg-[#DFFF00] text-[#090B0A]'
                            : 'border border-white/[0.08] bg-[#151917] text-[#949C97] hover:text-[#F4F3ED]'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3 · Prompt & Launch */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRun();
          }}
          className="space-y-2.5 border-t border-white/[0.06] pt-4"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#949C97]">
            3 · Prompt &amp; Launch
          </span>

          {contentMode === 'organic-influencer' && (
            <input
              value={optionalTopic}
              onChange={(e) => setOptionalTopic(e.target.value)}
              placeholder="Optional topic or story hook"
              className="w-full rounded-xl border border-white/[0.08] bg-[#101311] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
          )}

          <div className="rounded-2xl border border-white/[0.12] bg-[#0B0D0C] p-3 focus-within:border-[#DFFF00]/70 transition-colors">
            <textarea
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleRun();
                }
              }}
              placeholder="Describe your video or paste a link..."
              className="w-full resize-none bg-transparent px-1 py-1 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:outline-none"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#949C97]">
                {activeCreator?.avatarUrl && (
                  <img
                    src={activeCreator.avatarUrl}
                    alt={activeCreator.name}
                    className="h-5 w-5 rounded-full object-cover object-top"
                  />
                )}
                <span>
                  {activeCreator?.name} · {videoStyle} · {activeVoice.label}
                </span>
                {detectedUrl && onOpenWebsiteScanner && (
                  <button
                    type="button"
                    onClick={() => onOpenWebsiteScanner(detectedUrl)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#DFFF00]/15 px-2 py-0.5 text-[11px] font-medium text-[#DFFF00] hover:bg-[#DFFF00]/25"
                  >
                    <Globe className="h-3 w-3" />
                    Scan URL
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={busyCreate || busyBatchId === 'composer' || !promptInput.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                {busyCreate || busyBatchId === 'composer' ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    {batchSize > 1 ? `Queueing ${batchSize}...` : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    {batchSize === 1 ? 'Create' : `Batch (${batchSize})`}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {import.meta.env.DEV && visualStyle === 'zackd-3d-explainer' && (
          <div className="rounded-xl border border-white/10 p-4 text-sm">
            <p>Frostline · Local Blender demo</p>
            <p className="my-2 text-xs text-gray-400">Fixed bottle script and voice · 9:16 · default 60s timeline. Uses the selected style and timing, independent of your brief.</p>
            <button type="button" className="text-[#DFFF00]" disabled={renderState==='rendering'} onClick={renderExample}>
              {renderState==='rendering' ? 'Rendering in Blender…' : 'Render Frostline demo'}
            </button>
            {renderState==='ready' && <a className="ml-4 underline" href="/local-3d/video" download="Frostline.mp4">Download MP4</a>}
          </div>
        )}
        {/* Collapsed Advanced & Media Toggle */}
        <div className="border-t border-white/[0.06] pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 transition-colors"
          >
            <Sliders className="h-3.5 w-3.5 text-[#DFFF00]" />
            Advanced &amp; Media
            {selectedMediaIds.length > 0 && (
              <span className="rounded bg-[#DFFF00]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#DFFF00]">
                {selectedMediaIds.length} media
              </span>
            )}
            {showAdvanced ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#949C97]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#949C97]" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-4 space-y-4 rounded-xl border border-white/[0.08] bg-[#101311] p-4">
              {/* Camera Move */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5 text-[#DFFF00]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                    Camera Move
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {CAMERA_MOVES.slice(0, 7).map((move) => {
                    const active = !customCameraMode && cameraTag === move.tag;
                    return (
                      <button
                        key={move.tag}
                        type="button"
                        onClick={() => {
                          setCustomCameraMode(false);
                          onDraftChange({ ...draft, cameraTag: move.tag });
                        }}
                        title={move.intent}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[#DFFF00] bg-[#DFFF00]/10 text-[#DFFF00]'
                            : 'border-white/[0.08] bg-[#151917] text-[#949C97] hover:text-[#F4F3ED]'
                        }`}
                      >
                        {move.name}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setCustomCameraMode(true)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      customCameraMode
                        ? 'border-[#DFFF00] bg-[#DFFF00]/10 text-[#DFFF00]'
                        : 'border-white/[0.08] bg-[#151917] text-[#949C97] hover:text-[#F4F3ED]'
                    }`}
                  >
                    Custom...
                  </button>
                </div>
                {customCameraMode && (
                  <input
                    type="text"
                    value={cameraTag}
                    onChange={(e) => onDraftChange({ ...draft, cameraTag: e.target.value })}
                    placeholder="Custom camera move tag"
                    className="w-full rounded-xl border border-[#DFFF00]/40 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                  />
                )}
              </div>

              {/* Resolution, Hooks, Batch Count */}
              <div className="grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-4 md:grid-cols-3">
                {/* Render Resolution */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                    Render Resolution
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-1">
                    {(
                      [
                        { id: '480p', label: '480p' },
                        { id: '720p', label: '720p' },
                        { id: '1080p', label: '1080p' },
                      ] as const
                    ).map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => onDraftChange({ ...draft, renderResolution: res.id })}
                        className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                          renderResolution === res.id
                            ? 'bg-[#DFFF00] text-[#090B0A]'
                            : 'text-[#949C97] hover:text-[#F4F3ED]'
                        }`}
                      >
                        {res.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 1 Body + N Hooks */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                      1 Body + N Hooks
                    </span>
                    <span className="text-[11px] font-mono text-[#DFFF00]">
                      {hookVariants}/body
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <div className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-1">
                      {[1, 3, 5, 10].map((hv) => (
                        <button
                          key={hv}
                          type="button"
                          onClick={() => onDraftChange({ ...draft, hookVariants: hv })}
                          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                            hookVariants === hv
                              ? 'bg-[#DFFF00] text-[#090B0A]'
                              : 'text-[#949C97] hover:text-[#F4F3ED]'
                          }`}
                        >
                          {hv}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={hookVariants}
                      onChange={(e) =>
                        onDraftChange({
                          ...draft,
                          hookVariants: Math.max(1, Math.min(50, Number(e.target.value) || 1)),
                        })
                      }
                      aria-label="Custom hook variants per body"
                      className="w-14 rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-2 py-1.5 text-center font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Batch Count */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                      Batch Count
                    </span>
                    <span className="text-[11px] text-[#949C97]">
                      {batchSize === 1 ? 'Single' : `${batchSize} videos`}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <div className="grid flex-1 grid-cols-4 gap-1 rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-1">
                      {[1, 5, 10, 20].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setBatchSize(qty)}
                          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                            batchSize === qty
                              ? 'bg-[#DFFF00] text-[#090B0A]'
                              : 'text-[#949C97] hover:text-[#F4F3ED]'
                          }`}
                        >
                          {qty}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={batchSize}
                      onChange={(e) =>
                        setBatchSize(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                      }
                      aria-label="Custom batch video count"
                      className="w-14 rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-2 py-1.5 text-center font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Start-Frame Asymmetry + Prompt Overrides */}
              <div className="space-y-3 border-t border-white/[0.06] pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={startFrameAsymmetry}
                    onChange={(e) =>
                      onDraftChange({ ...draft, startFrameAsymmetry: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-white/20 bg-[#0B0D0C] accent-[#DFFF00]"
                  />
                  <span className="text-xs font-medium text-[#F4F3ED]">
                    Start-Frame Asymmetry
                  </span>
                </label>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#949C97]">
                      Style Prompt Override
                    </label>
                    <input
                      type="text"
                      value={customStylePrompt}
                      onChange={(e) =>
                        onDraftChange({ ...draft, customStylePrompt: e.target.value })
                      }
                      placeholder="Optional style prompt override"
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#949C97]">
                      System Prompt Override
                    </label>
                    <textarea
                      rows={2}
                      value={customSystemInstruction}
                      onChange={(e) =>
                        onDraftChange({ ...draft, customSystemInstruction: e.target.value })
                      }
                      placeholder="Optional director rules override"
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Media / B-Roll / Before-After Upload & Picker */}
              <div className="space-y-2.5 border-t border-white/[0.06] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-3.5 w-3.5 text-[#DFFF00]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#949C97]">
                      Media / B-Roll / Before-After ({selectedMediaIds.length} selected)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'product', label: 'Product Image' },
                        { id: 'broll', label: 'B-Roll' },
                        { id: 'before', label: 'Before/After' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMediaFilter(tab.id)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          mediaFilter === tab.id
                            ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                            : 'text-[#949C97] hover:text-[#F4F3ED]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {MEDIA_UPLOAD_BUTTONS.map((btn) => {
                    const isUploading = uploadingMediaKind === btn.kind;
                    return (
                      <label
                        key={btn.kind}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-white/[0.16] bg-[#151917] px-2.5 py-1.5 text-[11px] font-medium text-[#F4F3ED] hover:border-[#DFFF00] hover:text-[#DFFF00] transition-colors ${
                          isUploading ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        <Upload className="h-3 w-3 text-[#DFFF00]" />
                        <span>{isUploading ? 'Uploading...' : btn.label}</span>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="hidden"
                          disabled={uploadingMediaKind !== null}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (file) void handleInlineMediaUpload(btn.kind, file);
                          }}
                        />
                      </label>
                    );
                  })}
                </div>

                {filteredMedia.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/[0.08] bg-[#0B0D0C] px-3 py-2.5 text-[11px] text-[#7D8580]">
                    No media assets yet. Upload Product, B-Roll, Before, or After files above.
                  </p>
                ) : (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {filteredMedia.map((asset) => {
                      const picked = selectedMediaIds.includes(asset.id);
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => toggleMediaAsset(asset.id)}
                          className={`group flex w-[132px] shrink-0 items-center gap-2 rounded-xl border p-2 text-left transition-all ${
                            picked
                              ? 'border-[#DFFF00] bg-[#DFFF00]/[0.08]'
                              : 'border-white/[0.08] bg-[#0B0D0C] hover:border-white/[0.2]'
                          }`}
                        >
                          <img
                            src={asset.url}
                            alt={asset.label}
                            className="h-9 w-9 shrink-0 rounded-lg object-cover bg-[#090B0A]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[11px] font-semibold text-[#F4F3ED]">
                              {asset.label}
                            </div>
                            <div className="text-[10px] uppercase text-[#949C97]">{asset.kind}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Clean Gold Pipeline Flow Summary Bar */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#151917] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DFFF00]">
            Gold Pipeline Flow
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#A7AFA9]">
            {GOLD_PIPELINE_STEPS.map((step, idx) => (
              <span key={step} className="inline-flex items-center gap-1.5">
                <span className="rounded-md border border-white/[0.08] bg-[#101311] px-2 py-0.5 font-medium text-[#F4F3ED]">
                  {step}
                </span>
                {idx < GOLD_PIPELINE_STEPS.length - 1 && (
                  <span className="text-[#6B726E]" aria-hidden="true">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Storyboard & Voiceover Output Feed */}
      {results.length > 0 && (
        <section className="space-y-4">
          {results.map((item) => {
            const isVoiceBusy = busyVoiceId === item.id;
            const isBatchBusy = busyBatchId === item.id;
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151917]"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101311] px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    {item.creatorAvatarUrl && (
                      <img
                        src={item.creatorAvatarUrl}
                        alt={item.creatorName}
                        className="h-9 w-9 rounded-full object-cover object-top ring-1 ring-white/15"
                      />
                    )}
                    <div>
                      <h2 className="font-display text-sm font-semibold text-[#F4F3ED]">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[#949C97]">
                        {item.creatorName} · {item.videoStyle} · {item.voiceLabel} · ~
                        {item.estimatedSeconds}s
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyScript(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-[#DFFF00]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === item.id ? 'Copied' : 'Copy Script'}
                    </button>
                    <button
                      type="button"
                      disabled={isVoiceBusy}
                      onClick={() => handleGenerateVoice(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151917] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 disabled:opacity-50"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#DFFF00]" />
                      {isVoiceBusy ? 'Recording...' : item.audioDataUrl ? 'Redo Voice' : 'Listen to Voice'}
                    </button>
                  </div>
                </div>

                {/* Script & Hook Body */}
                <div className="space-y-5 p-5">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="md:col-span-5 space-y-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DFFF00]">
                        Opening Hook (First 3 Seconds)
                      </span>
                      <p className="font-display text-base font-semibold leading-snug text-[#F4F3ED]">
                        "{item.hookLine}"
                      </p>
                    </div>
                    <div className="md:col-span-7 space-y-1.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#949C97]">
                        Full Spoken Script
                      </span>
                      <p className="text-sm leading-relaxed text-[#E2E5E2]">{item.spokenScript}</p>
                    </div>
                  </div>

                  {/* Inline Playable Nigerian Voiceover */}
                  {item.audioDataUrl && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFFF00]/25 bg-[#0B0D0C] px-4 py-2.5">
                      <audio controls src={item.audioDataUrl} className="h-9 flex-1 min-w-[200px]" />
                      <a
                        href={item.audioDataUrl}
                        download={`${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.wav`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFFF00] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Audio
                      </a>
                    </div>
                  )}

                  {/* Simple 3-Scene Visual Breakdown */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded-xl border border-white/[0.07] bg-[#101311] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F4F3ED]">
                        <Film className="h-3.5 w-3.5 text-[#DFFF00]" />
                        Scene 1 · Opening
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A7AFA9]">{item.scene1}</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#101311] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F4F3ED]">
                          Scene 2 · Product Proof
                        </span>
                        {item.onScreenText1 && (
                          <span className="truncate text-[10px] text-[#DFFF00]">
                            "{item.onScreenText1}"
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A7AFA9]">{item.scene2}</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#101311] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F4F3ED]">
                          Scene 3 · Result & Offer
                        </span>
                        {item.onScreenText2 && (
                          <span className="truncate text-[10px] text-[#DFFF00]">
                            "{item.onScreenText2}"
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#A7AFA9]">{item.scene3}</p>
                    </div>
                  </div>

                  {/* Quick Follow-Up Refinements + 1-Click Batch Buttons */}
                  <div className="flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {FOLLOW_UP_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          disabled={busyCreate}
                          onClick={() =>
                            handleRun(`${item.userPrompt}. Refinement: ${chip}`, item.videoStyle)
                          }
                          className="rounded-lg border border-white/[0.08] bg-[#101311] px-2.5 py-1 text-[11px] text-[#949C97] hover:border-white/[0.2] hover:text-[#F4F3ED] disabled:opacity-40"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBatchBusy}
                        onClick={() =>
                          launchBatchVideos(item.userPrompt, 10, item.videoStyle, item.id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#101311] px-3 py-2 text-xs font-semibold text-[#F4F3ED] hover:border-[#DFFF00]/50 disabled:opacity-50"
                      >
                        <Layers className="h-3.5 w-3.5 text-[#DFFF00]" />
                        {isBatchBusy ? 'Queueing...' : 'Make 10 Videos'}
                      </button>
                      <button
                        type="button"
                        disabled={isBatchBusy}
                        onClick={() =>
                          launchBatchVideos(item.userPrompt, 20, item.videoStyle, item.id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3.5 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
                      >
                        Make 20 Videos
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Quick Inline Face + Outfit Upload Modal */}
      {quickUploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          onClick={() => setQuickUploadOpen(false)}
        >
          <form
            onSubmit={handleSaveQuickAvatar}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-white/[0.1] bg-[#151917] p-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Upload Your Creator Photo
              </h2>
              <button type="button" onClick={() => setQuickUploadOpen(false)}>
                <X className="h-4 w-4 text-[#949C97]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Creator Face Photo */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#949C97]">
                  Creator Face Photo
                </span>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-24 w-24 flex-col items-center justify-center overflow-hidden rounded-full border border-dashed border-white/[0.2] bg-[#0B0D0C] text-[#949C97] hover:border-[#DFFF00] hover:text-[#DFFF00]"
                >
                  {uploadAvatar ? (
                    <img
                      src={uploadAvatar}
                      alt="Creator face"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <>
                      <Upload className="h-5 w-5" />
                      <span className="mt-1 text-[10px]">Pick Face</span>
                    </>
                  )}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleQuickPhotoFile(e, 'face')}
                />
              </div>

              {/* Optional Outfit Photo */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#949C97]">
                  Outfit Photo (Optional)
                </span>
                <button
                  type="button"
                  onClick={() => outfitFileRef.current?.click()}
                  className="flex h-24 w-24 flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/[0.2] bg-[#0B0D0C] text-[#949C97] hover:border-[#DFFF00] hover:text-[#DFFF00]"
                >
                  {uploadOutfit ? (
                    <img
                      src={uploadOutfit}
                      alt="Creator outfit"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <Shirt className="h-5 w-5" />
                      <span className="mt-1 text-[10px]">Pick Outfit</span>
                    </>
                  )}
                </button>
                <input
                  ref={outfitFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleQuickPhotoFile(e, 'outfit')}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <input
                required
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                placeholder="Creator name"
                className="w-full rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
              <input
                value={uploadWardrobe}
                onChange={(e) => setUploadWardrobe(e.target.value)}
                placeholder="Describe outfit or wardrobe"
                className="w-full rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            {/* Auto-Compiled Character Sheet Prompt */}
            <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DFFF00]">
                  Auto Character Sheet Prompt
                </span>
                <button
                  type="button"
                  onClick={copyCharacterSheetPrompt}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#151917] px-2 py-1 text-[11px] font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50"
                >
                  {copiedSheetPrompt ? (
                    <Check className="h-3 w-3 text-[#DFFF00]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copiedSheetPrompt ? 'Copied' : 'Copy Prompt'}
                </button>
              </div>
              <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[#A7AFA9]">
                {compiledCharacterSheetPrompt}
              </pre>
            </div>

            <button
              type="submit"
              disabled={savingAvatar}
              className="w-full rounded-xl bg-[#DFFF00] py-2.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
            >
              {savingAvatar ? 'Saving...' : 'Save & Use Creator'}
            </button>
          </form>
        </div>
      )}

      <StyleSamplePlayer spec={sampleSpec} onClose={() => setSampleSpec(null)} />
    </div>
  );
}
