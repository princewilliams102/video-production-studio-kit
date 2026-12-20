import type {
  CameraMoveSpec,
  ContentMode,
  HookTactic,
  StudioDraft,
  VisualStyleMeta,
  VisualStyleMode,
} from '../types/ugc';

export const VISUAL_STYLE_MODES: VisualStyleMeta[] = [
  {
    id: 'photoreal-ugc',
    label: 'Photoreal UGC',
    shortLabel: 'Photoreal',
    description: 'Authentic handheld iPhone UGC look with natural window light, real skin pores, and deep focus.',
    aspectHint: '9:16 handheld smartphone',
    promptPrefix:
      'Photorealistic handheld iPhone 9:16 UGC footage, natural window light, visible skin pores, deep focus, authentic phone compression.',
    negativePrompt: 'no 3D render, no cartoon, no studio bokeh, no beauty filter, no plastic skin',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/nextphase-samples/ugc-photoreal-sample.mp4',
    samplePosterUrl: '/nextphase-samples/ugc-photoreal-sample.jpg',
  },
  {
    id: 'pixar-3d',
    label: 'Pixar 3D Animated',
    shortLabel: 'Pixar 3D',
    description: 'Stylized 3D animated character with expressive eyes, subsurface scattering, and warm cinematic rim lighting.',
    aspectHint: '9:16 stylized 3D cinema',
    promptPrefix:
      'Stylized 3D animated feature-film character (Pixar-inspired CG), soft subsurface scattering, expressive eyes, warm rim lighting, crisp stylized textures.',
    negativePrompt: 'no photorealistic grain, no webcam noise, no flat 2D lines, no uncanny valley',
    isAnimated: true,
    isRetention: false,
    sampleVideoUrl: '/nextphase-samples/28-2-viral-ai-animation-styles-example-tag-animated-movie.mp4',
    samplePosterUrl: '/nextphase-samples/28-2-viral-ai-animation-styles-example-tag-animated-movie.jpg',
  },
  {
    id: 'stick-2d-explainer',
    label: '2D Stick Explainer',
    shortLabel: '2D Stick',
    description: 'Clean minimalist 2D vector stick-figure / flat-motion explainer with bold ink strokes and kinetic callouts.',
    aspectHint: '9:16 flat 2D vector',
    promptPrefix:
      'Minimalist 2D vector stick-figure explainer animation on a clean off-white/slate canvas, bold uniform ink strokes, crisp flat-motion shapes, high-contrast visual metaphors.',
    negativePrompt: 'no 3D shading, no photorealistic skin, no camera grain, no cluttered background',
    isAnimated: true,
    isRetention: false,
    sampleVideoUrl: '/mg-styles/05-cel-boil.mp4',
    samplePosterUrl: '/mg-styles/05-cel-boil.jpg',
  },
  {
    id: 'retention-split',
    label: 'Retention Split-Screen',
    shortLabel: 'Split Screen',
    description: 'Dual-zone vertical frame: speaker face-cam paired with high-retention B-roll, demo, or before/after panel.',
    aspectHint: '9:16 dual-zone split',
    promptPrefix:
      'High-retention 9:16 vertical split-screen composition: clean top/bottom or left/right framing keeping speaker eye-line clear in Zone A while leaving dedicated visual real estate in Zone B for B-roll or before/after proof.',
    negativePrompt: 'no overlapping subjects, no cluttered edges, no hidden face',
    isAnimated: false,
    isRetention: true,
  },
  {
    id: 'retention-prompt-cards',
    label: 'Retention Prompt-Cards',
    shortLabel: 'Prompt Cards',
    description: 'Talking-head center frame with generous negative space above and beside head for floating UI prompt & result cards.',
    aspectHint: '9:16 card-safe framing',
    promptPrefix:
      'High-retention 9:16 talking-head framing with generous negative space above and beside the speaker head for floating UI prompt cards and result popups, punchy micro-expressions, crisp edge separation.',
    negativePrompt: 'no tight forehead crop, no busy wall clutter behind head, no text baked into raw video',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/style-samples/tiktok-yapper-popups.mp4',
    samplePosterUrl: '/style-samples/tiktok-yapper-popups.jpg',
  },
  {
    id: 'yapper-selfie',
    label: 'Yapper Selfie Rant',
    shortLabel: 'Yapper',
    description: 'Single-actor car/kitchen selfie rant in 8-10s chained takes with lower-third review stickers and zero music.',
    aspectHint: '9:16 handheld selfie rant',
    promptPrefix:
      'Candid 9:16 car or kitchen selfie rant, wired earphones visible, natural window light, deep focus, zero music, unscripted conversational energy.',
    negativePrompt: 'no captions baked in, no studio bokeh, no beauty filter, no background music',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/style-samples/tiktok-yapper.mp4',
    samplePosterUrl: '/style-samples/tiktok-yapper.jpg',
  },
  {
    id: 'call-in-show',
    label: 'Call-In Show',
    shortLabel: 'Call-In',
    description: '2-host podcast studio split-screen with phone-EQ caller voiceover over listening reactions.',
    aspectHint: '9:16 podcast split-screen',
    promptPrefix:
      'Podcast studio dual-host setup with warm practical LED accent, close-up and split-screen framing, non-speaking host keeps mouth closed.',
    negativePrompt: 'no TV studio label, no overlapping dialogue, no music bed',
    isAnimated: false,
    isRetention: true,
  },
  {
    id: 'whiteboard',
    label: 'Talking / Animated Whiteboard',
    shortLabel: 'Whiteboard',
    description: 'Presenter at perpendicular flat-on whiteboard or grid canvas drawing stacked headline + icon beats.',
    aspectHint: '9:16 perpendicular whiteboard',
    promptPrefix:
      'Presenter standing beside a clean flat-on whiteboard, camera perpendicular to avoid keystoning, eyes shifting between board strokes and lens.',
    negativePrompt: 'no pre-filled future beats, no distorted text, no background music',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/mg-styles/02-line-art.mp4',
    samplePosterUrl: '/mg-styles/02-line-art.jpg',
  },
  {
    id: 'breakdown-tierlist',
    label: 'Breakdown / Tier-List Reel',
    shortLabel: 'Tier-List',
    description: 'Live presenter pane paired with HTML/Remotion S-F tier list or 5-point grid board.',
    aspectHint: '9:16 presenter + board split',
    promptPrefix:
      'Warm podcast-style presenter framed cleanly in upper/side pane leaving lower/opposite zone clear for animated tier-list or grid breakdown.',
    negativePrompt: 'no tight head crop, no baked-in UI panels, no overlapping overlays',
    isAnimated: false,
    isRetention: true,
  },
  {
    id: 'reaction-hook',
    label: 'Reaction Hook (2-4s)',
    shortLabel: 'Reaction',
    description: 'No-product 2-4s reaction opening spliced straight into Media Bin B-roll or demo.',
    aspectHint: '9:16 2-4s reaction opener',
    promptPrefix:
      '2-4 second candid reaction shot: mid-action -> pause/double blink -> skeptical/amused take -> cut before reveal. Never show product in hook.',
    negativePrompt: 'no product visible in hook, no store signage, no exaggerated shock',
    isAnimated: false,
    isRetention: true,
  },
  {
    id: 'ad-clone',
    label: 'Ad Clone (Creator Swap)',
    shortLabel: 'Ad Clone',
    description: 'Swap creator & product onto an owned winning ad pacing while preserving camera & setting.',
    aspectHint: '9:16 creator swap',
    promptPrefix:
      'Full-frame creator and product swap matching source camera rhythm and setting, clean surfaces behind any previous captions.',
    negativePrompt: 'no leftover source logos, no smeared label',
    isAnimated: false,
    isRetention: false,
  },
  {
    id: 'zelva-docu',
    label: 'Zelva Documentary',
    shortLabel: 'Zelva',
    description: 'High-retention historical thriller pacing with archival overlays and tense narrative beats.',
    aspectHint: '9:16 documentary thriller',
    promptPrefix:
      'High-retention 9:16 documentary thriller visual style, dramatic archival framing, moody chiaroscuro lighting, crisp focal depth.',
    negativePrompt: 'no flat sitcom lighting, no cartoonish exaggeration',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/39-zelva-style-zelva-style-preview-petrov-1983.mp4',
    samplePosterUrl: '/nextphase-samples/39-zelva-style-zelva-style-preview-petrov-1983.jpg',
  },
  {
    id: 'sensblox-narrative',
    label: 'SensBlox Narrative',
    shortLabel: 'SensBlox',
    description: 'Atmospheric story-driven vertical video with bold stylized captions and dramatic pacing.',
    aspectHint: '9:16 atmospheric story',
    promptPrefix:
      'Atmospheric 9:16 narrative storytelling style, rich moody color grading, clean center-weighted framing for bold captions.',
    negativePrompt: 'no washed-out colors, no cluttered background text',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/40-sensblox-style-sensblox-style-preview-never-let-your-lantern-go-out.mp4',
    samplePosterUrl: '/nextphase-samples/40-sensblox-style-sensblox-style-preview-never-let-your-lantern-go-out.jpg',
  },
  {
    id: 'zackd-3d-explainer',
    label: '3D Anatomical / Scenario Explainer',
    shortLabel: '3D Explainer',
    description: 'Clean 3D scenario & anatomical breakdown style built for viral visual curiosity hooks.',
    aspectHint: '9:16 3D scenario',
    promptPrefix:
      'Clean 3D scenario explainer animation, clear anatomical/object cross-sections, dramatic rim lighting, smooth orbital camera.',
    negativePrompt: 'no photorealistic grain, no messy UI clutter',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/41-zack-d-films-style-zack-d-films-style-preview-swallowed-by-a-whale.mp4',
    samplePosterUrl: '/nextphase-samples/41-zack-d-films-style-zack-d-films-style-preview-swallowed-by-a-whale.jpg',
  },
  {
    id: 'silver-noir-3d',
    label: '3D Silver Noir Documentary',
    shortLabel: 'Silver Noir',
    description: 'Monochrome Silver Noir 3D history & business documentary style with moody rain/spotlight.',
    aspectHint: '9:16 3D silver noir',
    promptPrefix:
      'Silver Noir 3D documentary aesthetic, monochrome slate/silver palette with single warm highlight, dramatic volumetric light.',
    negativePrompt: 'no bright neon colors, no flat 2D cartoon',
    isAnimated: true,
    isRetention: false,
    sampleVideoUrl: '/nextphase-samples/26-3d-documentary-zack-d-films-preview-rockefeller.mp4',
    samplePosterUrl: '/nextphase-samples/26-3d-documentary-zack-d-films-preview-rockefeller.jpg',
  },
  {
    id: 'documentary-depth',
    label: 'Archival Documentary Depth',
    shortLabel: 'Archival Doc',
    description: 'Deep-focus 16:9 archival storytelling with layered plates and authoritative narration.',
    aspectHint: '16:9 archival doc',
    promptPrefix:
      'Deep-focus archival documentary film look, layered parallax historical plates, subtle film grain, dramatic chiaroscuro.',
    negativePrompt: 'no handheld selfie shake, no neon pop',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/nextphase-samples/24-documentary-depth-shark-film-preview-indianapolis-shark-film.mp4',
    samplePosterUrl: '/nextphase-samples/24-documentary-depth-shark-film-preview-indianapolis-shark-film.jpg',
  },
  {
    id: 'faceless-code-5',
    label: 'Faceless Story (Code-Drawn)',
    shortLabel: 'Faceless 5x',
    description: 'Narrated faceless story styles (Lamplit Ink, illustrated panels, kinetic scenes) rendered in code.',
    aspectHint: '9:16 faceless story',
    promptPrefix:
      'Hand-inked illustrated faceless storytelling frame, warm lamplit contrast, expressive silhouette staging, high-retention pacing.',
    negativePrompt: 'no webcam talking head, no studio green screen',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/20-faceless-videos-v2-5-styles-opencode-preview-all-5-styles.mp4',
    samplePosterUrl: '/nextphase-samples/20-faceless-videos-v2-5-styles-opencode-preview-all-5-styles.jpg',
  },
  {
    id: 'retro-game-16bit',
    label: 'Retro 16-Bit / PS1 Game',
    shortLabel: 'Retro Game',
    description: 'Nostalgic low-poly / 16-bit cutscene aesthetic built for viral comedy & story ads.',
    aspectHint: '9:16 retro game',
    promptPrefix:
      'Retro 1990s low-poly PS1 / 16-bit game cutscene aesthetic, crisp pixelated textures, nostalgic CRT warmth.',
    negativePrompt: 'no modern photorealistic pores, no smooth Pixar gloss',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/28-2-viral-ai-animation-styles-example-the-spaghetti-retro-game.mp4',
    samplePosterUrl: '/nextphase-samples/28-2-viral-ai-animation-styles-example-the-spaghetti-retro-game.jpg',
  },
  {
    id: 'roblox-3d-story',
    label: 'Blocky 3D Story Short',
    shortLabel: 'Blocky 3D',
    description: 'Blocky 3D animated family/story shorts with punchy comedic timing.',
    aspectHint: '9:16 blocky 3D',
    promptPrefix:
      'Blocky 3D animated character storytelling scene, bright playful lighting, expressive comedic posing, clean 9:16 framing.',
    negativePrompt: 'no photorealistic human skin, no dark horror fog',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/34-roblox-shorts-v2-in-this-town-preview-one-small-lie-30-s.mp4',
    samplePosterUrl: '/nextphase-samples/34-roblox-shorts-v2-in-this-town-preview-one-small-lie-30-s.jpg',
  },
  {
    id: 'ai-short-drama',
    label: 'AI Short Drama',
    shortLabel: 'Short Drama',
    description: 'Multi-scene cinematic short drama with emotional character continuity.',
    aspectHint: '9:16 cinema drama',
    promptPrefix:
      'Cinematic 9:16 short drama film frame, 35mm anamorphic depth, motivated practical lighting, emotional close-ups.',
    negativePrompt: 'no flat webcam lighting, no cartoon lines',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/nextphase-samples/30-ai-short-dramas-autopilot-example-the-tuner-s-waltz-made-by-the-skill.mp4',
    samplePosterUrl: '/nextphase-samples/30-ai-short-dramas-autopilot-example-the-tuner-s-waltz-made-by-the-skill.jpg',
  },
];

