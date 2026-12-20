import type { VisualStyleMeta } from '../types/ugc';
import { VISUAL_STYLE_MODES } from './promptEngine';

export type StyleCategoryId =
  | 'talking-ugc'
  | 'explainers'
  | 'story-docu'
  | 'animation-3d'
  | 'custom';

export interface StyleCategoryMeta {
  id: StyleCategoryId;
  label: string;
  description: string;
}

export const STYLE_CATEGORIES: StyleCategoryMeta[] = [
  {
    id: 'talking-ugc',
    label: 'Human & Talking UGC',
    description: 'Selfie rants, doctors, podcasts, debates & creator swaps',
  },
  {
    id: 'explainers',
    label: 'Explainers & Split-Screen',
    description: 'Whiteboards, stickman, split-screen, tier-lists & 3D breakdowns',
  },
  {
    id: 'story-docu',
    label: 'Story, Docu & Drama',
    description: 'Zelva, SensBlox, Silver Noir, archival docu & faceless stories',
  },
  {
    id: 'animation-3d',
    label: '3D Animation',
    description: 'Pixar 3D, retro 16-bit/PS1 games, blocky 3D & anime',
  },
  {
    id: 'custom',
    label: 'Custom Style...',
    description: 'Describe your own exact visual look & pacing for Wan 4.0',
  },
];

export interface UnifiedStyleOption extends VisualStyleMeta {
  categoryId: Exclude<StyleCategoryId, 'custom'>;
  adBeatValue: string;
}

function fromCore(
  id: string,
  categoryId: Exclude<StyleCategoryId, 'custom'>,
  adBeatValue: string,
  overrides?: Partial<VisualStyleMeta>
): UnifiedStyleOption {
  const base = VISUAL_STYLE_MODES.find((m) => m.id === id) || VISUAL_STYLE_MODES[0];
  return {
    ...base,
    ...overrides,
    id,
    categoryId,
    adBeatValue,
  };
}

