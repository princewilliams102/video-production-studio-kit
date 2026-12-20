import type {
  AdApprovalStatus,
  AdFormat,
  AdPlatform,
  ContentMode,
  CreatorCategory,
  CreatorPersona,
  EditorBrandKit,
  EditorJob,
  FormatBlueprint,
  InfraConfig,
  MediaAsset,
  MediaAssetKind,
  PipelineStage,
  PublishJob,
  PublishPlatform,
  RenderResolution,
  ResearchAd,
  SceneItem,
  TrackerEntry,
  TrackerStatus,
  UrlCopyVariation,
  UrlScanResult,
  VideoBatch,
  VisualStyleMode,
  WardrobeItem,
} from '../../src/types/ugc';

export interface Env {
  DB: D1Database;
  CLOUD_DRIVE: R2Bucket;
  VIDEO_QUEUE: Queue<VideoQueueMessage>;
  OPENROUTER_API_KEY?: string;
  OPENAI_API_KEY?: string;
  GEMINI_API_KEY?: string;
  VASTAI_API_KEY?: string;
  MCP_BEARER_TOKEN?: string;
  CORS_ORIGIN?: string;
  DEFAULT_OPENROUTER_MODEL?: string;
  WAN_EXPANDER_MODEL?: string;
  CRAWL4AI_URL?: string;
  VPS_EDIT_ENDPOINT?: string;
  POSTIZ_WEBHOOK_URL?: string;
  MAX_COST_PER_MINUTE_NGN?: string;
  IDLE_WATCHDOG_MINUTES?: string;
  AI?: Ai;
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string;
  OPENROUTER_VIDEO_MODEL?: string;
  PUBLIC_WORKER_URL?: string;
}

export interface VideoQueueMessage {
  sceneId: string;
  batchId: string;
  stage: PipelineStage;
  simulateFail?: boolean;
}

interface BatchRow {
  id: string;
  title: string;
  product: string;
  audience: string;
  offer: string;
  objection: string;
  aspect_ratio: '9:16' | '16:9' | '1:1';
  target_count: number;
  vast_servers: number;
  duration_sec: number;
  budget_cap_ngn: number;
  estimated_cost_ngn: number;
  creator_id: string | null;
  creator_name: string | null;
  creator_avatar_url: string | null;
  audio_preset: string | null;
  content_mode: ContentMode;
  visual_style: VisualStyleMode;
  render_resolution?: RenderResolution;
  hook_variants?: number;
  start_frame_asymmetry?: boolean | number;
  custom_system_instruction?: string | null;
  status: 'active' | 'completed' | 'paused' | 'failed';
  active_vast_pod_id: string | null;
  spent_ngn: number;
  cost_per_minute_ngn: number;
  watchdog_countdown_sec: number;
  last_progress_at: string;
  created_at: string;
}

interface SceneRow {
  id: string;
  batch_id: string;
  scene_index: number;
  hook_tactic: string;
  video_style: AdFormat;
  hook_line: string;
  spoken_script: string;
  word_count: number;
  estimated_seconds: number;
  shot_a_prompt: string;
  shot_b_prompt: string;
  shot_c_prompt: string;
  caption_b: string;
  caption_c: string;
  camera_move: string;
  vast_node_index: number | null;
  stage: PipelineStage;
  retries: number;
  error_log: string | null;
  audio_data_url: string | null;
  keyframe_a_url: string | null;
  keyframe_b_url: string | null;
  keyframe_c_url: string | null;
  keyframe_approved: number;
  final_video_url: string | null;
  raw_shot_keys_json: string;
  media_asset_ids_json: string;
  visual_style: VisualStyleMode;
  content_mode: ContentMode;
  updated_at: string;
}

interface CreatorRow {
  id: string;
  name: string;
  role: string;
  category: Exclude<CreatorCategory, 'All'>;
  identity: string;
  wardrobe: string;
  setting: string;
  voice_style: string;
  voice_name: CreatorPersona['voiceName'];
  avatar_url: string | null;
  face_lock_url: string | null;
  sheet_url: string | null;
  voicesheet_url: string | null;
  wardrobe_closet_json: string;
  active_wardrobe_id: string | null;
  built_in: number;
  created_at: string;
}

interface MediaAssetRow {
  id: string;
  kind: MediaAssetKind;
  label: string;
  r2_key: string;
  url: string;
  tags_json: string;
  created_at: string;
}

interface ResearchAdRow {
  id: string;
  brand: string;
  platform: AdPlatform;
  format: AdFormat;
  days_running: number;
  hook: string;
  beat_order_json: string;
  proof: string;
  offer: string;
  cta: string;
  transcript: string;
  source_url: string | null;
  notes: string | null;
  status: AdApprovalStatus;
  created_at: string;
}

interface TrackerRow {
  id: string;
  date: string;
  hook: string;
  format: AdFormat;
  platform: AdPlatform;
  views: number;
  status: TrackerStatus;
  notes: string | null;
  created_at: string;
}

interface UrlScanRow {
  id: string;
  url: string;
  page_title: string;
  product_summary: string;
  target_audience: string;
  core_offer: string;
  pain_points_json: string;
  copies_json: string;
  created_at: string;
}

interface InfraRow {
  id: string;
  vast_servers: number;
  gpu_model: InfraConfig['gpuModel'];
  prompt_expander: string;
  video_engine: string;
  vps_editor: string;
  loudnorm_target: string;
  crop_bottom_8_pct: number;
  caption_style: string;
  music_duck_db: number;
  cloud_delivery: InfraConfig['cloudDelivery'];
  output_bucket_path: string;
}

interface DlqLogRow {
  id: string;
  scene_id: string;
  batch_id: string;
  stage: string;
  error_message: string;
  payload_json: string;
  attempts: number;
  created_at: string;
}

interface BrandKitRow {
  id: string;
  name: string;
  primary_hex: string;
  accent_hex: string;
  font_family: string;
  caption_preset: EditorBrandKit['captionPreset'];
  caption_position: EditorBrandKit['captionPosition'];
  headshot_url: string | null;
  created_at: string;
}

interface EditorJobRow {
  id: string;
  job_type: EditorJob['jobType'];
  source_url: string | null;
  source_r2_key: string | null;
  brand_kit_id: string;
  caption_preset: EditorJob['captionPreset'];
  caption_position: EditorJob['captionPosition'];
  clip_count: number;
  status: EditorJob['status'];
  output_videos_json: string;
  thumbnails_json: string;
  error_log: string | null;
  created_at: string;
}

interface PublishJobRow {
  id: string;
  r2_video_url: string;
  r2_thumbnail_url: string | null;
  platforms_json: string;
  title: string;
  caption: string;
  tags_json: string;
  schedule_time: string | null;
  status: PublishJob['status'];
  platform_results_json: string;
  created_at: string;
}

interface OAuthTokenRow {
  platform: PublishPlatform;
  access_token: string;
  refresh_token: string | null;
  account_id: string | null;
  account_name: string | null;
  expires_at: string | null;
  updated_at: string;
}

interface CreateBatchInput {
  title?: string;
  name?: string;
  brief?: string;
  product?: string;
  audience?: string;
  offer?: string;
  objection?: string;
  aspectRatio?: '9:16' | '16:9' | '1:1';
  targetCount?: number;
  videoCount?: number;
  vastServers?: number;
  durationSec?: number;
  plan?: { visualStyle: string; aspectRatio: string; durationSec: number; cuts: number[]; labels: string[] };
  budgetCapNgn?: number;
  creatorId?: string;
  creatorName?: string;
  creatorAvatarUrl?: string;
  creatorIdentity?: string;
  creatorWardrobe?: string;
  audioPreset?: string;
  videoStyle?: AdFormat;
  visualStyle?: VisualStyleMode;
  contentMode?: ContentMode;
  renderResolution?: RenderResolution;
  hookVariants?: number;
  startFrameAsymmetry?: boolean;
  customStylePrompt?: string;
  customSystemInstruction?: string;
  mediaAssetIds?: string[];
  prefilledCopies?: UrlCopyVariation[];
}

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const VALID_FORMATS: ReadonlyArray<AdFormat> = [
  'Talking Head',
  'Plain UGC + VO',
  'Animated Graphics',
  'Doctor Authority',
  'Demo First',
  'Before / After',
  'Unboxing',
  'Walk & Talk',
  'Reaction',
];

const VALID_VOICES: ReadonlyArray<CreatorPersona['voiceName']> = [
  'Kore',
  'Puck',
  'Charon',
  'Fenrir',
  'Zephyr',
];
const VALID_STAGES: ReadonlyArray<PipelineStage> = [
  'SCRIPTING',
  'TTS_AUDIO',
  'PROMPT_EXPAND',
  'MINIMAX_H3',
  'VPS_EDIT',
  'READY',
  'DLQ',
];

const VALID_VISUAL_STYLES: ReadonlyArray<VisualStyleMode> = [
  'photoreal-ugc',
  'pixar-3d',
  'stick-2d-explainer',
  'retention-split',
  'retention-prompt-cards',
];

const VALID_CONTENT_MODES: ReadonlyArray<ContentMode> = [
  'branded-ad',
  'organic-influencer',
];

const VALID_MEDIA_KINDS: ReadonlyArray<MediaAssetKind> = [
  'product',
  'broll',
  'before',
  'after',
];

const NEXT_STAGE_MAP: Partial<Record<PipelineStage, PipelineStage>> = {
  SCRIPTING: 'PROMPT_EXPAND',
  PROMPT_EXPAND: 'MINIMAX_H3',
  MINIMAX_H3: 'VPS_EDIT',
  TTS_AUDIO: 'VPS_EDIT',
  VPS_EDIT: 'READY',
};

const HOOK_TACTICS = [
  'Pattern Interrupt',
  'Curiosity Gap',
  'Direct Pain Callout',
  'Myth Bust',
  'Social Proof',
  'Before / After Contrast',
];

const CAMERA_MOVES = ['/handheld', '/push-in', '/orbit', '/whip-pan', '/selfie-walk'];

function corsHeaders(env: Env): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': env.CORS_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonResponse(env: Env, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(env),
    },
  });
}

function errorResponse(env: Env, message: string, status = 400): Response {
  return jsonResponse(env, { error: message }, status);
}

function parseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function parseJsonObject<T extends Record<string, unknown>>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as T)
      : fallback;
  } catch {
    return fallback;
  }
}

function maskToken(token: string | null | undefined): string | undefined {
  if (!token) return undefined;
  if (token.length <= 8) return '••••••••';
  return `${token.slice(0, 4)}••••${token.slice(-4)}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function normalizeFormat(value: unknown, fallback: AdFormat = 'Talking Head'): AdFormat {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      const exact = VALID_FORMATS.find((f) => f.toLowerCase() === trimmed.toLowerCase());
      return exact ?? trimmed;
    }
  }
  return fallback;
}

function normalizeRenderResolution(
  value: unknown,
  fallback: RenderResolution = '480p'
): RenderResolution {
  if (value === '480p' || value === '720p' || value === '1080p') {
    return value;
  }
  return fallback;
}

function normalizePlatform(value: unknown, fallback: AdPlatform = 'Meta'): AdPlatform {
  if (typeof value === 'string') {
    if (value.toLowerCase().includes('tiktok')) return 'TikTok';
    if (value.toLowerCase().includes('insta')) return 'Instagram';
    if (value.toLowerCase().includes('you')) return 'YouTube';
    if (value.toLowerCase().includes('meta')) return 'Meta';
  }
  return fallback;
}

function normalizeVisualStyle(
  value: unknown,
  fallback: VisualStyleMode = 'photoreal-ugc'
): VisualStyleMode {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return fallback;
}

function normalizeContentMode(
  value: unknown,
  fallback: ContentMode = 'branded-ad'
): ContentMode {
  if (typeof value === 'string' && VALID_CONTENT_MODES.includes(value as ContentMode)) {
    return value as ContentMode;
  }
  return fallback;
}

function normalizeMediaKind(
  value: unknown,
  fallback: MediaAssetKind = 'broll'
): MediaAssetKind {
  if (typeof value === 'string' && VALID_MEDIA_KINDS.includes(value as MediaAssetKind)) {
    return value as MediaAssetKind;
  }
  return fallback;
}

function mapMediaAssetRow(row: MediaAssetRow): MediaAsset {
  return {
    id: row.id,
    kind: normalizeMediaKind(row.kind),
    label: row.label,
    r2Key: row.r2_key,
    url: row.url,
    tags: parseJsonArray<string>(row.tags_json, []),
    createdAt: row.created_at,
  };
}

function mapSceneRow(row: SceneRow): SceneItem {
  return {
    id: row.id,
    batchId: row.batch_id,
    index: row.scene_index,
    hookTactic: row.hook_tactic,
    videoStyle: row.video_style,
    hookLine: row.hook_line,
    spokenScript: row.spoken_script,
    wordCount: row.word_count,
    estimatedSeconds: row.estimated_seconds,
    shotAPrompt: row.shot_a_prompt,
    shotBPrompt: row.shot_b_prompt,
    shotCPrompt: row.shot_c_prompt,
    captionB: row.caption_b,
    captionC: row.caption_c,
    cameraMove: row.camera_move,
    vastNodeIndex: row.vast_node_index ?? undefined,
    stage: row.stage,
    retries: row.retries,
    errorLog: row.error_log ?? undefined,
    audioDataUrl: row.audio_data_url ?? undefined,
    keyframeAUrl: row.keyframe_a_url ?? undefined,
    keyframeBUrl: row.keyframe_b_url ?? undefined,
    keyframeCUrl: row.keyframe_c_url ?? undefined,
    keyframeApproved: Boolean(row.keyframe_approved),
    finalVideoUrl: row.final_video_url ?? undefined,
    rawShotKeys: parseJsonArray<string>(row.raw_shot_keys_json, []),
    mediaAssetIds: parseJsonArray<string>(row.media_asset_ids_json, []),
    visualStyle: normalizeVisualStyle(row.visual_style),
    contentMode: normalizeContentMode(row.content_mode),
    updatedAt: row.updated_at,
  };
}

function mapBatchRow(row: BatchRow, scenes: SceneItem[]): VideoBatch {
  return {
    id: row.id,
    title: row.title,
    product: row.product,
    audience: row.audience,
    offer: row.offer,
    objection: row.objection,
    aspectRatio: row.aspect_ratio,
    targetCount: row.target_count,
    vastServers: row.vast_servers,
    durationSec: row.duration_sec,
    budgetCapNgn: row.budget_cap_ngn,
    estimatedCostNgn: row.estimated_cost_ngn,
    creatorId: row.creator_id ?? undefined,
    creatorName: row.creator_name ?? undefined,
    creatorAvatarUrl: row.creator_avatar_url ?? undefined,
    audioPreset: row.audio_preset ?? undefined,
    contentMode: normalizeContentMode(row.content_mode),
    visualStyle: normalizeVisualStyle(row.visual_style),
    renderResolution: normalizeRenderResolution(row.render_resolution, '480p'),
    hookVariants:
      typeof row.hook_variants === 'number' && Number.isFinite(row.hook_variants)
        ? Math.max(1, Math.min(20, Math.floor(row.hook_variants)))
        : 1,
    startFrameAsymmetry:
      row.start_frame_asymmetry === undefined || row.start_frame_asymmetry === null
        ? true
        : Boolean(row.start_frame_asymmetry),
    customSystemInstruction: row.custom_system_instruction ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    scenes,
  };
}

function mapCreatorRow(row: CreatorRow): CreatorPersona {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    category: row.category,
    identity: row.identity,
    wardrobe: row.wardrobe,
    setting: row.setting,
    voiceStyle: row.voice_style,
    voiceName: VALID_VOICES.includes(row.voice_name) ? row.voice_name : 'Kore',
    avatarUrl: row.avatar_url ?? undefined,
    faceLockUrl: row.face_lock_url ?? undefined,
    sheetUrl: row.sheet_url ?? undefined,
    voicesheetUrl: row.voicesheet_url ?? undefined,
    wardrobeCloset: parseJsonArray<WardrobeItem>(row.wardrobe_closet_json, []),
    activeWardrobeId: row.active_wardrobe_id ?? undefined,
    builtIn: Boolean(row.built_in),
    createdAt: row.created_at,
  };
}

function mapResearchAdRow(row: ResearchAdRow): ResearchAd {
  return {
    id: row.id,
    brand: row.brand,
    platform: row.platform,
    format: row.format,
    daysRunning: row.days_running,
    hook: row.hook,
    beatOrder: parseJsonArray<string>(row.beat_order_json, []),
    proof: row.proof,
    offer: row.offer,
    cta: row.cta,
    transcript: row.transcript,
    sourceUrl: row.source_url ?? undefined,
    notes: row.notes ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapTrackerRow(row: TrackerRow): TrackerEntry {
  return {
    id: row.id,
    date: row.date,
    hook: row.hook,
    format: row.format,
    platform: row.platform,
    views: row.views,
    status: row.status,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

function mapUrlScanRow(row: UrlScanRow): UrlScanResult {
  return {
    id: row.id,
    url: row.url,
    pageTitle: row.page_title,
    productSummary: row.product_summary,
    targetAudience: row.target_audience,
    coreOffer: row.core_offer,
    painPoints: parseJsonArray<string>(row.pain_points_json, []),
    copies: parseJsonArray<UrlCopyVariation>(row.copies_json, []),
    createdAt: row.created_at,
  };
}

function mapInfraRow(row: InfraRow): InfraConfig {
  return {
    vastServers: row.vast_servers,
    gpuModel: row.gpu_model,
    promptExpander: row.prompt_expander,
    videoEngine: row.video_engine,
    vpsEditor: row.vps_editor,
    loudnormTarget: row.loudnorm_target,
    cropBottom8Pct: Boolean(row.crop_bottom_8_pct),
    captionStyle: row.caption_style,
    musicDuckDb: row.music_duck_db,
    cloudDelivery: row.cloud_delivery,
    outputBucketPath: row.output_bucket_path,
  };
}

async function getSetting(db: D1Database, key: string, fallback: string): Promise<string> {
  const row = await db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .bind(key)
    .first<{ value: string }>();
  return row?.value ?? fallback;
}

async function setSetting(db: D1Database, key: string, value: string): Promise<void> {
  await db
    .prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
    )
    .bind(key, value)
    .run();
}

async function resolveApiKey(
  db: D1Database,
  envValue: string | undefined,
  settingKey: string
): Promise<string> {
  if (envValue && envValue.trim()) return envValue.trim();
  const saved = await getSetting(db, settingKey, '');
  return saved.trim();
}

async function getInfraConfig(db: D1Database): Promise<InfraConfig> {
  const row = await db
    .prepare('SELECT * FROM infra_config WHERE id = ?')
    .bind('default')
    .first<InfraRow>();

  if (row) return mapInfraRow(row);

  return {
    vastServers: 6,
    gpuModel: 'L40S 48GB',
    promptExpander: 'Qwen 4.0 / HappyWan',
    videoEngine: 'MiniMax H3 (Vast.ai GPU)',
    vpsEditor: 'VPS Qwen 4 + Faster-Whisper + FFmpeg',
    loudnormTarget: '-14 LUFS',
    cropBottom8Pct: true,
    captionStyle: 'Bold mobile-safe white + lime highlight',
    musicDuckDb: -18,
    cloudDelivery: 'Cloudflare R2',
    outputBucketPath: 'r2://adfoundry-renders/ng-ugc/',
  };
}

async function callOpenRouterJson<T>(
  env: Env,
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  const apiKey = await resolveApiKey(env.DB, env.OPENROUTER_API_KEY, 'openrouter_api_key');
  if (!apiKey) return null;

  const model = await getSetting(
    env.DB,
    'openrouter_model',
    env.DEFAULT_OPENROUTER_MODEL ?? 'anthropic/claude-3.5-sonnet'
  );

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://cutline.pages.dev',
        'X-Title': 'Cutline UGC Studio',
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!res.ok) return null;

    const payload = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return null;

    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

interface GeneratedSceneDraft {
  index: number;
  hookTactic: string;
  videoStyle: AdFormat;
  hookLine: string;
  spokenScript: string;
  shotAPrompt: string;
  shotBPrompt: string;
  shotCPrompt: string;
  captionB: string;
  captionC: string;
  cameraMove: string;
}

const START_FRAME_ASYMMETRY_PROMPT_RULE =
  'START-FRAME ASYMMETRY (MANDATORY): In shotAPrompt, shotBPrompt, and shotCPrompt, describe a plain unbranded pack/container in the still frame (the real product label is composited later in VPS FFmpeg—never ask the model to render brand text), explicitly ban "bokeh" and "portrait mode" (deep phone-camera focus, zero artificial blur), and include 2-3 lived-in everyday objects in frame (e.g. keys, mug, folded receipt, charging cable).';

function withStartFrameAsymmetry(prompt: string, enabled: boolean): string {
  const trimmed = prompt.trim();
  if (!enabled) return trimmed;
  if (/start-frame asymmetry|no bokeh|unbranded pack/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed} [Start-Frame Asymmetry: plain unbranded pack in still, real label composited in VPS FFmpeg, no bokeh, no portrait mode, 2-3 lived-in everyday objects in frame]`;
}

