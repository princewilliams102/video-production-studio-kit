import { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Layers,
  Mic,
  Plus,
  Rocket,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  Wand2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { buildCharacterSheetPrompt, buildVoicesheetPrompt } from '../lib/promptEngine';
import type {
  CreatorCategory,
  CreatorPersona,
  InfraConfig,
  MediaAsset,
  StudioDraft,
  VideoBatch,
} from '../types/ugc';
import { ScratchBuilder } from './ScratchBuilder';

interface InfluencerViewProps {
  creators: CreatorPersona[];
  infra: InfraConfig;
  mediaAssets: MediaAsset[];
  onCreatorsChange: () => Promise<void>;
  onBatchCreated: (batch: VideoBatch) => void;
}

type InfluencerTab = 'scratch' | 'identity' | 'stories';
type AccentRegister = 'Nigerian Plain' | 'Pidgin' | 'Nigerian-US' | 'Nigerian-UK';

interface FunnyStory {
  id: string;
  title: string;
  register: AccentRegister;
  voiceName: CreatorPersona['voiceName'];
  script: string;
  createdAt: string;
}

const REGISTERS: AccentRegister[] = [
  'Nigerian Plain',
  'Pidgin',
  'Nigerian-US',
  'Nigerian-UK',
];

const VOICES: CreatorPersona['voiceName'][] = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];
const CATEGORIES: Exclude<CreatorCategory, 'All'>[] = ['Women', 'Men', 'Doctors', 'Custom'];
const STORIES_STORAGE_KEY = 'adfoundry_funny_stories_v1';

const STARTER_STORIES: FunnyStory[] = [
  {
    id: 'story_lagos_danfo',
    title: 'Danfo Conductor Change Drama',
    register: 'Pidgin',
    voiceName: 'Puck',
    script:
      'Omo, yesterday morning for Ojuelegba, I enter bus give conductor five hundred naira. Guy look me like say I owe am rent! Before I blink, e don pair me with one Alhaja wey no even know me.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'story_auntie_whatsapp',
    title: 'Auntie 5AM Voice Note',
    register: 'Nigerian Plain',
    voiceName: 'Kore',
    script:
      'If your Nigerian auntie sends you a four-minute WhatsApp voice note at 5:14 AM, just know she already saw your WhatsApp status and she has a three-point agenda for your life.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'story_returnee_ac',
    title: 'I-Just-Got-Back AC Shock',
    register: 'Nigerian-US',
    voiceName: 'Zephyr',
    script:
      'Bro, my cousin came back from Houston for December and asked why the NEPA light blinked twice like it was trying to send a Morse code message. I told him welcome to Lagos, bro.',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

function loadStories(): FunnyStory[] {
  try {
    const raw = localStorage.getItem(STORIES_STORAGE_KEY);
    if (!raw) return STARTER_STORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : STARTER_STORIES;
  } catch {
    return STARTER_STORIES;
  }
}

async function resizeImageToDataUrl(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(raw);
      const scale = Math.max(size / img.width, size / img.height);
      const sw = size / scale;
      const sh = size / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = raw;
  });
}