function resolveVisualStyle(d: StudioDraft): VisualStyleMeta {
  const mode: VisualStyleMode = d.visualStyle || 'photoreal-ugc';
  const preset = VISUAL_STYLE_MODES.find((m) => m.id === mode);
  if (preset) {
    if (d.customStylePrompt?.trim()) {
      return { ...preset, promptPrefix: d.customStylePrompt.trim() };
    }
    return preset;
  }
  return {
    id: mode,
    label: mode,
    shortLabel: mode,
    description: 'Custom user-defined visual style',
    aspectHint: '9:16 custom',
    promptPrefix: d.customStylePrompt?.trim() || `${mode} visual style, clean framing, natural motion.`,
    negativePrompt: 'no unwanted artifacts, no baked-in text overlays',
    isAnimated: mode.toLowerCase().includes('anim') || mode.toLowerCase().includes('3d') || mode.toLowerCase().includes('cartoon'),
    isRetention: true,
  };
}

function resolveContentMode(d: StudioDraft): ContentMode {
  return d.contentMode || 'branded-ad';
}

export const CAMERA_MOVES: CameraMoveSpec[] = [
  {
    tag: '/handheld',
    name: 'Handheld',
    intent: 'Candid UGC feel',
    cameraLine:
      'CAMERA: subtle HANDHELD. Tiny natural sway at eye level, fixed lens, no shake, no zoom, the subject stays sharp and centred. Background stays solid and rigid.',
    needsStartEndFrames: false,
  },
  {
    tag: '/push-in',
    name: 'Push-in (Dolly in)',
    intent: 'Focus, intimacy',
    cameraLine:
      'CAMERA: a slow DOLLY-IN toward the subject face. Eye level, fixed lens, steady speed with short ease at each end. The background grows closer with natural parallax. Subject stays centred.',
    needsStartEndFrames: false,
  },
  {
    tag: '/pull-out',
    name: 'Pull-out (Dolly out)',
    intent: 'Reveal the space',
    cameraLine:
      'CAMERA: a smooth DOLLY-OUT. The camera backs away at steady speed, revealing the space around the subject. Fixed lens, eye level, the subject stays centred. Background stays solid and rigid.',
    needsStartEndFrames: false,
  },
  {
    tag: '/orbit',
    name: 'Orbit (Arc shot)',
    intent: 'Intros, hero moments',
    cameraLine:
      'CAMERA: a smooth ORBIT. The camera travels a constant-radius 45-degree horizontal arc around the subject, front-left to front-right, eye level, level horizon, fixed lens. Steady speed, short ease at each end. Keep the subject centred. The background stays solid and shifts with natural parallax.',
    needsStartEndFrames: false,
  },
  {
    tag: '/crane-down',
    name: 'Crane-down arc',
    intent: 'Scale: world then subject',
    cameraLine:
      'CAMERA: an OVERHEAD DESCENDING ARC. First frame is the top-down view from 3 m above. The camera MUST visibly move along one curved path, descending and swinging about 60 degrees around the subject, ending at eye level in a front three-quarter view. Steady speed, short ease at the end. The end view is clearly different from the start.',
    needsStartEndFrames: true,
    startFrameHint: 'Top-down overhead view from 3 m above looking down at the subject and setting.',
    endFrameHint: 'Eye-level front three-quarter portrait of the exact same subject, outfit, and room.',
  },
  {
    tag: '/tilt-down',
    name: 'Tilt down (Reveal)',
    intent: 'Entrance, ceiling to subject',
    cameraLine:
      'CAMERA: a strong TILT DOWN. First frame is the ceiling or upper wall with no one in it. Position and lens fixed; only the angle changes. From 0.8s to 4s it tilts down about 70 degrees: the ceiling slides out of the top and the subject enters from the bottom. The end frame is completely different from the start. The camera must not stay still.',
    needsStartEndFrames: true,
    startFrameHint: 'Empty ceiling / upper architectural frame of the setting with no person visible.',
    endFrameHint: 'Full-length or eye-level framing of the subject standing in the same setting.',
  },
  {
    tag: '/roll',
    name: 'Roll (Dutch roll)',
    intent: 'Unease, pattern interrupt',
    cameraLine:
      'CAMERA: a clockwise CAMERA ROLL around the lens axis. Position, distance and lens stay fixed. The frame rolls about 15 degrees clockwise at an even speed with a short ease at each end. The subject stays centred and fully framed. No orbit, zoom or push.',
    needsStartEndFrames: false,
  },
  {
    tag: '/truck',
    name: 'Truck right',
    intent: 'Hide then reveal',
    cameraLine:
      'CAMERA: a TRUCK RIGHT. Eye level, fixed lens. The camera slides sideways to the right at steady speed. A foreground object fills the lens, sweeps out to the left with strong parallax and reveals the subject by 2.5 seconds, then eases to a stop. Background stays rigid.',
    needsStartEndFrames: false,
  },
  {
    tag: '/pan',
    name: 'Pan',
    intent: 'Follow a glance',
    cameraLine:
      'CAMERA: a PAN left to right. Position fixed, the camera rotates on its axis to follow the subject, level horizon, steady speed, short ease at each end.',
    needsStartEndFrames: false,
  },
  {
    tag: '/whip-pan',
    name: 'Whip pan',
    intent: 'Fast energy hook',
    cameraLine:
      'CAMERA: a fast WHIP PAN to the right that lands cleanly on the subject. Motion blur only during the swipe, then a sharp, stable frame.',
    needsStartEndFrames: true,
    startFrameHint: 'Adjacent detail or side angle of the room immediately before the swipe.',
    endFrameHint: 'Sharp centered frame landing on the subject holding the product.',
  },
  {
    tag: '/follow',
    name: 'Follow shot',
    intent: 'Walk and talk',
    cameraLine:
      'CAMERA: a FOLLOW SHOT. The camera tracks backward in front of the subject at walking speed, eye level, fixed lens, the subject centred.',
    needsStartEndFrames: false,
  },
  {
    tag: '/low-angle',
    name: 'Low-angle push',
    intent: 'Authority, presence',
    cameraLine:
      'CAMERA: a LOW-ANGLE PUSH-IN from knee height, looking up at the subject. Steady speed, the floor stays level, the subject towers in frame.',
    needsStartEndFrames: false,
  },
  {
    tag: '/crane-up',
    name: 'Crane up',
    intent: 'Closing scale',
    cameraLine:
      'CAMERA: a CRANE UP. The camera rises from the subject face to a high wide view of the space at steady speed, ending looking down at a slight angle.',
    needsStartEndFrames: true,
    startFrameHint: 'Eye-level close framing on the subject in the setting.',
    endFrameHint: 'High wide view looking down slightly over the subject and entire space.',
  },
  {
    tag: '/ots',
    name: 'Over-the-shoulder',
    intent: 'Conversation, tension',
    cameraLine:
      'CAMERA: an OVER-THE-SHOULDER shot. A second person shoulder is soft in the foreground, the subject is sharp and centred. Locked camera.',
    needsStartEndFrames: false,
  },
  {
    tag: '/pov',
    name: 'First-person POV',
    intent: 'Hands-on immersion',
    cameraLine:
      'CAMERA: a FIRST-PERSON POV. We see through the subject eyes, their hands visible at the bottom of the frame, steady motion, slight natural head bob.',
    needsStartEndFrames: false,
  },
  {
    tag: '/dolly-zoom',
    name: 'Dolly zoom',
    intent: 'Realization, surprise',
    cameraLine:
      'CAMERA: a DOLLY ZOOM. The camera pulls back while the lens zooms in, so the subject face stays the same size and the background stretches. Smooth and steady.',
    needsStartEndFrames: false,
  },
  {
    tag: '/rack-focus',
    name: 'Rack focus',
    intent: 'Shift attention to product',
    cameraLine:
      'FOCUS: a RACK FOCUS. Camera locked. Focus shifts cleanly from the foreground product to the subject face over 2 seconds, with natural depth separation.',
    needsStartEndFrames: false,
  },
];