function explainerShots(product: string, direction = '') {
  const look = '3D scenario explainer, precise cutaway geometry, dramatic rim lighting. ' + direction;
  return [
    look + ' Orbit ' + product + ' and reveal the problem inside.',
    look + ' Push through the cross-section and animate how the mechanism works.',
    look + ' Reassemble ' + product + ' and pull back to a clean product hero with CTA space.',
  ];
}

function buildFallbackSceneDrafts(input: {
  visualStyle?: string;
  product: string;
  audience: string;
  offer: string;
  objection: string;
  count: number;
  durationSec: number;
  videoStyle: AdFormat;
  creatorIdentity: string;
  creatorWardrobe: string;
  hookVariants?: number;
  startFrameAsymmetry?: boolean;
  customStylePrompt?: string;
}): GeneratedSceneDraft[] {
  const drafts: GeneratedSceneDraft[] = [];
  const shortProduct = input.product.slice(0, 60) || 'this product';
  const animated = input.visualStyle === 'zackd-3d-explainer';
  const shots = explainerShots(shortProduct, input.customStylePrompt);
  const hookVariants = Math.max(1, Math.min(20, Math.floor(input.hookVariants ?? 1)));
  const startFrameAsymmetry = input.startFrameAsymmetry ?? true;
  const styleSuffix = input.customStylePrompt?.trim() ? ` Style: ${input.customStylePrompt.trim()}.` : '';
  const sharedBody = `${input.offer ? `Right now, ${input.offer}.` : ''} Built for ${input.audience || 'everyday buyers'} who want real proof without guesswork. Tap the link below to get yours today.`.trim();

  const hookTemplates = [
    (p: string, obj: string) => `Wait—if you've been struggling with ${obj || 'finding real results'}, look at ${p}.`,
    (p: string) => `Honestly, nobody told me ${p} works this fast until I tried it myself.`,
    (p: string) => `I almost scrolled past ${p} until I saw the real proof.`,
    (p: string, obj: string) => `Stop wasting money on ${obj || 'fake alternatives'}—try ${p} instead.`,
    (p: string) => `Three seconds to show you why everyone is switching to ${p}.`,
  ];

  for (let i = 1; i <= input.count; i += 1) {
    const tactic = HOOK_TACTICS[(i - 1) % HOOK_TACTICS.length];
    const cameraMove = CAMERA_MOVES[(i - 1) % CAMERA_MOVES.length];
    const baseHook = hookTemplates[(i - 1) % hookTemplates.length](shortProduct, input.objection);
    const hookLine = hookVariants > 1 && i > hookTemplates.length ? `Hook #${i}: ${baseHook}` : baseHook;
    const spokenScript = `${hookLine} ${sharedBody}`;

    const rawShotA = `Handheld front-camera selfie MCU of ${input.creatorIdentity}, wearing ${input.creatorWardrobe}, natural daylight, speaking directly to lens about ${shortProduct}.${styleSuffix} ${cameraMove}`;
    const rawShotB = `Tight macro close-up of ${shortProduct} in hand, crisp surface detail, soft window light, authentic UGC texture.${styleSuffix}`;
    const rawShotC = `Warm lifestyle result shot showing confident creator holding ${shortProduct} and smiling naturally, clean everyday background.${styleSuffix}`;

    drafts.push({
      index: i,
      hookTactic: tactic,
      videoStyle: input.videoStyle,
      hookLine,
      spokenScript,
      shotAPrompt: animated ? shots[0] : withStartFrameAsymmetry(rawShotA, startFrameAsymmetry),
      shotBPrompt: animated ? shots[1] : withStartFrameAsymmetry(rawShotB, startFrameAsymmetry),
      shotCPrompt: animated ? shots[2] : withStartFrameAsymmetry(rawShotC, startFrameAsymmetry),
      captionB: shortProduct.slice(0, 28),
      captionC: (input.offer || 'Order yours today').slice(0, 32),
      cameraMove,
    });
  }
  return drafts;
}

async function generateBatchSceneDrafts(
  env: Env,
  input: {
    product: string;
    audience: string;
    offer: string;
    objection: string;
    count: number;
    durationSec: number;
    aspectRatio?: '9:16' | '16:9' | '1:1';
    videoStyle: AdFormat;
    visualStyle: VisualStyleMode;
    contentMode: ContentMode;
    audioPreset: string;
    creatorIdentity: string;
    creatorWardrobe: string;
    hookVariants?: number;
    startFrameAsymmetry?: boolean;
    customStylePrompt?: string;
    customSystemInstruction?: string;
  }
): Promise<GeneratedSceneDraft[]> {
  const hookVariants = Math.max(1, Math.min(20, Math.floor(input.hookVariants ?? 1)));
  const startFrameAsymmetry = input.visualStyle !== 'zackd-3d-explainer' && (input.startFrameAsymmetry ?? true);
  const customStylePrompt = input.customStylePrompt?.trim() || '';
  const customSystemInstruction = input.customSystemInstruction?.trim() || '';

  const modeHint =
    input.contentMode === 'organic-influencer'
      ? 'Content Mode: Organic Influencer storytelling/educational reel (no hard-sell ad CTA; focus on relatability, story, and comment/save engagement).'
      : 'Content Mode: Direct-response Branded UGC Ad (hook, proof, offer, and clear Shop/Order CTA).';
  const styleHint =
    input.visualStyle === 'pixar-3d'
      ? 'Visual Engine: Pixar-inspired 3D animated character with subsurface scattering and expressive lighting.'
      : input.visualStyle === 'stick-2d-explainer'
        ? 'Visual Engine: Minimalist 2D vector stick-figure explainer animation with crisp flat-motion callouts.'
        : input.visualStyle === 'retention-split'
          ? 'Visual Engine: High-retention 9:16 dual-zone split-screen pairing speaker with B-roll/Before-After proof.'
          : input.visualStyle === 'retention-prompt-cards'
            ? 'Visual Engine: Talking-head center frame with negative space above head for floating UI prompt & result cards.'
            : `Visual Engine: ${input.visualStyle}. Follow the selected style direction for every shot.`;

  const hookVariantsRule =
    hookVariants > 1
      ? `\nHOOK-TESTING MODE (${hookVariants} HOOK VARIANTS): Generate exactly ${hookVariants} scenes that share the EXACT SAME middle/CTA body in spokenScript (and consistent shotBPrompt/shotCPrompt), varying ONLY the specified opening hookLine (and corresponding opening line of spokenScript + shotAPrompt).`
      : '';
  const asymmetryRule = startFrameAsymmetry ? `\n${START_FRAME_ASYMMETRY_PROMPT_RULE}` : '';
  const aspectRule =
    input.aspectRatio === '16:9'
      ? '\nTarget Aspect Ratio: 16:9 widescreen horizontal framing, rule-of-thirds headroom, cinematic wide composition.'
      : '\nTarget Aspect Ratio: 9:16 vertical smartphone framing, safe-zone centered for Reels/TikTok/Shorts.';
  const customStyleRule = customStylePrompt ? `\nCustom Style Direction: ${customStylePrompt}` : '';

const NIGERIAN_COPY_ENGINE_RULES = `NIGERIAN UGC COPY ENGINE RULES:
- Register Lock: Pick ONE register matching the tone (Educated/Clinical Nigerian English, Conversational Lagos/Abuja Urban with max 1-2 light markers per 15s like "omo" or "abeg", or Full Pidgin). Never stack slang in every sentence.
- Straight-Hit Frameworks: Rotate across (A) Skeptic/Anti-Scam ("I thought this was another Instagram packaging scam until..."), (B) Authority Myth-Buster, (C) One-Number Naira Anchor ("₦X/day vs..."), and (D) Organic Gist (for organic-influencer mode).
- Concrete Local Context: Use real Nigerian friction (fake-product anxiety, Lagos/Abuja delivery, heat/humidity, POS/WhatsApp ordering, NAFDAC/batch proof, Pay on Delivery).
- No-BS Rule: Never invent fake testimonials, fake urgency, or generic AI hype ("revolutionary", "game-changing", "unlock your potential"). AI creators explain and demonstrate—never claim personal medical cures.
- Hook <= 12 words (sayable in <= 2.5s). Spoken script <= 2.5 words/sec. Captions (captionB/captionC) = 2-5 punchy words.`;

  const baseSystemPrompt = `You are an expert Nigerian & DTC UGC ad director. Return strictly valid JSON:
{
  "scenes": [
    {
      "index": 1,
      "hookTactic": "Skeptic / Anti-Scam",
      "videoStyle": "Talking Head",
      "hookLine": "...",
      "spokenScript": "...",
      "shotAPrompt": "...",
      "shotBPrompt": "...",
      "shotCPrompt": "...",
      "captionB": "2-5 word display caption",
      "captionC": "2-5 word display CTA",
      "cameraMove": "/handheld"
    }
  ]
}
Keep spokenScript natural for ${input.durationSec}s (${Math.round(input.durationSec * 2.3)} words max) in ${input.audioPreset} tone.
${NIGERIAN_COPY_ENGINE_RULES}
${modeHint}
${styleHint}${aspectRule}${hookVariantsRule}${asymmetryRule}${customStyleRule}`;

  const systemPrompt = customSystemInstruction
    ? `${customSystemInstruction}\n\n${baseSystemPrompt}`
    : baseSystemPrompt;

  const userPrompt = `Create ${input.count} ${hookVariants > 1 ? 'hook-variant scenes (1 shared body + N distinct opening hooks)' : 'distinct variations'} for:
Topic/Product: ${input.product}
Audience: ${input.audience}
Offer/Takeaway: ${input.offer}
Objection/Tension: ${input.objection}
Format: ${input.videoStyle}
Visual Style: ${input.visualStyle}
Content Mode: ${input.contentMode}
Creator: ${input.creatorIdentity}, wearing ${input.creatorWardrobe}${customStylePrompt ? `\nCustom Style Prompt: ${customStylePrompt}` : ''}`;

  const ai = await callOpenRouterJson<{ scenes?: Array<Partial<GeneratedSceneDraft>> }>(
    env,
    systemPrompt,
    userPrompt
  );

  if (!ai?.scenes || !Array.isArray(ai.scenes) || ai.scenes.length === 0) {
    return buildFallbackSceneDrafts(input);
  }

  const fallback = buildFallbackSceneDrafts(input);
  return Array.from({ length: input.count }, (_, idx) => {
    const item = ai.scenes?.[idx] ?? {};
    const fb = fallback[idx];
    return {
      index: idx + 1,
      hookTactic: item.hookTactic?.trim() || fb.hookTactic,
      videoStyle: normalizeFormat(item.videoStyle, fb.videoStyle),
      hookLine: item.hookLine?.trim() || fb.hookLine,
      spokenScript: item.spokenScript?.trim() || fb.spokenScript,
      shotAPrompt: withStartFrameAsymmetry(item.shotAPrompt?.trim() || fb.shotAPrompt, startFrameAsymmetry),
      shotBPrompt: withStartFrameAsymmetry(item.shotBPrompt?.trim() || fb.shotBPrompt, startFrameAsymmetry),
      shotCPrompt: withStartFrameAsymmetry(item.shotCPrompt?.trim() || fb.shotCPrompt, startFrameAsymmetry),
      captionB: item.captionB?.trim() || fb.captionB,
      captionC: item.captionC?.trim() || fb.captionC,
      cameraMove: item.cameraMove?.trim() || fb.cameraMove,
    };
  });
}

async function listBatches(db: D1Database): Promise<VideoBatch[]> {
  const { results: batchRows } = await db
    .prepare('SELECT * FROM batches ORDER BY created_at DESC')
    .all<BatchRow>();

  const { results: sceneRows } = await db
    .prepare('SELECT * FROM scenes ORDER BY scene_index ASC, id ASC')
    .all<SceneRow>();

  const scenesByBatch = new Map<string, SceneItem[]>();
  for (const row of sceneRows) {
    const list = scenesByBatch.get(row.batch_id) ?? [];
    list.push(mapSceneRow(row));
    scenesByBatch.set(row.batch_id, list);
  }

  return batchRows.map((b) => mapBatchRow(b, scenesByBatch.get(b.id) ?? []));
}

async function getBatchById(db: D1Database, batchId: string): Promise<VideoBatch | null> {
  const batchRow = await db
    .prepare('SELECT * FROM batches WHERE id = ?')
    .bind(batchId)
    .first<BatchRow>();

  if (!batchRow) return null;

  const { results: sceneRows } = await db
    .prepare('SELECT * FROM scenes WHERE batch_id = ? ORDER BY scene_index ASC, id ASC')
    .bind(batchId)
    .all<SceneRow>();

  return mapBatchRow(batchRow, sceneRows.map(mapSceneRow));
}

async function createVideoBatch(env: Env, input: CreateBatchInput): Promise<VideoBatch> {
  const batchId = `batch_${crypto.randomUUID().slice(0, 8)}`;
  const product = (input.product || input.name || 'Untitled Product').trim();
  const title = (input.title || input.name || product).trim().slice(0, 90);
  const audience = (input.audience || 'Nigerian buyers').trim();
  const offer = (input.offer || input.brief || '').trim();
  const objection = (input.objection || 'Needs real proof').trim();
  const aspectRatio =
    input.aspectRatio === '16:9' || input.aspectRatio === '1:1' ? input.aspectRatio : '9:16';
  const prefilled = Array.isArray(input.prefilledCopies) ? input.prefilledCopies : [];
  const renderResolution = normalizeRenderResolution(input.renderResolution, '480p');
  const hookVariants = Math.max(1, Math.min(20, Math.floor(Number(input.hookVariants) || 1)));
  const startFrameAsymmetry =
    input.startFrameAsymmetry === undefined ? true : Boolean(input.startFrameAsymmetry);
  const customStylePrompt = input.customStylePrompt?.trim() || '';
  const customSystemInstruction = input.customSystemInstruction?.trim() || '';

  const targetCount = Math.max(
    1,
    Math.min(
      20,
      Math.floor(
        prefilled.length > 0
          ? prefilled.length
          : hookVariants > 1
            ? hookVariants
            : (input.targetCount ?? input.videoCount ?? 2)
      )
    )
  );
  const vastServers = Math.max(1, Math.min(16, Math.floor(input.vastServers ?? 6)));
  const rawDuration = Number(input.durationSec);
  const durationSec =
    Number.isFinite(rawDuration) && rawDuration >= 10 && rawDuration <= 180
      ? Math.round(rawDuration)
      : 60;
  const budgetCapNgn = Number(input.budgetCapNgn) || targetCount * 650;
  const estimatedCostNgn = targetCount * 580;
  const creatorIdentity =
    input.creatorIdentity?.trim() || 'Nigerian UGC creator, natural skin texture, warm camera presence';
  const creatorWardrobe = input.creatorWardrobe?.trim() || 'Clean casual everyday outfit';
  const audioPreset = input.audioPreset?.trim() || 'Nigerian Plain English';
  const videoStyle = normalizeFormat(input.videoStyle, 'Talking Head');
  const visualStyle = normalizeVisualStyle(input.visualStyle, 'photoreal-ugc');
  const plan = input.plan;
  if (plan && (plan.visualStyle !== visualStyle || plan.aspectRatio !== aspectRatio ||
    plan.durationSec !== durationSec || !Array.isArray(plan.cuts) || plan.cuts.length !== 5 ||
    plan.cuts[0] !== 0 || plan.cuts[4] !== durationSec ||
    plan.cuts.some((v,i) => !Number.isInteger(v) || (i > 0 && v <= plan.cuts[i-1])) ||
    !Array.isArray(plan.labels) || plan.labels.length !== 4 ||
    plan.labels.some(v => typeof v !== 'string' || v.length > 120))) {
    throw new Error('The render plan conflicts with the selected style, ratio or timeline.');
  }
  const contentMode = normalizeContentMode(input.contentMode, 'branded-ad');
  const mediaAssetIds = Array.isArray(input.mediaAssetIds)
    ? input.mediaAssetIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    : [];

  const drafts: GeneratedSceneDraft[] =
    prefilled.length > 0
      ? prefilled.slice(0, 100).map((c, idx) => ({
          index: idx + 1,
          hookTactic: c.angle || 'Direct Hook',
          videoStyle: normalizeFormat(c.format, videoStyle),
          hookLine: c.hook || product,
          spokenScript: c.script || c.hook || offer,
          shotAPrompt: withStartFrameAsymmetry(
            `Handheld front-camera selfie MCU of ${creatorIdentity}, wearing ${creatorWardrobe}, delivering: "${c.hook}". ${c.cameraAngle || '/handheld'}`,
            startFrameAsymmetry
          ),
          shotBPrompt: withStartFrameAsymmetry(
            c.visualDirection || `Close-up product proof shot for ${product}, crisp lighting.`,
            startFrameAsymmetry
          ),
          shotCPrompt: withStartFrameAsymmetry(
            `Warm lifestyle CTA shot for ${product} with natural smile. ${c.cta || ''}`,
            startFrameAsymmetry
          ),
          captionB: (c.angle || product).slice(0, 28),
          captionC: (c.cta || 'Order now').slice(0, 32),
          cameraMove: c.cameraAngle || '/handheld',
        }))
      : await generateBatchSceneDrafts(env, {
          product,
          audience,
          offer,
          objection,
          count: targetCount,
          durationSec,
          aspectRatio,
          videoStyle,
          visualStyle,
          contentMode,
          audioPreset,
          creatorIdentity,
          creatorWardrobe,
          hookVariants,
          startFrameAsymmetry,
          customStylePrompt,
          customSystemInstruction,
        });

  await env.DB.prepare(
    `INSERT INTO batches (
      id, title, product, audience, offer, objection, aspect_ratio,
      target_count, vast_servers, duration_sec, budget_cap_ngn, estimated_cost_ngn,
      creator_id, creator_name, creator_avatar_url, audio_preset, content_mode, visual_style,
      render_resolution, hook_variants, start_frame_asymmetry, custom_system_instruction,
      status, spent_ngn, cost_per_minute_ngn, watchdog_countdown_sec, last_progress_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 0, 0, 600, datetime('now'), datetime('now'))`
  )
    .bind(
      batchId,
      title,
      product,
      audience,
      offer,
      objection,
      aspectRatio,
      targetCount,
      vastServers,
      durationSec,
      budgetCapNgn,
      estimatedCostNgn,
      input.creatorId ?? null,
      input.creatorName ?? null,
      input.creatorAvatarUrl ?? null,
      audioPreset,
      contentMode,
      visualStyle,
      renderResolution,
      hookVariants,
      startFrameAsymmetry ? 1 : 0,
      customSystemInstruction || null
    )
    .run();

  const queueMessages: MessageSendRequest<VideoQueueMessage>[] = [];
  const mediaAssetIdsJson = JSON.stringify(mediaAssetIds);

  for (let i = 0; i < drafts.length; i += 1) {
    const d = drafts[i];
    const sceneId = `scene_${batchId.slice(6)}_${i + 1}`;
    const wordCount = countWords(d.spokenScript);
    const estimatedSeconds = Math.max(8, Math.round(wordCount / 2.3) || durationSec);
    const vastNodeIndex = (i % vastServers) + 1;

    await env.DB.prepare(
      `INSERT INTO scenes (
        id, batch_id, scene_index, hook_tactic, video_style, hook_line, spoken_script,
        word_count, estimated_seconds, shot_a_prompt, shot_b_prompt, shot_c_prompt,
        caption_b, caption_c, camera_move, vast_node_index, stage, retries,
        media_asset_ids_json, visual_style, content_mode, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCRIPTING', 0, ?, ?, ?, datetime('now'))`
    )
      .bind(
        sceneId,
        batchId,
        d.index,
        d.hookTactic,
        d.videoStyle,
        d.hookLine,
        d.spokenScript,
        wordCount,
        estimatedSeconds,
        d.shotAPrompt,
        d.shotBPrompt,
        d.shotCPrompt,
        d.captionB,
        d.captionC,
        d.cameraMove,
        vastNodeIndex,
        mediaAssetIdsJson,
        visualStyle,
        contentMode
      )
      .run();

    queueMessages.push({
      body: {
        sceneId,
        batchId,
        stage: 'SCRIPTING',
      },
    });
  }

  if (plan) {
    await env.CLOUD_DRIVE.put(`plans/${batchId}.json`, JSON.stringify({
      visualStyle, aspectRatio, durationSec, cuts: plan.cuts, labels: plan.labels,
    }));
  }
  if (queueMessages.length > 0) {
    await env.VIDEO_QUEUE.sendBatch(queueMessages);
  }

  const created = await getBatchById(env.DB, batchId);
  if (created) return created;

  return {
    id: batchId,
    title,
    product,
    audience,
    offer,
    objection,
    aspectRatio,
    targetCount,
    vastServers,
    durationSec,
    budgetCapNgn,
    estimatedCostNgn,
    creatorId: input.creatorId,
    creatorName: input.creatorName,
    creatorAvatarUrl: input.creatorAvatarUrl,
    audioPreset,
    contentMode,
    visualStyle,
    status: 'active',
    createdAt: new Date().toISOString(),
    scenes: [],
  };
}

