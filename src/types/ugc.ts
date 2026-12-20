export type AdApprovalStatus = 'pending' | 'approved' | 'revise' | 'rejected';

export type AdPlatform = 'Meta' | 'TikTok' | 'Instagram' | 'YouTube';

export type AdFormat = string;

export type CreatorCategory = string;

export type MediaAssetKind = 'product' | 'broll' | 'before' | 'after';

export type RenderResolution = '480p' | '720p' | '1080p';

export interface MediaAsset {
  id: string;
  kind: MediaAssetKind;
  label: string;
  r2Key: string;
  url: string;
  tags: string[];
  createdAt: string;
}

export type VisualStyleMode = string;

export interface VisualStyleMeta {
  id: VisualStyleMode;
  label: string;
  shortLabel: string;
  description: string;
  aspectHint: string;
  promptPrefix: string;
  negativePrompt: string;
  isAnimated: boolean;
  isRetention: boolean;
  sampleVideoUrl?: string;
  samplePosterUrl?: string;
}

export type ContentMode = 'branded-ad' | 'organic-influencer';

export interface WardrobeItem {
  id: string;
  label: string;
  description: string;
  imageUrl?: string;
}

export interface ResearchAd {
  id: string;
  brand: string;
  platform: AdPlatform;
  format: AdFormat;
  daysRunning: number;
  hook: string;
  beatOrder: string[];
  proof: string;
  offer: string;
  cta: string;
  transcript: string;
  sourceUrl?: string;
  notes?: string;
  status: AdApprovalStatus;
  createdAt: string;
}

export interface CreatorPersona {
  id: string;
  name: string;
  role: string;
  category: Exclude<CreatorCategory, 'All'>;
  identity: string;
  wardrobe: string;
  setting: string;
  voiceStyle: string;
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  avatarUrl?: string;
  outfitImageUrl?: string;
  faceLockUrl?: string;
  sheetUrl?: string;
  voicesheetUrl?: string;
  wardrobeCloset?: WardrobeItem[];
  activeWardrobeId?: string;
  builtIn?: boolean;
  createdAt: string;
}

export type PipelineStage =
  | 'SCRIPTING'
  | 'TTS_AUDIO'
  | 'PROMPT_EXPAND'
  | 'MINIMAX_H3'
  | 'VPS_EDIT'
  | 'READY'
  | 'DLQ';

export interface SceneItem {
  id: string;
  batchId: string;
  index: number;
  hookTactic: string;
  videoStyle: AdFormat;
  hookLine: string;
  spokenScript: string;
  wordCount: number;
  estimatedSeconds: number;
  shotAPrompt: string;
  shotBPrompt: string;
  shotCPrompt: string;
  captionB: string;
  captionC: string;
  cameraMove: string;
  vastNodeIndex?: number;
  stage: PipelineStage;
  retries: number;
  errorLog?: string;
  audioDataUrl?: string;
  keyframeAUrl?: string;
  keyframeBUrl?: string;
  keyframeCUrl?: string;
  keyframeApproved?: boolean;
  finalVideoUrl?: string;
  rawShotKeys?: string[];
  mediaAssetIds?: string[];
  visualStyle?: VisualStyleMode;
  contentMode?: ContentMode;
  updatedAt: string;
}

export interface VideoBatch {
  id: string;
  title: string;
  product: string;
  audience: string;
  offer: string;
  objection: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  targetCount: number;
  vastServers: number;
  durationSec: number;
  budgetCapNgn: number;
  estimatedCostNgn: number;
  creatorId?: string;
  creatorName?: string;
  creatorAvatarUrl?: string;
  audioPreset?: string;
  contentMode?: ContentMode;
  visualStyle?: VisualStyleMode;
  renderResolution?: RenderResolution;
  hookVariants?: number;
  startFrameAsymmetry?: boolean;
  customSystemInstruction?: string;
  status: 'active' | 'completed' | 'paused' | 'failed';
  createdAt: string;
  scenes: SceneItem[];
}

export interface UrlCopyVariation {
  id: string;
  index: number;
  format: AdFormat;
  angle: string;
  cameraAngle: string;
  durationSec: number;
  hook: string;
  script: string;
  visualDirection: string;
  cta: string;
}

export interface UrlScanResult {
  id: string;
  url: string;
  pageTitle: string;
  productSummary: string;
  targetAudience: string;
  coreOffer: string;
  painPoints: string[];
  copies: UrlCopyVariation[];
  createdAt: string;
}