export const FIX_IT_FAST: Array<{ issue: string; fix: string }> = [
  {
    issue: 'Clip stays static',
    fix: 'Rebuild Frame 1 to match the START view (e.g. empty ceiling for tilt) and add "the camera must not stay still".',
  },
  {
    issue: 'Background warps',
    fix: 'Reduce arc degrees (45° to 30°) and lock "background stays solid and rigid".',
  },
  {
    issue: 'Flagged by policy',
    fix: 'Remove body adjectives and let the attached reference image carry proportions.',
  },
  {
    issue: 'Spoken line cuts off / repeats',
    fix: 'Keep ~2.5 words/sec (max 15 words for 8s) and end with "says the line once, then smiles".',
  },
  {
    issue: 'Phone or app icon appears',
    fix: 'Add "arm extended out of frame, no phone, no mirror" or crop bottom 8% via FFmpeg.',
  },
  {
    issue: 'Voice comes out quiet',
    fix: 'Normalize loudness before assembly: ffmpeg -i shot_a.mp4 -af loudnorm -c:v copy shot_a_loud.mp4',
  },
];

export const HOOK_TACTICS: HookTactic[] = [
  {
    id: 'result-first',
    label: 'Result First',
    principle: 'Open on what changed before naming the product.',
    formulas: [
      'Two weeks with this and my [area] has never felt this [result].',
      'I have not had [problem] since I switched to this.',
    ],
  },
  {
    id: 'pain-callout',
    label: 'Pain Callout',
    principle: 'Name the exact daily friction in the buyer words.',
    formulas: [
      'If you deal with [problem], stop scrolling.',
      '[Problem] by [time of day]? Same.',
      'POV: you tried [number] options and nothing worked.',
    ],
  },
  {
    id: 'contrarian',
    label: 'Contrarian',
    principle: 'Challenge the expensive default they currently buy.',
    formulas: [
      'Stop buying [common product].',
      'Unpopular opinion: you do not need [expensive alternative].',
      'Everyone uses [category] wrong.',
    ],
  },
  {
    id: 'demo-first',
    label: 'Demo First',
    principle: 'Show the visual proof in frame before explaining.',
    formulas: [
      'Watch what happens when I [action].',
      'Same [thing], before and after [product].',
      'Let me show you, it is faster.',
    ],
  },
  {
    id: 'doubter',
    label: 'The Doubter',
    principle: 'Start on the viewer own skepticism.',
    formulas: [
      'I bought this to prove the reviews wrong.',
      'I really did not want to like this.',
    ],
  },
  {
    id: 'rebuy',
    label: 'One Number / Rebuy',
    principle: 'Specific routine counts or repeat purchases read authentic.',
    formulas: [
      'One [unit] a day. That is the whole routine.',
      'I have finished three of these. Buying the fourth.',
    ],
  },
];

