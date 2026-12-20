import { useEffect, useMemo, useState } from 'react';
import { GymEdit } from './GymEdit';
import {
  Check,
  Clapperboard,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Palette,
  Play,
  Plus,
  Send,
  Sparkles,
  Type,
  Wand2,
  Youtube,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { StyleSamplePlayer, type SamplePreviewSpec } from './StyleSamplePlayer';
import type {
  CaptionPosition,
  CaptionPresetId,
  EditorBrandKit,
  EditorJob,
  EditorJobType,
} from '../types/ugc';

interface VideoEditorViewProps {
  brandKits: EditorBrandKit[];
  jobs: EditorJob[];
  activeSection?: 'all' | 'job' | 'brand-kit' | 'outputs';
  onCreateAd: () => void;
  onRefresh: () => Promise<void>;
  onSendToPublisher: (videoUrl: string, thumbUrl: string | undefined, title: string) => void;
}

interface CaptionPresetMeta {
  id: CaptionPresetId;
  label: string;
  tagline: string;
  sample: string;
}

interface EditingStyleMeta {
  id: string;
  label: string;
  tagline: string;
  thumbUrl?: string;
  videoUrl?: string;
  badge?: string;
}

const EDITING_STYLE_PRESETS: EditingStyleMeta[] = [
  {
    id: '06-collage',
    label: 'Old Newspaper Collage',
    tagline: 'Halftone newsprint, torn paper cutouts & editorial stamps',
    thumbUrl: '/mg-styles/06-collage.jpg',
    videoUrl: '/mg-styles/06-collage.mp4',
  },
  {
    id: '05-cel-boil',
    label: 'Scratch / Cel Boil',
    tagline: '12-fps hand-drawn doodle boil & organic scratch jitter',
    thumbUrl: '/mg-styles/05-cel-boil.jpg',
    videoUrl: '/mg-styles/05-cel-boil.mp4',
  },
  {
    id: '02-line-art',
    label: 'Line Art / Nib Scratch',
    tagline: 'Dry-ink nib scratch & pen-on-paper motion strokes',
    thumbUrl: '/mg-styles/02-line-art.jpg',
    videoUrl: '/mg-styles/02-line-art.mp4',
  },
  {
    id: '19-paperclip',
    label: 'Paperclip Cutout',
    tagline: 'Tactile layered paper cutouts & fold-reveal transitions',
    thumbUrl: '/mg-styles/19-paperclip.jpg',
    videoUrl: '/mg-styles/19-paperclip.mp4',
  },
  {
    id: '01-flat-vector',
    label: 'Flat Vector',
    tagline: 'Crisp geometric shapes & clean explainer motion',
    thumbUrl: '/mg-styles/01-flat-vector.jpg',
    videoUrl: '/mg-styles/01-flat-vector.mp4',
  },
  {
    id: '03-isometric',
    label: 'Isometric',
    tagline: '2.5D angled architectural & SaaS diagram motion',
    thumbUrl: '/mg-styles/03-isometric.jpg',
    videoUrl: '/mg-styles/03-isometric.mp4',
  },
  {
    id: '04-3d-render',
    label: '3D Render',
    tagline: 'Depth-lit 3D motion graphics & camera sweeps',
    thumbUrl: '/mg-styles/04-3d-render.jpg',
    videoUrl: '/mg-styles/04-3d-render.mp4',
  },
  {
    id: '07-liquid',
    label: 'Liquid Motion',
    tagline: 'Fluid metaball transitions & organic ink bleeds',
    thumbUrl: '/mg-styles/07-liquid.jpg',
    videoUrl: '/mg-styles/07-liquid.mp4',
  },
  {
    id: '08-morph',
    label: 'Shape Morph',
    tagline: 'Seamless icon-to-icon elastic morph cuts',
    thumbUrl: '/mg-styles/08-morph.jpg',
    videoUrl: '/mg-styles/08-morph.mp4',
  },
  {
    id: '09-bauhaus',
    label: 'Bauhaus Grid',
    tagline: 'Bold primary typography & modernist grid blocks',
    thumbUrl: '/mg-styles/09-bauhaus.jpg',
    videoUrl: '/mg-styles/09-bauhaus.mp4',
  },
  {
    id: '10-synthwave',
    label: 'Synthwave',
    tagline: 'Retro neon grid horizon & chromatic glow',
    thumbUrl: '/mg-styles/10-synthwave.jpg',
    videoUrl: '/mg-styles/10-synthwave.mp4',
  },
  {
    id: '12-aurora-glass',
    label: 'Aurora Glass',
    tagline: 'Frosted glassmorphism cards & ambient gradients',
    thumbUrl: '/mg-styles/12-aurora-glass.jpg',
    videoUrl: '/mg-styles/12-aurora-glass.mp4',
  },
  {
    id: '18-hanazi',
    label: 'Hanazi Editorial',
    tagline: 'High-contrast magazine typography & rhythmic cuts',
    thumbUrl: '/mg-styles/18-hanazi.jpg',
    videoUrl: '/mg-styles/18-hanazi.mp4',
  },
  {
    id: '20-pixel',
    label: 'Pixel Retro',
    tagline: 'Crisp 8-bit dither & arcade sprite transitions',
    thumbUrl: '/mg-styles/20-pixel.jpg',
    videoUrl: '/mg-styles/20-pixel.mp4',
  },
  {
    id: '22-hud',
    label: 'HUD / Tactical',
    tagline: 'Telemetry reticles, data callouts & scanlines',
    thumbUrl: '/mg-styles/22-hud.jpg',
    videoUrl: '/mg-styles/22-hud.mp4',
  },
  {
    id: 'canvas-9x16',
    label: 'Canvas Talking Edit (9:16)',
    tagline: 'Vertical retention cut, zooms & dynamic framing',
    thumbUrl: '/nextphase-samples/25-canvas-example-short-format-9x16.jpg',
    videoUrl: '/nextphase-samples/25-canvas-example-short-format-9x16.mp4',
  },
  {
    id: 'canvas-16x9',
    label: 'Canvas Talking Edit (16:9)',
    tagline: 'Widescreen YouTube retention edit & motion graphics',
    thumbUrl: '/nextphase-samples/25-canvas-example-long-format-16x9.jpg',
    videoUrl: '/nextphase-samples/25-canvas-example-long-format-16x9.mp4',
  },
  {
    id: 'motion-carousels',
    label: 'Motion Carousels (4-Pack)',
    tagline: 'Animated carousel-to-video edits with beat-synced SFX',
    thumbUrl: '/nextphase-samples/15-motion-carousels-carousel-kit-preview-all-4-types.jpg',
    videoUrl: '/nextphase-samples/15-motion-carousels-carousel-kit-preview-all-4-types.mp4',
  },
  {
    id: 'cobalt-screenshare',
    label: 'Cobalt Screenshare',
    tagline: 'Clean grid + laptop/app screenshare top + speaker bottom',
    badge: 'SCREENSHARE',
  },
  {
    id: 'skylight-podcast',
    label: 'Skylight Podcast Edit',
    tagline: 'Podcast-to-9:16 highlight clip with clean speaker framing',
    badge: 'PODCAST 9:16',
  },
  {
    id: 'graphite-grey-card',
    label: 'Graphite Grey-Card Reels',
    tagline: 'Viral After Effects grey-card talking-head + growing captions',
    badge: 'GREY CARD',
  },
  {
    id: 'eclipse-posters',
    label: 'Eclipse Moving Posters',
    tagline: 'Real-color speaker + black/white/red moving poster cuts',
    badge: 'RED / B&W',
  },
  {
    id: 'lightbox-chin',
    label: 'Lightbox Chin Captions',
    tagline: 'Clean 9:16 talking edit with two-word chin-locked captions',
    badge: '2-WORD CHIN',
  },
  {
    id: 'amethyst-posters',
    label: 'Amethyst Motion Posters',
    tagline: 'Lavender editorial poster per line synced to voiceover',
    badge: 'POSTER EDIT',
  },
  {
    id: 'cortex-head-open',
    label: 'Cortex Head-Open',
    tagline: 'Visual head-open cutaway reveals synced to key claims',
    badge: 'CORTEX CUT',
  },
  {
    id: 'papercut-rythm',
    label: 'Papercut Rhythm Edit',
    tagline: 'Beat-matched music drops, B-roll pacing & paper transitions',
    badge: 'PAPERCUT',
  },
  {
    id: 'editor-v1-cut',
    label: 'Editor V1 (Classic Retention)',
    tagline: 'Silence-stripped talking head + kinetic callout cards',
    badge: 'EDITOR V1',
  },
  {
    id: 'editor-v2-montage',
    label: 'Editor V2 (12.5/s Montage)',
    tagline: 'Rapid 12.5 img/s picture-montage hook + solarized callbacks',
    badge: '12.5 IMG/S',
  },
  {
    id: 'editor-v3-silhouette',
    label: 'Editor V3 (Backlit Silhouette)',
    tagline: 'Cinematic backlit side-profile silhouette on color backdrop',
    badge: 'SILHOUETTE',
  },
  {
    id: 'gym-edit',
    label: 'Gym Edit (Beat-Synced)',
    tagline: 'Cut-out lifter + huge red word, B&W flicker, white flash, teal grade, cuts on the beat',
    thumbUrl: '/nextphase-samples/gym-edit-preview.jpg',
    videoUrl: '/nextphase-samples/gym-edit-preview.mp4',
  },
];

const FONT_OPTIONS = [
  'Plus Jakarta Sans',
  'Inter',
  'DM Sans',
  'Montserrat',
  'Custom...',
] as const;

const CAPTION_PRESETS: CaptionPresetMeta[] = [
  {
    id: 'hormozi-bounce',
    label: 'Hormozi Bounce',
    tagline: 'Heavy punch-in word pop',
    sample: 'STOP SCROLLING',
  },
  {
    id: 'clean-pill',
    label: 'Clean Pill',
    tagline: 'Rounded badge backdrop',
    sample: 'Step 1: Hook fast',
  },
  {
    id: 'highlighter-sweep',
    label: 'Highlighter Sweep',
    tagline: 'Marker sweep on keywords',
    sample: '3x retention boost',
  },
  {
    id: 'minimal-podcast',
    label: 'Minimal Podcast',
    tagline: 'Crisp studio subtitle',
    sample: 'Here is what changed...',
  },
  {
    id: 'cinematic-blur',
    label: 'Cinematic Blur',
    tagline: 'Frosted glass lower-third',
    sample: 'The real reason why',
  },
  {
    id: 'karaoke-fill',
    label: 'Karaoke Fill',
    tagline: 'Syllable-locked color fill',
    sample: 'Watch till the end',
  },
  {
    id: 'neon-glow',
    label: 'Neon Glow',
    tagline: 'High-contrast edge bloom',
    sample: '$0 AI TOKEN SPEND',
  },
  {
    id: 'typewriter-docu',
    label: 'Typewriter Docu',
    tagline: 'Monospace investigative',
    sample: 'CASE FILE #042',
  },
  {
    id: 'spotlight-stage',
    label: 'Spotlight Stage',
    tagline: 'Dimmed active word focus',
    sample: 'Focus on THIS frame',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Serif',
    tagline: 'Magazine luxury contrast',
    sample: 'Quietly iconic.',
  },
];

const PIPELINE_STEPS: Array<{ key: EditorJob['status']; label: string }> = [
  { key: 'QUEUED', label: 'Queued' },
  { key: 'SILENCE_STRIP', label: 'Silence Strip' },
  { key: 'QWEN4_DIRECT', label: 'Qwen 4 Direct' },
  { key: 'RENDERING', label: 'Rendering' },
  { key: 'READY', label: 'Ready' },
];

function getStepIndex(status: EditorJob['status']): number {
  const idx = PIPELINE_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function getPresetPreviewStyle(
  presetId: CaptionPresetId,
  primaryHex: string,
  accentHex: string,
  fontFamily: string
): React.CSSProperties {
  const base: React.CSSProperties = { fontFamily };
  switch (presetId) {
    case 'hormozi-bounce':
      return {
        ...base,
        color: accentHex,
        fontWeight: 900,
        textTransform: 'uppercase',
        textShadow: '0 2px 0 #000, 0 4px 12px rgba(0,0,0,0.8)',
      };
    case 'clean-pill':
      return {
        ...base,
        backgroundColor: primaryHex,
        color: '#090B0A',
        fontWeight: 700,
        padding: '2px 10px',
        borderRadius: '9999px',
      };
    case 'highlighter-sweep':
      return {
        ...base,
        backgroundColor: accentHex,
        color: '#090B0A',
        fontWeight: 800,
        padding: '1px 6px',
        borderRadius: '4px',
      };
    case 'minimal-podcast':
      return {
        ...base,
        color: primaryHex,
        fontWeight: 500,
        letterSpacing: '0.01em',
      };
    case 'cinematic-blur':
      return {
        ...base,
        color: primaryHex,
        backgroundColor: 'rgba(255,255,255,0.12)',
        backdropFilter: 'blur(6px)',
        padding: '3px 10px',
        borderRadius: '8px',
        fontWeight: 600,
      };
    case 'karaoke-fill':
      return {
        ...base,
        backgroundImage: `linear-gradient(90deg, ${accentHex} 60%, ${primaryHex} 60%)`,
        WebkitBackgroundClip: 'text',
        color: 'transparent',
        fontWeight: 800,
      };
    case 'neon-glow':
      return {
        ...base,
        color: accentHex,
        fontWeight: 800,
        textShadow: `0 0 10px ${accentHex}, 0 0 20px ${accentHex}`,
      };
    case 'typewriter-docu':
      return {
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        color: primaryHex,
        backgroundColor: 'rgba(0,0,0,0.75)',
        padding: '2px 8px',
        borderLeft: `2px solid ${accentHex}`,
        fontSize: '11px',
      };
    case 'spotlight-stage':
      return {
        ...base,
        color: accentHex,
        fontWeight: 800,
        letterSpacing: '0.02em',
      };
    case 'editorial-serif':
      return {
        fontFamily: 'Georgia, Cambria, Times New Roman, serif',
        color: primaryHex,
        fontStyle: 'italic',
        fontWeight: 600,
      };
  }
}

export function VideoEditorView({
  brandKits,
  jobs,
  activeSection = 'all',
  onCreateAd,
  onRefresh,
  onSendToPublisher,
}: VideoEditorViewProps) {
  // Brand Kit state
  const [selectedBrandKitId, setSelectedBrandKitId] = useState<string>(
    brandKits[0]?.id ?? 'new'
  );
  const [kitName, setKitName] = useState('Default Creator Kit');
  const [primaryHex, setPrimaryHex] = useState('#F4F3ED');
  const [accentHex, setAccentHex] = useState('#DFFF00');
  const [fontSelection, setFontSelection] = useState<string>('Plus Jakarta Sans');
  const [customFont, setCustomFont] = useState('');
  const [captionPreset, setCaptionPreset] = useState<CaptionPresetId>('hormozi-bounce');
  const [editingStyle, setEditingStyle] = useState<string>('06-collage');
  const [captionPosition, setCaptionPosition] = useState<CaptionPosition>('bottom');
  const [headshotUrl, setHeadshotUrl] = useState('');
  const [savingKit, setSavingKit] = useState(false);
  const [kitNotice, setKitNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Job Launcher state
  const [jobType, setJobType] = useState<EditorJobType>('LONG_TO_SHORTS');
  const [sampleSpec, setSampleSpec] = useState<SamplePreviewSpec | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceR2Key, setSourceR2Key] = useState('');
  const [clipCount, setClipCount] = useState<number>(3);
  const [submittingJob, setSubmittingJob] = useState(false);
  const [jobNotice, setJobNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const resolvedFontFamily = useMemo(
    () => (fontSelection === 'Custom...' ? customFont.trim() || 'Plus Jakarta Sans' : fontSelection),
    [fontSelection, customFont]
  );

  // Sync brand kit form when selecting an existing kit
  useEffect(() => {
    if (selectedBrandKitId === 'new') return;
    const kit = brandKits.find((k) => k.id === selectedBrandKitId);
    if (!kit) return;
    setKitName(kit.name);
    setPrimaryHex(kit.primaryHex);
    setAccentHex(kit.accentHex);
    const isBuiltInFont = FONT_OPTIONS.slice(0, -1).includes(
      kit.fontFamily as (typeof FONT_OPTIONS)[number]
    );
    if (isBuiltInFont) {
      setFontSelection(kit.fontFamily);
      setCustomFont('');
    } else {
      setFontSelection('Custom...');
      setCustomFont(kit.fontFamily);
    }
    setCaptionPreset(kit.captionPreset);
    setCaptionPosition(kit.captionPosition);
    setHeadshotUrl(kit.headshotUrl ?? '');
  }, [selectedBrandKitId, brandKits]);

  // Auto-select first brand kit if one arrives after initial render
  useEffect(() => {
    if (selectedBrandKitId === 'new' && brandKits.length > 0 && kitName === 'Default Creator Kit') {
      setSelectedBrandKitId(brandKits[0].id);
    }
  }, [brandKits, selectedBrandKitId, kitName]);

  async function handleSaveBrandKit(e: React.FormEvent) {
    e.preventDefault();
    if (!kitName.trim()) {
      setKitNotice({ ok: false, text: 'Enter a Brand Kit name first.' });
      return;
    }
    setSavingKit(true);
    setKitNotice(null);
    try {
      const res = await apiRequest<{ item?: EditorBrandKit }>('/api/editor/brand-kits', {
        method: 'POST',
        body: JSON.stringify({
          name: kitName.trim(),
          primaryHex,
          accentHex,
          fontFamily: resolvedFontFamily,
          captionPreset,
          captionPosition,
          headshotUrl: headshotUrl.trim() || undefined,
        }),
      });
      await onRefresh();
      if (res.item?.id) {
        setSelectedBrandKitId(res.item.id);
      }
      setKitNotice({ ok: true, text: `Saved "${kitName.trim()}" brand kit.` });
    } catch (err) {
      setKitNotice({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed to save brand kit.',
      });
    } finally {
      setSavingKit(false);
    }
  }

  async function handleLaunchJob(e: React.FormEvent) {
    e.preventDefault();
    if (!sourceUrl.trim() && !sourceR2Key.trim()) {
      setJobNotice({
        ok: false,
        text: 'Paste a YouTube URL or an R2 object key to start.',
      });
      return;
    }
    setSubmittingJob(true);
    setJobNotice(null);
    try {
      await apiRequest('/api/editor/jobs', {
        method: 'POST',
        body: JSON.stringify({
          jobType,
          sourceUrl: sourceUrl.trim() || undefined,
          sourceR2Key: sourceR2Key.trim() || undefined,
          brandKitId: selectedBrandKitId === 'new' ? brandKits[0]?.id || 'default' : selectedBrandKitId,
          captionPreset,
          captionPosition,
          clipCount: jobType === 'LONG_TO_SHORTS' ? clipCount : 1,
        }),
      });
      setSourceUrl('');
      setSourceR2Key('');
      await onRefresh();
      setJobNotice({
        ok: true,
        text: 'Job queued! Auto-Editor + Qwen 4 + 3x Thumbnail pipeline started.',
      });
    } catch (err) {
      setJobNotice({
        ok: false,
        text: err instanceof Error ? err.message : 'Failed to queue editor job.',
      });
    } finally {
      setSubmittingJob(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#DFFF00]">
            <Clapperboard className="h-3.5 w-3.5" />
            Mode B • &lt;$10/mo CPU VPS + R2 • $0 AI Token Spend
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F3ED] sm:text-3xl">
            Full-Stack Video Editor
          </h1>
          <button type="button" onClick={onCreateAd}
            className="my-2 rounded-xl bg-[#DFFF00] px-4 py-2 text-sm font-semibold text-black hover:bg-white">
            Create an ad · Styles &amp; timeline →
          </button>
          <p className="mt-1 text-sm text-[#949C97]">
            Auto-Editor silence stripping, Qwen 4 viral clip direction, kinetic captions, and 3x zero-cost A/B thumbnails.
          </p>
        </div>
      </div>

      {/* Section 1: Pre-Edit Brand & Style Configurator */}
      {(activeSection === 'all' || activeSection === 'brand-kit') && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#101311] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFFF00]/10 text-[#DFFF00]">
              <Palette className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#F4F3ED]">
                Pre-Edit Brand &amp; Style Configurator
              </h2>
              <p className="text-xs text-[#949C97]">
                Lock colors, typography, headshot, and caption preset before rendering.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedBrandKitId}
              onChange={(e) => setSelectedBrandKitId(e.target.value)}
              className="rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
              aria-label="Select Brand Kit"
            >
              <option value="new">+ New Brand Kit</option>
              {brandKits.map((kit) => (
                <option key={kit.id} value={kit.id}>
                  {kit.name} ({kit.captionPreset})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setSelectedBrandKitId('new');
                setKitName('');
                setHeadshotUrl('');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#151917] px-3 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/20"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveBrandKit} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Kit Name */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Brand Kit Name</span>
              <input
                type="text"
                value={kitName}
                onChange={(e) => setKitName(e.target.value)}
                placeholder="e.g. Lagos Tech Daily"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
            </label>

            {/* Primary Hex */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Primary Color</span>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-1.5">
                <input
                  type="color"
                  value={primaryHex}
                  onChange={(e) => setPrimaryHex(e.target.value)}
                  className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={primaryHex}
                  onChange={(e) => setPrimaryHex(e.target.value)}
                  className="w-full bg-transparent font-mono text-xs text-[#F4F3ED] focus:outline-none"
                />
              </div>
            </label>

            {/* Accent Hex */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Accent Color</span>
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-2.5 py-1.5">
                <input
                  type="color"
                  value={accentHex}
                  onChange={(e) => setAccentHex(e.target.value)}
                  className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={accentHex}
                  onChange={(e) => setAccentHex(e.target.value)}
                  className="w-full bg-transparent font-mono text-xs text-[#F4F3ED] focus:outline-none"
                />
              </div>
            </label>

            {/* Caption Position */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">Caption Position</span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.1] bg-[#0B0D0C] p-1">
                {(['top', 'middle', 'bottom'] as CaptionPosition[]).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setCaptionPosition(pos)}
                    className={`rounded-lg py-1.5 text-xs font-medium capitalize transition-colors ${
                      captionPosition === pos
                        ? 'bg-[#DFFF00] text-[#090B0A] font-semibold'
                        : 'text-[#949C97] hover:text-[#F4F3ED]'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Font Family */}
            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                <Type className="h-3.5 w-3.5" />
                Font Family
              </span>
              <div className="flex gap-2">
                <select
                  value={fontSelection}
                  onChange={(e) => setFontSelection(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
                {fontSelection === 'Custom...' && (
                  <input
                    type="text"
                    value={customFont}
                    onChange={(e) => setCustomFont(e.target.value)}
                    placeholder="e.g. Bebas Neue"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Headshot URL */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">
                Creator Headshot URL (for Thumbnail Compositor)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={headshotUrl}
                  onChange={(e) => setHeadshotUrl(e.target.value)}
                  placeholder="https://r2.yourdomain.com/headshots/creator.png"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
                />
                {headshotUrl && (
                  <img
                    src={headshotUrl}
                    alt="Headshot preview"
                    className="h-9 w-9 shrink-0 rounded-lg border border-white/[0.12] object-cover"
                  />
                )}
              </div>
            </label>
          </div>

          {/* 10 Curated Caption Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#949C97]">
                10 Curated Caption Presets (live styled preview)
              </span>
              <span className="font-mono text-[11px] text-[#DFFF00]">{captionPreset}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {CAPTION_PRESETS.map((preset) => {
                const active = captionPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCaptionPreset(preset.id)}
                    className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#DFFF00] bg-[#DFFF00]/[0.07]'
                        : 'border-white/[0.08] bg-[#0B0D0C] hover:border-white/20'
                    }`}
                  >
                    <div className="flex h-12 w-full items-center justify-center rounded-lg bg-[#151917] px-2 overflow-hidden">
                      <span
                        className="truncate text-xs"
                        style={getPresetPreviewStyle(
                          preset.id,
                          primaryHex,
                          accentHex,
                          resolvedFontFamily
                        )}
                      >
                        {preset.sample}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#F4F3ED]">
                          {preset.label}
                        </div>
                        <div className="truncate text-[11px] text-[#949C97]">
                          {preset.tagline}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCaptionPreset(preset.id);
                            setSampleSpec({
                              kind: 'caption-preset',
                              id: preset.id,
                              title: preset.label,
                              subtitle: preset.tagline,
                              category: 'Caption Preset',
                              aspect: '9:16',
                              captionPresetId: preset.id,
                              primaryHex,
                              accentHex,
                              fontFamily: resolvedFontFamily,
                            });
                          }}
                          title={`Play ${preset.label} sample`}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151917] px-1.5 py-0.5 text-[10px] font-semibold text-[#DFFF00] hover:border-[#DFFF00]/60"
                        >
                          <Play className="h-2.5 w-2.5 fill-current" />
                          Sample
                        </button>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#DFFF00]" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 15 Motion & Editing Styles (Old Newspaper, Scratch, Collage, Vector) */}
          <div className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#949C97]">
                {EDITING_STYLE_PRESETS.length} Editing Styles &amp; Templates (Newspaper, Scratch, Collage &amp; Retention)
              </span>
              <span className="font-mono text-[11px] text-[#DFFF00]">{editingStyle}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {EDITING_STYLE_PRESETS.map((style) => {
                const active = editingStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setEditingStyle(style.id)}
                    className={`group flex flex-col justify-between rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? 'border-[#DFFF00] bg-[#DFFF00]/[0.07]'
                        : 'border-white/[0.08] bg-[#0B0D0C] hover:border-white/20'
                    }`}
                  >
                    <div className="relative h-20 w-full overflow-hidden rounded-lg bg-[#151917]">
                      {style.thumbUrl ? (
                        <img
                          src={style.thumbUrl}
                          alt={style.label}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : style.id === 'amethyst-posters' ? (
                        <div className="relative flex h-full w-full items-end justify-center gap-1 overflow-hidden bg-gradient-to-br from-[#EDE9FE] via-[#C4B5FD] to-[#7C3AED] p-2">
                          <div className="h-11 w-7 -rotate-6 rounded border border-black/20 bg-white/90 shadow" />
                          <div className="h-12 w-8 rounded border border-black/20 bg-[#6D28D9] shadow-md" />
                          <div className="h-11 w-7 rotate-6 rounded border border-black/20 bg-white/90 shadow" />
                        </div>
                      ) : style.id === 'eclipse-posters' ? (
                        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#09090B]">
                          <div className="h-8 w-8 rounded-full bg-zinc-300/90" />
                          <div className="mt-1 h-4 w-12 rounded-t-full bg-zinc-800" />
                          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500" />
                          <span className="absolute bottom-1.5 font-mono text-[9px] font-bold tracking-wider text-white/90">
                            because when
                          </span>
                        </div>
                      ) : style.id === 'cobalt-screenshare' ? (
                        <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#F4F4F5] p-1.5">
                          <div className="h-9 w-16 rounded border border-zinc-400 bg-zinc-900 p-1 shadow-sm">
                            <div className="h-1.5 w-8 rounded bg-blue-500" />
                            <div className="mt-1 h-1 w-10 rounded bg-zinc-600" />
                          </div>
                          <div className="h-6 w-12 rounded-t-lg bg-zinc-800" />
                        </div>
                      ) : style.id === 'cortex-head-open' ? (
                        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#E5E7EB]">
                          <div className="relative mt-4 h-10 w-10 rounded-full bg-zinc-800">
                            <div className="absolute -left-5 -top-4 h-5 w-7 -rotate-6 rounded border border-zinc-400 bg-white shadow" />
                            <div className="absolute -right-5 -top-4 h-5 w-7 rotate-6 rounded border border-zinc-400 bg-white shadow" />
                            <div className="absolute -top-6 left-1 h-5 w-8 rounded border border-red-400 bg-white shadow" />
                          </div>
                          <span className="absolute bottom-1 rounded bg-black/80 px-1.5 text-[8px] font-bold text-[#4ADE80]">
                            captions, the car
                          </span>
                        </div>
                      ) : style.id === 'graphite-grey-card' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#27272A] p-2">
                          <div className="h-8 w-8 rounded-full bg-zinc-500" />
                          <span className="mt-1.5 rounded bg-white px-2 py-0.5 text-[9px] font-black text-black">
                            GREY CARD
                          </span>
                        </div>
                      ) : style.id === 'editor-v3-silhouette' ? (
                        <div className="flex h-full w-full items-end justify-center bg-gradient-to-tr from-[#0F172A] via-[#1E3A8A] to-[#F59E0B]/40">
                          <div className="h-12 w-10 rounded-t-full bg-black/95 shadow-[0_0_16px_rgba(251,191,36,0.5)]" />
                        </div>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191F1C] to-[#0B0D0C] px-2 text-center">
                          <span className="rounded bg-[#DFFF00]/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#DFFF00]">
                            {style.badge || 'TEMPLATE'}
                          </span>
                          <span className="mt-1 truncate text-[10px] font-medium text-[#949C97]">
                            {style.label}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#F4F3ED]">
                          {style.label}
                        </div>
                        <div className="truncate text-[10px] text-[#949C97]">
                          {style.tagline}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingStyle(style.id);
                            setSampleSpec({
                              kind: 'editing-style',
                              id: style.id,
                              title: style.label,
                              subtitle: style.tagline,
                              category: 'Editing Style',
                              aspect: style.videoUrl ? '16:9' : '9:16',
                              visualStyleId: style.id,
                              videoUrl: style.videoUrl,
                              posterUrl: style.thumbUrl,
                            });
                          }}
                          title={`Play ${style.label} sample video`}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151917] px-1.5 py-0.5 text-[10px] font-semibold text-[#DFFF00] hover:border-[#DFFF00]/60"
                        >
                          <Play className="h-2.5 w-2.5 fill-current" />
                          Sample
                        </button>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#DFFF00]" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {kitNotice ? (
              <span
                className={`text-xs ${
                  kitNotice.ok ? 'text-[#DFFF00]' : 'text-red-400'
                }`}
              >
                {kitNotice.text}
              </span>
            ) : (
              <span className="text-xs text-[#949C97]">
                Saved kits sync to D1/KV and apply to all future Qwen 4 renders.
              </span>
            )}
            <button
              type="submit"
              disabled={savingKit}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#151917] px-4 py-2 text-xs font-semibold text-[#F4F3ED] hover:border-[#DFFF00]/50 hover:text-[#DFFF00] disabled:opacity-50 transition-colors"
            >
              {savingKit ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Save Brand Kit
            </button>
          </div>
        </form>
      </section>
      )}

      {/* Section 2: Job Launcher */}
      {editingStyle !== 'gym-edit' && (activeSection === 'all' || activeSection === 'job') && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#101311] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFFF00]/10 text-[#DFFF00]">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#F4F3ED]">
              Zero-Cost Qwen 4 Job Launcher
            </h2>
            <p className="text-xs text-[#949C97]">
              Choose Long-to-Shorts viral clipping or Full YouTube Edit, then launch on your CPU VPS.
            </p>
          </div>
        </div>

        <form onSubmit={handleLaunchJob} className="space-y-5">
          {/* Job Type Toggle */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setJobType('LONG_TO_SHORTS')}
              className={`rounded-xl border p-4 text-left transition-all ${
                jobType === 'LONG_TO_SHORTS'
                  ? 'border-[#DFFF00] bg-[#DFFF00]/[0.08]'
                  : 'border-white/[0.08] bg-[#0B0D0C] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F3ED]">
                  <Layers className="h-4 w-4 text-[#DFFF00]" />
                  LONG_TO_SHORTS
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSampleSpec({
                        kind: 'editing-pattern',
                        id: 'LONG_TO_SHORTS',
                        title: 'Long-to-Shorts (9:16 Face-Track)',
                        subtitle:
                          'AI highlight detection, dynamic 9:16 speaker face-tracking, and kinetic captions.',
                        category: 'Editing Pattern',
                        aspect: '9:16',
                        editingPattern: 'LONG_TO_SHORTS',
                        captionPresetId: captionPreset,
                        primaryHex,
                        accentHex,
                        fontFamily: resolvedFontFamily,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151917] px-2 py-0.5 text-[10px] font-semibold text-[#DFFF00] hover:border-[#DFFF00]/60"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    Play Sample
                  </button>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#949C97]">
                    9:16 Face-Track
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[#949C97]">
                YouTube URL or raw video → Qwen 4 viral hook detection + 9:16 face-tracked reframe.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setJobType('FULL_YOUTUBE_EDIT')}
              className={`rounded-xl border p-4 text-left transition-all ${
                jobType === 'FULL_YOUTUBE_EDIT'
                  ? 'border-[#DFFF00] bg-[#DFFF00]/[0.08]'
                  : 'border-white/[0.08] bg-[#0B0D0C] hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#F4F3ED]">
                  <Youtube className="h-4 w-4 text-[#DFFF00]" />
                  FULL_YOUTUBE_EDIT
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSampleSpec({
                        kind: 'editing-pattern',
                        id: 'FULL_YOUTUBE_EDIT',
                        title: 'Full YouTube Edit (16:9 Retention)',
                        subtitle:
                          'Auto-Editor silence stripping, punch-in zooms, B-roll cutaways, and motion graphics.',
                        category: 'Editing Pattern',
                        aspect: '16:9',
                        editingPattern: 'FULL_YOUTUBE_EDIT',
                        captionPresetId: captionPreset,
                        primaryHex,
                        accentHex,
                        fontFamily: resolvedFontFamily,
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151917] px-2 py-0.5 text-[10px] font-semibold text-[#DFFF00] hover:border-[#DFFF00]/60"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    Play Sample
                  </button>
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#949C97]">
                    16:9 Retention
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[#949C97]">
                Auto-Editor silence strip + Qwen 4 B-roll/zoom/SFX cues + Remotion/FFmpeg render.
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* YouTube URL */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">YouTube / Video URL</span>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2.5 text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
            </label>

            {/* R2 Key */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#949C97]">
                Or R2 Object Key
              </span>
              <input
                type="text"
                value={sourceR2Key}
                onChange={(e) => setSourceR2Key(e.target.value)}
                placeholder="raw-uploads/podcast-ep12.mp4"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3 py-2.5 font-mono text-sm text-[#F4F3ED] placeholder:text-[#949C97]/50 focus:border-[#DFFF00] focus:outline-none"
              />
            </label>

            {/* Clip Count (1-10) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#949C97]">
                  {jobType === 'LONG_TO_SHORTS' ? 'Viral Clip Count (1–10)' : 'Output Timeline'}
                </span>
                {jobType === 'LONG_TO_SHORTS' && (
                  <span className="font-mono text-xs font-semibold text-[#DFFF00]">
                    {clipCount} {clipCount === 1 ? 'short' : 'shorts'}
                  </span>
                )}
              </div>
              {jobType === 'LONG_TO_SHORTS' ? (
                <div className="flex h-[42px] items-center gap-3 rounded-xl border border-white/[0.1] bg-[#0B0D0C] px-3">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={clipCount}
                    onChange={(e) => setClipCount(Number(e.target.value))}
                    className="w-full accent-[#DFFF00]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={clipCount}
                    onChange={(e) =>
                      setClipCount(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                    }
                    className="w-12 bg-transparent text-right font-mono text-sm text-[#F4F3ED] focus:outline-none"
                  />
                </div>
              ) : (
                <div className="flex h-[42px] items-center rounded-xl border border-white/[0.08] bg-[#0B0D0C] px-3 text-xs text-[#949C97]">
                  Single full-length 16:9 master edit
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {jobNotice ? (
              <span
                className={`text-xs ${
                  jobNotice.ok ? 'text-[#DFFF00]' : 'text-red-400'
                }`}
              >
                {jobNotice.text}
              </span>
            ) : (
              <span className="text-xs text-[#949C97]">
                Preset: <strong className="text-[#F4F3ED]">{captionPreset}</strong> • Position:{' '}
                <strong className="text-[#F4F3ED]">{captionPosition}</strong>
              </span>
            )}

            <button
              type="submit"
              disabled={submittingJob}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#DFFF00] px-5 py-2.5 text-sm font-semibold text-[#090B0A] hover:bg-[#d2f200] disabled:opacity-50 transition-colors"
            >
              {submittingJob ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Run $0 Qwen 4 Edit + 3x Thumbnails
            </button>
          </div>
        </form>
      </section>
      )}

      {editingStyle === 'gym-edit' && <GymEdit />}
      {/* Section 3: Jobs & Zero-Cost Thumbnail Gallery */}
      {(activeSection === 'all' || activeSection === 'outputs') && (
        <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-[#DFFF00]" />
            <h2 className="text-base font-semibold text-[#F4F3ED]">
              Editor Jobs &amp; Zero-Cost Thumbnail Gallery
            </h2>
            <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-mono text-xs text-[#949C97]">
              {jobs.length}
            </span>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#101311] p-10 text-center">
            <Clapperboard className="mx-auto h-8 w-8 text-[#949C97]/60" />
            <p className="mt-3 text-sm font-medium text-[#F4F3ED]">No editor jobs yet</p>
            <p className="mt-1 text-xs text-[#949C97]">
              Paste a YouTube link or R2 key above to run your first $0 Qwen 4 edit + 3x A/B thumbnails.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {jobs.map((job) => {
              const currentStep = getStepIndex(job.status);
              const jobTitle = job.sourceUrl || job.sourceR2Key || `Editor Job ${job.id.slice(0, 8)}`;
              const defaultThumb = job.thumbnails[0]?.r2Url;

              return (
                <article
                  key={job.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#101311] p-5 space-y-5"
                >
                  {/* Job Header */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#DFFF00]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#DFFF00]">
                          {job.jobType}
                        </span>
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-[#949C97]">
                          {job.captionPreset} • {job.captionPosition}
                        </span>
                        {job.jobType === 'LONG_TO_SHORTS' && (
                          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-[#949C97]">
                            {job.clipCount} clips
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 truncate text-sm font-semibold text-[#F4F3ED]">
                        {jobTitle}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                        job.status === 'READY'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : job.status === 'FAILED'
                            ? 'bg-red-500/15 text-red-300'
                            : 'bg-[#DFFF00]/15 text-[#DFFF00]'
                      }`}
                    >
                      {job.status !== 'READY' && job.status !== 'FAILED' && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      {job.status}
                    </span>
                  </div>

                  {/* Pipeline Stepper */}
                  {job.status === 'FAILED' ? (
                    <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <span>{job.errorLog || 'Render failed on VPS worker.'}</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-5 gap-1.5">
                      {PIPELINE_STEPS.map((step, idx) => {
                        const completed = idx < currentStep || job.status === 'READY';
                        const active = idx === currentStep && job.status !== 'READY';
                        return (
                          <div key={step.key} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                completed
                                  ? 'bg-[#DFFF00]'
                                  : active
                                    ? 'bg-[#DFFF00]/60 animate-pulse'
                                    : 'bg-white/[0.08]'
                              }`}
                            />
                            <div
                              className={`truncate text-[10px] font-medium ${
                                completed || active ? 'text-[#F4F3ED]' : 'text-[#949C97]/60'
                              }`}
                            >
                              {step.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Output Videos */}
                  {job.outputVideos.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                        <Play className="h-3.5 w-3.5 text-[#DFFF00]" />
                        Rendered Outputs ({job.outputVideos.length})
                      </div>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {job.outputVideos.map((videoUrl, idx) => (
                          <div
                            key={videoUrl}
                            className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0D0C]"
                          >
                            <video
                              src={videoUrl}
                              poster={defaultThumb}
                              controls
                              className="aspect-video w-full bg-black object-contain"
                            />
                            <div className="flex items-center justify-between gap-2 p-3">
                              <span className="truncate font-mono text-[11px] text-[#949C97]">
                                Output #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onSendToPublisher(
                                    videoUrl,
                                    defaultThumb,
                                    `${jobTitle} — Cut #${idx + 1}`
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DFFF00] px-2.5 py-1.5 text-[11px] font-semibold text-[#090B0A] hover:bg-[#d2f200] transition-colors"
                              >
                                <Send className="h-3 w-3" />
                                Send to Auto-Publisher
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3 A/B Thumbnail Variants */}
                  {job.thumbnails.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#949C97]">
                        <ImageIcon className="h-3.5 w-3.5 text-[#DFFF00]" />
                        3 A/B Thumbnail Variants (16:9 1280×720 &amp; 9:16 1080×1920)
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {job.thumbnails.map((thumb) => {
                          const targetVideo = job.outputVideos[0] || '';
                          return (
                            <div
                              key={thumb.id}
                              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0D0C]"
                            >
                              <div className="relative bg-black">
                                <img
                                  src={thumb.r2Url}
                                  alt={thumb.hookText}
                                  className="aspect-video w-full object-cover"
                                />
                                <span className="absolute right-2 top-2 rounded-md bg-black/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DFFF00]">
                                  {thumb.aspect === '16:9' ? '16:9 • 1280×720' : '9:16 • 1080×1920'}
                                </span>
                              </div>
                              <div className="space-y-2.5 p-3">
                                <p className="line-clamp-2 text-xs font-medium text-[#F4F3ED]">
                                  “{thumb.hookText}”
                                </p>
                                <button
                                  type="button"
                                  disabled={!targetVideo}
                                  onClick={() =>
                                    onSendToPublisher(targetVideo, thumb.r2Url, thumb.hookText)
                                  }
                                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#151917] px-3 py-1.5 text-[11px] font-semibold text-[#F4F3ED] hover:border-[#DFFF00] hover:text-[#DFFF00] disabled:opacity-40 transition-colors"
                                >
                                  <Send className="h-3 w-3" />
                                  Send to Auto-Publisher
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      )}

      <StyleSamplePlayer spec={sampleSpec} onClose={() => setSampleSpec(null)} />
    </div>
  );
}