function decodeBase64Upload(
  raw: string,
  fallbackMime = 'application/octet-stream'
): { bytes: Uint8Array; contentType: string } {
  const dataUrlMatch = raw.match(/^data:([^;]+);base64,(.+)$/);
  const contentType = dataUrlMatch ? dataUrlMatch[1] : fallbackMime;
  const base64Body = (dataUrlMatch ? dataUrlMatch[2] : raw).replace(/\s+/g, '');
  const binary = atob(base64Body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, contentType };
}

function buildKeyframeSvgDataUrl(shotLabel: string, prompt: string, accent = '#DFFF00'): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lines = (prompt || 'Keyframe preview').match(/.{1,34}(\s|$)/g)?.slice(0, 4) || [prompt.slice(0, 34)];
  const tspans = lines
    .map((line, i) => `<tspan x="28" dy="${i === 0 ? 0 : 22}">${esc(line.trim())}</tspan>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640">
  <rect width="360" height="640" fill="#0B0D0C"/>
  <rect x="16" y="16" width="328" height="608" rx="18" fill="#141816" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="28" y="34" width="118" height="28" rx="6" fill="${accent}"/>
  <text x="40" y="53" font-family="sans-serif" font-size="13" font-weight="700" fill="#0B0D0C">${esc(shotLabel)}</text>
  <text x="28" y="290" font-family="monospace" font-size="14" fill="#F4F3ED">${tspans}</text>
  <text x="28" y="594" font-family="monospace" font-size="11" fill="#8C918D">KEYFRAME PREVIEW • READY FOR GATE</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function rerollScene(env: Env, sceneId: string): Promise<SceneItem | null> {
  const existing = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
    .bind(sceneId)
    .first<SceneRow>();

  if (!existing) return null;

  const nextRetries = existing.retries + 1;

  await env.DB.prepare(
    `UPDATE scenes
     SET stage = 'SCRIPTING', error_log = NULL, retries = ?, updated_at = datetime('now')
     WHERE id = ?`
  )
    .bind(nextRetries, sceneId)
    .run();

  await env.DB.prepare(
    `UPDATE batches SET status = 'active', last_progress_at = datetime('now') WHERE id = ?`
  )
    .bind(existing.batch_id)
    .run();

  await env.VIDEO_QUEUE.send({
    sceneId: existing.id,
    batchId: existing.batch_id,
    stage: 'SCRIPTING',
  });

  const updated = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
    .bind(sceneId)
    .first<SceneRow>();

  return updated ? mapSceneRow(updated) : null;
}

function normalizeNigerianPhoneticText(raw: string): string {
  return raw
    .replace(/₦\s?([\d,]+(?:\.\d+)?)/g, '$1 naira')
    .replace(/\bNAFDAC\b/gi, 'naff-dak')
    .replace(/\bPOS\b/g, 'P O S')
    .replace(/\bPOD\b/g, 'pay on delivery')
    .replace(/\bCOD\b/g, 'cash on delivery')
    .replace(/\bBP\b/g, 'B P')
    .replace(/\babeg\b/gi, 'ah-beg')
    .trim();
}

async function synthesizeVoiceDataUrl(
  env: Env,
  text: string,
  voiceName = 'Kore',
  voiceStyle = ''
): Promise<{ audioDataUrl?: string; error?: string; status?: number }> {
  const spokenText = normalizeNigerianPhoneticText(text);
  if (!spokenText) {
    return { error: 'text is required for voice generation', status: 400 };
  }

  const openAiKey = await resolveApiKey(env.DB, env.OPENAI_API_KEY, 'openai_api_key');
  if (openAiKey) {
    const openAiVoiceMap: Record<string, string> = {
      Kore: 'nova',
      Puck: 'echo',
      Charon: 'onyx',
      Fenrir: 'fable',
      Zephyr: 'shimmer',
    };
    const voice = openAiVoiceMap[voiceName] || 'nova';
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        input: spokenText,
        voice,
        instructions: voiceStyle || 'Warm, natural Nigerian conversational UGC delivery.',
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { error: `OpenAI TTS failed (${res.status}): ${errText.slice(0, 160)}`, status: 502 };
    }

    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return { audioDataUrl: `data:audio/mp3;base64,${btoa(binary)}` };
  }

  const geminiKey = await resolveApiKey(env.DB, env.GEMINI_API_KEY, 'gemini_api_key');
  if (geminiKey) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: voiceStyle ? `Speak in this style (${voiceStyle}): ${spokenText}` : spokenText,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return { error: `Gemini TTS failed (${res.status}): ${errText.slice(0, 160)}`, status: 502 };
    }

    const payload = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
        };
      }>;
    };
    const inline = payload.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inline?.data) {
      return { error: 'Gemini TTS returned no audio data', status: 502 };
    }
    const mime = inline.mimeType || 'audio/wav';
    return { audioDataUrl: `data:${mime};base64,${inline.data}` };
  }

  // Fallback for $0 prototyping: OpenRouter Fish Audio S2.1 Pro Free
  // Preserves OpenAI / Gemini TTS as primary for standalone business deployments.
  const openrouterKey = await resolveApiKey(
    env.DB,
    env.OPENROUTER_API_KEY,
    'openrouter_api_key'
  );
  if (openrouterKey) {
    try {
      const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openrouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://cutline.pages.dev',
          'X-Title': 'Cutline UGC Studio',
        },
        body: JSON.stringify({
          model: 'fish-audio/s2.1-pro-free:free',
          modalities: ['text', 'audio'],
          audio: { voice: 'alloy', format: 'mp3' },
          messages: [
            {
              role: 'user',
              content: voiceStyle
                ? `Read this verbatim in ${voiceStyle}: ${spokenText}`
                : `Read this verbatim: ${spokenText}`,
            },
          ],
        }),
      });

      if (orRes.ok) {
        const orPayload = (await orRes.json()) as {
          choices?: Array<{
            message?: {
              audio?: { data?: string; format?: string };
            };
          }>;
        };
        const audioObj = orPayload.choices?.[0]?.message?.audio;
        if (audioObj?.data) {
          const fmt = audioObj.format || 'mp3';
          const dataUrl = audioObj.data.startsWith('data:')
            ? audioObj.data
            : `data:audio/${fmt};base64,${audioObj.data}`;
          return { audioDataUrl: dataUrl };
        }
      } else {
        const errText = await orRes.text();
        return {
          error: `OpenRouter Fish Audio TTS failed (${orRes.status}): ${errText.slice(0, 160)}`,
          status: 502,
        };
      }
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'OpenRouter Fish Audio TTS request failed',
        status: 502,
      };
    }
  }

  return {
    error:
      'TTS API key not configured. Add OPENAI_API_KEY, GEMINI_API_KEY, or OPENROUTER_API_KEY in Connections & API.',
    status: 501,
  };
}

async function fetchPageText(
  targetUrl: string,
  env?: Env
): Promise<{ title: string; text: string; images: string[]; extractor: 'crawl4ai' | 'jina' | 'direct' }> {
  // 1. Primary: Self-hosted Crawl4AI on VPS (Playwright-backed Markdown + images)
  const crawlBase = (env?.CRAWL4AI_URL || env?.VPS_EDIT_ENDPOINT || '').trim().replace(/\/+$/, '');
  if (crawlBase) {
    try {
      const cRes = await fetch(`${crawlBase}/crawl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
        signal: AbortSignal.timeout(12000),
      });
      if (cRes.ok) {
        const cData = (await cRes.json()) as {
          title?: string;
          markdown?: string;
          images?: string[];
        };
        if (cData.markdown?.trim()) {
          return {
            title: cData.title?.trim() || targetUrl,
            text: cData.markdown.trim().slice(0, 10000),
            images: Array.isArray(cData.images) ? cData.images.slice(0, 8) : [],
            extractor: 'crawl4ai',
          };
        }
      }
    } catch {
      // Fall through to Jina Reader
    }
  }

  // 2. Fallback: Jina Reader (https://r.jina.ai/{target_url}) for zero-overhead Markdown
  try {
    const jinaRes = await fetch(`https://r.jina.ai/${targetUrl}`, {
      headers: { Accept: 'text/plain', 'X-Return-Format': 'markdown' },
      signal: AbortSignal.timeout(10000),
    });
    if (jinaRes.ok) {
      const md = (await jinaRes.text()).trim();
      if (md) {
        const titleLine = md.match(/^Title:\s*(.+)$/m)?.[1]?.trim() || targetUrl;
        return {
          title: titleLine,
          text: md.slice(0, 10000),
          images: Array.from(md.matchAll(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/g))
            .map((m) => m[1])
            .slice(0, 8),
          extractor: 'jina',
        };
      }
    }
  } catch {
    // Fall through to direct fetch
  }

  // 3. Last-resort direct fetch
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CutlineBot/1.0)',
        Accept: 'text/html,application/xhtml+xml,text/plain',
      },
    });
    if (!res.ok) {
      return { title: targetUrl, text: '', images: [], extractor: 'direct' };
    }
    const html = await res.text();
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : targetUrl;
    const stripped = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 7000);
    return { title, text: stripped, images: [], extractor: 'direct' };
  } catch {
    return { title: targetUrl, text: '', images: [], extractor: 'direct' };
  } finally {
    clearTimeout(timeout);
  }
}