export const META_CAPTURE_SCRIPT = `// Paste into Browser Console on Meta Ad Library search results
(() => {
  const cards = Array.from(document.querySelectorAll('[role="article"], div')).filter(
    (el) => el.innerText && el.innerText.includes('Started running on')
  );
  const seen = new Set();
  const ads = [];
  for (const card of cards) {
    const text = card.innerText.trim();
    const dateMatch = text.match(/Started running on\\s+([A-Za-z]+\\s+\\d+,\\s+\\d{4})/);
    if (!dateMatch) continue;
    const start = new Date(dateMatch[1]);
    const daysRunning = Math.max(0, Math.round((Date.now() - start.getTime()) / 86400000));
    const lines = text.split('\\n').map((l) => l.trim()).filter(Boolean);
    const brand = lines[0] || 'Unknown Brand';
    const body = lines.slice(2, 8).join(' ').slice(0, 320);
    const key = brand + '::' + body.slice(0, 60);
    if (seen.has(key) || !body) continue;
    seen.add(key);
    ads.push({
      brand,
      platform: 'Meta',
      format: 'Talking Head',
      daysRunning,
      hook: body.split(/[.!?]/)[0] || body.slice(0, 110),
      transcript: body,
      sourceUrl: window.location.href,
    });
  }
  copy(JSON.stringify(ads, null, 2));
  console.log('Copied ' + ads.length + ' ads to clipboard. Paste into Cutline > Research > Import JSON.');
})();`;