export function InfluencerView({
  creators,
  infra,
  mediaAssets,
  onCreatorsChange,
  onBatchCreated,
}: InfluencerViewProps) {
  const [activeTab, setActiveTab] = useState<InfluencerTab>('scratch');

  // --- Influencer Identity & Sheet state ---
  const [name, setName] = useState('');
  const [role, setRole] = useState('Organic Storyteller & UGC Creator');
  const [category, setCategory] = useState<Exclude<CreatorCategory, 'All'>>('Women');
  const [identity, setIdentity] = useState(
    'Nigerian woman late 20s, warm brown skin with natural pores, neat braids, candid expressive eyes'
  );
  const [wardrobe, setWardrobe] = useState('Relaxed linen shirt with minimal gold jewelry');
  const [setting, setSetting] = useState('Sunlit Lagos apartment living room, handheld eye-level');
  const [voiceStyle, setVoiceStyle] = useState(
    'Warm conversational Nigerian English, candid storytelling cadence'
  );
  const [voiceName, setVoiceName] = useState<CreatorPersona['voiceName']>('Kore');
  const [faceLockUrl, setFaceLockUrl] = useState('');
  const [outfitImageUrl, setOutfitImageUrl] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [voicesheetUrl, setVoicesheetUrl] = useState('');
  const [savingCreator, setSavingCreator] = useState(false);
  const [creatorNotice, setCreatorNotice] = useState<string | null>(null);
  const [creatorError, setCreatorError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<'sheet' | 'voice' | 'story' | null>(null);

  const faceInputRef = useRef<HTMLInputElement | null>(null);
  const outfitInputRef = useRef<HTMLInputElement | null>(null);

  const sheetDraft: StudioDraft = useMemo(
    () => ({
      creatorId: 'draft_influencer',
      avatarUrl: faceLockUrl || undefined,
      outfitImageUrl: outfitImageUrl || undefined,
      identity: identity.trim() || 'Nigerian creator, natural skin texture with pores',
      wardrobe: wardrobe.trim() || 'Clean casual everyday outfit',
      voiceStyle: voiceStyle.trim() || 'Warm conversational Nigerian English',
      voiceName,
      product: '',
      productDetails: '',
      setting: setting.trim() || 'Bright natural daylight room',
      shotType: 'MCU eye-level',
      emotion: 'warm, candid, unscripted',
      adBeat: 'Talking Head',
      cameraTag: '/handheld',
      spokenLine: '',
      actionB: '',
      surfaceB: '',
      actionC: '',
      useVideoReadyClean: true,
      contentMode: 'organic-influencer',
      visualStyle: 'photoreal-ugc',
    }),
    [faceLockUrl, outfitImageUrl, identity, wardrobe, voiceStyle, voiceName, setting]
  );

  const characterSheetPrompt = useMemo(
    () => buildCharacterSheetPrompt(sheetDraft),
    [sheetDraft]
  );
  const voicesheetPrompt = useMemo(() => buildVoicesheetPrompt(sheetDraft), [sheetDraft]);

  // --- Funny Stories / VO Library state ---
  const [stories, setStories] = useState<FunnyStory[]>(loadStories);
  const [registerFilter, setRegisterFilter] = useState<'All' | AccentRegister>('All');
  const [storyTitle, setStoryTitle] = useState('');
  const [storyRegister, setStoryRegister] = useState<AccentRegister>('Nigerian Plain');
  const [storyVoice, setStoryVoice] = useState<CreatorPersona['voiceName']>('Kore');
  const [storyScript, setStoryScript] = useState('');
  const [testingStoryId, setTestingStoryId] = useState<string | null>(null);
  const [storyAudio, setStoryAudio] = useState<Record<string, string>>({});
  const [storyError, setStoryError] = useState<string | null>(null);
  const [launchingStoryId, setLaunchingStoryId] = useState<string | null>(null);
  const [loadedStory, setLoadedStory] = useState<FunnyStory | null>(null);

  const filteredStories = useMemo(() => {
    if (registerFilter === 'All') return stories;
    return stories.filter((s) => s.register === registerFilter);
  }, [stories, registerFilter]);

  function persistStories(next: FunnyStory[]) {
    setStories(next);
    try {
      localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'face' | 'outfit'
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCreatorError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      if (target === 'face') {
        setFaceLockUrl(dataUrl);
      } else {
        setOutfitImageUrl(dataUrl);
      }
    } catch (err) {
      setCreatorError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      e.target.value = '';
    }
  }

  async function copyPrompt(text: string, which: 'sheet' | 'voice' | 'story') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(which);
      setTimeout(() => setCopiedPrompt((prev) => (prev === which ? null : prev)), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  async function handleSaveInfluencer(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !identity.trim()) {
      setCreatorError('Influencer name and identity description are required.');
      return;
    }
    setSavingCreator(true);
    setCreatorError(null);
    setCreatorNotice(null);
    try {
      const res = await apiRequest<{ item: CreatorPersona }>('/api/creators', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim() || 'Organic Storyteller',
          category,
          identity: identity.trim(),
          wardrobe: wardrobe.trim() || 'Clean casual everyday outfit',
          setting: setting.trim() || 'Bright natural daylight room',
          voiceStyle: voiceStyle.trim() || 'Warm conversational Nigerian English',
          voiceName,
          avatarUrl: faceLockUrl || undefined,
          faceLockUrl: faceLockUrl || undefined,
          outfitImageUrl: outfitImageUrl || undefined,
          sheetUrl: sheetUrl.trim() || undefined,
          voicesheetUrl: voicesheetUrl.trim() || undefined,
        }),
      });
      await onCreatorsChange();
      setCreatorNotice(`Saved "${res.item?.name || name.trim()}" with Character & Voicesheet refs.`);
      setName('');
    } catch (err) {
      setCreatorError(err instanceof Error ? err.message : 'Failed to save influencer');
    } finally {
      setSavingCreator(false);
    }
  }

  function handleAddStory(e: React.FormEvent) {
    e.preventDefault();
    if (!storyTitle.trim() || !storyScript.trim()) return;
    const item: FunnyStory = {
      id: `story_${Date.now()}`,
      title: storyTitle.trim(),
      register: storyRegister,
      voiceName: storyVoice,
      script: storyScript.trim(),
      createdAt: new Date().toISOString(),
    };
    persistStories([item, ...stories]);
    setStoryTitle('');
    setStoryScript('');
  }

  function handleDeleteStory(id: string) {
    persistStories(stories.filter((s) => s.id !== id));
  }

  async function handleTestStoryVoice(story: FunnyStory) {
    setTestingStoryId(story.id);
    setStoryError(null);
    try {
      const res = await apiRequest<{ audioDataUrl: string }>('/api/ai/voice', {
        method: 'POST',
        body: JSON.stringify({
          text: story.script,
          voiceName: story.voiceName,
          voiceStyle: `${story.register} funny conversational storytelling cadence`,
        }),
      });
      setStoryAudio((prev) => ({ ...prev, [story.id]: res.audioDataUrl }));
    } catch (err) {
      setStoryError(err instanceof Error ? err.message : 'Voice preview failed');
    } finally {
      setTestingStoryId(null);
    }
  }

  function handleSendToScratch(story: FunnyStory) {
    setLoadedStory(story);
    void copyPrompt(story.script, 'story');
    setActiveTab('scratch');
  }

  async function handleLaunchStoryBatch(story: FunnyStory) {
    setLaunchingStoryId(story.id);
    setStoryError(null);
    try {
      const leadCreator = creators[0];
      const data = await apiRequest<{ batch: VideoBatch }>('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          product: story.title,
          audience: `${story.register} Organic Story`,
          offer: story.script,
          objection: '',
          targetCount: 1,
          vastServers: infra.vastServers || 6,
          durationSec: 20,
          aspectRatio: '9:16',
          budgetCapNgn: 650,
          creatorId: leadCreator?.id,
          creatorName: leadCreator?.name || 'Storyteller',
          creatorAvatarUrl: leadCreator?.avatarUrl,
          creatorIdentity: leadCreator?.identity,
          creatorWardrobe: leadCreator?.wardrobe,
          audioPreset: `${story.register} storytelling voice`,
          contentMode: 'organic-influencer',
          videoStyle: 'Organic Story',
          visualStyle: 'photoreal-ugc',
          prefilledCopies: [
            {
              id: `vo_${story.id}_${Date.now()}`,
              index: 1,
              format: 'Organic Story',
              angle: `${story.register} · ${story.title}`,
              cameraAngle: '/handheld',
              durationSec: 20,
              hook: story.script.split(/[.!?]\s+/)[0] || story.title,
              script: story.script,
              visualDirection: 'Candid handheld eye-level talking head with natural reactions',
              cta: 'Follow for part 2',
            },
          ],
        }),
      });
      onBatchCreated(data.batch);
    } catch (err) {
      setStoryError(err instanceof Error ? err.message : 'Failed to create story batch');
    } finally {
      setLaunchingStoryId(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header + Segmented Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#DFFF00]">
            <Sparkles className="h-3.5 w-3.5" />
            Organic &amp; Branded Talent Engine
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F4F3ED]">
            Influencer Studio
          </h1>
          <p className="mt-1 text-xs text-[#F4F3ED]/60">
            Build custom multi-shot timelines, lock face + outfit sheets, or test funny VO stories.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-white/10 bg-[#0B0D0C] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('scratch')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'scratch'
                ? 'bg-[#DFFF00] text-[#0B0D0C]'
                : 'text-[#F4F3ED]/70 hover:text-[#F4F3ED]'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            Build From Scratch
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('identity')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'identity'
                ? 'bg-[#DFFF00] text-[#0B0D0C]'
                : 'text-[#F4F3ED]/70 hover:text-[#F4F3ED]'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Influencer Identity &amp; Sheet
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stories')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === 'stories'
                ? 'bg-[#DFFF00] text-[#0B0D0C]'
                : 'text-[#F4F3ED]/70 hover:text-[#F4F3ED]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Funny Stories / VO Library
          </button>
        </div>
      </div>

      {/* TAB 1: Build From Scratch */}
      {activeTab === 'scratch' && (
        <div className="space-y-4">
          {loadedStory && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-4 py-3 text-xs">
              <div>
                <span className="font-mono font-bold text-[#DFFF00]">
                  VO STORY READY ({loadedStory.register}):
                </span>{' '}
                <span className="font-semibold text-[#F4F3ED]">{loadedStory.title}</span>
                <p className="mt-1 line-clamp-1 text-[#F4F3ED]/75">{loadedStory.script}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyPrompt(loadedStory.script, 'story')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#DFFF00] px-3 py-1.5 font-semibold text-[#0B0D0C]"
                >
                  {copiedPrompt === 'story' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Script
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Script
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLoadedStory(null)}
                  className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[#F4F3ED]/70 hover:text-[#F4F3ED]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <ScratchBuilder
            creators={creators}
            infra={infra}
            mediaAssets={mediaAssets}
            onBatchCreated={onBatchCreated}
          />
        </div>
      )}

      {/* TAB 2: Influencer Identity & Sheet */}
      {activeTab === 'identity' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveInfluencer}
            className="space-y-5 rounded-2xl border border-white/10 bg-[#121513] p-5 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Face Lock + Outfit Reference
              </h2>
              <span className="font-mono text-[11px] text-[#F4F3ED]/50">
                {creators.length} saved cast
              </span>
            </div>

            {/* Dual Uploaders: Face + Outfit */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-dashed border-white/15 bg-[#0B0D0C] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#F4F3ED]/80">
                    Creator Face Lock
                  </span>
                  <button
                    type="button"
                    onClick={() => faceInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] hover:bg-white/15"
                  >
                    <Upload className="h-3 w-3 text-[#DFFF00]" />
                    Upload Face
                  </button>
                  <input
                    ref={faceInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'face')}
                    className="hidden"
                  />
                </div>
                {faceLockUrl ? (
                  <img
                    src={faceLockUrl}
                    alt="Creator face preview"
                    className="h-36 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-lg bg-white/[0.03] text-xs text-[#F4F3ED]/40">
                    No face photo uploaded
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-dashed border-white/15 bg-[#0B0D0C] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1 font-mono text-[11px] font-semibold text-[#F4F3ED]/80">
                    <Shirt className="h-3 w-3 text-[#DFFF00]" />
                    Outfit Photo
                  </span>
                  <button
                    type="button"
                    onClick={() => outfitInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] hover:bg-white/15"
                  >
                    <Upload className="h-3 w-3 text-[#DFFF00]" />
                    Upload Outfit
                  </button>
                  <input
                    ref={outfitInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'outfit')}
                    className="hidden"
                  />
                </div>
                {outfitImageUrl ? (
                  <img
                    src={outfitImageUrl}
                    alt="Creator outfit preview"
                    className="h-36 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-lg bg-white/[0.03] text-xs text-[#F4F3ED]/40">
                    No outfit photo uploaded
                  </div>
                )}
              </div>
            </div>

            {/* Identity Fields */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Influencer Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Influencer name"
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<CreatorCategory, 'All'>)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Role / Niche
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  TTS Voice Name
                </label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value as CreatorPersona['voiceName'])}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                >
                  {VOICES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Identity &amp; Physical Traits *
              </label>
              <textarea
                rows={2}
                required
                value={identity}
                onChange={(e) => setIdentity(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Wardrobe Description
                </label>
                <input
                  type="text"
                  value={wardrobe}
                  onChange={(e) => setWardrobe(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Default Setting
                </label>
                <input
                  type="text"
                  value={setting}
                  onChange={(e) => setSetting(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Voice Style &amp; Register
              </label>
              <input
                type="text"
                value={voiceStyle}
                onChange={(e) => setVoiceStyle(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Generated Sheet URL (Optional)
                </label>
                <input
                  type="url"
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="Character sheet URL"
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Voicesheet Ref URL (Optional)
                </label>
                <input
                  type="url"
                  value={voicesheetUrl}
                  onChange={(e) => setVoicesheetUrl(e.target.value)}
                  placeholder="Voicesheet URL"
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
            </div>

            {creatorError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {creatorError}
              </p>
            )}
            {creatorNotice && (
              <p className="rounded-xl border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-3 py-2 text-xs text-[#F4F3ED]">
                {creatorNotice}
              </p>
            )}

            <button
              type="submit"
              disabled={savingCreator}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-2.5 text-xs font-bold text-[#0B0D0C] transition hover:brightness-95 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {savingCreator ? 'Saving Influencer...' : 'Save Influencer & Sheet Refs'}
            </button>
          </form>

          {/* Auto-generated 3-Panel Character Sheet & Voicesheet Prompts */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#121513] p-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#DFFF00]" />
                  <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                    3-Panel Character Sheet Prompt
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => copyPrompt(characterSheetPrompt, 'sheet')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] hover:bg-white/10"
                >
                  {copiedPrompt === 'sheet' ? (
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
              </div>
              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#0B0D0C] p-3 font-mono text-[11px] leading-relaxed text-[#F4F3ED]/80">
                {characterSheetPrompt}
              </pre>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121513] p-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mic className="h-4 w-4 text-[#DFFF00]" />
                  <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                    Voicesheet Prompt
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => copyPrompt(voicesheetPrompt, 'voice')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] hover:bg-white/10"
                >
                  {copiedPrompt === 'voice' ? (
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
              </div>
              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#0B0D0C] p-3 font-mono text-[11px] leading-relaxed text-[#F4F3ED]/80">
                {voicesheetPrompt}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Funny Stories / VO Library */}
      {activeTab === 'stories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Add Story Form */}
          <form
            onSubmit={handleAddStory}
            className="space-y-4 rounded-2xl border border-white/10 bg-[#121513] p-5 lg:col-span-5"
          >
            <div>
              <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                Add Funny Story / VO Script
              </h2>
              <p className="mt-0.5 text-xs text-[#F4F3ED]/55">
                Pre-foundation voiceover hooks with Nigerian register tags.
              </p>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Story Title *
              </label>
              <input
                type="text"
                required
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                placeholder="Story title"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  Register / Accent Tag
                </label>
                <select
                  value={storyRegister}
                  onChange={(e) => setStoryRegister(e.target.value as AccentRegister)}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                >
                  {REGISTERS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                  TTS Voice
                </label>
                <select
                  value={storyVoice}
                  onChange={(e) => setStoryVoice(e.target.value as CreatorPersona['voiceName'])}
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                >
                  {VOICES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Voiceover Script *
              </label>
              <textarea
                rows={5}
                required
                value={storyScript}
                onChange={(e) => setStoryScript(e.target.value)}
                placeholder="Spoken story script (15–25s)"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#DFFF00] px-4 py-2.5 text-xs font-bold text-[#0B0D0C] transition hover:brightness-95"
            >
              <Plus className="h-4 w-4" />
              Save Story to Library
            </button>
          </form>

          {/* Story List */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...REGISTERS] as const).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegisterFilter(reg)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      registerFilter === reg
                        ? 'bg-[#DFFF00] font-bold text-[#0B0D0C]'
                        : 'border border-white/10 bg-[#121513] text-[#F4F3ED]/70 hover:text-[#F4F3ED]'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] text-[#F4F3ED]/50">
                {filteredStories.length} scripts
              </span>
            </div>

            {storyError && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {storyError}
              </p>
            )}

            <div className="space-y-3">
              {filteredStories.map((story) => (
                <article
                  key={story.id}
                  className="space-y-3 rounded-2xl border border-white/10 bg-[#121513] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                          {story.title}
                        </h3>
                        <span className="rounded-md border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DFFF00]">
                          {story.register}
                        </span>
                        <span className="font-mono text-[10px] text-[#F4F3ED]/50">
                          Voice: {story.voiceName}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteStory(story.id)}
                      className="rounded-lg p-1.5 text-[#F4F3ED]/40 transition hover:bg-white/5 hover:text-red-300"
                      title="Delete story"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-[#F4F3ED]/85">{story.script}</p>

                  {storyAudio[story.id] && (
                    <audio
                      controls
                      src={storyAudio[story.id]}
                      className="h-9 w-full rounded-lg"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleTestStoryVoice(story)}
                      disabled={testingStoryId === story.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#F4F3ED] transition hover:border-[#DFFF00]/50 disabled:opacity-50"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#DFFF00]" />
                      {testingStoryId === story.id ? 'Synthesizing...' : 'Test Voice'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendToScratch(story)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-[#F4F3ED] transition hover:bg-white/10"
                    >
                      <Wand2 className="h-3.5 w-3.5 text-[#DFFF00]" />
                      Send to Scratch Builder
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLaunchStoryBatch(story)}
                      disabled={launchingStoryId === story.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3 py-1.5 text-[11px] font-bold text-[#0B0D0C] transition hover:brightness-95 disabled:opacity-50"
                    >
                      <Rocket className="h-3.5 w-3.5" />
                      {launchingStoryId === story.id ? 'Launching...' : 'Send to Batch'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
