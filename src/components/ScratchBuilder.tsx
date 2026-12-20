import { useState } from 'react';
import { Plus, Rocket, Trash2, Wand2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { CAMERA_MOVES } from '../lib/promptEngine';
import type {
  CreatorPersona,
  InfraConfig,
  MediaAsset,
  RenderResolution,
  VideoBatch,
} from '../types/ugc';

interface ScratchShot {
  id: string;
  label: string;
  prompt: string;
  camera: string;
  durationSec: number;
  engine: string;
  caption: string;
  mediaIds: string[];
}

interface ScratchBuilderProps {
  creators: CreatorPersona[];
  infra: InfraConfig;
  mediaAssets: MediaAsset[];
  onBatchCreated: (batch: VideoBatch) => void;
}

export function ScratchBuilder({
  creators,
  infra,
  mediaAssets,
  onBatchCreated,
}: ScratchBuilderProps) {
  const [title, setTitle] = useState('');
  const [castMode, setCastMode] = useState<'saved' | 'custom' | 'faceless'>('saved');
  const [creatorId, setCreatorId] = useState(creators[0]?.id || '');
  const [customPerson, setCustomPerson] = useState('');
  const [customWardrobe, setCustomWardrobe] = useState('');
  const [voiceInstruction, setVoiceInstruction] = useState('Nigerian Plain English, calm and natural');
  const [spokenScript, setSpokenScript] = useState('');
  const [systemRules, setSystemRules] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [resolution, setResolution] = useState<RenderResolution>('480p');
  const [hookVariants, setHookVariants] = useState(1);
  const [batchCount, setBatchCount] = useState(1);
  const [shots, setShots] = useState<ScratchShot[]>([
    {
      id: 'shot_1',
      label: 'Shot 1 · Opening',
      prompt: '',
      camera: '/handheld',
      durationSec: 6,
      engine: 'MiniMax H3',
      caption: '',
      mediaIds: [],
    },
    {
      id: 'shot_2',
      label: 'Shot 2 · Middle',
      prompt: '',
      camera: '/push-in',
      durationSec: 5,
      engine: 'LTX-2.5',
      caption: '',
      mediaIds: [],
    },
    {
      id: 'shot_3',
      label: 'Shot 3 · Close',
      prompt: '',
      camera: '/pull-out',
      durationSec: 4,
      engine: 'LTX-2.5',
      caption: '',
      mediaIds: [],
    },
  ]);

  const [busyExpand, setBusyExpand] = useState(false);
  const [busyLaunch, setBusyLaunch] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCreator = creators.find((c) => c.id === creatorId) || creators[0];

  function addShot() {
    setShots((prev) => [
      ...prev,
      {
        id: `shot_${Date.now()}`,
        label: `Shot ${prev.length + 1}`,
        prompt: '',
        camera: '/handheld',
        durationSec: 4,
        engine: 'LTX-2.5',
        caption: '',
        mediaIds: [],
      },
    ]);
  }

  function updateShot(id: string, patch: Partial<ScratchShot>) {
    setShots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function removeShot(id: string) {
    if (shots.length <= 1) return;
    setShots((prev) => prev.filter((s) => s.id !== id));
  }

  function toggleShotMedia(shotId: string, assetId: string) {
    setShots((prev) =>
      prev.map((s) => {
        if (s.id !== shotId) return s;
        const exists = s.mediaIds.includes(assetId);
        return {
          ...s,
          mediaIds: exists ? s.mediaIds.filter((m) => m !== assetId) : [...s.mediaIds, assetId],
        };
      })
    );
  }

  async function handleExpandWithAI() {
    const seed = title.trim() || spokenScript.trim() || shots[0]?.prompt.trim();
    if (!seed) {
      setError('Enter a project title, script, or Shot 1 prompt first.');
      return;
    }
    setError(null);
    setBusyExpand(true);
    try {
      const identity =
        castMode === 'saved'
          ? selectedCreator?.identity || ''
          : castMode === 'custom'
            ? customPerson
            : 'Faceless / environment and hands only';
      const data = await apiRequest<{
        result: {
          title: string;
          spokenScript: string;
          shotAPrompt: string;
          shotBPrompt: string;
          shotCPrompt: string;
          captionB: string;
          captionC: string;
        };
      }>('/api/ai/chat-expand', {
        method: 'POST',
        body: JSON.stringify({
          prompt: seed,
          creatorName: castMode === 'saved' ? selectedCreator?.name : 'Custom',
          creatorIdentity: identity,
          creatorWardrobe: customWardrobe || selectedCreator?.wardrobe || '',
          audioPreset: voiceInstruction,
          cameraTag: shots[0]?.camera || '/handheld',
          customSystemInstruction: systemRules.trim() || undefined,
        }),
      });
      if (!title.trim()) setTitle(data.result.title);
      if (!spokenScript.trim()) setSpokenScript(data.result.spokenScript);
      setShots((prev) =>
        prev.map((s, idx) => {
          if (idx === 0 && !s.prompt.trim()) return { ...s, prompt: data.result.shotAPrompt };
          if (idx === 1 && !s.prompt.trim())
            return { ...s, prompt: data.result.shotBPrompt, caption: data.result.captionB };
          if (idx === 2 && !s.prompt.trim())
            return { ...s, prompt: data.result.shotCPrompt, caption: data.result.captionC };
          return s;
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI expansion failed');
    } finally {
      setBusyExpand(false);
    }
  }

  async function handleLaunchCustom() {
    if (!title.trim() && !spokenScript.trim() && !shots[0]?.prompt.trim()) {
      setError('Add a title, script, or at least one shot prompt before launching.');
      return;
    }
    setError(null);
    setBusyLaunch(true);
    try {
      const totalSec = shots.reduce((sum, s) => sum + (Number(s.durationSec) || 4), 0);
      const safeCount = Math.max(1, Math.min(100, Math.round(batchCount) || 1));
      const allMedia = Array.from(new Set(shots.flatMap((s) => s.mediaIds)));
      const identity =
        castMode === 'saved'
          ? selectedCreator?.identity || ''
          : castMode === 'custom'
            ? customPerson
            : 'Faceless / hands and objects only';

      const prefilledCopies = Array.from({ length: safeCount }, (_, i) => ({
        id: `scratch_${Date.now()}_${i}`,
        index: i + 1,
        format: 'Custom Build',
        angle: title.trim() || 'Custom Scratch Timeline',
        cameraAngle: shots[0]?.camera || '/handheld',
        durationSec: totalSec,
        hook: spokenScript.split(/[.!?]\s+/)[0] || title.trim() || 'Custom Hook',
        script: spokenScript.trim() || shots.map((s) => s.prompt).filter(Boolean).join(' '),
        visualDirection: shots
          .map((s) => `[${s.label} · ${s.engine} · ${s.durationSec}s · ${s.camera}] ${s.prompt}`)
          .join('\n'),
        cta: shots[shots.length - 1]?.caption || '',
      }));

      const data = await apiRequest<{ batch: VideoBatch }>('/api/batches', {
        method: 'POST',
        body: JSON.stringify({
          product: title.trim() || 'Custom Scratch Build',
          audience: 'Custom',
          offer: spokenScript.trim() || shots[0]?.prompt || 'Custom Build',
          objection: '',
          targetCount: safeCount,
          vastServers: infra.vastServers || 6,
          durationSec: totalSec >= 25 ? 30 : totalSec >= 18 ? 20 : 15,
          aspectRatio,
          budgetCapNgn: safeCount * 650,
          creatorId: castMode === 'saved' ? selectedCreator?.id : undefined,
          creatorName:
            castMode === 'saved'
              ? selectedCreator?.name
              : castMode === 'custom'
                ? 'Custom Actor'
                : 'Faceless',
          creatorAvatarUrl: castMode === 'saved' ? selectedCreator?.avatarUrl : undefined,
          creatorIdentity: identity,
          creatorWardrobe: customWardrobe || (castMode === 'saved' ? selectedCreator?.wardrobe : ''),
          audioPreset: voiceInstruction,
          videoStyle: 'Custom Build',
          visualStyle: 'custom-scratch',
          renderResolution: resolution,
          hookVariants,
          mediaAssetIds: allMedia,
          customSystemInstruction: systemRules.trim() || undefined,
          prefilledCopies,
        }),
      });
      onBatchCreated(data.batch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to launch custom build');
    } finally {
      setBusyLaunch(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* 1. Concept & Script */}
      <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#151917] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#949C97]">
            1 · Blank Canvas Concept & Script
          </span>
          <button
            type="button"
            onClick={handleExpandWithAI}
            disabled={busyExpand}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#101311] px-3 py-1.5 text-xs font-medium text-[#DFFF00] hover:border-[#DFFF00]/50 disabled:opacity-50"
          >
            <Wand2 className="h-3.5 w-3.5" />
            {busyExpand ? 'Drafting shots...' : 'Auto-fill empty shots with AI'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title"
            className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3.5 py-2.5 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
          />
          <input
            value={voiceInstruction}
            onChange={(e) => setVoiceInstruction(e.target.value)}
            placeholder="Voice & audio direction"
            className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3.5 py-2.5 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={spokenScript}
          onChange={(e) => setSpokenScript(e.target.value)}
          placeholder="Spoken script or voiceover (optional)"
          className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3.5 py-2.5 text-sm text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
        />

        <textarea
          rows={2}
          value={systemRules}
          onChange={(e) => setSystemRules(e.target.value)}
          placeholder="Custom director rules (optional)"
          className="w-full rounded-xl border border-white/[0.08] bg-[#0B0D0C] px-3.5 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
        />
      </section>

      {/* 2. Cast Mode */}
      <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#151917] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#949C97]">
            2 · Cast & Wardrobe (Optional)
          </span>
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B0D0C] p-0.5 text-xs">
            {(['saved', 'custom', 'faceless'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCastMode(m)}
                className={`rounded-md px-2.5 py-1 capitalize transition-colors ${
                  castMode === m
                    ? 'bg-[#DFFF00] font-semibold text-[#090B0A]'
                    : 'text-[#949C97] hover:text-[#F4F3ED]'
                }`}
              >
                {m === 'saved' ? 'Saved Creator' : m === 'custom' ? 'Describe Person' : 'Faceless'}
              </button>
            ))}
          </div>
        </div>

        {castMode === 'saved' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <select
              value={creatorId}
              onChange={(e) => setCreatorId(e.target.value)}
              className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
            >
              {creators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.role}
                </option>
              ))}
            </select>
            <input
              value={customWardrobe}
              onChange={(e) => setCustomWardrobe(e.target.value)}
              placeholder="Wardrobe override (optional)"
              className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
          </div>
        )}

        {castMode === 'custom' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              value={customPerson}
              onChange={(e) => setCustomPerson(e.target.value)}
              placeholder="Appearance, age, hair, expression"
              className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
            <input
              value={customWardrobe}
              onChange={(e) => setCustomWardrobe(e.target.value)}
              placeholder="Exact outfit or wardrobe"
              className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
            />
          </div>
        )}
      </section>

      {/* 3. Custom Shot-by-Shot Timeline */}
      <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#151917] p-5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#949C97]">
            3 · Shot-by-Shot Timeline ({shots.length} shots ·{' '}
            {shots.reduce((s, x) => s + (Number(x.durationSec) || 0), 0)}s total)
          </span>
          <button
            type="button"
            onClick={addShot}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#0B0D0C] px-2.5 py-1 text-xs font-medium text-[#F4F3ED] hover:border-[#DFFF00]"
          >
            <Plus className="h-3.5 w-3.5 text-[#DFFF00]" />
            Add Shot
          </button>
        </div>

        <div className="space-y-3">
          {shots.map((shot) => (
            <div
              key={shot.id}
              className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0B0D0C] p-3.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={shot.label}
                  onChange={(e) => updateShot(shot.id, { label: e.target.value })}
                  className="w-40 rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1 text-xs font-semibold text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  list="scratch-engines"
                  value={shot.engine}
                  onChange={(e) => updateShot(shot.id, { engine: e.target.value })}
                  className="w-32 rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  list="scratch-cameras"
                  value={shot.camera}
                  onChange={(e) => updateShot(shot.id, { camera: e.target.value })}
                  className="w-32 rounded-lg border border-white/[0.1] bg-[#151917] px-2.5 py-1 font-mono text-xs text-[#DFFF00] focus:border-[#DFFF00] focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={45}
                  value={shot.durationSec}
                  onChange={(e) =>
                    updateShot(shot.id, { durationSec: Math.max(1, Number(e.target.value) || 4) })
                  }
                  className="w-16 rounded-lg border border-white/[0.1] bg-[#151917] px-2 py-1 font-mono text-xs text-[#F4F3ED] tabular-nums focus:border-[#DFFF00] focus:outline-none"
                />
                <span className="text-[11px] text-[#949C97]">sec</span>
                {shots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeShot(shot.id)}
                    className="ml-auto rounded p-1 text-[#949C97] hover:text-red-400"
                    aria-label="Remove shot"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <textarea
                rows={2}
                value={shot.prompt}
                onChange={(e) => updateShot(shot.id, { prompt: e.target.value })}
                placeholder="Shot visual prompt"
                className="w-full rounded-lg border border-white/[0.08] bg-[#151917] px-3 py-2 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={shot.caption}
                  onChange={(e) => updateShot(shot.id, { caption: e.target.value })}
                  placeholder="On-screen caption (optional)"
                  className="flex-1 min-w-[200px] rounded-lg border border-white/[0.08] bg-[#151917] px-2.5 py-1 text-xs text-[#F4F3ED] placeholder:text-[#6B726E] focus:border-[#DFFF00] focus:outline-none"
                />
                {mediaAssets.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {mediaAssets.slice(0, 6).map((m) => {
                      const picked = shot.mediaIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleShotMedia(shot.id, m.id)}
                          className={`rounded-md px-2 py-0.5 text-[10px] border transition-colors ${
                            picked
                              ? 'border-[#DFFF00] bg-[#DFFF00]/15 text-[#DFFF00]'
                              : 'border-white/[0.1] bg-[#151917] text-[#949C97]'
                          }`}
                        >
                          {m.kind}: {m.label.slice(0, 14)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <datalist id="scratch-engines">
          <option value="MiniMax H3" />
          <option value="LTX-2.5" />
          <option value="Seedance 2" />
          <option value="Seedance 2 Mini" />
          <option value="Wan 3.0" />
          <option value="Remotion 2D" />
        </datalist>
        <datalist id="scratch-cameras">
          {CAMERA_MOVES.map((m) => (
            <option key={m.tag} value={m.tag} />
          ))}
        </datalist>
      </section>

      {/* 4. Render & Launch */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#151917] p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as '9:16' | '16:9' | '1:1')}
            className="rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-1.5 text-xs text-[#F4F3ED]"
          >
            <option value="9:16">9:16 Vertical</option>
            <option value="16:9">16:9 Landscape</option>
            <option value="1:1">1:1 Square</option>
          </select>

          <select
            value={resolution}
            onChange={(e) => setResolution(e.target.value as RenderResolution)}
            className="rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-1.5 text-xs text-[#F4F3ED]"
          >
            <option value="480p">480p Draft</option>
            <option value="720p">720p HD</option>
            <option value="1080p">1080p Final</option>
          </select>

          <label className="flex items-center gap-1.5 text-[#949C97]">
            Hooks/Body:
            <input
              type="number"
              min={1}
              max={50}
              value={hookVariants}
              onChange={(e) => setHookVariants(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
              className="w-14 rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-2 py-1 text-xs text-[#F4F3ED] tabular-nums"
            />
          </label>

          <label className="flex items-center gap-1.5 text-[#949C97]">
            Batch:
            <input
              type="number"
              min={1}
              max={100}
              value={batchCount}
              onChange={(e) => setBatchCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              className="w-14 rounded-lg border border-white/[0.1] bg-[#0B0D0C] px-2 py-1 text-xs text-[#F4F3ED] tabular-nums"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={handleLaunchCustom}
          disabled={busyLaunch}
          className="inline-flex items-center gap-2 rounded-xl bg-[#DFFF00] px-4 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f000] disabled:opacity-50"
        >
          <Rocket className="h-3.5 w-3.5" />
          {busyLaunch ? 'Launching...' : `Launch Custom Build (${batchCount})`}
        </button>
      </section>
    </div>
  );
}