export function buildCharacterSheetPrompt(d: StudioDraft): string {
  const style = resolveVisualStyle(d);
  const identity = d.identity.trim() || '[age, gender, skin tone, hair, eyes, 1 subtle trait]';
  const wardrobe = d.wardrobe.trim() || '[exact outfit described word for word]';

  if (style.id === 'pixar-3d') {
    return [
      'Stylized 3D CG character turnaround reference sheet (Pixar-inspired animation style), one clean collage on a soft neutral studio backdrop with thin white gutters between panels.',
      'Top row: three tall narrow panels showing the full-body 3D character from head to shoes: front view, left side profile view, back view. Appealing stylized proportions, expressive eyes, clean silhouette.',
      'Bottom row: three shorter panels with head-and-shoulders close-ups of the same 3D character: front, three-quarter turned, back of head. Top row is twice as tall as bottom row.',
      `Subject: ${identity}. Outfit: ${wardrobe}. The outfit stays identically modeled and clearly visible in every panel.`,
      'Subsurface scattering, soft global illumination, warm rim light, full head and neck intact in every panel. No text, no watermarks.',
      'Target canvas: 1152 x 1536 (3:4 portrait).',
    ].join('\n\n');
  }

  if (style.id === 'stick-2d-explainer') {
    return [
      'Minimalist 2D vector character turnaround sheet on a clean flat off-white canvas, thin dark gutters between panels.',
      'Top row: three tall panels showing the full-body 2D stick-figure / flat-motion character from head to feet: front view, side profile view, back view. Bold uniform ink strokes, clean geometric proportions.',
      'Bottom row: three shorter panels with head-and-shoulders expression close-ups: neutral front, three-quarter explaining, surprised/excited reaction. Top row is twice as tall as bottom row.',
      `Character traits: ${identity}. Outfit/accent markers: ${wardrobe}. Consistent line weight and color palette across all panels.`,
      'Flat 2D vector style, no 3D shading, no gradients, no text, no watermarks.',
      'Target canvas: 1152 x 1536 (3:4 portrait).',
    ].join('\n\n');
  }

  const lookClause = d.useVideoReadyClean
    ? 'Large-format spherical 50mm lens, Video-Ready Clean look (natural skin pores, zero forced bloom or anamorphic distortion, soft even studio lighting).'
    : '50mm lens, soft even studio lighting, natural skin texture with pores.';

  return [
    'Photorealistic character reference sheet, one photo collage on a plain light grey studio background, thin white gutters between panels.',
    'Top row: three tall narrow panels, the same person full body standing from the top of the head down to the feet, front view, left side profile view, back view. Realistic tall adult proportions: legs about half of body height, head about one eighth of body height, camera at hip height.',
    'Bottom row: three shorter panels with head and shoulders close-ups of the same person: front, three-quarter turned, back of head. Top row is twice as tall as bottom row.',
    `Subject: ${identity}. Outfit: ${wardrobe}. The outfit stays fully worn and clearly visible in every panel including close-ups.`,
    `Full head and neck intact in every panel (anti-headless guard). Neutral expression, ${lookClause} No text, no watermarks.`,
    'Target canvas: 1152 x 1536 (3:4 portrait).',
  ].join('\n\n');
}