export const UNIFIED_STYLE_CATALOG: UnifiedStyleOption[] = [
  // 1. Human & Talking UGC
  fromCore('photoreal-ugc', 'talking-ugc', 'Talking Head'),
  fromCore('yapper-selfie', 'talking-ugc', 'The Yapper Ad'),
  {
    id: 'doctor-authority',
    categoryId: 'talking-ugc',
    adBeatValue: 'Doctor Authority',
    label: 'Doctor / Health Authority',
    shortLabel: 'Doctor',
    description: 'Clinical lab-coat authority breaking down myths & product proof.',
    aspectHint: '9:16 clinical authority',
    promptPrefix:
      'Handheld clinical UGC video of a trustworthy Nigerian doctor in a crisp lab coat, clean bright clinic/office background, calm authoritative delivery, natural skin texture.',
    negativePrompt: 'no exaggerated shock face, no dark moody filter, no fake medical claims',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/style-samples/vsl-clinical-opening.mp4',
    samplePosterUrl: '/style-samples/vsl-clinical-opening.jpg',
  },
  {
    id: 'long-form-vsl',
    categoryId: 'talking-ugc',
    adBeatValue: 'Long-Form VSL',
    label: 'Long-Form VSL',
    shortLabel: 'Long VSL',
    description: 'Lifestyle storytelling VSL opener building curiosity into a full offer breakdown.',
    aspectHint: '9:16 lifestyle VSL',
    promptPrefix:
      'Authentic lifestyle VSL video opening, warm natural daylight, conversational storytelling hook transitioning into product demonstration.',
    negativePrompt: 'no stiff studio corporate backdrop, no cluttered captions',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/style-samples/vsl-lifestyle-opening.mp4',
    samplePosterUrl: '/style-samples/vsl-lifestyle-opening.jpg',
  },
  {
    id: 'in-car-vsl',
    categoryId: 'talking-ugc',
    adBeatValue: 'In-Car VSL',
    label: 'In-Car VSL',
    shortLabel: 'In-Car VSL',
    description: 'Candid car-seat handheld VSL with natural window light and unscripted energy.',
    aspectHint: '9:16 in-car handheld',
    promptPrefix:
      'Candid in-car handheld vertical VSL, driver seat framing, natural side window daylight, raw conversational storytelling.',
    negativePrompt: 'no glossy studio lighting, no heavy beauty filter',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/style-samples/vsl-botanical-explainer.mp4',
    samplePosterUrl: '/style-samples/vsl-botanical-explainer.jpg',
  },
  {
    id: 'baby-talk',
    categoryId: 'talking-ugc',
    adBeatValue: 'Baby Talk UGC',
    label: 'Baby Talk UGC',
    shortLabel: 'Baby Talk',
    description: 'Humorous talking-baby pattern-interrupt UGC delivering sharp adult product commentary.',
    aspectHint: '9:16 pattern-interrupt UGC',
    promptPrefix:
      'Humorous talking-baby pattern-interrupt UGC video, expressive facial animation synced to clear conversational voiceover, bright cozy home lighting.',
    negativePrompt: 'no uncanny distortion, no dark horror lighting',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/adult-babies.mp4',
    samplePosterUrl: '/style-samples/adult-babies.jpg',
  },
  fromCore('call-in-show', 'talking-ugc', 'The Call-In Show Ad'),
  {
    id: 'debate-ad',
    categoryId: 'talking-ugc',
    adBeatValue: 'The Debate Ad',
    label: 'Debate / Objection Flip',
    shortLabel: 'Debate',
    description: 'Speaker vs sceptic back-and-forth resolving the #1 buyer objection.',
    aspectHint: '9:16 two-angle debate',
    promptPrefix:
      'Dynamic two-angle conversational debate UGC, candid handheld framing, natural reaction cuts between sceptic question and confident proof response.',
    negativePrompt: 'no stiff teleprompter reading, no studio backdrop',
    isAnimated: false,
    isRetention: true,
  },
  {
    id: 'street-interview',
    categoryId: 'talking-ugc',
    adBeatValue: 'The Street Interview Ad',
    label: 'Street Interview',
    shortLabel: 'Street Mic',
    description: 'Change-my-mind street or campus mic interview with real reactions.',
    aspectHint: '9:16 outdoor handheld',
    promptPrefix:
      'Candid outdoor street interview UGC, handheld smartphone camera, wireless clip-on mic visible, natural daylight, authentic passerby energy.',
    negativePrompt: 'no studio lighting, no scripted stiffness',
    isAnimated: false,
    isRetention: true,
  },
  fromCore('reaction-hook', 'talking-ugc', 'Reaction Hooks'),
  fromCore('ad-clone', 'talking-ugc', 'Ad Clone (Creator Swap)'),

  // 2. Explainers & Split-Screen
  fromCore('retention-split', 'explainers', 'Split-Screen Proof'),
  fromCore('retention-prompt-cards', 'explainers', 'Prompt Cards'),
  fromCore('whiteboard', 'explainers', 'The Talking Whiteboard Ad'),
  fromCore('stick-2d-explainer', 'explainers', 'The Stickman Explainer'),
  fromCore('breakdown-tierlist', 'explainers', 'The Rank Tier-List Reel'),
  {
    id: 'factory-cutaway',
    categoryId: 'explainers',
    adBeatValue: 'The Factory Cutaway Ad',
    label: 'Inside the Cell / Science Cutaway',
    shortLabel: 'Inside Cell',
    description: 'How-it-works cellular/cutaway diagram & 3D mechanism explainer.',
    aspectHint: '9:16 cutaway explainer',
    promptPrefix:
      'Clean editorial cutaway & cellular mechanism explainer showing internal product action and step-by-step transformation, crisp lighting, tactile diorama detail.',
    negativePrompt: 'no blurry text, no cluttered background',
    isAnimated: true,
    isRetention: false,
    sampleVideoUrl: '/style-samples/animation-energy-explainer.mp4',
    samplePosterUrl: '/style-samples/animation-energy-explainer.jpg',
  },
  {
    id: 'skeleton-explainer',
    categoryId: 'explainers',
    adBeatValue: 'Skeleton Clinical Explainer',
    label: 'Skeleton Clinical Explainer',
    shortLabel: 'Skeleton',
    description: '3D X-ray / skeleton anatomical breakdown highlighting posture, joints, or internal relief.',
    aspectHint: '9:16 3D X-ray breakdown',
    promptPrefix:
      'Clean 3D anatomical X-ray and skeleton cutaway explainer, highlighted target zones, smooth camera orbit, clinical visual clarity.',
    negativePrompt: 'no gore, no cluttered background text, no flat 2D lines',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/skeleton-clinical-explainer.mp4',
    samplePosterUrl: '/style-samples/skeleton-clinical-explainer.jpg',
  },

  // 3. Story, Docu & Drama
  fromCore('zelva-docu', 'story-docu', 'Zelva Documentary'),
  fromCore('sensblox-narrative', 'story-docu', 'SensBlox Narrative'),
  fromCore('documentary-depth', 'story-docu', 'The Documentary Ad'),
  fromCore('faceless-code-5', 'story-docu', 'Faceless Story'),
  {
    id: 'faceless-3-styles',
    categoryId: 'story-docu',
    adBeatValue: 'Lamplit Ink Story',
    label: 'Lamplit Ink (Faceless 3x)',
    shortLabel: 'Lamplit Ink',
    description: 'Hand-inked cartoon survival & narrative story in 9:16.',
    aspectHint: '9:16 hand-inked story',
    promptPrefix:
      'Hand-inked 9:16 cartoon survival story, warm lamplit shadows, expressive pen strokes, atmospheric storytelling.',
    negativePrompt: 'no modern 3D gloss, no webcam talking head',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/16-faceless-videos-3-styles-preview-all-3-styles.mp4',
    samplePosterUrl: '/nextphase-samples/16-faceless-videos-3-styles-preview-all-3-styles.jpg',
  },
  fromCore('ai-short-drama', 'story-docu', 'The Drama Mini-Episode Ad'),
  {
    id: 'hospital-scene',
    categoryId: 'story-docu',
    adBeatValue: 'Hospital Scene Drama',
    label: 'Hospital Scene Drama',
    shortLabel: 'Hospital',
    description: 'Cinematic hospital dialogue drama turning a tense moment into the product discovery.',
    aspectHint: '9:16 cinematic drama',
    promptPrefix:
      'Cinematic hospital corridor and examination room dialogue scene, shallow 35mm depth of field, motivated cool-warm practical lighting, emotional realism.',
    negativePrompt: 'no flat webcam lighting, no cartoon lines',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/style-samples/movie-hospital-dialogue.mp4',
    samplePosterUrl: '/style-samples/movie-hospital-dialogue.jpg',
  },
  {
    id: 'family-drama',
    categoryId: 'story-docu',
    adBeatValue: 'Family Transformation Drama',
    label: 'Family Transformation Drama',
    shortLabel: 'Family Drama',
    description: 'Emotional family story arc showing everyday struggle to confident transformation.',
    aspectHint: '9:16 family story',
    promptPrefix:
      'Warm cinematic family living-room drama, intimate medium close-ups, natural tungsten interior light, authentic emotional transformation arc.',
    negativePrompt: 'no sterile commercial gloss, no artificial slapstick',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/style-samples/movie-family-transformation.mp4',
    samplePosterUrl: '/style-samples/movie-family-transformation.jpg',
  },
  {
    id: 'cafe-conversation',
    categoryId: 'story-docu',
    adBeatValue: 'Café Conversation',
    label: 'Café Conversation',
    shortLabel: 'Café Chat',
    description: 'Candid two-person café dialogue sharing a natural recommendation over coffee.',
    aspectHint: '9:16 café dialogue',
    promptPrefix:
      'Candid two-person café table conversation, warm ambient morning window light, natural over-the-shoulder shot/reverse-shot framing.',
    negativePrompt: 'no stiff acting, no studio green screen',
    isAnimated: false,
    isRetention: true,
    sampleVideoUrl: '/style-samples/movie-cafe-dialogue.mp4',
    samplePosterUrl: '/style-samples/movie-cafe-dialogue.jpg',
  },
  {
    id: 'veteran-story',
    categoryId: 'story-docu',
    adBeatValue: 'Veteran Story',
    label: 'Veteran / Emotional Story',
    shortLabel: 'Veteran Story',
    description: 'Documentary-style personal redemption and resilience story with gritty atmosphere.',
    aspectHint: '9:16 docu story',
    promptPrefix:
      'Gritty documentary-style personal resilience narrative, moody natural window light, textured film grain, intimate portrait close-ups.',
    negativePrompt: 'no neon pop colors, no cartoonish exaggeration',
    isAnimated: false,
    isRetention: false,
    sampleVideoUrl: '/style-samples/movie-veterans-story.mp4',
    samplePosterUrl: '/style-samples/movie-veterans-story.jpg',
  },

  // 4. 3D & Animation
  fromCore('zackd-3d-explainer', 'animation-3d', 'Zack D. Films 3D', { label: 'Zack D. Films · 3D Explainer' }),
  fromCore('silver-noir-3d', 'animation-3d', '3D Documentary (Rockefeller)'),
  {
    id: 'panic-1907-3d',
    categoryId: 'animation-3d',
    adBeatValue: '3D Documentary (Panic 1907)',
    label: '3D History Docu (Panic 1907)',
    shortLabel: '3D History',
    description: 'Code-built 3D historical scene with dramatic narration & beat sync.',
    aspectHint: '9:16 3D history',
    promptPrefix:
      '3D Silver Noir historical documentary scene, dramatic volumetric lighting, realistic period props, smooth cinematic camera sweep.',
    negativePrompt: 'no flat 2D cartoon, no neon colors',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/26-3d-documentary-zack-d-films-preview-the-panic-of-1907.mp4',
    samplePosterUrl: '/nextphase-samples/26-3d-documentary-zack-d-films-preview-the-panic-of-1907.jpg',
  },
  fromCore('pixar-3d', 'animation-3d', 'The Pixar 3D Song Ad'),
  fromCore('retro-game-16bit', 'animation-3d', 'Retro 3D (PS1)'),
  fromCore('roblox-3d-story', 'animation-3d', 'Blocky 3D Story'),
  {
    id: 'arcade-motion-3d',
    categoryId: 'animation-3d',
    adBeatValue: 'Arcade Motion 3D',
    label: 'Arcade & Motion 3D Pack',
    shortLabel: 'Arcade 3D',
    description: '3D Roblox, Arcade Motion & kinetic 3D explainer combo.',
    aspectHint: '9:16 3D arcade',
    promptPrefix:
      'High-energy 3D arcade and blocky character animation, bold saturated highlights, snappy camera cuts.',
    negativePrompt: 'no photorealistic grain, no slow static frames',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/nextphase-samples/23-3-free-skills-roblox-arcade-motionv3-preview-all-3-skills.mp4',
    samplePosterUrl: '/nextphase-samples/23-3-free-skills-roblox-arcade-motionv3-preview-all-3-skills.jpg',
  },
  {
    id: 'eyeshine-3d-horror',
    categoryId: 'animation-3d',
    adBeatValue: 'Eyeshine 3D Horror',
    label: 'Eyeshine 3D Silhouette',
    shortLabel: 'Eyeshine 3D',
    description: 'Blender 3D moonlit forest silhouettes with glowing eyes.',
    aspectHint: '9:16 3D silhouette',
    promptPrefix:
      '3D Blender moonlit foggy pine forest, dramatic rim-lit human silhouettes, eerie glowing creature eyes in darkness.',
    negativePrompt: 'no bright daylight, no cartoon slapstick',
    isAnimated: true,
    isRetention: true,
  },
  {
    id: 'anime-comic',
    categoryId: 'animation-3d',
    adBeatValue: 'The Anime Trailer Ad',
    label: 'Anime / Comic Panel',
    shortLabel: 'Anime',
    description: 'High-contrast anime trailer or comic-book panel action cuts.',
    aspectHint: '9:16 anime / comic',
    promptPrefix:
      'High-contrast cel-shaded anime / graphic novel animation, dramatic speed lines, bold inked shadows, expressive dynamic framing.',
    negativePrompt: 'no photorealistic skin, no 3D plastic gloss',
    isAnimated: true,
    isRetention: true,
  },
  {
    id: 'animated-musical',
    categoryId: 'animation-3d',
    adBeatValue: 'Animated Musical Ad',
    label: 'Animated Musical / Song Ad',
    shortLabel: 'Song Ad',
    description: '3D animated musical story song pairing catchy vocals with vibrant character choreography.',
    aspectHint: '9:16 3D musical',
    promptPrefix:
      'Vibrant 3D animated musical sequence, expressive stylized family characters singing on beat, warm theatrical rim lighting, fluid choreography.',
    negativePrompt: 'no photorealistic webcam grain, no static talking head',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/song-family-story.mp4',
    samplePosterUrl: '/style-samples/song-family-story.jpg',
  },
  {
    id: 'transformation-song',
    categoryId: 'animation-3d',
    adBeatValue: 'Transformation Musical',
    label: 'Transformation Musical',
    shortLabel: 'Build Song',
    description: 'Rhythmic animated transformation song building energy beat by beat toward the reveal.',
    aspectHint: '9:16 rhythmic musical',
    promptPrefix:
      'Upbeat 3D animated transformation musical, rhythmic visual progression from problem to finished build, dynamic camera sweeps.',
    negativePrompt: 'no flat static frames, no dark muted lighting',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/song-construction-story.mp4',
    samplePosterUrl: '/style-samples/song-construction-story.jpg',
  },
  {
    id: 'animated-family-story',
    categoryId: 'animation-3d',
    adBeatValue: 'Animated Family Story',
    label: 'Animated Family Story',
    shortLabel: '3D Family',
    description: '3D stylized family story animation dramatizing everyday care and health moments.',
    aspectHint: '9:16 3D story',
    promptPrefix:
      'Stylized 3D CG family story animation, warm expressive character acting, cinematic depth of field, clean emotional framing.',
    negativePrompt: 'no photorealistic skin pores, no uncanny distortion',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/animation-hospital-story.mp4',
    samplePosterUrl: '/style-samples/animation-hospital-story.jpg',
  },
  {
    id: 'animated-short',
    categoryId: 'animation-3d',
    adBeatValue: 'Animated Short',
    label: 'Animated Short (30s)',
    shortLabel: '3D Short',
    description: 'Snappy 30s stylized animated narrative built for high completion rates.',
    aspectHint: '9:16 3D short',
    promptPrefix:
      'Snappy 3D stylized animated short film, crisp bold silhouettes, dynamic visual progression cues, vibrant rim lighting.',
    negativePrompt: 'no slow pans, no flat unlit backgrounds',
    isAnimated: true,
    isRetention: true,
    sampleVideoUrl: '/style-samples/animation-progress-story.mp4',
    samplePosterUrl: '/style-samples/animation-progress-story.jpg',
  },
];

export function findCatalogStyle(idOrBeat?: string): UnifiedStyleOption | undefined {
  if (!idOrBeat) return undefined;
  return UNIFIED_STYLE_CATALOG.find(
    (s) => s.id === idOrBeat || s.adBeatValue === idOrBeat || s.label === idOrBeat
  );
}