async function terminateVastPod(
  env: Env,
  podId: string
): Promise<{ podId: string; ok: boolean; detail: string }> {
  if (!env.VASTAI_API_KEY) {
    return {
      podId,
      ok: true,
      detail: 'VASTAI_API_KEY not configured; cleared pod state in D1 only',
    };
  }

  try {
    const res = await fetch(`https://console.vast.ai/api/v0/instances/${encodeURIComponent(podId)}/`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${env.VASTAI_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      const text = await res.text();
      return { podId, ok: false, detail: `Vast.ai HTTP ${res.status}: ${text}` };
    }

    return { podId, ok: true, detail: 'Terminated via Vast.ai API' };
  } catch (err) {
    return {
      podId,
      ok: false,
      detail: err instanceof Error ? err.message : 'Unknown Vast.ai error',
    };
  }
}

async function killIdlePods(
  env: Env,
  requestedPodId?: string
): Promise<{ killedPods: Array<{ podId: string; ok: boolean; detail: string }> }> {
  const podIds = new Set<string>();

  if (requestedPodId?.trim()) {
    podIds.add(requestedPodId.trim());
  } else {
    const { results } = await env.DB.prepare(
      'SELECT DISTINCT active_vast_pod_id FROM batches WHERE active_vast_pod_id IS NOT NULL'
    ).all<{ active_vast_pod_id: string }>();

    for (const row of results) {
      if (row.active_vast_pod_id) {
        podIds.add(row.active_vast_pod_id);
      }
    }

    await env.DB.prepare(`UPDATE batches SET status = 'paused' WHERE status = 'active'`).run();
  }

  const killedPods: Array<{ podId: string; ok: boolean; detail: string }> = [];
  for (const podId of podIds) {
    const outcome = await terminateVastPod(env, podId);
    killedPods.push(outcome);

    await env.DB.prepare(
      `UPDATE batches
       SET active_vast_pod_id = NULL, cost_per_minute_ngn = 0, watchdog_countdown_sec = 0
       WHERE active_vast_pod_id = ?`
    )
      .bind(podId)
      .run();
  }

  return { killedPods };
}

async function inspectDlqErrors(
  db: D1Database,
  batchId?: string,
  limit = 25
): Promise<DlqLogRow[]> {
  const safeLimit = Math.max(1, Math.min(100, limit));
  if (batchId?.trim()) {
    const { results } = await db
      .prepare('SELECT * FROM dlq_logs WHERE batch_id = ? ORDER BY created_at DESC LIMIT ?')
      .bind(batchId.trim(), safeLimit)
      .all<DlqLogRow>();
    return results;
  }

  const { results } = await db
    .prepare('SELECT * FROM dlq_logs ORDER BY created_at DESC LIMIT ?')
    .bind(safeLimit)
    .all<DlqLogRow>();
  return results;
}

async function syncBatchStatus(db: D1Database, batchId: string): Promise<void> {
  const { results } = await db
    .prepare('SELECT stage FROM scenes WHERE batch_id = ?')
    .bind(batchId)
    .all<{ stage: PipelineStage }>();

  if (results.length === 0) return;

  const allReady = results.every((r) => r.stage === 'READY');
  const anyActive = results.some((r) => r.stage !== 'READY' && r.stage !== 'DLQ');
  const nextStatus = allReady ? 'completed' : anyActive ? 'active' : 'failed';

  await db
    .prepare(`UPDATE batches SET status = ?, last_progress_at = datetime('now') WHERE id = ?`)
    .bind(nextStatus, batchId)
    .run();
}

// --- MODE B & MODE C HELPERS ---
function mapBrandKitRow(row: BrandKitRow): EditorBrandKit {
  return {
    id: row.id,
    name: row.name,
    primaryHex: row.primary_hex,
    accentHex: row.accent_hex,
    fontFamily: row.font_family,
    captionPreset: row.caption_preset,
    captionPosition: row.caption_position,
    headshotUrl: row.headshot_url ?? undefined,
    createdAt: row.created_at,
  };
}

function mapEditorJobRow(row: EditorJobRow): EditorJob {
  return {
    id: row.id,
    jobType: row.job_type,
    sourceUrl: row.source_url ?? undefined,
    sourceR2Key: row.source_r2_key ?? undefined,
    brandKitId: row.brand_kit_id,
    captionPreset: row.caption_preset,
    captionPosition: row.caption_position,
    clipCount: row.clip_count,
    status: row.status,
    outputVideos: parseJsonArray<string>(row.output_videos_json, []),
    thumbnails: parseJsonArray<EditorJob['thumbnails'][number]>(row.thumbnails_json, []),
    errorLog: row.error_log ?? undefined,
    createdAt: row.created_at,
  };
}

function mapPublishJobRow(row: PublishJobRow): PublishJob {
  return {
    id: row.id,
    r2VideoUrl: row.r2_video_url,
    r2ThumbnailUrl: row.r2_thumbnail_url ?? undefined,
    platforms: parseJsonArray<PublishPlatform>(row.platforms_json, ['youtube']),
    title: row.title,
    caption: row.caption,
    tags: parseJsonArray<string>(row.tags_json, []),
    scheduleTime: row.schedule_time ?? undefined,
    status: row.status,
    platformResults: parseJsonObject<NonNullable<PublishJob['platformResults']>>(
      row.platform_results_json,
      {}
    ),
    createdAt: row.created_at,
  };
}

function mapOAuthTokenRow(row: OAuthTokenRow) {
  return {
    platform: row.platform,
    hasAccessToken: Boolean(row.access_token),
    accessTokenMasked: maskToken(row.access_token),
    hasRefreshToken: Boolean(row.refresh_token),
    refreshTokenMasked: maskToken(row.refresh_token),
    accountId: row.account_id ?? undefined,
    accountName: row.account_name ?? undefined,
    expiresAt: row.expires_at ?? undefined,
    updatedAt: row.updated_at,
  };
}

function normalizePublishPlatforms(input: unknown): PublishPlatform[] {
  const valid: ReadonlyArray<PublishPlatform> = ['youtube', 'instagram', 'facebook', 'postiz'];
  if (!Array.isArray(input)) return ['youtube'];
  const filtered = input
    .map((p) => String(p).toLowerCase().trim())
    .filter((p): p is PublishPlatform => valid.includes(p as PublishPlatform));
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['youtube'];
}

async function createEditorJob(
  env: Env,
  input: Partial<EditorJob>,
  ctx?: ExecutionContext
): Promise<EditorJob> {
  const sourceUrl = input.sourceUrl?.trim() || null;
  const sourceR2Key = input.sourceR2Key?.trim() || null;
  if (!sourceUrl && !sourceR2Key) {
    throw new Error('sourceUrl or sourceR2Key is required');
  }

  const id = input.id?.trim() || `ed_${crypto.randomUUID().slice(0, 8)}`;
  const jobType: EditorJob['jobType'] =
    input.jobType === 'FULL_YOUTUBE_EDIT' ? 'FULL_YOUTUBE_EDIT' : 'LONG_TO_SHORTS';
  const brandKitId = input.brandKitId?.trim() || 'default';
  const captionPreset = input.captionPreset || 'hormozi-bounce';
  const captionPosition = input.captionPosition || 'bottom';
  const clipCount = Math.max(1, Math.min(20, Number(input.clipCount) || 3));

  await env.DB.prepare(
    `INSERT INTO editor_jobs (
      id, job_type, source_url, source_r2_key, brand_kit_id,
      caption_preset, caption_position, clip_count, status,
      output_videos_json, thumbnails_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'QUEUED', '[]', '[]', datetime('now'))`
  )
    .bind(
      id,
      jobType,
      sourceUrl,
      sourceR2Key,
      brandKitId,
      captionPreset,
      captionPosition,
      clipCount
    )
    .run();

  const saved = await env.DB.prepare('SELECT * FROM editor_jobs WHERE id = ?')
    .bind(id)
    .first<EditorJobRow>();
  if (!saved) {
    throw new Error('Failed to load created editor job');
  }

  const job = mapEditorJobRow(saved);
  const brandKitRow = await env.DB.prepare('SELECT * FROM brand_kits WHERE id = ?')
    .bind(brandKitId)
    .first<BrandKitRow>();
  const brandKit = brandKitRow ? mapBrandKitRow(brandKitRow) : undefined;

  const vpsBase = (env.VPS_EDIT_ENDPOINT || '').trim().replace(/\/+$/, '');
  if (vpsBase) {
    const dispatch = fetch(`${vpsBase}/mode-b/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job,
        brandKit,
      }),
    }).catch((err) => {
      console.error('VPS Mode B dispatch failed:', err);
    });

    if (ctx) {
      ctx.waitUntil(dispatch);
    } else {
      void dispatch;
    }
  }

  if (env.GITHUB_TOKEN?.trim() && env.GITHUB_REPO?.trim()) {
    const publicBase = (env.PUBLIC_WORKER_URL || '').trim().replace(/\/+$/, '');
    const ghDispatch = triggerGitHubRender(env, 'render_mode_b', {
      job,
      brandKit,
      callbackUrl: publicBase ? `${publicBase}/api/editor/jobs/${encodeURIComponent(job.id)}` : undefined,
    }).catch((err) => {
      console.error('GitHub Mode B dispatch failed:', err);
    });

    if (ctx) {
      ctx.waitUntil(ghDispatch);
    } else {
      void ghDispatch;
    }
  }

  return job;
}

async function triggerGitHubRender(
  env: Env,
  eventType: string,
  payload: Record<string, unknown>
): Promise<{ dispatched: boolean; status?: number; error?: string }> {
  const token = env.GITHUB_TOKEN?.trim();
  const repo = env.GITHUB_REPO?.trim();
  if (!token || !repo) {
    return { dispatched: false, error: 'GITHUB_TOKEN or GITHUB_REPO not configured' };
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'ugc-video-factory-worker',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        event_type: eventType,
        client_payload: payload,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return {
        dispatched: false,
        status: res.status,
        error: errText || `GitHub dispatch failed (${res.status})`,
      };
    }

    return { dispatched: true, status: res.status };
  } catch (err) {
    return {
      dispatched: false,
      error: err instanceof Error ? err.message : 'GitHub dispatch failed',
    };
  }
}

function parseMetaAdLibraryMarkdown(
  markdown: string,
  fallbackBrand: string,
  minDaysActive: number
): Array<{
  libraryId: string;
  brand: string;
  platform: string;
  format: string;
  daysRunning: number;
  hook: string;
  beatOrder: string[];
  proof: string;
  offer: string;
  cta: string;
  transcript: string;
  sourceUrl: string;
  notes: string;
}> {
  if (!markdown) return [];

  // Split by "Library ID:" blocks from Meta Ad Library Jina markdown
  const blocks = markdown.split(/(?=Library ID:\s*\d+)/g);
  const nowMs = Date.now();
  const seenIds = new Set<string>();
  const results: Array<{
    libraryId: string;
    brand: string;
    platform: string;
    format: string;
    daysRunning: number;
    hook: string;
    beatOrder: string[];
    proof: string;
    offer: string;
    cta: string;
    transcript: string;
    sourceUrl: string;
    notes: string;
  }> = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const idMatch = block.match(/Library ID:\s*(\d+)/);
    if (!idMatch) continue;
    const libraryId = idMatch[1];
    if (seenIds.has(libraryId)) continue;
    seenIds.add(libraryId);

    const startedMatch = block.match(/Started running on\s+([A-Za-z]+\s+\d{1,2},\s+\d{4})/);
    let daysRunning = 0;
    let startedLabel = 'Unknown start date';
    if (startedMatch) {
      startedLabel = startedMatch[1];
      const parsedDate = Date.parse(startedMatch[1]);
      if (Number.isFinite(parsedDate)) {
        daysRunning = Math.max(0, Math.floor((nowMs - parsedDate) / (1000 * 60 * 60 * 24)));
      }
    }

    if (daysRunning < minDaysActive) continue;

    // Advertiser name often appears right before the block in `![Image N: BrandName](...)`
    const prevChunk = i > 0 ? blocks[i - 1].slice(-500) : '';
    const brandMatches = [...(prevChunk + '\n' + block).matchAll(/!\[Image\s+\d+:\s*([^\]]+)\]/g)];
    const brand =
      brandMatches.length > 0
        ? brandMatches[brandMatches.length - 1][1].trim()
        : fallbackBrand;

    // Extract any real copy lines inside the block (excluding boilerplate UI labels)
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(
        (l) =>
          l.length > 18 &&
          !/^(Library ID:|Started running|Platforms|Active|Inactive|This ad has|EU transparency|Open Dropdown|See ad details|\* \* \*|!\[Image)/i.test(
            l
          )
      );

    const realCopy = lines.join(' ').trim();
    const hook = realCopy
      ? realCopy.slice(0, 180)
      : `Live Meta Ad #${libraryId} (Started ${startedLabel} • ${daysRunning}d active)`;

    results.push({
      libraryId,
      brand,
      platform: 'Meta',
      format: /video|watch/i.test(realCopy) ? 'Talking Head' : 'Ad Clone',
      daysRunning,
      hook,
      beatOrder: ['Hook', 'Proof', 'Offer', 'CTA'],
      proof: `Verified Meta Ad Library ID ${libraryId} (Started ${startedLabel})`,
      offer: realCopy ? 'Captured from live Meta Ad Library' : 'Open Meta Ad link to inspect creative',
      cta: 'See ad details in Meta Ad Library',
      transcript: realCopy,
      sourceUrl: `https://www.facebook.com/ads/library/?id=${libraryId}`,
      notes: `Live Meta Ad Library capture • Library ID: ${libraryId} • Started ${startedLabel}`,
    });
  }

  return results;
}

async function spyCompetitorAds(
  env: Env,
  input: { query: string; minDaysActive?: number }
): Promise<{ items: ResearchAd[]; sourceUrl: string; minDaysActive: number; source: string }> {
  const query = input.query.trim();
  if (!query) {
    throw new Error('query is required');
  }
  const minDaysActive =
    input.minDaysActive !== undefined && Number.isFinite(Number(input.minDaysActive))
      ? Math.max(0, Number(input.minDaysActive))
      : 30;
  const targetUrl = /^https?:\/\//i.test(query)
    ? query
    : `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&is_targeted_country=false&media_type=all&q=${encodeURIComponent(query)}`;

  let markdown = '';
  try {
    const jinaRes = await fetch(`https://r.jina.ai/${targetUrl}`, {
      headers: { Accept: 'text/plain' },
      signal: AbortSignal.timeout(18000),
    });
    if (jinaRes.ok) {
      const text = await jinaRes.text();
      if (!/log in to facebook|you must log in/i.test(text.slice(0, 1000))) {
        markdown = text.slice(0, 45000);
      }
    }
  } catch {
    markdown = '';
  }

  // 1. Parse real Meta Ad Library cards deterministically first (works even without OpenRouter)
  const fallbackBrand = /^https?:\/\//i.test(query) ? 'Meta Advertiser' : query;
  const parsedMetaAds = parseMetaAdLibraryMarkdown(markdown, fallbackBrand, minDaysActive);

  // 2. If OpenRouter is configured and we have rich page text, optionally enrich; otherwise use real parsed Meta ads
  let candidates: Array<{
    brand?: string;
    platform?: string;
    format?: string;
    daysRunning?: number;
    hook?: string;
    beatOrder?: string[];
    proof?: string;
    offer?: string;
    cta?: string;
    transcript?: string;
    sourceUrl?: string;
    notes?: string;
  }> = parsedMetaAds;

  if (candidates.length === 0 && markdown) {
    const aiParsed = await callOpenRouterJson<{
      ads?: Array<{
        brand?: string;
        platform?: string;
        format?: string;
        daysRunning?: number;
        hook?: string;
        beatOrder?: string[];
        proof?: string;
        offer?: string;
        cta?: string;
        transcript?: string;
        sourceUrl?: string;
        notes?: string;
      }>;
    }>(
      env,
      'You are a performance ad intelligence analyst. Extract ONLY real Meta/TikTok ads explicitly present in the provided page text. Never invent or fabricate ads. Return strict JSON: {"ads":[{brand,platform,format,daysRunning,hook,beatOrder,proof,offer,cta,transcript,sourceUrl,notes}]}.',
      `Query: ${query}\nMinimum days active: ${minDaysActive}\nSource URL: ${targetUrl}\n\nCaptured Page Content:\n${markdown.slice(0, 18000)}`
    );

    candidates = (aiParsed?.ads ?? []).filter(
      (ad) => (Number(ad.daysRunning) || 0) >= minDaysActive && String(ad.hook ?? '').trim().length > 0
    );
  }

  const savedItems: ResearchAd[] = [];
  for (const ad of candidates.slice(0, 15)) {
    const id = `res_${crypto.randomUUID().slice(0, 8)}`;
    const brand = String(ad.brand || fallbackBrand).trim().slice(0, 80);
    const hook = String(ad.hook || '').trim();
    await env.DB.prepare(
      `INSERT INTO research_ads (
        id, brand, platform, format, days_running, hook, beat_order_json,
        proof, offer, cta, transcript, source_url, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', datetime('now'))`
    )
      .bind(
        id,
        brand,
        normalizePlatform(ad.platform, 'Meta'),
        normalizeFormat(ad.format, 'Talking Head'),
        Number(ad.daysRunning) || minDaysActive,
        hook,
        JSON.stringify(Array.isArray(ad.beatOrder) ? ad.beatOrder.map(String) : []),
        String(ad.proof ?? ''),
        String(ad.offer ?? ''),
        String(ad.cta ?? ''),
        String(ad.transcript ?? ''),
        typeof ad.sourceUrl === 'string' && ad.sourceUrl ? ad.sourceUrl : targetUrl,
        typeof ad.notes === 'string' ? ad.notes : `Live Meta Ad Library query: ${query}`
      )
      .run();

    const row = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
      .bind(id)
      .first<ResearchAdRow>();
    if (row) savedItems.push(mapResearchAdRow(row));
  }

  return {
    items: savedItems,
    sourceUrl: targetUrl,
    minDaysActive,
    source: savedItems.length > 0 ? 'live-meta-library' : 'meta-empty',
  };
}

async function deconstructWinningAd(
  env: Env,
  input: {
    adId?: string;
    videoUrl?: string;
    transcript?: string;
    brand?: string;
    hook?: string;
  }
): Promise<{ blueprint: FormatBlueprint; transcript: string; adId?: string }> {
  let brand = input.brand?.trim() || '';
  let hook = input.hook?.trim() || '';
  let transcript = input.transcript?.trim() || '';
  let videoUrl = input.videoUrl?.trim() || '';

  if (input.adId?.trim()) {
    const row = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
      .bind(input.adId.trim())
      .first<ResearchAdRow>();
    if (row) {
      brand = brand || row.brand;
      hook = hook || row.hook;
      transcript = transcript || row.transcript;
      videoUrl = videoUrl || row.source_url || '';
    }
  }

  if (!transcript && videoUrl && env.AI) {
    try {
      const mediaRes = await fetch(videoUrl);
      if (mediaRes.ok) {
        const buf = await mediaRes.arrayBuffer();
        if (buf.byteLength > 0 && buf.byteLength <= 25 * 1024 * 1024) {
          const whisperOut = (await env.AI.run('@cf/openai/whisper', {
            audio: Array.from(new Uint8Array(buf)),
          })) as { text?: string };
          if (whisperOut?.text?.trim()) {
            transcript = whisperOut.text.trim();
          }
        }
      }
    } catch (err) {
      console.error('Workers AI Whisper transcription failed:', err);
    }
  }

  const blueprint = await callOpenRouterJson<FormatBlueprint>(
    env,
    'You are a direct-response creative director. Deconstruct the winning ad into a reusable FormatBlueprint JSON with exact keys: hookDevice (string), sceneDurations (string[]), cameraAngles (string[]), visualProofStyle (string), ctaTiming (string), pacingNotes (string).',
    `Brand: ${brand || 'Unknown'}\nHook: ${hook || 'N/A'}\nVideo URL: ${videoUrl || 'N/A'}\nTranscript:\n${transcript || 'No transcript provided; infer structure from hook and brand.'}`
  );

  const fallback: FormatBlueprint = {
    hookDevice: hook ? `Pattern-interrupt opening: "${hook.slice(0, 80)}"` : 'Direct-to-camera pattern interrupt',
    sceneDurations: ['0-3s Hook', '3-8s Problem + Agitation', '8-13s Visual Proof Demo', '13-15s Offer + CTA'],
    cameraAngles: ['Handheld front-camera MCU', 'Tight product macro cutaway', 'Over-the-shoulder lifestyle CTA'],
    visualProofStyle: 'Before/after demonstration with on-screen 2-6 word proof callouts',
    ctaTiming: 'Final 2.5 seconds with verbal + on-screen urgency',
    pacingNotes: 'Cut every 1.8-2.5s; eliminate dead air; lead with visual movement in frame 1',
  };

  return {
    blueprint: blueprint ?? fallback,
    transcript,
    adId: input.adId?.trim() || undefined,
  };
}

async function createPublishJob(env: Env, input: Partial<PublishJob>): Promise<PublishJob> {
  const r2VideoUrl = input.r2VideoUrl?.trim();
  if (!r2VideoUrl) {
    throw new Error('r2VideoUrl is required');
  }

  const id = input.id?.trim() || `pub_${crypto.randomUUID().slice(0, 8)}`;
  const platforms = normalizePublishPlatforms(input.platforms);
  const scheduleTime = input.scheduleTime?.trim() || null;
  const status: PublishJob['status'] = scheduleTime
    ? 'SCHEDULED'
    : input.status === 'SCHEDULED'
      ? 'SCHEDULED'
      : 'DRAFT';
  const tags = Array.isArray(input.tags) ? input.tags.map(String) : [];

  await env.DB.prepare(
    `INSERT INTO publish_jobs (
      id, r2_video_url, r2_thumbnail_url, platforms_json,
      title, caption, tags_json, schedule_time, status,
      platform_results_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', datetime('now'))`
  )
    .bind(
      id,
      r2VideoUrl,
      input.r2ThumbnailUrl?.trim() || null,
      JSON.stringify(platforms),
      input.title?.trim() || '',
      input.caption?.trim() || '',
      JSON.stringify(tags),
      scheduleTime,
      status
    )
    .run();

  const saved = await env.DB.prepare('SELECT * FROM publish_jobs WHERE id = ?')
    .bind(id)
    .first<PublishJobRow>();
  if (!saved) {
    throw new Error('Failed to load created publish job');
  }
  return mapPublishJobRow(saved);
}

type PlatformPublishResult = { ok: boolean; postId?: string; url?: string; error?: string };

async function publishToYouTube(
  job: PublishJob,
  tokenRow?: OAuthTokenRow
): Promise<PlatformPublishResult> {
  if (!tokenRow?.access_token) {
    return {
      ok: false,
      error: 'Missing YouTube OAuth access_token. Save YouTube credentials in Publish Accounts first.',
    };
  }

  try {
    const videoRes = await fetch(job.r2VideoUrl);
    if (!videoRes.ok) {
      return {
        ok: false,
        error: `Failed to fetch video from R2 URL (HTTP ${videoRes.status})`,
      };
    }
    const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
    const videoMime = videoRes.headers.get('content-type') || 'video/mp4';

    const metadata = JSON.stringify({
      snippet: {
        title: job.title || 'Untitled Video',
        description: job.caption || '',
        tags: job.tags,
      },
      status: {
        privacyStatus: 'public',
      },
    });

    const boundary = `cutline_${crypto.randomUUID().replace(/-/g, '')}`;
    const encoder = new TextEncoder();
    const part1 = encoder.encode(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: ${videoMime}\r\n\r\n`
    );
    const part3 = encoder.encode(`\r\n--${boundary}--`);
    const body = new Uint8Array(part1.length + videoBytes.length + part3.length);
    body.set(part1, 0);
    body.set(videoBytes, part1.length);
    body.set(part3, part1.length + videoBytes.length);

    const ytRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status&uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenRow.access_token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );

    const ytData = (await ytRes.json().catch(() => null)) as {
      id?: string;
      error?: { message?: string };
    } | null;
    if (!ytRes.ok || !ytData?.id) {
      return {
        ok: false,
        error: ytData?.error?.message || `YouTube videos.insert failed (HTTP ${ytRes.status})`,
      };
    }

    if (job.r2ThumbnailUrl) {
      const thumbRes = await fetch(job.r2ThumbnailUrl).catch(() => null);
      if (thumbRes?.ok) {
        const thumbBytes = await thumbRes.arrayBuffer();
        const thumbMime = thumbRes.headers.get('content-type') || 'image/jpeg';
        await fetch(
          `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(ytData.id)}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${tokenRow.access_token}`,
              'Content-Type': thumbMime,
            },
            body: thumbBytes,
          }
        ).catch(() => null);
      }
    }

    return {
      ok: true,
      postId: ytData.id,
      url: `https://www.youtube.com/watch?v=${ytData.id}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'YouTube upload failed',
    };
  }
}

async function publishToInstagram(
  job: PublishJob,
  tokenRow?: OAuthTokenRow
): Promise<PlatformPublishResult> {
  if (!tokenRow?.access_token || !tokenRow?.account_id) {
    return {
      ok: false,
      error:
        'Missing Instagram OAuth access_token or account_id (IG User ID). Save Instagram credentials first.',
    };
  }

  try {
    const igUserId = encodeURIComponent(tokenRow.account_id);
    const caption = [job.title, job.caption].filter(Boolean).join('\n\n');

    const createRes = await fetch(`https://graph.facebook.com/v27.0/${igUserId}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: 'REELS',
        video_url: job.r2VideoUrl,
        caption,
        access_token: tokenRow.access_token,
      }),
    });

    const createData = (await createRes.json().catch(() => null)) as {
      id?: string;
      error?: { message?: string };
    } | null;
    if (!createRes.ok || !createData?.id) {
      return {
        ok: false,
        error:
          createData?.error?.message ||
          `Instagram media container creation failed (HTTP ${createRes.status})`,
      };
    }

    const pubRes = await fetch(`https://graph.facebook.com/v27.0/${igUserId}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: tokenRow.access_token,
      }),
    });

    const pubData = (await pubRes.json().catch(() => null)) as {
      id?: string;
      error?: { message?: string };
    } | null;
    if (!pubRes.ok || !pubData?.id) {
      return {
        ok: false,
        error:
          pubData?.error?.message ||
          `Instagram media_publish failed (HTTP ${pubRes.status})`,
      };
    }

    return {
      ok: true,
      postId: pubData.id,
      url: `https://www.instagram.com/reel/${pubData.id}/`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Instagram publish failed',
    };
  }
}

async function publishToFacebook(
  job: PublishJob,
  tokenRow?: OAuthTokenRow
): Promise<PlatformPublishResult> {
  if (!tokenRow?.access_token || !tokenRow?.account_id) {
    return {
      ok: false,
      error:
        'Missing Facebook OAuth access_token or account_id (Page ID). Save Facebook credentials first.',
    };
  }

  try {
    const pageId = encodeURIComponent(tokenRow.account_id);
    const startRes = await fetch(`https://graph.facebook.com/v27.0/${pageId}/video_reels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upload_phase: 'start',
        access_token: tokenRow.access_token,
      }),
    });

    const startData = (await startRes.json().catch(() => null)) as {
      video_id?: string;
      upload_url?: string;
      error?: { message?: string };
    } | null;
    if (!startRes.ok || !startData?.video_id || !startData?.upload_url) {
      return {
        ok: false,
        error:
          startData?.error?.message ||
          `Facebook video_reels start failed (HTTP ${startRes.status})`,
      };
    }

    const uploadRes = await fetch(startData.upload_url, {
      method: 'POST',
      headers: {
        Authorization: `OAuth ${tokenRow.access_token}`,
        file_url: job.r2VideoUrl,
      },
    });
    if (!uploadRes.ok) {
      return {
        ok: false,
        error: `Facebook reel upload failed (HTTP ${uploadRes.status})`,
      };
    }

    const description = [job.title, job.caption].filter(Boolean).join('\n\n');
    const finishRes = await fetch(`https://graph.facebook.com/v27.0/${pageId}/video_reels`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upload_phase: 'finish',
        video_id: startData.video_id,
        video_state: 'PUBLISHED',
        description,
        access_token: tokenRow.access_token,
      }),
    });

    const finishData = (await finishRes.json().catch(() => null)) as {
      success?: boolean;
      error?: { message?: string };
    } | null;
    if (!finishRes.ok || finishData?.error) {
      return {
        ok: false,
        error:
          finishData?.error?.message ||
          `Facebook video_reels finish failed (HTTP ${finishRes.status})`,
      };
    }

    return {
      ok: true,
      postId: startData.video_id,
      url: `https://www.facebook.com/reel/${startData.video_id}`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Facebook publish failed',
    };
  }
}

async function publishToPostiz(
  env: Env,
  job: PublishJob,
  tokenRow?: OAuthTokenRow
): Promise<PlatformPublishResult> {
  const webhookUrl = tokenRow?.account_id?.trim().startsWith('http')
    ? tokenRow.account_id.trim()
    : env.POSTIZ_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return {
      ok: false,
      error:
        'Missing Postiz webhook URL. Configure POSTIZ_WEBHOOK_URL or save the webhook URL as accountId for postiz.',
    };
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (tokenRow?.access_token) {
      headers.Authorization = `Bearer ${tokenRow.access_token}`;
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        jobId: job.id,
        title: job.title,
        caption: job.caption,
        tags: job.tags,
        videoUrl: job.r2VideoUrl,
        thumbnailUrl: job.r2ThumbnailUrl,
        scheduleTime: job.scheduleTime,
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      id?: string;
      url?: string;
      error?: string;
    } | null;
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error || `Postiz webhook failed (HTTP ${res.status})`,
      };
    }

    return {
      ok: true,
      postId: data?.id || job.id,
      url: data?.url,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Postiz webhook request failed',
    };
  }
}

async function publishJobNow(env: Env, jobId: string): Promise<PublishJob> {
  const row = await env.DB.prepare('SELECT * FROM publish_jobs WHERE id = ?')
    .bind(jobId)
    .first<PublishJobRow>();
  if (!row) {
    throw new Error(`Publish job not found: ${jobId}`);
  }

  const job = mapPublishJobRow(row);
  await env.DB.prepare(`UPDATE publish_jobs SET status = 'PUBLISHING' WHERE id = ?`)
    .bind(job.id)
    .run();

  const { results: tokenRows } = await env.DB.prepare('SELECT * FROM oauth_tokens').all<OAuthTokenRow>();
  const tokenMap = new Map<PublishPlatform, OAuthTokenRow>(
    tokenRows.map((t) => [t.platform, t])
  );

  const entries = await Promise.all(
    job.platforms.map(async (platform): Promise<[PublishPlatform, PlatformPublishResult]> => {
      const tokenRow = tokenMap.get(platform);
      switch (platform) {
        case 'youtube':
          return [platform, await publishToYouTube(job, tokenRow)];
        case 'instagram':
          return [platform, await publishToInstagram(job, tokenRow)];
        case 'facebook':
          return [platform, await publishToFacebook(job, tokenRow)];
        case 'postiz':
          return [platform, await publishToPostiz(env, job, tokenRow)];
      }
    })
  );

  const platformResults: Record<string, PlatformPublishResult> = Object.fromEntries(entries);
  const anySucceeded = entries.some(([, result]) => result.ok);
  const finalStatus: PublishJob['status'] = anySucceeded ? 'PUBLISHED' : 'FAILED';

  await env.DB.prepare(
    `UPDATE publish_jobs SET status = ?, platform_results_json = ? WHERE id = ?`
  )
    .bind(finalStatus, JSON.stringify(platformResults), job.id)
    .run();

  const updated = await env.DB.prepare('SELECT * FROM publish_jobs WHERE id = ?')
    .bind(job.id)
    .first<PublishJobRow>();
  return updated ? mapPublishJobRow(updated) : { ...job, status: finalStatus, platformResults };
}

