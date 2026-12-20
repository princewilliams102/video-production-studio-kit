-- Cutline / UGC Video Factory D1 (SQLite) Schema

CREATE TABLE IF NOT EXISTS creators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Brand Creator',
  category TEXT NOT NULL DEFAULT 'Custom',
  identity TEXT NOT NULL,
  wardrobe TEXT NOT NULL DEFAULT '',
  setting TEXT NOT NULL DEFAULT '',
  voice_style TEXT NOT NULL DEFAULT '',
  voice_name TEXT NOT NULL DEFAULT 'Kore',
  avatar_url TEXT,
  face_lock_url TEXT,
  sheet_url TEXT,
  voicesheet_url TEXT,
  wardrobe_closet_json TEXT NOT NULL DEFAULT '[]',
  active_wardrobe_id TEXT,
  built_in INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS batches (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  product TEXT NOT NULL,
  audience TEXT NOT NULL DEFAULT '',
  offer TEXT NOT NULL DEFAULT '',
  objection TEXT NOT NULL DEFAULT '',
  aspect_ratio TEXT NOT NULL DEFAULT '9:16',
  target_count INTEGER NOT NULL DEFAULT 1,
  vast_servers INTEGER NOT NULL DEFAULT 6,
  duration_sec INTEGER NOT NULL DEFAULT 15,
  budget_cap_ngn REAL NOT NULL DEFAULT 25000,
  estimated_cost_ngn REAL NOT NULL DEFAULT 0,
  creator_id TEXT,
  creator_name TEXT,
  creator_avatar_url TEXT,
  audio_preset TEXT,
  content_mode TEXT NOT NULL DEFAULT 'branded-ad',
  visual_style TEXT NOT NULL DEFAULT 'photoreal-ugc',
  render_resolution TEXT NOT NULL DEFAULT '480p',
  hook_variants INTEGER NOT NULL DEFAULT 1,
  start_frame_asymmetry INTEGER NOT NULL DEFAULT 1,
  custom_system_instruction TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  active_vast_pod_id TEXT,
  spent_ngn REAL NOT NULL DEFAULT 0,
  cost_per_minute_ngn REAL NOT NULL DEFAULT 0,
  watchdog_countdown_sec INTEGER NOT NULL DEFAULT 600,
  last_progress_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS scenes (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL,
  scene_index INTEGER NOT NULL,
  hook_tactic TEXT NOT NULL DEFAULT '',
  video_style TEXT NOT NULL DEFAULT 'Talking Head',
  hook_line TEXT NOT NULL DEFAULT '',
  spoken_script TEXT NOT NULL DEFAULT '',
  word_count INTEGER NOT NULL DEFAULT 0,
  estimated_seconds INTEGER NOT NULL DEFAULT 15,
  shot_a_prompt TEXT NOT NULL DEFAULT '',
  shot_b_prompt TEXT NOT NULL DEFAULT '',
  shot_c_prompt TEXT NOT NULL DEFAULT '',
  caption_b TEXT NOT NULL DEFAULT '',
  caption_c TEXT NOT NULL DEFAULT '',
  camera_move TEXT NOT NULL DEFAULT '/handheld',
  vast_node_index INTEGER,
  stage TEXT NOT NULL DEFAULT 'SCRIPTING',
  retries INTEGER NOT NULL DEFAULT 0,
  error_log TEXT,
  audio_data_url TEXT,
  keyframe_a_url TEXT,
  keyframe_b_url TEXT,
  keyframe_c_url TEXT,
  keyframe_approved INTEGER NOT NULL DEFAULT 0,
  final_video_url TEXT,
  raw_shot_keys_json TEXT NOT NULL DEFAULT '[]',
  media_asset_ids_json TEXT NOT NULL DEFAULT '[]',
  visual_style TEXT NOT NULL DEFAULT 'photoreal-ugc',
  content_mode TEXT NOT NULL DEFAULT 'branded-ad',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS research_ads (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Meta',
  format TEXT NOT NULL DEFAULT 'Talking Head',
  days_running INTEGER NOT NULL DEFAULT 0,
  hook TEXT NOT NULL,
  beat_order_json TEXT NOT NULL DEFAULT '[]',
  proof TEXT NOT NULL DEFAULT '',
  offer TEXT NOT NULL DEFAULT '',
  cta TEXT NOT NULL DEFAULT '',
  transcript TEXT NOT NULL DEFAULT '',
  source_url TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tracker (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  hook TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'Talking Head',
  platform TEXT NOT NULL DEFAULT 'TikTok',
  views INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Testing',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS url_scans (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  page_title TEXT NOT NULL DEFAULT '',
  product_summary TEXT NOT NULL DEFAULT '',
  target_audience TEXT NOT NULL DEFAULT '',
  core_offer TEXT NOT NULL DEFAULT '',
  pain_points_json TEXT NOT NULL DEFAULT '[]',
  copies_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS infra_config (
  id TEXT PRIMARY KEY,
  vast_servers INTEGER NOT NULL DEFAULT 6,
  gpu_model TEXT NOT NULL DEFAULT 'L40S 48GB',
  prompt_expander TEXT NOT NULL DEFAULT 'Qwen 4.0 / HappyWan',
  video_engine TEXT NOT NULL DEFAULT 'MiniMax H3 (Vast.ai GPU)',
  vps_editor TEXT NOT NULL DEFAULT 'VPS Qwen 4 + Faster-Whisper + FFmpeg',
  loudnorm_target TEXT NOT NULL DEFAULT '-14 LUFS',
  crop_bottom_8_pct INTEGER NOT NULL DEFAULT 1,
  caption_style TEXT NOT NULL DEFAULT 'Bold mobile-safe white + lime highlight',
  music_duck_db INTEGER NOT NULL DEFAULT -18,
  cloud_delivery TEXT NOT NULL DEFAULT 'Cloudflare R2',
  output_bucket_path TEXT NOT NULL DEFAULT 'r2://adfoundry-renders/ng-ugc/',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS dlq_logs (
  id TEXT PRIMARY KEY,
  scene_id TEXT NOT NULL,
  batch_id TEXT NOT NULL,
  stage TEXT NOT NULL,
  error_message TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  attempts INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'broll',
  label TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  url TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scenes_batch_id ON scenes(batch_id);
CREATE INDEX IF NOT EXISTS idx_scenes_stage ON scenes(stage);
CREATE INDEX IF NOT EXISTS idx_batches_active_pod ON batches(active_vast_pod_id);
CREATE INDEX IF NOT EXISTS idx_dlq_logs_batch_id ON dlq_logs(batch_id);
CREATE INDEX IF NOT EXISTS idx_research_ads_status ON research_ads(status);
CREATE INDEX IF NOT EXISTS idx_tracker_date ON tracker(date);
CREATE INDEX IF NOT EXISTS idx_media_assets_kind ON media_assets(kind);

-- MODE B: STANDALONE FULL-STACK VIDEO EDITOR (<$10/MO)
CREATE TABLE IF NOT EXISTS brand_kits (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  primary_hex TEXT NOT NULL DEFAULT '#0B0D0C',
  accent_hex TEXT NOT NULL DEFAULT '#DFFF00',
  font_family TEXT NOT NULL DEFAULT 'Plus Jakarta Sans',
  caption_preset TEXT NOT NULL DEFAULT 'hormozi-bounce',
  caption_position TEXT NOT NULL DEFAULT 'bottom',
  headshot_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS editor_jobs (
  id TEXT PRIMARY KEY,
  job_type TEXT NOT NULL DEFAULT 'LONG_TO_SHORTS',
  source_url TEXT,
  source_r2_key TEXT,
  brand_kit_id TEXT NOT NULL,
  caption_preset TEXT NOT NULL DEFAULT 'hormozi-bounce',
  caption_position TEXT NOT NULL DEFAULT 'bottom',
  clip_count INTEGER NOT NULL DEFAULT 3,
  status TEXT NOT NULL DEFAULT 'QUEUED',
  output_videos_json TEXT NOT NULL DEFAULT '[]',
  thumbnails_json TEXT NOT NULL DEFAULT '[]',
  error_log TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- MODE C: AUTO-PUBLISHING MODULE (YT, IG, FB + POSTIZ)
CREATE TABLE IF NOT EXISTS publish_jobs (
  id TEXT PRIMARY KEY,
  r2_video_url TEXT NOT NULL,
  r2_thumbnail_url TEXT,
  platforms_json TEXT NOT NULL DEFAULT '["youtube"]',
  title TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]',
  schedule_time TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  platform_results_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS oauth_tokens (
  platform TEXT PRIMARY KEY,
  access_token TEXT NOT NULL DEFAULT '',
  refresh_token TEXT,
  account_id TEXT,
  account_name TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO infra_config (id) VALUES ('default');

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('openrouter_model', 'anthropic/claude-3.5-sonnet'),
  ('max_cost_per_minute_ngn', '500'),
  ('idle_watchdog_minutes', '10');