export interface InfraConfig {
  vastServers: number;
  gpuModel: string;
  promptExpander: string;
  videoEngine: string;
  vpsEditor: string;
  loudnormTarget: string;
  cropBottom8Pct: boolean;
  captionStyle: string;
  musicDuckDb: number;
  cloudDelivery: string;
  outputBucketPath: string;
}

export type TrackerStatus = 'Testing' | 'Live' | 'Winner' | 'Killed';

export interface TrackerEntry {
  id: string;
  date: string;
  hook: string;
  format: AdFormat;
  platform: AdPlatform;
  views: number;
  status: TrackerStatus;
  notes?: string;
  createdAt: string;
}

export interface CameraMoveSpec {
  tag: string;
  name: string;
  intent: string;
  cameraLine: string;
  needsStartEndFrames: boolean;
  startFrameHint?: string;
  endFrameHint?: string;
}

export interface HookTactic {
  id: string;
  label: string;
  principle: string;
  formulas: string[];
}

export interface StudioDraft {
  creatorId: string;
  avatarUrl?: string;
  outfitImageUrl?: string;
  identity: string;
  wardrobe: string;
  voiceStyle: string;
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  product: string;
  productDetails: string;
  setting: string;
  shotType: string;
  emotion: string;
  adBeat: string;
  cameraTag: string;
  spokenLine: string;
  actionB: string;
  surfaceB: string;
  actionC: string;
  useVideoReadyClean: boolean;
  contentMode?: ContentMode;
  visualStyle?: VisualStyleMode;
  renderResolution?: RenderResolution;
  hookVariants?: number;
  startFrameAsymmetry?: boolean;
  customStylePrompt?: string;
  customSystemInstruction?: string;
}

// --- STAGE 0: COMPETITOR AD SPY & FORMAT CLONER ---
export interface FormatBlueprint {
  hookDevice: string;
  sceneDurations: string[];
  cameraAngles: string[];
  visualProofStyle: string;
  ctaTiming: string;
  pacingNotes: string;
}

// --- MODE B: STANDALONE FULL-STACK VIDEO EDITOR (<$10/MO) ---
export type TopAppMode = 'spy' | 'factory' | 'editor' | 'publisher';

export type EditorJobType = 'LONG_TO_SHORTS' | 'FULL_YOUTUBE_EDIT';

export type CaptionPresetId =
  | 'hormozi-bounce'
  | 'clean-pill'
  | 'highlighter-sweep'
  | 'minimal-podcast'
  | 'cinematic-blur'
  | 'karaoke-fill'
  | 'neon-glow'
  | 'typewriter-docu'
  | 'spotlight-stage'
  | 'editorial-serif';

export type CaptionPosition = 'top' | 'middle' | 'bottom';

export interface EditorBrandKit {
  id: string;
  name: string;
  primaryHex: string;
  accentHex: string;
  fontFamily: string;
  captionPreset: CaptionPresetId;
  captionPosition: CaptionPosition;
  headshotUrl?: string;
  createdAt: string;
}

export interface EditorThumbnailVariant {
  id: string;
  hookText: string;
  aspect: '16:9' | '9:16';
  r2Url: string;
}

export interface EditorJob {
  id: string;
  jobType: EditorJobType;
  sourceUrl?: string;
  sourceR2Key?: string;
  brandKitId: string;
  captionPreset: CaptionPresetId;
  captionPosition: CaptionPosition;
  clipCount: number;
  status: 'QUEUED' | 'SILENCE_STRIP' | 'QWEN4_DIRECT' | 'RENDERING' | 'READY' | 'FAILED';
  outputVideos: string[];
  thumbnails: EditorThumbnailVariant[];
  errorLog?: string;
  createdAt: string;
}

// --- MODE C: AUTO-PUBLISHING MODULE (YT, IG, FB + POSTIZ) ---
export type PublishPlatform = 'youtube' | 'instagram' | 'facebook' | 'postiz';

export interface PublishJob {
  id: string;
  r2VideoUrl: string;
  r2ThumbnailUrl?: string;
  platforms: PublishPlatform[];
  title: string;
  caption: string;
  tags: string[];
  scheduleTime?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED';
  platformResults?: Record<string, { ok: boolean; postId?: string; url?: string; error?: string }>;
  createdAt: string;
}