export function compileCharacterSheetPrompt(d: StudioDraft): string {
  return buildCharacterSheetPrompt(d);
}

export function buildVoicesheetPrompt(d: StudioDraft): string {
  const contentMode = resolveContentMode(d);
  const style = resolveVisualStyle(d);
  const identity = d.identity.trim() || 'Natural relatable creator';
  const voiceStyle = d.voiceStyle.trim() || 'Warm, conversational voice note pace, natural breaths';
  const emotion = d.emotion.trim() || 'candid, expressive, unscripted';
  const line = d.spokenLine.trim() || 'Wait — nobody actually talks about this part, let me show you what happened.';

  const modeDirective =
    contentMode === 'organic-influencer'
      ? 'CONTENT MODE: Organic Influencer Story — zero sales pitch, no product plug, no offer or CTA. Deliver like a genuine personal update or candid friend-to-friend voice note.'
      : 'CONTENT MODE: Branded UGC Ad — conversational hook-led delivery, clear emphasis on the core problem/result without sounding like a radio announcer.';

  return [
    `VOICESHEET CALIBRATION (${d.voiceName} | ${style.label})`,
    `PERSONA: ${identity}`,
    `DELIVERY & TONE: ${voiceStyle}. Emotion: ${emotion}.`,
    modeDirective,
    `PACE & PROSODY: ~2.4 words/sec, natural micro-pauses on commas, upward curiosity on the opening 3 words, relaxed downward cadence at the end. No robotic inflection.`,
    `CALIBRATION LINE: "${line}"`,
  ].join('\n');
}

export function compileFirstFramePrompt(d: StudioDraft): string {
  const style = resolveVisualStyle(d);
  const contentMode = resolveContentMode(d);
  const product = d.product.trim() || '[product name]';
  const details = d.productDetails.trim();
  const setting = d.setting.trim() || '[bright bathroom / kitchen / parked car]';
  const wardrobe = d.wardrobe.trim() || '[same outfit from reference sheet]';

  const subjectAction =
    contentMode === 'organic-influencer'
      ? `Candid mid-thought expression, gesturing naturally with one free hand while speaking directly to camera — no product, no brand label, no sales prop.`
      : details
        ? `Holds the exact ${product} from reference image 2 (${details}, label facing camera cleanly) near cheek height toward the lens.`
        : `Holds ${product} near cheek height toward the lens, label facing camera and readable.`;

  const framingNote =
    style.id === 'retention-prompt-cards'
      ? 'Leave clean negative space above and beside the head for floating UI prompt cards.'
      : style.id === 'retention-split'
        ? 'Frame subject cleanly in upper half of 9:16 canvas to leave lower half clear for split-screen B-roll or before/after panel.'
        : 'Arm extended out of frame, no phone visible, no mirror, no app icons or screen UI.';

  const lookNote =
    style.id === 'pixar-3d'
      ? 'Stylized 3D Pixar-inspired render, warm key light, expressive eyes, clean 3D environment. Vertical 9:16 (768 x 1344).'
      : style.id === 'stick-2d-explainer'
        ? 'Clean 2D vector stick-figure explainer frame on crisp flat canvas, bold ink strokes, high contrast. Vertical 9:16 (768 x 1344).'
        : 'Natural window light, slight phone camera grain, candid UGC look, not a studio photoshoot. Vertical 9:16 (768 x 1344).';

  return [
    `${style.promptPrefix}`,
    'Use reference image 1 (character sheet) as the exclusive identity reference. Preserve face, hairstyle, skin tone, and physical traits identically. Do not re-describe facial geometry.',
    `Outfit: ${wardrobe}. Shot type: ${d.shotType || 'front camera selfie'} in ${setting}. Expression: ${d.emotion || 'candid, conversational'}.`,
    `${subjectAction} ${framingNote}`,
    lookNote,
  ].join('\n\n');
}

