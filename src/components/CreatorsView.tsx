import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileText, Link2, Plus, Shirt, Sparkles, Trash2, Upload, Volume2, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { NIGERIAN_AUDIO_PRESETS } from '../lib/creatorCast';
import { buildCharacterSheetPrompt, buildVoicesheetPrompt } from '../lib/promptEngine';
import type { CreatorCategory, CreatorPersona, StudioDraft, WardrobeItem } from '../types/ugc';

function creatorToStudioDraft(creator: CreatorPersona): StudioDraft {
  return {
    creatorId: creator.id,
    avatarUrl: creator.avatarUrl,
    identity: creator.identity,
    wardrobe: creator.wardrobe,
    voiceStyle: creator.voiceStyle,
    voiceName: creator.voiceName,
    product: '',
    productDetails: '',
    setting: creator.setting,
    shotType: 'MCU eye-level',
    emotion: 'warm, candid, unscripted',
    adBeat: 'Talking Head',
    cameraTag: '/handheld',
    spokenLine: '',
    actionB: '',
    surfaceB: '',
    actionC: '',
    useVideoReadyClean: true,
    contentMode: 'branded-ad',
    visualStyle: 'photoreal-ugc',
  };
}

interface CreatorsViewProps {
  creators: CreatorPersona[];
  activeCreatorId: string;
  onSelectCreator: (creator: CreatorPersona) => void;
  onUseInStudio: (creator: CreatorPersona) => void;
  onCreatorsChange: () => Promise<void>;
}

const CATEGORIES: CreatorCategory[] = ['All', 'Doctors', 'Women', 'Men', 'Custom'];