async function handleRestRequest(
  request: Request,
  env: Env,
  url: URL,
  ctx: ExecutionContext
): Promise<Response> {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (method === 'GET' && path === '/api/health') {
    await env.DB.prepare('SELECT 1').first();
    const [openrouterKey, geminiKey, openaiKey, vastaiKey, githubToken] = await Promise.all([
      resolveApiKey(env.DB, env.OPENROUTER_API_KEY, 'openrouter_api_key'),
      resolveApiKey(env.DB, env.GEMINI_API_KEY, 'gemini_api_key'),
      resolveApiKey(env.DB, env.OPENAI_API_KEY, 'openai_api_key'),
      resolveApiKey(env.DB, env.VASTAI_API_KEY, 'vastai_api_key'),
      resolveApiKey(env.DB, env.GITHUB_TOKEN, 'github_token'),
    ]);
    return jsonResponse(env, {
      ok: true,
      service: 'cutline-ugc-worker',
      db: 'connected',
      keys: {
        openrouter: Boolean(openrouterKey),
        gemini: Boolean(geminiKey),
        openai: Boolean(openaiKey),
        vastai: Boolean(vastaiKey),
        github: Boolean(githubToken),
      },
      timestamp: new Date().toISOString(),
    });
  }

  if (method === 'GET' && path === '/api/settings') {
    const [openrouterKey, geminiKey, openaiKey, vastaiKey, githubToken, openrouterModel, openrouterVideoModel, githubRepo] =
      await Promise.all([
        resolveApiKey(env.DB, env.OPENROUTER_API_KEY, 'openrouter_api_key'),
        resolveApiKey(env.DB, env.GEMINI_API_KEY, 'gemini_api_key'),
        resolveApiKey(env.DB, env.OPENAI_API_KEY, 'openai_api_key'),
        resolveApiKey(env.DB, env.VASTAI_API_KEY, 'vastai_api_key'),
        resolveApiKey(env.DB, env.GITHUB_TOKEN, 'github_token'),
        getSetting(env.DB, 'openrouter_model', env.DEFAULT_OPENROUTER_MODEL ?? 'anthropic/claude-3.5-sonnet'),
        getSetting(env.DB, 'openrouter_video_model', env.OPENROUTER_VIDEO_MODEL ?? 'minimax/hailuo-3'),
        getSetting(env.DB, 'github_repo', env.GITHUB_REPO ?? ''),
      ]);
    return jsonResponse(env, {
      configured: {
        openrouter: Boolean(openrouterKey),
        gemini: Boolean(geminiKey),
        openai: Boolean(openaiKey),
        vastai: Boolean(vastaiKey),
        github: Boolean(githubToken),
      },
      openrouterModel,
      openrouterVideoModel,
      githubRepo,
    });
  }

  if ((method === 'POST' || method === 'PATCH') && path === '/api/settings') {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return errorResponse(env, 'JSON body required', 400);

    const keyMap: Array<[string, string]> = [
      ['openrouterApiKey', 'openrouter_api_key'],
      ['openrouterModel', 'openrouter_model'],
      ['openrouterVideoModel', 'openrouter_video_model'],
      ['geminiApiKey', 'gemini_api_key'],
      ['openaiApiKey', 'openai_api_key'],
      ['vastaiApiKey', 'vastai_api_key'],
      ['githubToken', 'github_token'],
      ['githubRepo', 'github_repo'],
      ['jinaApiKey', 'jina_api_key'],
      ['vpsFfmpegEndpoint', 'vps_ffmpeg_endpoint'],
      ['vpsBearerToken', 'vps_bearer_token'],
      ['cloudDrivePublicUrl', 'cloud_drive_public_url'],
    ];

    for (const [payloadKey, dbKey] of keyMap) {
      const val = body[payloadKey];
      if (typeof val === 'string' && val.trim()) {
        await setSetting(env.DB, dbKey, val.trim());
      }
    }
    return jsonResponse(env, { ok: true });
  }

  // --- Stage 0: Competitor Ad Spy & Format Deconstructor ---
  if (method === 'POST' && path === '/api/spy/search') {
    const body = (await request.json().catch(() => null)) as {
      query?: string;
      minDaysActive?: number;
    } | null;
    const query = body?.query?.trim();
    if (!query) {
      return errorResponse(env, 'query is required', 400);
    }
    try {
      const result = await spyCompetitorAds(env, {
        query,
        minDaysActive: body?.minDaysActive,
      });
      return jsonResponse(env, result);
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'Ad spy search failed',
        500
      );
    }
  }

  if (method === 'POST' && path === '/api/spy/deconstruct') {
    const body = (await request.json().catch(() => null)) as {
      adId?: string;
      videoUrl?: string;
      transcript?: string;
      brand?: string;
      hook?: string;
    } | null;
    if (!body?.adId && !body?.videoUrl && !body?.transcript && !body?.hook) {
      return errorResponse(env, 'Provide at least one of adId, videoUrl, transcript, or hook', 400);
    }
    try {
      const result = await deconstructWinningAd(env, body);
      return jsonResponse(env, result);
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'Ad deconstruction failed',
        500
      );
    }
  }

  // --- Research Ads ---
  if (method === 'GET' && path === '/api/research') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM research_ads ORDER BY created_at DESC'
    ).all<ResearchAdRow>();
    return jsonResponse(env, { items: results.map(mapResearchAdRow) });
  }

  if (method === 'POST' && path === '/api/research') {
    const body = (await request.json().catch(() => null)) as Partial<ResearchAd> | null;
    if (!body?.brand || !body?.hook) {
      return errorResponse(env, 'brand and hook are required', 400);
    }

    const id = body.id?.trim() || `res_${crypto.randomUUID().slice(0, 8)}`;
    await env.DB.prepare(
      `INSERT INTO research_ads (
        id, brand, platform, format, days_running, hook, beat_order_json,
        proof, offer, cta, transcript, source_url, notes, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        id,
        body.brand.trim(),
        normalizePlatform(body.platform, 'Meta'),
        normalizeFormat(body.format, 'Talking Head'),
        Number(body.daysRunning) || 0,
        body.hook.trim(),
        JSON.stringify(Array.isArray(body.beatOrder) ? body.beatOrder : []),
        body.proof ?? '',
        body.offer ?? '',
        body.cta ?? '',
        body.transcript ?? '',
        body.sourceUrl ?? null,
        body.notes ?? null,
        body.status ?? 'pending'
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
      .bind(id)
      .first<ResearchAdRow>();
    return jsonResponse(env, { item: saved ? mapResearchAdRow(saved) : { id } }, 201);
  }

  if (method === 'POST' && path === '/api/research/import') {
    const body = (await request.json().catch(() => null)) as {
      items?: Array<Record<string, unknown>>;
    } | null;
    if (!body || !Array.isArray(body.items)) {
      return errorResponse(env, 'items array is required', 400);
    }

    const imported: ResearchAd[] = [];
    for (const raw of body.items) {
      const id =
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim()
          : `res_${crypto.randomUUID().slice(0, 8)}`;
      const brand = String(raw.brand ?? raw.advertiser ?? 'Captured Brand').trim();
      const hook = String(raw.hook ?? '').trim();
      if (!hook) continue;

      await env.DB.prepare(
        `INSERT INTO research_ads (
          id, brand, platform, format, days_running, hook, beat_order_json,
          proof, offer, cta, transcript, source_url, notes, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(id) DO UPDATE SET
          brand = excluded.brand,
          hook = excluded.hook,
          days_running = excluded.days_running,
          status = excluded.status`
      )
        .bind(
          id,
          brand,
          normalizePlatform(raw.platform, 'Meta'),
          normalizeFormat(raw.format, 'Talking Head'),
          Number(raw.daysRunning ?? raw.daysLive ?? 0) || 0,
          hook,
          JSON.stringify(Array.isArray(raw.beatOrder) ? raw.beatOrder : []),
          String(raw.proof ?? ''),
          String(raw.offer ?? ''),
          String(raw.cta ?? ''),
          String(raw.transcript ?? ''),
          typeof raw.sourceUrl === 'string' ? raw.sourceUrl : null,
          typeof raw.notes === 'string'
            ? raw.notes
            : typeof raw.humanNote === 'string'
              ? raw.humanNote
              : null,
          (raw.status ?? raw.approvalStatus ?? 'pending') as AdApprovalStatus
        )
        .run();

      const saved = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
        .bind(id)
        .first<ResearchAdRow>();
      if (saved) imported.push(mapResearchAdRow(saved));
    }

    return jsonResponse(env, { items: imported, imported: imported.length }, 201);
  }

  const researchIdMatch = path.match(/^\/api\/research\/([^/]+)$/);
  if (method === 'PATCH' && researchIdMatch) {
    const id = decodeURIComponent(researchIdMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
      .bind(id)
      .first<ResearchAdRow>();
    if (!existing) return errorResponse(env, 'Research ad not found', 404);

    const body = (await request.json().catch(() => null)) as Partial<ResearchAd> | null;
    if (!body) return errorResponse(env, 'JSON body required', 400);

    await env.DB.prepare(
      `UPDATE research_ads SET
        status = ?, notes = ?, hook = ?, proof = ?, offer = ?, cta = ?,
        format = ?, platform = ?, days_running = ?, beat_order_json = ?
       WHERE id = ?`
    )
      .bind(
        body.status ?? existing.status,
        body.notes !== undefined ? body.notes : existing.notes,
        body.hook ?? existing.hook,
        body.proof ?? existing.proof,
        body.offer ?? existing.offer,
        body.cta ?? existing.cta,
        body.format ? normalizeFormat(body.format, existing.format) : existing.format,
        body.platform ? normalizePlatform(body.platform, existing.platform) : existing.platform,
        body.daysRunning !== undefined ? Number(body.daysRunning) : existing.days_running,
        body.beatOrder ? JSON.stringify(body.beatOrder) : existing.beat_order_json,
        id
      )
      .run();

    const updated = await env.DB.prepare('SELECT * FROM research_ads WHERE id = ?')
      .bind(id)
      .first<ResearchAdRow>();
    return jsonResponse(env, { item: updated ? mapResearchAdRow(updated) : mapResearchAdRow(existing) });
  }

  if (method === 'DELETE' && researchIdMatch) {
    await env.DB.prepare('DELETE FROM research_ads WHERE id = ?')
      .bind(decodeURIComponent(researchIdMatch[1]))
      .run();
    return jsonResponse(env, { ok: true });
  }

  if (method === 'DELETE' && path === '/api/research') {
    const id = url.searchParams.get('id');
    if (id) {
      await env.DB.prepare('DELETE FROM research_ads WHERE id = ?').bind(id).run();
    } else {
      await env.DB.prepare('DELETE FROM research_ads').run();
    }
    return jsonResponse(env, { ok: true });
  }

  // --- Creators ---
  if (method === 'GET' && path === '/api/creators') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM creators ORDER BY created_at DESC'
    ).all<CreatorRow>();
    return jsonResponse(env, { items: results.map(mapCreatorRow) });
  }

  if (method === 'POST' && path === '/api/creators') {
    const body = (await request.json().catch(() => null)) as Partial<CreatorPersona> | null;
    if (!body?.name || !body?.identity) {
      return errorResponse(env, 'name and identity are required', 400);
    }

    const id = body.id?.trim() || `creator_${crypto.randomUUID().slice(0, 8)}`;
    const category =
      body.category === 'Doctors' || body.category === 'Women' || body.category === 'Men'
        ? body.category
        : 'Custom';
    const voiceName =
      body.voiceName && VALID_VOICES.includes(body.voiceName) ? body.voiceName : 'Kore';
    const wardrobeClosetJson = JSON.stringify(
      Array.isArray(body.wardrobeCloset) ? body.wardrobeCloset : []
    );

    await env.DB.prepare(
      `INSERT INTO creators (
        id, name, role, category, identity, wardrobe, setting,
        voice_style, voice_name, avatar_url, face_lock_url, sheet_url,
        voicesheet_url, wardrobe_closet_json, active_wardrobe_id, built_in, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        role = excluded.role,
        category = excluded.category,
        identity = excluded.identity,
        wardrobe = excluded.wardrobe,
        setting = excluded.setting,
        voice_style = excluded.voice_style,
        voice_name = excluded.voice_name,
        avatar_url = excluded.avatar_url,
        face_lock_url = excluded.face_lock_url,
        sheet_url = excluded.sheet_url,
        voicesheet_url = excluded.voicesheet_url,
        wardrobe_closet_json = excluded.wardrobe_closet_json,
        active_wardrobe_id = excluded.active_wardrobe_id`
    )
      .bind(
        id,
        body.name.trim(),
        body.role?.trim() || 'Brand Creator',
        category,
        body.identity.trim(),
        body.wardrobe?.trim() || 'Clean casual everyday outfit',
        body.setting?.trim() || 'Bright natural daylight room',
        body.voiceStyle?.trim() || 'Warm conversational Nigerian English',
        voiceName,
        body.avatarUrl ?? null,
        body.faceLockUrl ?? null,
        body.sheetUrl ?? null,
        body.voicesheetUrl ?? null,
        wardrobeClosetJson,
        body.activeWardrobeId ?? null
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM creators WHERE id = ?')
      .bind(id)
      .first<CreatorRow>();
    return jsonResponse(env, { item: saved ? mapCreatorRow(saved) : { id } }, 201);
  }

  const creatorIdMatch = path.match(/^\/api\/creators\/([^/]+)$/);
  if (method === 'DELETE' && creatorIdMatch) {
    await env.DB.prepare('DELETE FROM creators WHERE id = ?')
      .bind(decodeURIComponent(creatorIdMatch[1]))
      .run();
    return jsonResponse(env, { ok: true });
  }

  // --- Media / B-Roll / Before-After Bin ---
  if (method === 'GET' && path === '/api/media') {
    const kindFilter = url.searchParams.get('kind');
    const query = kindFilter
      ? env.DB.prepare('SELECT * FROM media_assets WHERE kind = ? ORDER BY created_at DESC').bind(
          normalizeMediaKind(kindFilter)
        )
      : env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC');
    const { results } = await query.all<MediaAssetRow>();
    return jsonResponse(env, { items: results.map(mapMediaAssetRow) });
  }

  if (method === 'GET' && path.startsWith('/api/media/file/')) {
    const key = decodeURIComponent(path.slice('/api/media/file/'.length));
    if (!key) return errorResponse(env, 'Media key required', 400);
    const obj = await env.CLOUD_DRIVE.get(key);
    if (!obj) return errorResponse(env, 'Media file not found', 404);
    return new Response(obj.body, {
      headers: {
        'Content-Type': obj.httpMetadata?.contentType || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000',
        ...corsHeaders(env),
      },
    });
  }

  if (method === 'POST' && path === '/api/media') {
    const id = `media_${crypto.randomUUID().slice(0, 8)}`;
    const ct = request.headers.get('content-type') || '';

    let kind: MediaAssetKind = 'broll';
    let label = 'Untitled Media';
    let tags: string[] = [];
    let r2Key = '';
    let assetUrl = '';

    if (ct.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      kind = normalizeMediaKind(formData.get('kind'), 'broll');
      const rawLabel = formData.get('label');
      const rawTags = formData.get('tags');

      if (typeof rawTags === 'string' && rawTags.trim()) {
        try {
          const parsed = JSON.parse(rawTags);
          tags = Array.isArray(parsed) ? parsed.map(String) : [rawTags.trim()];
        } catch {
          tags = rawTags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
        }
      }

      if (file instanceof File) {
        const safeName = (file.name || 'upload.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
        label = (typeof rawLabel === 'string' && rawLabel.trim()) || file.name || 'Uploaded Media';
        r2Key = `media/${kind}/${id}_${safeName}`;
        await env.CLOUD_DRIVE.put(r2Key, await file.arrayBuffer(), {
          httpMetadata: { contentType: file.type || 'application/octet-stream' },
        });
        assetUrl = `/api/media/file/${r2Key}`;
      } else {
        return errorResponse(env, 'file field is required in multipart upload', 400);
      }
    } else {
      const body = (await request.json().catch(() => null)) as {
        kind?: MediaAssetKind;
        label?: string;
        tags?: string[];
        filename?: string;
        dataUrl?: string;
        base64?: string;
        contentType?: string;
        url?: string;
      } | null;

      if (!body) return errorResponse(env, 'JSON or multipart body required', 400);
      kind = normalizeMediaKind(body.kind, 'broll');
      label = body.label?.trim() || body.filename?.trim() || 'Uploaded Media';
      tags = Array.isArray(body.tags) ? body.tags.map(String) : [];

      const rawBinary = body.dataUrl || body.base64;
      if (rawBinary) {
        const decoded = decodeBase64Upload(
          rawBinary,
          body.contentType || 'application/octet-stream'
        );
        const safeName = (body.filename || 'asset.bin').replace(/[^a-zA-Z0-9._-]/g, '_');
        r2Key = `media/${kind}/${id}_${safeName}`;
        await env.CLOUD_DRIVE.put(r2Key, decoded.bytes, {
          httpMetadata: { contentType: decoded.contentType },
        });
        assetUrl = `/api/media/file/${r2Key}`;
      } else if (body.url?.trim()) {
        r2Key = `media/${kind}/${id}_external`;
        assetUrl = body.url.trim();
      } else {
        return errorResponse(env, 'dataUrl, base64, or url is required', 400);
      }
    }

    await env.DB.prepare(
      `INSERT INTO media_assets (id, kind, label, r2_key, url, tags_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(id, kind, label, r2Key, assetUrl, JSON.stringify(tags))
      .run();

    const saved = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
      .bind(id)
      .first<MediaAssetRow>();
    return jsonResponse(
      env,
      {
        item: saved
          ? mapMediaAssetRow(saved)
          : {
              id,
              kind,
              label,
              r2Key,
              url: assetUrl,
              tags,
              createdAt: new Date().toISOString(),
            },
      },
      201
    );
  }

  const mediaIdMatch = path.match(/^\/api\/media\/([^/]+)$/);
  if (method === 'DELETE' && mediaIdMatch) {
    const mediaId = decodeURIComponent(mediaIdMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
      .bind(mediaId)
      .first<MediaAssetRow>();
    if (existing?.r2_key && !existing.r2_key.endsWith('_external')) {
      await env.CLOUD_DRIVE.delete(existing.r2_key).catch(() => undefined);
    }
    await env.DB.prepare('DELETE FROM media_assets WHERE id = ?').bind(mediaId).run();
    return jsonResponse(env, { ok: true });
  }

  // --- Batches ---
  if (method === 'GET' && path === '/api/batches') {
    const [items, lastWatchdog] = await Promise.all([
      listBatches(env.DB),
      getSetting(env.DB, 'last_watchdog_at', ''),
    ]);
    return jsonResponse(env, {
      items,
      lastWatchdogAt: lastWatchdog || null,
    });
  }

  if (method === 'POST' && path === '/api/batches') {
    const body = (await request.json().catch(() => null)) as CreateBatchInput | null;
    if (!body || (!body.product && !body.name && !body.title)) {
      return errorResponse(env, 'product or title is required', 400);
    }

    const batch = await createVideoBatch(env, body);
    return jsonResponse(env, { batch }, 201);
  }

  const batchMatch = path.match(/^\/api\/batches\/([^/]+)$/);
  if (method === 'GET' && batchMatch) {
    const batch = await getBatchById(env.DB, decodeURIComponent(batchMatch[1]));
    if (!batch) return errorResponse(env, 'Batch not found', 404);
    return jsonResponse(env, { batch });
  }

  if (method === 'DELETE' && batchMatch) {
    const batchId = decodeURIComponent(batchMatch[1]);
    await env.DB.prepare('DELETE FROM scenes WHERE batch_id = ?').bind(batchId).run();
    await env.DB.prepare('DELETE FROM batches WHERE id = ?').bind(batchId).run();
    return jsonResponse(env, { ok: true });
  }

  // --- Scenes ---
  const sceneMatch = path.match(/^\/api\/scenes\/([^/]+)$/);
  if (method === 'PATCH' && sceneMatch) {
    const sceneId = decodeURIComponent(sceneMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    if (!existing) return errorResponse(env, 'Scene not found', 404);

    const body = (await request.json().catch(() => null)) as
      | (Partial<SceneItem> & { cloudDriveKey?: string })
      | null;
    if (!body) return errorResponse(env, 'JSON body required', 400);

    const nextStage =
      body.stage && VALID_STAGES.includes(body.stage) ? body.stage : existing.stage;
    const nextScript = body.spokenScript ?? existing.spoken_script;
    const wordCount = countWords(nextScript);
    const nextFinalVideoUrl =
      body.finalVideoUrl !== undefined
        ? body.finalVideoUrl
        : body.cloudDriveKey
          ? `/api/media/file/${body.cloudDriveKey}`
          : existing.final_video_url;
    const nextRawShotKeysJson =
      body.rawShotKeys !== undefined
        ? JSON.stringify(Array.isArray(body.rawShotKeys) ? body.rawShotKeys : [])
        : existing.raw_shot_keys_json;
    const nextKeyframeApproved =
      body.keyframeApproved !== undefined
        ? body.keyframeApproved
          ? 1
          : 0
        : existing.keyframe_approved;

    await env.DB.prepare(
      `UPDATE scenes SET
        stage = ?, hook_line = ?, spoken_script = ?, word_count = ?,
        shot_a_prompt = ?, shot_b_prompt = ?, shot_c_prompt = ?,
        caption_b = ?, caption_c = ?, camera_move = ?, error_log = ?,
        final_video_url = ?, raw_shot_keys_json = ?, keyframe_approved = ?,
        keyframe_a_url = ?, keyframe_b_url = ?, keyframe_c_url = ?,
        vast_node_index = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(
        nextStage,
        body.hookLine ?? existing.hook_line,
        nextScript,
        wordCount,
        body.shotAPrompt ?? existing.shot_a_prompt,
        body.shotBPrompt ?? existing.shot_b_prompt,
        body.shotCPrompt ?? existing.shot_c_prompt,
        body.captionB ?? existing.caption_b,
        body.captionC ?? existing.caption_c,
        body.cameraMove ?? existing.camera_move,
        body.errorLog !== undefined ? body.errorLog : existing.error_log,
        nextFinalVideoUrl,
        nextRawShotKeysJson,
        nextKeyframeApproved,
        body.keyframeAUrl !== undefined ? body.keyframeAUrl : existing.keyframe_a_url,
        body.keyframeBUrl !== undefined ? body.keyframeBUrl : existing.keyframe_b_url,
        body.keyframeCUrl !== undefined ? body.keyframeCUrl : existing.keyframe_c_url,
        body.vastNodeIndex !== undefined ? body.vastNodeIndex : existing.vast_node_index,
        sceneId
      )
      .run();

    await syncBatchStatus(env.DB, existing.batch_id);

    const updated = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    return jsonResponse(env, { scene: updated ? mapSceneRow(updated) : mapSceneRow(existing) });
  }

  const keyframesMatch = path.match(/^\/api\/scenes\/([^/]+)\/keyframes$/);
  if (method === 'POST' && keyframesMatch) {
    const sceneId = decodeURIComponent(keyframesMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    if (!existing) return errorResponse(env, 'Scene not found', 404);

    const body = (await request.json().catch(() => null)) as {
      keyframeAUrl?: string;
      keyframeBUrl?: string;
      keyframeCUrl?: string;
    } | null;

    const kfA =
      body?.keyframeAUrl?.trim() ||
      existing.keyframe_a_url ||
      buildKeyframeSvgDataUrl('SHOT A • HOOK', existing.shot_a_prompt, '#DFFF00');
    const kfB =
      body?.keyframeBUrl?.trim() ||
      existing.keyframe_b_url ||
      buildKeyframeSvgDataUrl('SHOT B • DEMO', existing.shot_b_prompt, '#38BDF8');
    const kfC =
      body?.keyframeCUrl?.trim() ||
      existing.keyframe_c_url ||
      buildKeyframeSvgDataUrl('SHOT C • RESULT', existing.shot_c_prompt, '#34D399');

    await env.DB.prepare(
      `UPDATE scenes
       SET keyframe_a_url = ?, keyframe_b_url = ?, keyframe_c_url = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(kfA, kfB, kfC, sceneId)
      .run();

    const updated = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    return jsonResponse(env, { scene: updated ? mapSceneRow(updated) : mapSceneRow(existing) });
  }

  const approveKeyframesMatch = path.match(/^\/api\/scenes\/([^/]+)\/approve-keyframes$/);
  if (method === 'POST' && approveKeyframesMatch) {
    const sceneId = decodeURIComponent(approveKeyframesMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    if (!existing) return errorResponse(env, 'Scene not found', 404);

    await env.DB.prepare(
      `UPDATE scenes
       SET keyframe_approved = 1, stage = 'MINIMAX_H3', error_log = NULL, updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(sceneId)
      .run();

    await syncBatchStatus(env.DB, existing.batch_id);

    const updated = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    return jsonResponse(env, { scene: updated ? mapSceneRow(updated) : mapSceneRow(existing) });
  }

  const rerollMatch = path.match(/^\/api\/scenes\/([^/]+)\/reroll$/);
  if (method === 'POST' && rerollMatch) {
    const scene = await rerollScene(env, decodeURIComponent(rerollMatch[1]));
    if (!scene) return errorResponse(env, 'Scene not found', 404);
    return jsonResponse(env, { scene });
  }

  const sceneVoiceMatch = path.match(/^\/api\/scenes\/([^/]+)\/voice$/);
  if (method === 'POST' && sceneVoiceMatch) {
    const sceneId = decodeURIComponent(sceneVoiceMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    if (!existing) return errorResponse(env, 'Scene not found', 404);

    const tts = await synthesizeVoiceDataUrl(env, existing.spoken_script);
    if (!tts.audioDataUrl) {
      return errorResponse(env, tts.error || 'Voiceover generation failed', tts.status || 501);
    }

    await env.DB.prepare(
      `UPDATE scenes SET audio_data_url = ?, updated_at = datetime('now') WHERE id = ?`
    )
      .bind(tts.audioDataUrl, sceneId)
      .run();

    const updated = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    return jsonResponse(env, { scene: updated ? mapSceneRow(updated) : mapSceneRow(existing) });
  }

  // --- Tracker ---
  if (method === 'GET' && path === '/api/tracker') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM tracker ORDER BY date DESC, created_at DESC'
    ).all<TrackerRow>();
    return jsonResponse(env, { items: results.map(mapTrackerRow) });
  }

  if (method === 'POST' && path === '/api/tracker') {
    const body = (await request.json().catch(() => null)) as Partial<TrackerEntry> | null;
    if (!body?.hook) return errorResponse(env, 'hook is required', 400);

    const id = body.id?.trim() || `trk_${crypto.randomUUID().slice(0, 8)}`;
    const date = body.date ?? new Date().toISOString().slice(0, 10);

    await env.DB.prepare(
      `INSERT INTO tracker (
        id, date, hook, format, platform, views, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        id,
        date,
        body.hook.trim(),
        normalizeFormat(body.format, 'Talking Head'),
        normalizePlatform(body.platform, 'TikTok'),
        Number(body.views) || 0,
        body.status ?? 'Testing',
        body.notes ?? null
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM tracker WHERE id = ?')
      .bind(id)
      .first<TrackerRow>();
    return jsonResponse(env, { item: saved ? mapTrackerRow(saved) : { id } }, 201);
  }

  const trackerIdMatch = path.match(/^\/api\/tracker\/([^/]+)$/);
  if (method === 'PATCH' && trackerIdMatch) {
    const id = decodeURIComponent(trackerIdMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM tracker WHERE id = ?')
      .bind(id)
      .first<TrackerRow>();
    if (!existing) return errorResponse(env, 'Tracker entry not found', 404);

    const body = (await request.json().catch(() => null)) as Partial<TrackerEntry> | null;
    if (!body) return errorResponse(env, 'JSON body required', 400);

    await env.DB.prepare(
      `UPDATE tracker SET
        status = ?, views = ?, notes = ?, hook = ?, format = ?, platform = ?, date = ?
       WHERE id = ?`
    )
      .bind(
        body.status ?? existing.status,
        body.views !== undefined ? Number(body.views) : existing.views,
        body.notes !== undefined ? body.notes : existing.notes,
        body.hook ?? existing.hook,
        body.format ? normalizeFormat(body.format, existing.format) : existing.format,
        body.platform ? normalizePlatform(body.platform, existing.platform) : existing.platform,
        body.date ?? existing.date,
        id
      )
      .run();

    const updated = await env.DB.prepare('SELECT * FROM tracker WHERE id = ?')
      .bind(id)
      .first<TrackerRow>();
    return jsonResponse(env, { item: updated ? mapTrackerRow(updated) : mapTrackerRow(existing) });
  }

  if (method === 'DELETE' && trackerIdMatch) {
    await env.DB.prepare('DELETE FROM tracker WHERE id = ?')
      .bind(decodeURIComponent(trackerIdMatch[1]))
      .run();
    return jsonResponse(env, { ok: true });
  }

  // --- URL Scans ---
  if (method === 'GET' && path === '/api/url-scans') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM url_scans ORDER BY created_at DESC'
    ).all<UrlScanRow>();
    return jsonResponse(env, { items: results.map(mapUrlScanRow) });
  }

  // --- Infra ---
  if (method === 'GET' && path === '/api/infra') {
    const infra = await getInfraConfig(env.DB);
    return jsonResponse(env, { infra });
  }

  if ((method === 'POST' || method === 'PATCH') && path === '/api/infra') {
    const body = (await request.json().catch(() => null)) as Partial<InfraConfig> | null;
    if (!body) return errorResponse(env, 'JSON body required', 400);

    const current = await getInfraConfig(env.DB);
    const next: InfraConfig = {
      vastServers: body.vastServers !== undefined ? Number(body.vastServers) : current.vastServers,
      gpuModel: body.gpuModel ?? current.gpuModel,
      promptExpander: body.promptExpander ?? current.promptExpander,
      videoEngine: body.videoEngine ?? current.videoEngine,
      vpsEditor: body.vpsEditor ?? current.vpsEditor,
      loudnormTarget: body.loudnormTarget ?? current.loudnormTarget,
      cropBottom8Pct:
        body.cropBottom8Pct !== undefined ? Boolean(body.cropBottom8Pct) : current.cropBottom8Pct,
      captionStyle: body.captionStyle ?? current.captionStyle,
      musicDuckDb: body.musicDuckDb !== undefined ? Number(body.musicDuckDb) : current.musicDuckDb,
      cloudDelivery: body.cloudDelivery ?? current.cloudDelivery,
      outputBucketPath: body.outputBucketPath ?? current.outputBucketPath,
    };

    await env.DB.prepare(
      `INSERT INTO infra_config (
        id, vast_servers, gpu_model, prompt_expander, video_engine, vps_editor,
        loudnorm_target, crop_bottom_8_pct, caption_style, music_duck_db,
        cloud_delivery, output_bucket_path, updated_at
      ) VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        vast_servers = excluded.vast_servers,
        gpu_model = excluded.gpu_model,
        prompt_expander = excluded.prompt_expander,
        video_engine = excluded.video_engine,
        vps_editor = excluded.vps_editor,
        loudnorm_target = excluded.loudnorm_target,
        crop_bottom_8_pct = excluded.crop_bottom_8_pct,
        caption_style = excluded.caption_style,
        music_duck_db = excluded.music_duck_db,
        cloud_delivery = excluded.cloud_delivery,
        output_bucket_path = excluded.output_bucket_path,
        updated_at = datetime('now')`
    )
      .bind(
        next.vastServers,
        next.gpuModel,
        next.promptExpander,
        next.videoEngine,
        next.vpsEditor,
        next.loudnormTarget,
        next.cropBottom8Pct ? 1 : 0,
        next.captionStyle,
        next.musicDuckDb,
        next.cloudDelivery,
        next.outputBucketPath
      )
      .run();

    return jsonResponse(env, { infra: next });
  }

  // --- Pods ---
  if (method === 'POST' && path === '/api/pods/kill-idle') {
    const body = (await request.json().catch(() => null)) as { podId?: string } | null;
    const result = await killIdlePods(env, body?.podId);
    return jsonResponse(env, { ok: true, ...result });
  }

  // --- Export ---
  if (method === 'GET' && path === '/api/export') {
    const [infra, creatorsRes, researchRes, batches, trackerRes, scansRes, dlqLogs] =
      await Promise.all([
        getInfraConfig(env.DB),
        env.DB.prepare('SELECT * FROM creators ORDER BY created_at DESC').all<CreatorRow>(),
        env.DB.prepare('SELECT * FROM research_ads ORDER BY created_at DESC').all<ResearchAdRow>(),
        listBatches(env.DB),
        env.DB.prepare('SELECT * FROM tracker ORDER BY date DESC, created_at DESC').all<TrackerRow>(),
        env.DB.prepare('SELECT * FROM url_scans ORDER BY created_at DESC').all<UrlScanRow>(),
        inspectDlqErrors(env.DB, undefined, 50),
      ]);

    return jsonResponse(env, {
      exportedAt: new Date().toISOString(),
      infra,
      creators: creatorsRes.results.map(mapCreatorRow),
      research: researchRes.results.map(mapResearchAdRow),
      batches,
      tracker: trackerRes.results.map(mapTrackerRow),
      urlScans: scansRes.results.map(mapUrlScanRow),
      dlqLogs,
    });
  }

  // --- AI: Scan URL ---
  if (method === 'POST' && path === '/api/ai/scan-url') {
    const body = (await request.json().catch(() => null)) as {
      url?: string;
      count?: number;
      styles?: AdFormat[];
      tone?: string;
      visualStyle?: VisualStyleMode;
      contentMode?: ContentMode;
      mediaAssetIds?: string[];
      customSystemInstruction?: string;
      renderResolution?: RenderResolution;
      startFrameAsymmetry?: boolean;
    } | null;

    const targetUrl = body?.url?.trim();
    if (!targetUrl) return errorResponse(env, 'url is required', 400);

    const count = Math.max(1, Math.min(100, Math.floor(body?.count ?? 10)));
    const rawStyles = Array.isArray(body?.styles)
      ? body.styles.map((s) => normalizeFormat(s, '')).filter((s) => s.length > 0)
      : [];
    const styles: AdFormat[] =
      rawStyles.length > 0 ? rawStyles : ['Talking Head', 'Demo First', 'Doctor Authority'];
    const tone = body?.tone?.trim() || 'Nigerian Plain English';
    const visualStyle = normalizeVisualStyle(body?.visualStyle, 'photoreal-ugc');
    const contentMode = normalizeContentMode(body?.contentMode, 'branded-ad');
    const renderResolution = normalizeRenderResolution(body?.renderResolution, '480p');
    const startFrameAsymmetry =
      body?.startFrameAsymmetry === undefined ? true : Boolean(body.startFrameAsymmetry);
    const customSystemInstruction = body?.customSystemInstruction?.trim() || '';
    const mediaCount = Array.isArray(body?.mediaAssetIds) ? body.mediaAssetIds.length : 0;

    const page = await fetchPageText(targetUrl, env);

    const baseScanSystemPrompt = `You are a senior Nigerian & DTC UGC ad strategist. Analyze the webpage and return strictly valid JSON:
{
  "pageTitle": "...",
  "productSummary": "...",
  "targetAudience": "...",
  "coreOffer": "...",
  "painPoints": ["...", "..."],
  "copies": [
    {
      "index": 1,
      "format": "Talking Head",
      "angle": "Problem-Agitate-Solve",
      "cameraAngle": "/handheld",
      "durationSec": 15,
      "hook": "...",
      "script": "...",
      "visualDirection": "...",
      "cta": "..."
    }
  ]
}
Generate ${count} copy variations rotating across formats: ${styles.join(', ')}. Tone: ${tone}.
Use Nigerian UGC Copy Engine rules: lock one register (${tone}), rotate Skeptic/Anti-Scam, Authority Myth-Buster, One-Number Naira Anchor, and Organic Gist hooks (<=12 words), reference real Nigerian context (fake-product trust, Naira value, WhatsApp/POD, Lagos/Abuja delivery), never invent fake claims or generic AI hype ("revolutionary", "game-changing"), and keep spoken scripts <=2.5 words/sec.
Visual Style: ${visualStyle}. Content Mode: ${contentMode}${contentMode === 'organic-influencer' ? ' (organic storytelling, no hard-sell ad CTA)' : ''}. Render Resolution: ${renderResolution}${startFrameAsymmetry ? `. ${START_FRAME_ASYMMETRY_PROMPT_RULE}` : ''}${mediaCount > 0 ? `. Attached media assets: ${mediaCount}` : ''}.`;

    const scanSystemPrompt = customSystemInstruction
      ? `${customSystemInstruction}\n\n${baseScanSystemPrompt}`
      : baseScanSystemPrompt;

    const ai = await callOpenRouterJson<{
      pageTitle?: string;
      productSummary?: string;
      targetAudience?: string;
      coreOffer?: string;
      painPoints?: string[];
      copies?: Array<Partial<UrlCopyVariation>>;
    }>(
      env,
      scanSystemPrompt,
      `URL: ${targetUrl}\nExtractor: ${page.extractor}\nPage Title: ${page.title}\nExtracted Images: ${page.images.join(', ') || 'none'}\nPage Content:\n${page.text || '(No text extracted; infer from URL and title)'}`
    );

    const scanId = `scan_${crypto.randomUUID().slice(0, 8)}`;
    const pageTitle = ai?.pageTitle?.trim() || page.title || targetUrl;
    const productSummary =
      ai?.productSummary?.trim() || `Product & offer extracted from ${targetUrl}`;
    const targetAudience = ai?.targetAudience?.trim() || 'Nigerian online shoppers';
    const coreOffer = ai?.coreOffer?.trim() || 'Fast delivery & bundle discount';
    const painPoints =
      Array.isArray(ai?.painPoints) && ai.painPoints.length > 0
        ? ai.painPoints.map(String)
        : ['Overpriced alternatives', 'Slow results', 'Lack of real proof'];

    const copies: UrlCopyVariation[] = Array.from({ length: count }, (_, idx) => {
      const c = ai?.copies?.[idx];
      const fmt = normalizeFormat(c?.format, styles[idx % styles.length]);
      const camera = c?.cameraAngle?.trim() || CAMERA_MOVES[idx % CAMERA_MOVES.length];
      return {
        id: `${scanId}_c${idx + 1}`,
        index: idx + 1,
        format: fmt,
        angle: c?.angle?.trim() || HOOK_TACTICS[idx % HOOK_TACTICS.length],
        cameraAngle: camera,
        durationSec: Number(c?.durationSec) || 15,
        hook:
          c?.hook?.trim() ||
          `Stop scrolling—here is why ${pageTitle.slice(0, 40)} is selling out fast.`,
        script:
          c?.script?.trim() ||
          `I tested ${pageTitle.slice(0, 40)} for 7 days and the difference was obvious. ${coreOffer}. Tap below to order yours.`,
        visualDirection:
          c?.visualDirection?.trim() || `Handheld selfie intro, cut to close-up product proof.`,
        cta: c?.cta?.trim() || 'Tap Shop Now to order yours today',
      };
    });

    await env.DB.prepare(
      `INSERT INTO url_scans (
        id, url, page_title, product_summary, target_audience, core_offer,
        pain_points_json, copies_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
      .bind(
        scanId,
        targetUrl,
        pageTitle,
        productSummary,
        targetAudience,
        coreOffer,
        JSON.stringify(painPoints),
        JSON.stringify(copies)
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM url_scans WHERE id = ?')
      .bind(scanId)
      .first<UrlScanRow>();

    return jsonResponse(
      env,
      {
        scan: saved
          ? mapUrlScanRow(saved)
          : {
              id: scanId,
              url: targetUrl,
              pageTitle,
              productSummary,
              targetAudience,
              coreOffer,
              painPoints,
              copies,
              createdAt: new Date().toISOString(),
            },
      },
      201
    );
  }

  // --- AI: Chat Expand ---
  if (method === 'POST' && path === '/api/ai/chat-expand') {
    const body = (await request.json().catch(() => null)) as {
      prompt?: string;
      creatorName?: string;
      creatorIdentity?: string;
      creatorWardrobe?: string;
      creatorSetting?: string;
      videoStyle?: AdFormat;
      styles?: AdFormat[];
      visualStyle?: VisualStyleMode;
      contentMode?: ContentMode;
      mediaAssetIds?: string[];
      audioPreset?: string;
      tone?: string;
      cameraTag?: string;
      customSystemInstruction?: string;
      renderResolution?: RenderResolution;
      startFrameAsymmetry?: boolean;
    } | null;

    const prompt = body?.prompt?.trim();
    if (!prompt) return errorResponse(env, 'prompt is required', 400);

    const creatorIdentity = body?.creatorIdentity || 'Nigerian UGC creator';
    const creatorWardrobe = body?.creatorWardrobe || 'Clean casual outfit';
    const creatorSetting = body?.creatorSetting || 'Bright sunlit room';
    const videoStyle = normalizeFormat(body?.videoStyle ?? body?.styles?.[0], 'Talking Head');
    const visualStyle = normalizeVisualStyle(body?.visualStyle, 'photoreal-ugc');
    const contentMode = normalizeContentMode(body?.contentMode, 'branded-ad');
    const renderResolution = normalizeRenderResolution(body?.renderResolution, '480p');
    const startFrameAsymmetry =
      body?.startFrameAsymmetry === undefined ? true : Boolean(body.startFrameAsymmetry);
    const customSystemInstruction = body?.customSystemInstruction?.trim() || '';
    const mediaCount = Array.isArray(body?.mediaAssetIds) ? body.mediaAssetIds.length : 0;
    const audioPreset = body?.tone?.trim() || body?.audioPreset?.trim() || 'Nigerian Plain English';
    const animated = visualStyle === 'zackd-3d-explainer';
    const cameraTag = animated ? '3D orbit and cutaway, no selfie footage' : body?.cameraTag || '/handheld';
    const plan = body as { durationSec?: number; direction?: string };
    const seconds = Math.min(180, Math.max(10, Math.round(Number(plan.durationSec) || 60)));
    const baseChatExpandSystemPrompt = `You are a MiniMax H3 / Qwen 4.0 Nigerian UGC storyboard director. Return strictly valid JSON:
{
  "title": "Short product/ad title",
  "hookLine": "Opening <=12-word hook (Skeptic/Anti-Scam, Authority, Number Anchor, or Organic Gist)",
  "spokenScript": "Full spoken UGC script (<=2.5 words/sec, max 1-2 light Nigerian markers, zero generic AI hype)",
  "estimatedSeconds": ${seconds},
  "shotAPrompt": "Shot A opening and setup in selected style",
  "shotBPrompt": "Shot B macro/demo B-roll prompt",
  "shotCPrompt": "Shot C result & CTA prompt",
  "captionB": "2-5 word display caption for Shot B",
  "captionC": "2-5 word display CTA for Shot C"
}${startFrameAsymmetry && !animated ? `\n${START_FRAME_ASYMMETRY_PROMPT_RULE}` : ''}`;

    const chatExpandSystemPrompt = customSystemInstruction
      ? `${customSystemInstruction}\n\n${baseChatExpandSystemPrompt}`
      : baseChatExpandSystemPrompt;

    const ai = await callOpenRouterJson<{
      title?: string;
      hookLine?: string;
      spokenScript?: string;
      estimatedSeconds?: number;
      shotAPrompt?: string;
      shotBPrompt?: string;
      shotCPrompt?: string;
      captionB?: string;
      captionC?: string;
    }>(
      env,
      chatExpandSystemPrompt,
      `Brief: ${prompt}
Creator: ${body?.creatorName || 'Creator'} (${creatorIdentity}), wearing ${creatorWardrobe}, in ${creatorSetting}
Format: ${videoStyle}
Visual Engine: ${visualStyle}
Target length: ${seconds}s, approximately ${Math.round(seconds*2.3)} spoken words.
Direction: ${plan.direction || ''}
Content Mode: ${contentMode}
Render Resolution: ${renderResolution}
Attached Media Assets: ${mediaCount}
Voice/Tone: ${audioPreset}
Camera: ${cameraTag}`
    );

    const title = ai?.title?.trim() || prompt.slice(0, 60);
    const shots = explainerShots(title, plan.direction);
    const hookLine =
      ai?.hookLine?.trim() || `Wait—if you haven't tried ${title}, watch this for 10 seconds.`;
    const spokenScript =
      ai?.spokenScript?.trim() ||
      `${hookLine} Honestly, this changed my daily routine fast. Real results, zero stress. Tap the link below to get yours today.`;

    return jsonResponse(env, {
      result: {
        title,
        hookLine,
        spokenScript,
        estimatedSeconds: Number(ai?.estimatedSeconds) || seconds,
        shotAPrompt: animated ? ai?.shotAPrompt?.trim() || shots[0] : withStartFrameAsymmetry(
          ai?.shotAPrompt?.trim() ||
            `Handheld front-camera selfie MCU of ${creatorIdentity}, wearing ${creatorWardrobe}, in ${creatorSetting}, speaking directly to camera. ${cameraTag}`,
          startFrameAsymmetry
        ),
        shotBPrompt: animated ? ai?.shotBPrompt?.trim() || shots[1] : withStartFrameAsymmetry(
          ai?.shotBPrompt?.trim() ||
            `Tight close-up B-roll showing ${title} texture and packaging in natural light.`,
          startFrameAsymmetry
        ),
        shotCPrompt: animated ? ai?.shotCPrompt?.trim() || shots[2] : withStartFrameAsymmetry(
          ai?.shotCPrompt?.trim() ||
            `Warm lifestyle result shot of ${creatorIdentity} smiling with ${title} in ${creatorSetting}.`,
          startFrameAsymmetry
        ),
        captionB: ai?.captionB?.trim() || 'Real proof in days',
        captionC: ai?.captionC?.trim() || 'Tap below to order',
      },
    });
  }

  // --- AI: Teardown ---
  if (method === 'POST' && path === '/api/ai/teardown') {
    const body = (await request.json().catch(() => null)) as {
      brand?: string;
      transcript?: string;
    } | null;

    const transcript = body?.transcript?.trim();
    if (!transcript) return errorResponse(env, 'transcript is required', 400);

    const ai = await callOpenRouterJson<{
      hook?: string;
      format?: AdFormat;
      beatOrder?: string[];
      proof?: string;
      offer?: string;
      cta?: string;
      reusableTemplate?: string;
    }>(
      env,
      `You are a direct-response ad creative strategist. Return strictly valid JSON:
{
  "hook": "...",
  "format": "Talking Head",
  "beatOrder": ["Hook", "Problem", "Demo", "Proof", "CTA"],
  "proof": "...",
  "offer": "...",
  "cta": "...",
  "reusableTemplate": "..."
}`,
      `Brand: ${body?.brand || 'Unknown'}\nTranscript:\n${transcript}`
    );

    const firstSentence = transcript.split(/[.!?\n]/)[0]?.trim() || transcript.slice(0, 90);
    return jsonResponse(env, {
      result: {
        hook: ai?.hook?.trim() || firstSentence,
        format: normalizeFormat(ai?.format, 'Talking Head'),
        beatOrder:
          Array.isArray(ai?.beatOrder) && ai.beatOrder.length > 0
            ? ai.beatOrder.map(String)
            : ['Hook', 'Problem', 'Demo', 'Proof', 'CTA'],
        proof: ai?.proof?.trim() || 'Demonstrated product result',
        offer: ai?.offer?.trim() || 'Limited-time bundle offer',
        cta: ai?.cta?.trim() || 'Tap Shop Now',
        reusableTemplate:
          ai?.reusableTemplate?.trim() ||
          '[Hook calling out pain] -> [Quick demo] -> [Social proof] -> [Direct CTA]',
      },
    });
  }

  // --- AI: Voice ---
  if (method === 'POST' && path === '/api/ai/voice') {
    const body = (await request.json().catch(() => null)) as {
      text?: string;
      voiceName?: string;
      voiceStyle?: string;
    } | null;

    const tts = await synthesizeVoiceDataUrl(
      env,
      body?.text || '',
      body?.voiceName || 'Kore',
      body?.voiceStyle || ''
    );
    if (!tts.audioDataUrl) {
      return errorResponse(env, tts.error || 'Voice generation failed', tts.status || 501);
    }

    return jsonResponse(env, { audioDataUrl: tts.audioDataUrl });
  }

  // --- MODE B: STANDALONE VIDEO EDITOR ---
  if (method === 'GET' && path === '/api/editor/brand-kits') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM brand_kits ORDER BY created_at DESC'
    ).all<BrandKitRow>();
    return jsonResponse(env, { items: results.map(mapBrandKitRow) });
  }

  if (method === 'POST' && path === '/api/editor/brand-kits') {
    const body = (await request.json().catch(() => null)) as Partial<EditorBrandKit> | null;
    if (!body?.name?.trim()) {
      return errorResponse(env, 'name is required', 400);
    }

    const id = body.id?.trim() || `bk_${crypto.randomUUID().slice(0, 8)}`;
    await env.DB.prepare(
      `INSERT INTO brand_kits (
        id, name, primary_hex, accent_hex, font_family,
        caption_preset, caption_position, headshot_url, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        primary_hex = excluded.primary_hex,
        accent_hex = excluded.accent_hex,
        font_family = excluded.font_family,
        caption_preset = excluded.caption_preset,
        caption_position = excluded.caption_position,
        headshot_url = excluded.headshot_url`
    )
      .bind(
        id,
        body.name.trim(),
        body.primaryHex?.trim() || '#0B0D0C',
        body.accentHex?.trim() || '#DFFF00',
        body.fontFamily?.trim() || 'Plus Jakarta Sans',
        body.captionPreset || 'hormozi-bounce',
        body.captionPosition || 'bottom',
        body.headshotUrl?.trim() || null
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM brand_kits WHERE id = ?')
      .bind(id)
      .first<BrandKitRow>();
    return jsonResponse(env, { item: saved ? mapBrandKitRow(saved) : { id } }, 201);
  }

  if (method === 'GET' && path === '/api/editor/jobs') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM editor_jobs ORDER BY created_at DESC'
    ).all<EditorJobRow>();
    return jsonResponse(env, { items: results.map(mapEditorJobRow) });
  }

  if (method === 'POST' && path === '/api/editor/jobs') {
    const body = (await request.json().catch(() => null)) as Partial<EditorJob> | null;
    if (!body) {
      return errorResponse(env, 'JSON body is required', 400);
    }
    try {
      const item = await createEditorJob(env, body, ctx);
      return jsonResponse(env, { item }, 201);
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'Failed to create editor job',
        400
      );
    }
  }

  const editorJobPatchMatch = path.match(/^\/api\/editor\/jobs\/([^/]+)$/);
  if (method === 'PATCH' && editorJobPatchMatch) {
    const jobId = decodeURIComponent(editorJobPatchMatch[1]);
    const existing = await env.DB.prepare('SELECT * FROM editor_jobs WHERE id = ?')
      .bind(jobId)
      .first<EditorJobRow>();
    if (!existing) {
      return errorResponse(env, 'Editor job not found', 404);
    }

    const body = (await request.json().catch(() => null)) as Partial<EditorJob> | null;
    if (!body) {
      return errorResponse(env, 'JSON body is required', 400);
    }

    const nextStatus = body.status ?? existing.status;
    const nextOutputs = Array.isArray(body.outputVideos)
      ? JSON.stringify(body.outputVideos)
      : existing.output_videos_json;
    const nextThumbnails = Array.isArray(body.thumbnails)
      ? JSON.stringify(body.thumbnails)
      : existing.thumbnails_json;
    const nextErrorLog =
      body.errorLog !== undefined ? body.errorLog || null : existing.error_log;

    await env.DB.prepare(
      `UPDATE editor_jobs
       SET status = ?, output_videos_json = ?, thumbnails_json = ?, error_log = ?
       WHERE id = ?`
    )
      .bind(nextStatus, nextOutputs, nextThumbnails, nextErrorLog, jobId)
      .run();

    const updated = await env.DB.prepare('SELECT * FROM editor_jobs WHERE id = ?')
      .bind(jobId)
      .first<EditorJobRow>();
    return jsonResponse(env, { item: updated ? mapEditorJobRow(updated) : null });
  }

  // --- OpenRouter Video API + Webhook ---
  if (method === 'POST' && path === '/api/openrouter/generate-video') {
    const openrouterKey = await resolveApiKey(
      env.DB,
      env.OPENROUTER_API_KEY,
      'openrouter_api_key'
    );
    if (!openrouterKey) {
      return errorResponse(env, 'OPENROUTER_API_KEY is not configured', 503);
    }
    const body = (await request.json().catch(() => null)) as {
      sceneId?: string;
      batchId?: string;
      prompt?: string;
      model?: string;
      frameImages?: string[];
      frame_images?: string[];
      webhookUrl?: string;
      webhook_url?: string;
    } | null;

    const prompt = body?.prompt?.trim();
    if (!prompt) {
      return errorResponse(env, 'prompt is required', 400);
    }

    const publicBase = (env.PUBLIC_WORKER_URL || '').trim().replace(/\/+$/, '');
    const webhookUrl =
      body?.webhook_url?.trim() ||
      body?.webhookUrl?.trim() ||
      (publicBase ? `${publicBase}/api/webhooks/openrouter-video` : undefined);
    const frameImages = Array.isArray(body?.frame_images)
      ? body.frame_images
      : Array.isArray(body?.frameImages)
        ? body.frameImages
        : [];
    const model = body?.model?.trim() || env.OPENROUTER_VIDEO_MODEL?.trim() || 'minimax/hailuo-3';

    try {
      const orRes = await fetch('https://openrouter.ai/api/v1/videos', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openrouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://cutline.pages.dev',
          'X-Title': 'Cutline UGC Studio',
        },
        body: JSON.stringify({
          model,
          prompt,
          frame_images: frameImages,
          ...(webhookUrl ? { webhook_url: webhookUrl } : {}),
          ...(body?.sceneId ? { metadata: { sceneId: body.sceneId, batchId: body.batchId ?? '' } } : {}),
        }),
      });

      const data = await orRes.json().catch(() => ({ ok: orRes.ok }));
      return jsonResponse(env, { ok: orRes.ok, model, data }, orRes.ok ? 202 : orRes.status);
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'OpenRouter video generation failed',
        502
      );
    }
  }

  if (method === 'POST' && path === '/api/webhooks/openrouter-video') {
    const body = (await request.json().catch(() => null)) as {
      sceneId?: string;
      batchId?: string;
      videoUrl?: string;
      scene_id?: string;
      batch_id?: string;
      video_url?: string;
    } | null;

    const sceneId = (body?.sceneId || body?.scene_id || '').trim();
    const batchId = (body?.batchId || body?.batch_id || 'unbatched').trim();
    const videoUrl = (body?.videoUrl || body?.video_url || '').trim();

    if (!sceneId || !videoUrl) {
      return errorResponse(env, 'sceneId and videoUrl are required', 400);
    }

    const clipRes = await fetch(videoUrl);
    if (!clipRes.ok) {
      return errorResponse(env, `Failed to download videoUrl (${clipRes.status})`, 502);
    }

    const r2Key = `clips/${batchId}/${sceneId}.mp4`;
    await env.CLOUD_DRIVE.put(r2Key, await clipRes.arrayBuffer(), {
      httpMetadata: {
        contentType: clipRes.headers.get('content-type') || 'video/mp4',
      },
    });

    const publicBase = (env.PUBLIC_WORKER_URL || '').trim().replace(/\/+$/, '');
    const r2Url = `${publicBase}/api/media/file/${encodeURIComponent(r2Key)}`;

    const existingScene = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
      .bind(sceneId)
      .first<SceneRow>();
    if (existingScene) {
      const rawKeys = safeJsonParse<string[]>(existingScene.raw_shot_keys_json, []);
      if (!rawKeys.includes(r2Key)) rawKeys.push(r2Key);
      await env.DB.prepare(
        `UPDATE scenes
         SET raw_shot_keys_json = ?, stage = 'FFMPEG_COMPILE', updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(JSON.stringify(rawKeys), sceneId)
        .run();
      await syncBatchStatus(env.DB, existingScene.batch_id);
    }

    const storedPlan = existingScene && await env.CLOUD_DRIVE.get(`plans/${existingScene.batch_id}.json`);
    const renderPlan = storedPlan ? await storedPlan.json<{aspectRatio:string}>() : undefined;
    const githubDispatch = await triggerGitHubRender(env, 'render_mode_a', {
      rawShotKeys: [r2Key],
      plan: renderPlan,
      aspectRatio: renderPlan?.aspectRatio,
      sceneId,
      batchId,
      r2Key,
      r2Url,
      videoUrl,
      callbackUrl: publicBase ? `${publicBase}/api/scenes/${encodeURIComponent(sceneId)}` : undefined,
    });

    return jsonResponse(env, {
      ok: true,
      sceneId,
      batchId,
      r2Key,
      r2Url,
      githubDispatch,
    });
  }

  // --- MODE C: AUTO-PUBLISHER ---
  if (method === 'GET' && path === '/api/publish/accounts') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM oauth_tokens ORDER BY updated_at DESC'
    ).all<OAuthTokenRow>();
    return jsonResponse(env, { items: results.map(mapOAuthTokenRow) });
  }

  if (method === 'POST' && path === '/api/publish/accounts') {
    const body = (await request.json().catch(() => null)) as {
      platform?: PublishPlatform;
      accessToken?: string;
      refreshToken?: string;
      accountId?: string;
      accountName?: string;
      expiresAt?: string;
    } | null;

    const platform = body?.platform;
    if (
      platform !== 'youtube' &&
      platform !== 'instagram' &&
      platform !== 'facebook' &&
      platform !== 'postiz'
    ) {
      return errorResponse(
        env,
        'platform must be one of youtube, instagram, facebook, postiz',
        400
      );
    }

    await env.DB.prepare(
      `INSERT INTO oauth_tokens (
        platform, access_token, refresh_token, account_id, account_name, expires_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(platform) DO UPDATE SET
        access_token = CASE WHEN excluded.access_token != '' THEN excluded.access_token ELSE oauth_tokens.access_token END,
        refresh_token = COALESCE(excluded.refresh_token, oauth_tokens.refresh_token),
        account_id = COALESCE(excluded.account_id, oauth_tokens.account_id),
        account_name = COALESCE(excluded.account_name, oauth_tokens.account_name),
        expires_at = COALESCE(excluded.expires_at, oauth_tokens.expires_at),
        updated_at = datetime('now')`
    )
      .bind(
        platform,
        body?.accessToken?.trim() ?? '',
        body?.refreshToken?.trim() || null,
        body?.accountId?.trim() || null,
        body?.accountName?.trim() || null,
        body?.expiresAt?.trim() || null
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM oauth_tokens WHERE platform = ?')
      .bind(platform)
      .first<OAuthTokenRow>();
    return jsonResponse(env, { item: saved ? mapOAuthTokenRow(saved) : { platform } }, 201);
  }

  if (method === 'GET' && path === '/api/publish/jobs') {
    const { results } = await env.DB.prepare(
      'SELECT * FROM publish_jobs ORDER BY created_at DESC'
    ).all<PublishJobRow>();
    return jsonResponse(env, { items: results.map(mapPublishJobRow) });
  }

  if (method === 'POST' && path === '/api/publish/jobs') {
    const body = (await request.json().catch(() => null)) as Partial<PublishJob> | null;
    if (!body) {
      return errorResponse(env, 'JSON body is required', 400);
    }
    try {
      const item = await createPublishJob(env, body);
      return jsonResponse(env, { item }, 201);
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'Failed to create publish job',
        400
      );
    }
  }

  if (method === 'POST' && path === '/api/publish/now') {
    const body = (await request.json().catch(() => null)) as
      | (Partial<PublishJob> & { jobId?: string })
      | null;
    if (!body) {
      return errorResponse(env, 'JSON body is required', 400);
    }

    try {
      let targetJobId = body.jobId?.trim();
      if (!targetJobId) {
        const created = await createPublishJob(env, body);
        targetJobId = created.id;
      }
      const item = await publishJobNow(env, targetJobId);
      return jsonResponse(env, { item });
    } catch (err) {
      return errorResponse(
        env,
        err instanceof Error ? err.message : 'Publish failed',
        400
      );
    }
  }

  return errorResponse(env, 'Not found', 404);
}

// --- MCP JSON-RPC 2.0 ---
const MCP_TOOLS = [
  {
    name: 'create_video_batch',
    description:
      'Create a new UGC video batch, generate scene outlines via OpenRouter, and enqueue rendering jobs.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        brief: { type: 'string' },
        videoCount: { type: 'number' },
        aspectRatio: { type: 'string', enum: ['9:16', '16:9', '1:1'] },
        budgetCapNgn: { type: 'number' },
      },
      required: ['name', 'brief'],
    },
  },
  {
    name: 'get_batch_status',
    description: 'Fetch a video batch and all of its scene pipeline statuses from D1.',
    inputSchema: {
      type: 'object',
      properties: {
        batchId: { type: 'string' },
      },
      required: ['batchId'],
    },
  },
  {
    name: 'reroll_scene',
    description:
      'Reset a scene to SCRIPTING, increment its retry count, and re-enqueue it to VIDEO_QUEUE.',
    inputSchema: {
      type: 'object',
      properties: {
        sceneId: { type: 'string' },
      },
      required: ['sceneId'],
    },
  },
  {
    name: 'inspect_dlq_errors',
    description: 'Inspect dead-letter queue errors for failed scenes.',
    inputSchema: {
      type: 'object',
      properties: {
        batchId: { type: 'string' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'set_openrouter_model',
    description: 'Update the default OpenRouter model stored in D1 settings.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string' },
      },
      required: ['model'],
    },
  },
  {
    name: 'kill_idle_pods',
    description: 'Terminate active or idle Vast.ai GPU pods and clear their state in D1.',
    inputSchema: {
      type: 'object',
      properties: {
        podId: { type: 'string' },
      },
    },
  },
  {
    name: 'create_editor_job',
    description:
      'Create a Mode B standalone editor job (LONG_TO_SHORTS or FULL_YOUTUBE_EDIT) and dispatch it to the VPS.',
    inputSchema: {
      type: 'object',
      properties: {
        jobType: { type: 'string', enum: ['LONG_TO_SHORTS', 'FULL_YOUTUBE_EDIT'] },
        sourceUrl: { type: 'string' },
        brandKitId: { type: 'string' },
        captionPreset: { type: 'string' },
        clipCount: { type: 'number' },
      },
      required: ['sourceUrl', 'brandKitId'],
    },
  },
  {
    name: 'publish_video',
    description:
      'Create a Mode C publish job for YouTube, Instagram, Facebook, or Postiz (publishes immediately if scheduleTime is omitted).',
    inputSchema: {
      type: 'object',
      properties: {
        r2VideoUrl: { type: 'string' },
        r2ThumbnailUrl: { type: 'string' },
        platforms: {
          type: 'array',
          items: { type: 'string', enum: ['youtube', 'instagram', 'facebook', 'postiz'] },
        },
        title: { type: 'string' },
        caption: { type: 'string' },
        scheduleTime: { type: 'string' },
      },
      required: ['r2VideoUrl', 'platforms', 'title'],
    },
  },
  {
    name: 'get_publish_status',
    description: 'Fetch a Mode C publish job and its per-platform results from D1.',
    inputSchema: {
      type: 'object',
      properties: {
        jobId: { type: 'string' },
      },
      required: ['jobId'],
    },
  },
  {
    name: 'spy_competitor_ads',
    description:
      'Stage 0 Ad Spy: Search Meta Ad Library or a competitor domain via Jina Reader, filter proven winners (>= minDaysActive), and save to D1 research_ads.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        minDaysActive: { type: 'number' },
      },
      required: ['query'],
    },
  },
  {
    name: 'deconstruct_winning_ad',
    description:
      'Stage 0 Deconstructor: Transcribe via Workers AI Whisper (if videoUrl provided) and extract a structured FormatBlueprint JSON.',
    inputSchema: {
      type: 'object',
      properties: {
        adId: { type: 'string' },
        videoUrl: { type: 'string' },
        transcript: { type: 'string' },
        brand: { type: 'string' },
        hook: { type: 'string' },
      },
    },
  },
  {
    name: 'clone_ad_format_for_product',
    description:
      'Stage 0 Cloner: Clone a winning ad FormatBlueprint for a new product and create a Mode A video batch.',
    inputSchema: {
      type: 'object',
      properties: {
        adId: { type: 'string' },
        product: { type: 'string' },
        audience: { type: 'string' },
        offer: { type: 'string' },
        objection: { type: 'string' },
        videoCount: { type: 'number' },
        aspectRatio: { type: 'string', enum: ['9:16', '16:9', '1:1'] },
      },
      required: ['product'],
    },
  },
  {
    name: 'run_video_edit',
    description:
      'Run a Mode B standalone video edit (FULL_YOUTUBE_EDIT or LONG_TO_SHORTS) and dispatch to VPS + GitHub Actions.',
    inputSchema: {
      type: 'object',
      properties: {
        jobType: { type: 'string', enum: ['FULL_YOUTUBE_EDIT', 'LONG_TO_SHORTS'] },
        sourceUrl: { type: 'string' },
        brandKitId: { type: 'string' },
        captionPreset: { type: 'string' },
        captionPosition: { type: 'string', enum: ['top', 'middle', 'bottom'] },
        clipCount: { type: 'number' },
      },
      required: ['sourceUrl'],
    },
  },
  {
    name: 'clip_youtube_to_shorts',
    description:
      'Mode B Long-to-Shorts: Clip a long YouTube/video URL into vertical shorts with captions and brand kit styling.',
    inputSchema: {
      type: 'object',
      properties: {
        sourceUrl: { type: 'string' },
        brandKitId: { type: 'string' },
        captionPreset: { type: 'string' },
        clipCount: { type: 'number' },
      },
      required: ['sourceUrl'],
    },
  },
  {
    name: 'generate_thumbnails',
    description:
      'Generate 16:9 and 9:16 thumbnail hook concepts via OpenRouter and optionally dispatch GitHub Actions thumbnail rendering.',
    inputSchema: {
      type: 'object',
      properties: {
        sourceUrl: { type: 'string' },
        hookText: { type: 'string' },
        brandKitId: { type: 'string' },
        jobId: { type: 'string' },
      },
      required: ['hookText'],
    },
  },
];

function mcpResult(env: Env, id: string | number | null | undefined, result: unknown): Response {
  return jsonResponse(env, {
    jsonrpc: '2.0',
    id: id ?? null,
    result,
  });
}

function mcpError(
  env: Env,
  id: string | number | null | undefined,
  code: number,
  message: string
): Response {
  return jsonResponse(
    env,
    {
      jsonrpc: '2.0',
      id: id ?? null,
      error: { code, message },
    },
    200
  );
}

async function executeMcpTool(
  env: Env,
  name: string,
  args: Record<string, unknown>,
  ctx?: ExecutionContext
): Promise<unknown> {
  switch (name) {
    case 'create_video_batch': {
      const batchName = String(args.name ?? '').trim();
      const brief = String(args.brief ?? '').trim();
      if (!batchName || !brief) throw new Error('name and brief are required');
      return createVideoBatch(env, {
        title: batchName,
        product: batchName,
        offer: brief,
        targetCount: typeof args.videoCount === 'number' ? args.videoCount : 2,
        aspectRatio:
          args.aspectRatio === '9:16' || args.aspectRatio === '16:9' || args.aspectRatio === '1:1'
            ? args.aspectRatio
            : '9:16',
        budgetCapNgn: typeof args.budgetCapNgn === 'number' ? args.budgetCapNgn : undefined,
      });
    }

    case 'get_batch_status': {
      const batchId = String(args.batchId ?? '');
      const batch = await getBatchById(env.DB, batchId);
      if (!batch) throw new Error(`Batch not found: ${batchId}`);
      return batch;
    }

    case 'reroll_scene': {
      const sceneId = String(args.sceneId ?? '');
      const scene = await rerollScene(env, sceneId);
      if (!scene) throw new Error(`Scene not found: ${sceneId}`);
      return scene;
    }

    case 'inspect_dlq_errors': {
      const batchId = typeof args.batchId === 'string' ? args.batchId : undefined;
      const limit = typeof args.limit === 'number' ? args.limit : 25;
      return inspectDlqErrors(env.DB, batchId, limit);
    }

    case 'set_openrouter_model': {
      const model = String(args.model ?? '').trim();
      if (!model) throw new Error('model is required');
      await setSetting(env.DB, 'openrouter_model', model);
      return { openrouterModel: model, updated: true };
    }

    case 'kill_idle_pods': {
      const podId = typeof args.podId === 'string' ? args.podId : undefined;
      return killIdlePods(env, podId);
    }

    case 'create_editor_job': {
      const sourceUrl = String(args.sourceUrl ?? '').trim();
      const brandKitId = String(args.brandKitId ?? '').trim() || 'default';
      if (!sourceUrl) throw new Error('sourceUrl is required');
      return createEditorJob(
        env,
        {
          jobType: args.jobType === 'FULL_YOUTUBE_EDIT' ? 'FULL_YOUTUBE_EDIT' : 'LONG_TO_SHORTS',
          sourceUrl,
          brandKitId,
          captionPreset:
            typeof args.captionPreset === 'string'
              ? (args.captionPreset as EditorJob['captionPreset'])
              : undefined,
          clipCount: typeof args.clipCount === 'number' ? args.clipCount : undefined,
        },
        ctx
      );
    }

    case 'publish_video': {
      const r2VideoUrl = String(args.r2VideoUrl ?? '').trim();
      const title = String(args.title ?? '').trim();
      if (!r2VideoUrl || !title) throw new Error('r2VideoUrl and title are required');
      const scheduleTime =
        typeof args.scheduleTime === 'string' && args.scheduleTime.trim()
          ? args.scheduleTime.trim()
          : undefined;
      const created = await createPublishJob(env, {
        r2VideoUrl,
        r2ThumbnailUrl:
          typeof args.r2ThumbnailUrl === 'string' ? args.r2ThumbnailUrl.trim() : undefined,
        platforms: normalizePublishPlatforms(args.platforms),
        title,
        caption: typeof args.caption === 'string' ? args.caption : '',
        scheduleTime,
      });
      if (scheduleTime) {
        return created;
      }
      return publishJobNow(env, created.id);
    }

    case 'get_publish_status': {
      const jobId = String(args.jobId ?? '').trim();
      if (!jobId) throw new Error('jobId is required');
      const row = await env.DB.prepare('SELECT * FROM publish_jobs WHERE id = ?')
        .bind(jobId)
        .first<PublishJobRow>();
      if (!row) throw new Error(`Publish job not found: ${jobId}`);
      return mapPublishJobRow(row);
    }

    case 'spy_competitor_ads': {
      const query = String(args.query ?? '').trim();
      if (!query) throw new Error('query is required');
      const minDaysActive = typeof args.minDaysActive === 'number' ? args.minDaysActive : 30;
      return spyCompetitorAds(env, { query, minDaysActive });
    }

    case 'deconstruct_winning_ad': {
      return deconstructWinningAd(env, {
        adId: typeof args.adId === 'string' ? args.adId : undefined,
        videoUrl: typeof args.videoUrl === 'string' ? args.videoUrl : undefined,
        transcript: typeof args.transcript === 'string' ? args.transcript : undefined,
        brand: typeof args.brand === 'string' ? args.brand : undefined,
        hook: typeof args.hook === 'string' ? args.hook : undefined,
      });
    }

    case 'clone_ad_format_for_product': {
      const product = String(args.product ?? '').trim();
      if (!product) throw new Error('product is required');
      const deconstructed = await deconstructWinningAd(env, {
        adId: typeof args.adId === 'string' ? args.adId : undefined,
      });
      const bp = deconstructed.blueprint;
      const customSystemInstruction = `CLONE FORMAT BLUEPRINT: Hook Device=${bp.hookDevice}; Scene Durations=${bp.sceneDurations.join(' -> ')}; Camera Angles=${bp.cameraAngles.join(', ')}; Proof=${bp.visualProofStyle}; CTA=${bp.ctaTiming}; Pacing=${bp.pacingNotes}`;
      const batch = await createVideoBatch(env, {
        title: `${product} (Cloned Format)`,
        product,
        audience: typeof args.audience === 'string' ? args.audience : 'Target buyers',
        offer: typeof args.offer === 'string' ? args.offer : `Try ${product} today`,
        objection: typeof args.objection === 'string' ? args.objection : 'Needs real proof',
        targetCount: typeof args.videoCount === 'number' ? args.videoCount : 2,
        aspectRatio:
          args.aspectRatio === '16:9' || args.aspectRatio === '1:1' ? args.aspectRatio : '9:16',
        customSystemInstruction,
      });
      return { batch, blueprint: bp };
    }

    case 'run_video_edit': {
      const sourceUrl = String(args.sourceUrl ?? '').trim();
      if (!sourceUrl) throw new Error('sourceUrl is required');
      return createEditorJob(
        env,
        {
          jobType: args.jobType === 'LONG_TO_SHORTS' ? 'LONG_TO_SHORTS' : 'FULL_YOUTUBE_EDIT',
          sourceUrl,
          brandKitId: typeof args.brandKitId === 'string' ? args.brandKitId : 'default',
          captionPreset:
            typeof args.captionPreset === 'string'
              ? (args.captionPreset as EditorJob['captionPreset'])
              : undefined,
          captionPosition:
            args.captionPosition === 'top' ||
            args.captionPosition === 'middle' ||
            args.captionPosition === 'bottom'
              ? args.captionPosition
              : undefined,
          clipCount: typeof args.clipCount === 'number' ? args.clipCount : undefined,
        },
        ctx
      );
    }

    case 'clip_youtube_to_shorts': {
      const sourceUrl = String(args.sourceUrl ?? '').trim();
      if (!sourceUrl) throw new Error('sourceUrl is required');
      return createEditorJob(
        env,
        {
          jobType: 'LONG_TO_SHORTS',
          sourceUrl,
          brandKitId: typeof args.brandKitId === 'string' ? args.brandKitId : 'default',
          captionPreset:
            typeof args.captionPreset === 'string'
              ? (args.captionPreset as EditorJob['captionPreset'])
              : undefined,
          clipCount: typeof args.clipCount === 'number' ? args.clipCount : 3,
        },
        ctx
      );
    }

    case 'generate_thumbnails': {
      const hookText = String(args.hookText ?? '').trim();
      if (!hookText) throw new Error('hookText is required');
      const brandKitId = typeof args.brandKitId === 'string' ? args.brandKitId : 'default';
      const sourceUrl = typeof args.sourceUrl === 'string' ? args.sourceUrl : undefined;
      const jobId = typeof args.jobId === 'string' ? args.jobId : undefined;

      const thumbIdeas = await callOpenRouterJson<{
        variants?: Array<{ hookText: string; aspect: '16:9' | '9:16'; visualPrompt: string }>;
      }>(
        env,
        'Return strict JSON {"variants":[{"hookText":string,"aspect":"16:9"|"9:16","visualPrompt":string}]} with 2 high-CTR thumbnail variants (one 16:9, one 9:16).',
        `Hook: ${hookText}\nSource URL: ${sourceUrl ?? 'N/A'}\nBrand Kit: ${brandKitId}`
      );

      const variants = thumbIdeas?.variants ?? [
        { hookText, aspect: '16:9' as const, visualPrompt: `Bold high-contrast YouTube thumbnail for "${hookText}"` },
        { hookText, aspect: '9:16' as const, visualPrompt: `Vertical Shorts/Reels cover for "${hookText}"` },
      ];

      const githubDispatch = await triggerGitHubRender(env, 'generate_thumbnails', {
        hookText,
        brandKitId,
        sourceUrl,
        jobId,
        variants,
      });

      return { hookText, variants, githubDispatch };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleMcpRequest(
  request: Request,
  env: Env,
  ctx?: ExecutionContext
): Promise<Response> {
  if (request.method !== 'POST') {
    return errorResponse(env, 'Method not allowed; use POST for /mcp', 405);
  }

  if (env.MCP_BEARER_TOKEN) {
    const auth = request.headers.get('Authorization');
    if (auth !== `Bearer ${env.MCP_BEARER_TOKEN}`) {
      return errorResponse(env, 'Unauthorized', 401);
    }
  }

  const rpc = (await request.json().catch(() => null)) as JsonRpcRequest | null;
  if (!rpc || rpc.jsonrpc !== '2.0' || !rpc.method) {
    return mcpError(env, rpc?.id, -32600, 'Invalid JSON-RPC 2.0 request');
  }

  if (rpc.method === 'initialize') {
    return mcpResult(env, rpc.id, {
      protocolVersion: '2024-11-05',
      capabilities: { tools: {} },
      serverInfo: {
        name: 'cutline-ugc-mcp',
        version: '2.0.0',
      },
    });
  }

  if (rpc.method === 'notifications/initialized') {
    return mcpResult(env, rpc.id, {});
  }

  if (rpc.method === 'tools/list') {
    return mcpResult(env, rpc.id, { tools: MCP_TOOLS });
  }

  if (rpc.method === 'tools/call') {
    const toolName = String(rpc.params?.name ?? '');
    const toolArgs = (rpc.params?.arguments ?? {}) as Record<string, unknown>;

    try {
      const data = await executeMcpTool(env, toolName, toolArgs, ctx);
      return mcpResult(env, rpc.id, {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
      });
    } catch (err) {
      return mcpError(
        env,
        rpc.id,
        -32000,
        err instanceof Error ? err.message : 'Tool execution failed'
      );
    }
  }

  return mcpError(env, rpc.id, -32601, `Method not found: ${rpc.method}`);
}

async function runIdleWatchdog(env: Env): Promise<void> {
  await setSetting(env.DB, 'last_watchdog_at', new Date().toISOString());

  const maxCostStr = await getSetting(
    env.DB,
    'max_cost_per_minute_ngn',
    env.MAX_COST_PER_MINUTE_NGN ?? '500'
  );
  const idleMinStr = await getSetting(
    env.DB,
    'idle_watchdog_minutes',
    env.IDLE_WATCHDOG_MINUTES ?? '10'
  );

  const maxCostPerMinuteNgn = Number(maxCostStr) || 500;
  const idleMinutes = Number(idleMinStr) || 10;
  const idleThresholdMs = idleMinutes * 60 * 1000;
  const nowMs = Date.now();

  const { results: activeBatches } = await env.DB.prepare(
    'SELECT * FROM batches WHERE active_vast_pod_id IS NOT NULL'
  ).all<BatchRow>();

  for (const batch of activeBatches) {
    if (!batch.active_vast_pod_id) continue;

    const pendingCountRow = await env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM scenes
       WHERE batch_id = ? AND stage NOT IN ('READY', 'DLQ')`
    )
      .bind(batch.id)
      .first<{ cnt: number }>();

    const pendingCount = pendingCountRow?.cnt ?? 0;
    const lastProgressMs = Date.parse(batch.last_progress_at.replace(' ', 'T') + 'Z');
    const idleElapsedMs = Number.isNaN(lastProgressMs) ? idleThresholdMs : nowMs - lastProgressMs;

    const budgetExceeded =
      batch.cost_per_minute_ngn > maxCostPerMinuteNgn || batch.spent_ngn >= batch.budget_cap_ngn;
    const isIdle = pendingCount === 0 || idleElapsedMs >= idleThresholdMs;

    if (budgetExceeded || isIdle) {
      await terminateVastPod(env, batch.active_vast_pod_id);
      await env.DB.prepare(
        `UPDATE batches
         SET active_vast_pod_id = NULL, cost_per_minute_ngn = 0, watchdog_countdown_sec = 0
         WHERE id = ?`
      )
        .bind(batch.id)
        .run();
    } else {
      const remainingSec = Math.max(0, Math.round((idleThresholdMs - idleElapsedMs) / 1000));
      await env.DB.prepare('UPDATE batches SET watchdog_countdown_sec = ? WHERE id = ?')
        .bind(remainingSec, batch.id)
        .run();
    }
  }
}

async function processQueueBatch(
  batch: MessageBatch<VideoQueueMessage>,
  env: Env
): Promise<void> {
  for (const message of batch.messages) {
    const payload = message.body;

    try {
      if (payload.simulateFail) {
        throw new Error(`Simulated failure for scene ${payload.sceneId}`);
      }

      const scene = await env.DB.prepare('SELECT * FROM scenes WHERE id = ?')
        .bind(payload.sceneId)
        .first<SceneRow>();

      if (!scene) {
        message.ack();
        continue;
      }

      // Keyframe Gate: if keyframes exist on PROMPT_EXPAND and are not yet approved, hold here.
      const hasKeyframes = Boolean(
        scene.keyframe_a_url || scene.keyframe_b_url || scene.keyframe_c_url
      );
      if (scene.stage === 'PROMPT_EXPAND' && hasKeyframes && !scene.keyframe_approved) {
        message.ack();
        continue;
      }

      const nextStage = NEXT_STAGE_MAP[scene.stage] ?? 'READY';

      await env.DB.prepare(
        `UPDATE scenes
         SET stage = ?, error_log = NULL, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(nextStage, scene.id)
        .run();

      await syncBatchStatus(env.DB, scene.batch_id);

      if (nextStage !== 'READY') {
        await env.VIDEO_QUEUE.send({
          sceneId: scene.id,
          batchId: scene.batch_id,
          stage: nextStage,
        });
      }

      message.ack();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Queue processing failed';

      if (message.attempts > 2) {
        await env.DB.prepare(
          `UPDATE scenes
           SET stage = 'DLQ', error_log = ?, retries = ?, updated_at = datetime('now')
           WHERE id = ?`
        )
          .bind(errorMessage, message.attempts, payload.sceneId)
          .run();

        await env.DB.prepare(
          `INSERT INTO dlq_logs (
            id, scene_id, batch_id, stage, error_message, payload_json, attempts
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            `dlq_${crypto.randomUUID().slice(0, 8)}`,
            payload.sceneId,
            payload.batchId,
            payload.stage,
            errorMessage,
            JSON.stringify(payload),
            message.attempts
          )
          .run();

        await syncBatchStatus(env.DB, payload.batchId);
        message.ack();
      } else {
        await env.DB.prepare(
          `UPDATE scenes
           SET error_log = ?, retries = ?, updated_at = datetime('now')
           WHERE id = ?`
        )
          .bind(errorMessage, message.attempts, payload.sceneId)
          .run();

        message.retry();
      }
    }
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    const url = new URL(request.url);
    if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
      return handleMcpRequest(request, env, ctx);
    }

    return handleRestRequest(request, env, url, ctx);
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runIdleWatchdog(env));
  },

  async queue(batch: MessageBatch<VideoQueueMessage>, env: Env): Promise<void> {
    await processQueueBatch(batch, env);
  },
};