export function compileIphone15sPrompt(d: StudioDraft): string {
  const style = resolveVisualStyle(d);
  const contentMode = resolveContentMode(d);
  const setting = d.setting.trim() || '[interior room, natural ambient light]';
  const wardrobe = d.wardrobe.trim() || '[outfit from {image2}, matched exactly in fit and fabric]';
  const script = d.spokenLine.trim() || '[Exact spoken script — max ~35 words for 15s]';
  const voice = d.voiceStyle.trim() || 'Warm, casual voice note pace, natural breaths, not reading an ad';

  const modeNote =
    contentMode === 'organic-influencer'
      ? 'ORGANIC INFLUENCER MODE: Pure storytelling / relatable commentary. No product holding, no offer mention, no CTA.'
      : 'BRANDED UGC MODE: Natural product integration without sounding scripted.';

  const cameraBlock =
    style.id === 'pixar-3d'
      ? 'CAMERA & RENDER\nStylized 3D animated cinema camera, 9:16, smooth micro-dolly, subsurface scattering, expressive eye darts, crisp 3D depth.'
      : style.id === 'stick-2d-explainer'
        ? 'CAMERA & MOTION\nFlat 2D vector canvas, 9:16, crisp kinetic transitions, bold ink line weight, clean visual callout space.'
        : 'CAMERA & LIGHTING\niPhone front camera, 9:16, locked static or micro-handheld phone feel — no crew zoom, no synthetic bokeh or portrait blur. Camera slightly below eye level, negative space above head. Visible skin pores, realistic phone compression, deep focus.';

  return [
    `${style.promptPrefix}`,
    `Hyper-realistic 15-second vertical video of the character from {image1}. Use {image1} as the exclusive identity reference: preserve face, hairstyle, hair colour, skin tone, and physical traits throughout. ${contentMode === 'organic-influencer' ? 'Use {image2} only for outfit reference.' : 'Use {image2} only for outfit/product reference, never identity.'}`,
    modeNote,
    `SCENE & BACKGROUND\nIn ${setting}. Wearing ${wardrobe}. Natural candid posture, leaning slightly toward lens.`,
    `PERFORMANCE\nNatural, like telling a close friend something worth knowing (${d.emotion || 'expressive, unscripted'}). Eyebrow raises, natural blinking, subtle head tilts, free-hand gestures synced to phrasing. No static posture or robotic motion.`,
    cameraBlock,
    `EXACT SCRIPT\n"${script}"`,
    `VOICE & DELIVERY\n${voice}. Start speaking immediately, finish the sentence cleanly with a brief natural smile before the cut.`,
    `STRICT REQUIREMENTS\nExactly 15 seconds. Script word for word. Accurate lip sync. Single continuous shot. ${style.negativePrompt}. No on-screen text, cuts, background music, identity drift, outfit changes, or distorted hands.`,
  ].join('\n\n');
}