async function resizeImageToDataUrl(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read photo'));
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

export function CreatorsView({
  creators,
  activeCreatorId,
  onSelectCreator,
  onUseInStudio,
  onCreatorsChange,
}: CreatorsViewProps) {
  const [category, setCategory] = useState<CreatorCategory>('All');
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<CreatorCategory, 'All'>>('Custom');
  const [look, setLook] = useState('');
  const [outfit, setOutfit] = useState('');
  const [background, setBackground] = useState('Bright sunlit Lagos room');
  const [voicePresetId, setVoicePresetId] = useState(NIGERIAN_AUDIO_PRESETS[0].id);
  const [voiceName, setVoiceName] = useState<CreatorPersona['voiceName']>('Kore');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [previewAudio, setPreviewAudio] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  // Wardrobe Closet & Character/Voicesheet state for selected creator
  const [wardrobeLabel, setWardrobeLabel] = useState('');
  const [wardrobeDesc, setWardrobeDesc] = useState('');
  const [busyWardrobe, setBusyWardrobe] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState<'sheet' | 'voice' | null>(null);
  const [faceLockUrl, setFaceLockUrl] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [voicesheetUrl, setVoicesheetUrl] = useState('');
  const [savingRefs, setSavingRefs] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCreator = useMemo(
    () => creators.find((c) => c.id === activeCreatorId) || creators[0] || null,
    [creators, activeCreatorId]
  );

  useEffect(() => {
    if (!selectedCreator) return;
    setFaceLockUrl(selectedCreator.faceLockUrl || '');
    setSheetUrl(selectedCreator.sheetUrl || '');
    setVoicesheetUrl(selectedCreator.voicesheetUrl || '');
  }, [selectedCreator?.id, selectedCreator?.faceLockUrl, selectedCreator?.sheetUrl, selectedCreator?.voicesheetUrl]);

  const sheetPrompts = useMemo(() => {
    if (!selectedCreator) return { characterSheet: '', voicesheet: '' };
    const draft = creatorToStudioDraft(selectedCreator);
    return {
      characterSheet: buildCharacterSheetPrompt(draft),
      voicesheet: buildVoicesheetPrompt(draft),
    };
  }, [selectedCreator]);

  const filtered = useMemo(() => {
    if (category === 'All') return creators;
    return creators.filter((c) => c.category === category);
  }, [creators, category]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load image');
    } finally {
      e.target.value = '';
    }
  }

  async function handleSaveCreator(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    const voicePreset =
      NIGERIAN_AUDIO_PRESETS.find((p) => p.id === voicePresetId) || NIGERIAN_AUDIO_PRESETS[0];
    try {
      const res = await apiRequest<{ item: CreatorPersona }>('/api/creators', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          role: role.trim() || 'Brand Creator',
          category: newCategory,
          identity:
            look.trim() ||
            `Nigerian creator matching uploaded reference photo of ${name.trim()}, natural skin texture, warm camera presence`,
          wardrobe: outfit.trim() || 'Clean casual everyday outfit',
          setting: background.trim() || 'Bright natural daylight room',
          voiceStyle: voicePreset.instruction,
          voiceName,
          avatarUrl: avatarUrl || undefined,
        }),
      });
      await onCreatorsChange();
      onSelectCreator(res.item);
      setShowModal(false);
      setName('');
      setRole('');
      setLook('');
      setOutfit('');
      setAvatarUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save creator');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCreator(id: string) {
    setError(null);
    try {
      await apiRequest(`/api/creators/${id}`, { method: 'DELETE' });
      await onCreatorsChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove creator');
    }
  }

  async function handleVoiceSample(creator: CreatorPersona) {
    if (previewAudio[creator.id]) return;
    setPreviewingId(creator.id);
    setError(null);
    try {
      const sampleText =
        creator.category === 'Doctors'
          ? `Hello, I am ${creator.name}. Let me show you something simple that actually helps your health every day.`
          : `Hey, it is ${creator.name}. Honestly, I tried this for one week and I had to share how well it works.`;
      const res = await apiRequest<{ audioDataUrl: string }>('/api/ai/voice', {
        method: 'POST',
        body: JSON.stringify({
          text: sampleText,
          voiceName: creator.voiceName,
          voiceStyle: creator.voiceStyle,
        }),
      });
      setPreviewAudio((prev) => ({ ...prev, [creator.id]: res.audioDataUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate voice sample');
    } finally {
      setPreviewingId(null);
    }
  }

  async function persistCreatorUpdate(creator: CreatorPersona, patch: Partial<CreatorPersona>) {
    const res = await apiRequest<{ item: CreatorPersona }>('/api/creators', {
      method: 'POST',
      body: JSON.stringify({
        ...creator,
        ...patch,
      }),
    });
    await onCreatorsChange();
    onSelectCreator(res.item);
  }

  async function handleAddWardrobeItem(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCreator || !wardrobeLabel.trim() || !wardrobeDesc.trim()) return;
    setBusyWardrobe(true);
    setError(null);
    try {
      const newItem: WardrobeItem = {
        id: `ward_${Date.now()}`,
        label: wardrobeLabel.trim(),
        description: wardrobeDesc.trim(),
      };
      const nextCloset = [...(selectedCreator.wardrobeCloset || []), newItem];
      await persistCreatorUpdate(selectedCreator, {
        wardrobeCloset: nextCloset,
        activeWardrobeId: newItem.id,
        wardrobe: newItem.description,
      });
      setWardrobeLabel('');
      setWardrobeDesc('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save wardrobe item');
    } finally {
      setBusyWardrobe(false);
    }
  }

  async function handleActivateWardrobe(item: WardrobeItem) {
    if (!selectedCreator) return;
    setBusyWardrobe(true);
    setError(null);
    try {
      await persistCreatorUpdate(selectedCreator, {
        activeWardrobeId: item.id,
        wardrobe: item.description,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not switch outfit');
    } finally {
      setBusyWardrobe(false);
    }
  }

  async function handleRemoveWardrobe(itemId: string) {
    if (!selectedCreator) return;
    setBusyWardrobe(true);
    setError(null);
    try {
      const nextCloset = (selectedCreator.wardrobeCloset || []).filter((w) => w.id !== itemId);
      const nextActive =
        selectedCreator.activeWardrobeId === itemId ? nextCloset[0] : undefined;
      await persistCreatorUpdate(selectedCreator, {
        wardrobeCloset: nextCloset,
        activeWardrobeId:
          selectedCreator.activeWardrobeId === itemId
            ? nextActive?.id
            : selectedCreator.activeWardrobeId,
        wardrobe:
          selectedCreator.activeWardrobeId === itemId && nextActive
            ? nextActive.description
            : selectedCreator.wardrobe,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove wardrobe item');
    } finally {
      setBusyWardrobe(false);
    }
  }

  async function handleSaveRefUrls(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCreator) return;
    setSavingRefs(true);
    setError(null);
    try {
      await persistCreatorUpdate(selectedCreator, {
        faceLockUrl: faceLockUrl.trim() || undefined,
        sheetUrl: sheetUrl.trim() || undefined,
        voicesheetUrl: voicesheetUrl.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reference links');
    } finally {
      setSavingRefs(false);
    }
  }

  function copySheetPrompt(kind: 'sheet' | 'voice', text: string) {
    navigator.clipboard.writeText(text);
    setCopiedPrompt(kind);
    setTimeout(() => setCopiedPrompt(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F4F3ED]">
            AI Creators
          </h1>
          <p className="mt-1 text-sm text-[#949C97]">
            Pick a ready-made Nigerian doctor or everyday creator, or upload any face to cast your
            own actor.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#DFFF00] px-4 py-2.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Upload Custom Creator
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                : 'border border-white/[0.08] bg-[#151917] text-[#949C97] hover:text-[#F4F3ED]'
            }`}
          >
            {cat === 'Custom' ? 'My Uploads' : cat}
          </button>
        ))}
      </div>

      {/* Creator Portrait Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((creator) => {
          const isActive = creator.id === activeCreatorId;
          const audioSrc = previewAudio[creator.id];
          const isLoadingVoice = previewingId === creator.id;
          return (
            <div
              key={creator.id}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#151917] transition-all ${
                isActive
                  ? 'border-[#DFFF00]/70 ring-1 ring-[#DFFF00]/25'
                  : 'border-white/[0.08] hover:border-white/[0.2]'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E110F]">
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-[#6B726E]">
                    {creator.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#151917] via-[#151917]/50 to-transparent" />

                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#F4F3ED]">
                      {creator.name}
                    </h2>
                    <p className="text-xs text-[#C7CDC9]">{creator.role}</p>
                  </div>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#DFFF00] px-2 py-0.5 text-[11px] font-semibold text-[#090B0A]">
                      <Check className="h-3 w-3" />
                      Selected
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                <div className="space-y-2 text-xs text-[#949C97]">
                  <p className="line-clamp-2 leading-relaxed text-[#D0D5D2]">{creator.setting}</p>
                  <p className="text-[11px] text-[#7D8580]">Voice: {creator.voiceStyle}</p>
                </div>

                {audioSrc && (
                  <audio controls src={audioSrc} className="h-8 w-full" />
                )}

                <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isLoadingVoice}
                      onClick={() => handleVoiceSample(creator)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#101311] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2] disabled:opacity-50"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#DFFF00]" />
                      {isLoadingVoice ? 'Loading...' : audioSrc ? 'Sample Ready' : 'Hear Voice'}
                    </button>

                    {!creator.builtIn && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCreator(creator.id)}
                        className="rounded-lg border border-white/[0.08] p-1.5 text-[#949C97] hover:border-red-500/40 hover:text-red-400"
                        aria-label={`Delete ${creator.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectCreator(creator)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'border-[#DFFF00]/50 bg-[#DFFF00]/10 text-[#DFFF00]'
                          : 'border-white/[0.1] bg-[#101311] text-[#949C97] hover:text-[#F4F3ED]'
                      }`}
                    >
                      {isActive ? 'Managing' : 'Manage'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseInStudio(creator)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3.5 py-1.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Make Video
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Creator Management: Wardrobe Closet & Character Sheet / Voicesheet */}
      {selectedCreator && (
        <section className="grid grid-cols-1 gap-5 rounded-2xl border border-white/[0.08] bg-[#151917] p-5 lg:grid-cols-12">
          {/* Wardrobe Closet */}
          <div className="space-y-4 lg:col-span-6 lg:border-r lg:border-white/[0.06] lg:pr-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shirt className="h-4 w-4 text-[#DFFF00]" />
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#F4F3ED]">
                    Wardrobe Closet · {selectedCreator.name}
                  </h2>
                  <p className="text-[11px] text-[#949C97]">
                    Active outfit: <span className="text-[#F4F3ED]">{selectedCreator.wardrobe}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {(selectedCreator.wardrobeCloset || []).length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] bg-[#0E110F] px-3 py-3 text-xs text-[#949C97]">
                  No saved outfits yet. Add outfits below to swap looks with 1 click.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(selectedCreator.wardrobeCloset || []).map((item) => {
                    const isItemActive =
                      selectedCreator.activeWardrobeId === item.id ||
                      selectedCreator.wardrobe === item.description;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleActivateWardrobe(item)}
                        className={`group flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-2.5 transition-all ${
                          isItemActive
                            ? 'border-[#DFFF00]/70 bg-[#DFFF00]/[0.08]'
                            : 'border-white/[0.08] bg-[#0E110F] hover:border-white/[0.2]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`truncate text-xs font-semibold ${
                                isItemActive ? 'text-[#DFFF00]' : 'text-[#F4F3ED]'
                              }`}
                            >
                              {item.label}
                            </span>
                            {isItemActive && <Check className="h-3 w-3 shrink-0 text-[#DFFF00]" />}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-[#949C97]">
                            {item.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyWardrobe}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveWardrobe(item.id);
                          }}
                          className="rounded p-1 text-[#6B726E] hover:text-red-400"
                          aria-label={`Remove ${item.label}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <form
              onSubmit={handleAddWardrobeItem}
              className="space-y-2 rounded-xl border border-white/[0.06] bg-[#0B0D0C] p-3"
            >
              <div className="text-[11px] font-medium text-[#949C97]">Add Outfit to Closet</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  value={wardrobeLabel}
                  onChange={(e) => setWardrobeLabel(e.target.value)}
                  placeholder="Outfit label"
                  className="rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  value={wardrobeDesc}
                  onChange={(e) => setWardrobeDesc(e.target.value)}
                  placeholder="Exact outfit description"
                  className="sm:col-span-2 rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busyWardrobe || !wardrobeLabel.trim() || !wardrobeDesc.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-3 py-1.5 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {busyWardrobe ? 'Saving...' : 'Save Outfit'}
                </button>
              </div>
            </form>
          </div>

          {/* Character Sheet & Voicesheet */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#DFFF00]" />
              <div>
                <h2 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  Character Sheet & Voicesheet
                </h2>
                <p className="text-[11px] text-[#949C97]">
                  Lock identity & voice consistency across every reel.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F4F3ED]">
                      Character Sheet Prompt
                    </span>
                    <button
                      type="button"
                      onClick={() => copySheetPrompt('sheet', sheetPrompts.characterSheet)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#151917] px-2 py-1 text-[11px] font-medium text-[#DFFF00] hover:border-[#DFFF00]/50"
                    >
                      {copiedPrompt === 'sheet' ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedPrompt === 'sheet' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-4 text-[11px] leading-relaxed text-[#949C97]">
                    {sheetPrompts.characterSheet}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#F4F3ED]">Voicesheet Prompt</span>
                    <button
                      type="button"
                      onClick={() => copySheetPrompt('voice', sheetPrompts.voicesheet)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#151917] px-2 py-1 text-[11px] font-medium text-[#DFFF00] hover:border-[#DFFF00]/50"
                    >
                      {copiedPrompt === 'voice' ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedPrompt === 'voice' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-4 text-[11px] leading-relaxed text-[#949C97]">
                    {sheetPrompts.voicesheet}
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSaveRefUrls}
              className="space-y-2 rounded-xl border border-white/[0.06] bg-[#0B0D0C] p-3"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#949C97]">
                <Link2 className="h-3.5 w-3.5 text-[#DFFF00]" />
                Reference Sheet URLs (optional)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  value={faceLockUrl}
                  onChange={(e) => setFaceLockUrl(e.target.value)}
                  placeholder="Face Lock URL"
                  className="rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="Character Sheet URL"
                  className="rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  value={voicesheetUrl}
                  onChange={(e) => setVoicesheetUrl(e.target.value)}
                  placeholder="Voicesheet Audio URL"
                  className="rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingRefs}
                  className="rounded-lg border border-white/[0.12] bg-[#151917] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 disabled:opacity-50"
                >
                  {savingRefs ? 'Saving...' : 'Save Reference Links'}
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* Upload Custom Creator Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSaveCreator}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-white/[0.1] bg-[#151917] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
                  Add Your Own Creator
                </h2>
                <p className="text-xs text-[#949C97]">
                  Upload a clear face photo and choose how they sound.
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="h-4 w-4 text-[#949C97]" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/[0.2] bg-[#0E110F] text-[#949C97] hover:border-[#DFFF00] hover:text-[#DFFF00]"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Uploaded creator preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    <span className="mt-1 text-[10px]">Photo</span>
                  </>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />

              <div className="flex-1 space-y-2.5">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Creator name"
                  className="w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Role or niche"
                    className="w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-1.5 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Exclude<CreatorCategory, 'All'>)
                    }
                    className="w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-2.5 py-1.5 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                  >
                    <option value="Custom">My Uploads</option>
                    <option value="Doctors">Doctors</option>
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#949C97]">Voice Feel</label>
                <select
                  value={voicePresetId}
                  onChange={(e) => setVoicePresetId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                >
                  {NIGERIAN_AUDIO_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#949C97]">Voice Tone</label>
                <select
                  value={voiceName}
                  onChange={(e) =>
                    setVoiceName(e.target.value as CreatorPersona['voiceName'])
                  }
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                >
                  <option value="Kore">Warm Female</option>
                  <option value="Zephyr">Youthful Female</option>
                  <option value="Charon">Calm Male / Doctor</option>
                  <option value="Puck">Casual Male</option>
                  <option value="Fenrir">Deep Confident Male</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#949C97]">
                  Outfit (optional)
                </label>
                <input
                  value={outfit}
                  onChange={(e) => setOutfit(e.target.value)}
                  placeholder="Outfit description"
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#949C97]">
                  Background (optional)
                </label>
                <input
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  placeholder="Background setting"
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#949C97]">
                Appearance notes (optional)
              </label>
              <input
                value={look}
                onChange={(e) => setLook(e.target.value)}
                placeholder="Appearance & expression notes"
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#090B0A] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border border-white/[0.1] px-4 py-2 text-xs font-medium text-[#949C97] hover:text-[#F4F3ED]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Creator'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
