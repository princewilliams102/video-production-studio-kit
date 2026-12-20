import type { AdFormat, CreatorPersona } from '../types/ugc';

export const BUILTIN_NIGERIAN_CREATORS: CreatorPersona[] = [
  {
    id: 'builtin_dr_chidi',
    name: 'Dr. Chidi',
    role: 'Doctor · Health & Supplements',
    category: 'Doctors',
    identity:
      'Nigerian male medical doctor late 30s, dark brown skin, neat low fade haircut, trimmed goatee, calm authoritative eye contact, natural skin texture with pores',
    wardrobe: 'Crisp white medical lab coat over light blue collared shirt, stethoscope around neck',
    setting: 'Bright modern Lagos clinic office with natural window light, clean shelving softly blurred behind',
    voiceStyle:
      'Calm, authoritative Nigerian doctor voice, plain clear English, trustworthy warm clinical tone, zero hype',
    voiceName: 'Charon',
    avatarUrl: '/src/assets/images/creator_dr_chidi_1797160787718.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'builtin_dr_amaka',
    name: 'Dr. Amaka',
    role: 'Doctor · Wellness & Clinical',
    category: 'Doctors',
    identity:
      'Nigerian female medical doctor early 30s, rich deep brown skin, neat braided hair pulled back in bun, confident reassuring smile, natural pores',
    wardrobe: 'Crisp white lab coat over dark teal scrubs, stethoscope draped cleanly',
    setting: 'Sunlit modern consultation room desk, clean medical charts and plants softly visible',
    voiceStyle:
      'Warm, clear Nigerian female doctor explaining health facts simply to a patient, conversational plain English',
    voiceName: 'Kore',
    avatarUrl: '/src/assets/images/creator_dr_amaka_1797160787120.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'builtin_zainab',
    name: 'Zainab',
    role: 'Skincare & Lifestyle UGC',
    category: 'Women',
    identity:
      'Nigerian woman mid 20s, glowing smooth brown skin with natural pores, shoulder-length neat knotless braids, small gold hoop earrings',
    wardrobe: 'Clean cream ribbed knit sweater, minimal jewelry',
    setting: 'Bright airy Lagos bedroom near morning window light, candid handheld selfie framing',
    voiceStyle:
      'Relatable young Nigerian woman voice note style, plain warm conversational English, honest friend tone',
    voiceName: 'Zephyr',
    avatarUrl: '/src/assets/images/creator_zainab_1797160788724.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'builtin_tunde',
    name: 'Tunde',
    role: 'Everyday Product Review',
    category: 'Men',
    identity:
      'Nigerian young man late 20s, warm dark brown skin, sharp low-cut fade, short neat beard, expressive candid smile',
    wardrobe: 'Olive green ribbed polo shirt',
    setting: 'Bright modern Lagos apartment living room with natural balcony daylight',
    voiceStyle:
      'Natural Lagos guy speaking casually to a friend, plain Nigerian English cadence, direct and unscripted',
    voiceName: 'Puck',
    avatarUrl: '/src/assets/images/creator_tunde_1797160788905.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'builtin_kemi',
    name: 'Kemi',
    role: 'Home, Kitchen & Everyday Health',
    category: 'Women',
    identity:
      'Nigerian woman early 30s, rich warm brown skin, neat shoulder-length natural locs, warm honest everyday expression',
    wardrobe: 'Relaxed terracotta linen button-up shirt, thin gold chain',
    setting: 'Bright sunlit home kitchen counter with morning window light',
    voiceStyle:
      'Warm everyday Nigerian homemaker and buyer tone, clear plain English, calm trustworthy delivery',
    voiceName: 'Kore',
    avatarUrl: '/src/assets/images/creator_kemi_1797160789652.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'builtin_emeka',
    name: 'Emeka',
    role: 'Business, Tech & Founder UGC',
    category: 'Men',
    identity:
      'Nigerian male entrepreneur mid 30s, deep brown skin, well-groomed full short beard, confident direct eye contact',
    wardrobe: 'Clean charcoal heavyweight crewneck t-shirt',
    setting: 'Minimalist sunlit home office desk, clean natural window light',
    voiceStyle:
      'Direct confident Nigerian founder voice, clear plain English, crisp pacing, zero fluff',
    voiceName: 'Fenrir',
    avatarUrl: '/src/assets/images/creator_emeka_1797160790244.jpg',
    builtIn: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const NIGERIAN_AUDIO_PRESETS: Array<{
  id: string;
  label: string;
  instruction: string;
}> = [
  {
    id: 'ng_plain',
    label: 'Nigerian Plain English',
    instruction:
      'Plain, natural Nigerian English voice, warm everyday diction like a voice note, soft room tone, zero foreign ad announcer accent',
  },
  {
    id: 'ng_doctor',
    label: 'Nigerian Doctor / Clinical',
    instruction:
      'Calm, authoritative Nigerian medical specialist voice, measured reassuring cadence, clear pronunciation, clean quiet room tone',
  },
  {
    id: 'ng_lagos',
    label: 'Lagos Conversational',
    instruction:
      'Expressive relaxed Lagos conversational cadence, friendly plain English with natural pauses, upbeat without shouting',
  },
  {
    id: 'ng_pidgin_light',
    label: 'Everyday Light Pidgin Mix',
    instruction:
      'Natural everyday Nigerian conversational flow with light relatable phrasing, warm candid friend energy, clean intelligible diction',
  },
  {
    id: 'ng_vo_bed',
    label: 'Plain Voiceover + Soft Bed',
    instruction:
      'Clean studio-clear Nigerian narration meant to sit over product B-roll and subtle acoustic groove ducked at -18 dB',
  },
  {
    id: 'ng_us',
    label: 'Nigerian-US Accent',
    instruction:
      'Nigerian-American diaspora accent, smooth conversational US-influenced cadence with natural Nigerian warmth, clear diction, zero ad announcer hype',
  },
  {
    id: 'ng_uk',
    label: 'Nigerian-UK Accent',
    instruction:
      'British-Nigerian London accent, crisp understated UK cadence with authentic Nigerian warmth, relaxed everyday voice-note delivery',
  },
];

export const ALL_34_VIDEO_FORMATS: Array<{
  category: string;
  id: string;
  label: string;
  note: string;
}> = [
  // Talking & Characters
  { category: 'Talking & Characters', id: 'The Call-In Show Ad', label: '01 · Call-In Show Ad', note: '2 hosts + phone-EQ caller VO' },
  { category: 'Talking & Characters', id: 'The Yapper Ad', label: '02 · Yapper Selfie Rant', note: '8-10s car/kitchen rant + stickers' },
  { category: 'Talking & Characters', id: 'The Breaking News Ad', label: '03 · Breaking News (VHS / 1947)', note: 'Retro TV broadcast or newsreel' },
  { category: 'Talking & Characters', id: 'The Debate Ad', label: '04 · Debate Ad', note: 'Speaker vs sceptic objection flip' },
  { category: 'Talking & Characters', id: 'The AI Presenter Ad', label: '05 · AI Presenter Ad', note: 'Talking head + belief-shift reframe' },
  { category: 'Talking & Characters', id: 'The Street Interview Ad', label: '06 · Street Interview Ad', note: 'Change-my-mind street/park setup' },
  { category: 'Talking & Characters', id: 'The Podcast Ad', label: '07 · Podcast Ad', note: '2-host split-screen + explainer panels' },
  // Explainers
  { category: 'Explainers', id: 'The Talking Whiteboard Ad', label: '08 · Talking Whiteboard', note: 'Live presenter drawing stacked beats' },
  { category: 'Explainers', id: 'The Animated Whiteboard Ad', label: '09 · Animated Whiteboard', note: '3D/Pixar or chalkboard pointer' },
  { category: 'Explainers', id: 'The Science Journal Plates Ad', label: '10 · Science Journal Plates', note: '3D diorama plates + dive joins' },
  { category: 'Explainers', id: 'The Factory Ad', label: '11 · Factory Cutaway Ad', note: '1920s popular-science cutaway' },
  { category: 'Explainers', id: 'The Documentary Ad', label: '12 · Documentary Ad', note: 'Archive + macro problem + reveal' },
  { category: 'Explainers', id: 'The Stickman Ad', label: '13 · Stickman Explainer', note: 'Black marker on white + prop flip' },
  { category: 'Explainers', id: 'The Breakdown Reel', label: '14 · Breakdown Reel', note: 'Grid board + live presenter circle' },
  { category: 'Explainers', id: 'The Rank Reel', label: '15 · Rank Tier-List Reel', note: 'S-F tier panel + interviewer VO' },
  { category: 'Explainers', id: 'The $0 Code-Only App Ad', label: '16 · $0 Code-Only App Ad', note: 'HTML/CSS phone UI simulation' },
  // Story
  { category: 'Story', id: 'The Comic Book Ad', label: '17 · Comic Book Ad', note: 'Zero-video-AI panels + SFX words' },
  { category: 'Story', id: 'The Genre Parody Mini-Movie', label: '18 · Genre Parody Mini-Movie', note: '6-scene comedy/monster flip' },
  { category: 'Story', id: 'The Silent Drama Ad', label: '19 · Silent Drama (Cue Cards)', note: 'Silent emotional cue-card story' },
  { category: 'Story', id: 'The Anime Trailer Ad', label: '20 · Anime Trailer Ad', note: '13-beat slate-blue hero trailer' },
  { category: 'Story', id: 'The True-Crime File Ad', label: '21 · True-Crime File Ad', note: 'Case folder + archive exhibits' },
  { category: 'Story', id: 'The Skeleton Day-by-Day Ad', label: '22 · Skeleton Day-by-Day', note: 'Day 1/7/14/30 timeline' },
  { category: 'Story', id: 'The Drama Ad', label: '23 · Drama Mini-Episode', note: '12-beat cliffhanger story' },
  // Song
  { category: 'Song', id: 'The Rubber-Hose Song Ad', label: '24 · Rubber-Hose Song', note: '1930s B&W hot-jazz jingle' },
  { category: 'Song', id: 'The Singing Ad', label: '25 · Singing Desk Rant', note: '90 BPM lo-fi + wall b-roll boxes' },
  { category: 'Song', id: 'The Pixar Song Ad', label: '26 · Pixar 3D Song Ad', note: '12-stage sung 3D story' },
  // Looks & Styles
  { category: 'Looks & Styles', id: 'Any Style in Seconds', label: '27 · Any Style Restyle', note: 'Reskin existing clip in any look' },
  { category: 'Looks & Styles', id: 'The Flat Cartoon Ad', label: '28 · Flat Cartoon Ad', note: '2.5D flat vector sitcom look' },
  { category: 'Looks & Styles', id: 'The Crayon Style Ad', label: '29 · Crayon Style Ad', note: 'Waxy crayon on textured paper' },
  { category: 'Looks & Styles', id: 'The Retro 3D Ad', label: '30 · Retro 3D (PS1)', note: '1990s low-poly affine textures' },
  { category: 'Looks & Styles', id: 'The Balloon Ad', label: '31 · Balloon Latex Ad', note: 'Inflatable latex + gold foil' },
  // UGC & Core
  { category: 'UGC', id: 'Reaction Hooks', label: '32 · Reaction Hooks (2-4s)', note: 'No-product reaction opener' },
  { category: 'UGC', id: 'The Ad Clone', label: '33 · Ad Clone (Creator Swap)', note: 'Swap creator onto winning ad' },
  { category: 'UGC', id: 'The Photoreal Human UGC Ad', label: '34 · Photoreal Human UGC', note: 'Start-frame asymmetry + real label' },
  { category: 'UGC', id: 'Plain UGC + VO', label: '35 · Plain UGC + Voiceover', note: 'Silent phone B-roll + Nigerian VO' },
  { category: 'UGC', id: 'Doctor Authority', label: '36 · Doctor / Health Authority', note: 'Clinical explainer for health products' },
];

export const VIDEO_STYLE_OPTIONS: Array<{
  id: AdFormat;
  label: string;
  note: string;
}> = [
  { id: 'Talking Head', label: 'Talking Head UGC', note: 'Direct camera hook + product in hand' },
  { id: 'Plain UGC + VO', label: 'Plain UGC + Voiceover', note: 'Silent phone B-roll + Nigerian VO' },
  { id: 'Animated Graphics', label: 'Animated Motion Graphics', note: 'Kinetic typography + offer punch' },
  { id: 'Doctor Authority', label: 'Doctor / Health Authority', note: 'Clinical explainer for health products' },
  { id: 'Demo First', label: 'Demo First Close-Up', note: 'Hands-on visual proof in first 2s' },
  { id: 'Before / After', label: 'Before / After Contrast', note: 'Problem state -> relief payoff' },
];

export const VPS_AUTO_EDITOR_SCRIPT = `# AdFoundry VPS Auto-Editor Pipeline (Qwen 4 + Faster-Whisper + FFmpeg -> Cloud R2)
# 1. Install editing framework on VPS (Ubuntu 24.04)
sudo apt update && sudo apt install -y ffmpeg python3-venv curl
python3 -m venv /opt/adfoundry-editor && source /opt/adfoundry-editor/bin/activate
pip install faster-whisper fastapi uvicorn boto3

# 2. Automated per-video edit pass (invoked when MiniMax H3 finishes on Vast.ai):
#    a) Normalize Google TTS / generated audio to -14 LUFS:
ffmpeg -y -i shot_a.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy shot_a_norm.mp4
#    b) Crop bottom 8% if phone UI artifacts appear:
ffmpeg -y -i shot_a_norm.mp4 -vf "crop=iw*0.92:ih*0.92:iw*0.04:0" shot_a_clean.mp4
#    c) Faster-Whisper VAD word-level timestamps -> burn mobile-safe captions + duck music -18dB
#    d) Stitch Shot A + Shot B (B-roll / Animated Graphic) + Shot C -> push .mp4 to Cloud R2`;