export function compileShotSequencePrompt(d: StudioDraft): {
  shotA: string;
  shotB: string;
  shotC: string;
  ffmpegEdit: string;
} {
  const style = resolveVisualStyle(d);
  const contentMode = resolveContentMode(d);
  const move = CAMERA_MOVES.find((m) => m.tag === d.cameraTag) || CAMERA_MOVES[0];
  const product = d.product.trim() || '[product]';
  const setting = d.setting.trim() || '[setting]';
  const line = d.spokenLine.trim() || '[spoken line — max 15 words for 8s clip]';
  const voice = d.voiceStyle.trim() || 'clear warm voice close to mic, soft room tone';

  const anchorSubject =
    contentMode === 'organic-influencer'
      ? `Same character from reference sheet in ${setting}, no product or sales prop. Identical first frame to last.`
      : `Same character from reference sheet in ${setting}, holding ${product}. Identical first frame to last.`;

  const endSmile =
    contentMode === 'organic-influencer'
      ? `6-8s finishes speaking, gives a warm knowing smile, and ends on the reaction.`
      : `6-8s finishes speaking, gives a warm smile, tilts ${product} slightly toward lens, and ends on the smile.`;

  const shotA = [
    `SHOT A — TALKING HOOK (0 to 8s, audio on, 9:16 | ${style.label})`,
    `1. Style & Format: ${style.promptPrefix} 9:16 vertical, 8 seconds, one continuous shot from attached first frame.`,
    `2. Subject + Anchor: ${anchorSubject}`,
    `3. ${move.cameraLine}`,
    `4. Timeline: 0-6s character looks into lens and says at a relaxed natural pace: "${line}" (says line once, accurate lip sync). ${endSmile}`,
    `5. Audio & Negatives: ${voice}. ${style.negativePrompt}. No cuts, no zoom, no phone visible, no app UI icons, no warping, no face changes.`,
  ].join('\n');

  const shotB =
    contentMode === 'organic-influencer'
      ? [
          `SHOT B — STORY B-ROLL / DETAIL (8 to 11.5s, silent, 9:16 | ${style.label})`,
          `${style.promptPrefix} Close-up vertical B-roll of the creator environment / hands ${d.actionB || 'demonstrating the everyday moment or routine'} over ${d.surfaceB || 'natural everyday surface'}. Slow deliberate motion, no product label, no audio, no text.`,
        ].join('\n')
      : [
          `SHOT B — PRODUCT CLOSE-UP (8 to 11.5s, silent, 9:16 | ${style.label})`,
          `${style.promptPrefix} Close-up vertical shot of the creator hands (same skin tone and sleeve detail from reference sheet) ${d.actionB || `using ${product}`} over ${d.surfaceB || 'clean counter surface'}. Shallow depth of field, slow deliberate motion, no audio, no text.`,
        ].join('\n');

  const shotC =
    contentMode === 'organic-influencer'
      ? [
          `SHOT C — REACTION / PAYOFF SHOT (11.5 to 15s, silent, 9:16 | ${style.label})`,
          `${style.promptPrefix} Same character from reference sheet in ${setting}, ${d.actionC || 'reacting candidly with a relaxed smile and natural nod'}, zero product placement, silent clip, no text.`,
        ].join('\n')
      : [
          `SHOT C — RESULT SHOT (11.5 to 15s, silent, 9:16 | ${style.label})`,
          `${style.promptPrefix} Same character from reference sheet in ${setting}, ${d.actionC || `applying / enjoying ${product}`}, relaxed happy smile. Arm extended out of frame, no phone, no mirror, silent clip, no text.`,
        ].join('\n');

  const ffmpegEdit = [
    '# 1. Normalize quiet generated audio (-33 dB -> broadcast loudness)',
    'ffmpeg -i shot_a.mp4 -af loudnorm -c:v copy shot_a_loud.mp4',
    '# 2. Optional: crop bottom 8% if phone UI icon appeared in frame',
    'ffmpeg -i shot_a_loud.mp4 -vf "crop=iw*0.92:ih*0.92:iw*0.04:0" shot_a_clean.mp4',
    '# 3. Stitch A + B + C (add word-by-word captions on A, 1 short caption each on B and C)',
    'ffmpeg -i shot_a_clean.mp4 -i shot_b.mp4 -i shot_c.mp4 -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]" -map "[v]" -map 0:a final_ugc_15s.mp4',
  ].join('\n');

  return { shotA, shotB, shotC, ffmpegEdit };
}

export function compileDirectorPromptLocal(d: StudioDraft): {
  prompt: string;
  startFrame?: string;
  endFrame?: string;
} {
  const style = resolveVisualStyle(d);
  const contentMode = resolveContentMode(d);
  const move = CAMERA_MOVES.find((m) => m.tag === d.cameraTag) || CAMERA_MOVES[0];
  const setting = d.setting.trim() || '[setting]';
  const wardrobe = d.wardrobe.trim() || '[wardrobe]';
  const product = d.product.trim() || '[product]';

  const propClause = contentMode === 'organic-influencer' ? '' : `, holding ${product}`;
  const motionClause =
    contentMode === 'organic-influencer'
      ? '2-4s subject performs natural micro-motion and expressive hand gesture.'
      : `2-4s subject performs natural micro-motion with ${product}.`;

  const prompt = [
    `1. FORMAT & STYLE: 9:16 vertical, 6 seconds, one continuous shot. ${style.promptPrefix}`,
    `2. SUBJECT + ANCHOR: Character from attached reference image wearing ${wardrobe}${propClause}, in ${setting}. Identical first frame to last.`,
    `3. ${move.cameraLine}`,
    `4. TIMELINE: 0-2s camera is already moving in frame 1 while subject shifts gaze toward lens. ${motionClause} 4-6s movement eases cleanly into final framed hold.`,
    `5. NEGATIVES: ${style.negativePrompt}. No cuts, no zoom, no warping, no extra people, no face changes, no text.`,
  ].join('\n');

  return {
    prompt,
    startFrame: move.needsStartEndFrames
      ? `START FRAME (${move.tag} | ${style.label}): ${move.startFrameHint} Setting: ${setting}. ${style.promptPrefix} 9:16.`
      : undefined,
    endFrame: move.needsStartEndFrames
      ? `END FRAME (${move.tag} | ${style.label}): ${move.endFrameHint} Same character from reference image, ${wardrobe}${propClause} in ${setting}. 9:16.`
      : undefined,
  };
}

export interface StudioOutputs {
  visualStyle: VisualStyleMode;
  contentMode: ContentMode;
  characterSheet: string;
  voicesheet: string;
  firstFrame: string;
  iphone15s: string;
  shotA: string;
  shotB: string;
  shotC: string;
  ffmpegEdit: string;
  director: {
    prompt: string;
    startFrame?: string;
    endFrame?: string;
  };
}

export function buildStudioOutputs(d: StudioDraft): StudioOutputs {
  const visualStyle = resolveVisualStyle(d).id;
  const contentMode = resolveContentMode(d);
  const sequence = compileShotSequencePrompt(d);
  return {
    visualStyle,
    contentMode,
    characterSheet: buildCharacterSheetPrompt(d),
    voicesheet: buildVoicesheetPrompt(d),
    firstFrame: compileFirstFramePrompt(d),
    iphone15s: compileIphone15sPrompt(d),
    shotA: sequence.shotA,
    shotB: sequence.shotB,
    shotC: sequence.shotC,
    ffmpegEdit: sequence.ffmpegEdit,
    director: compileDirectorPromptLocal(d),
  };
}
