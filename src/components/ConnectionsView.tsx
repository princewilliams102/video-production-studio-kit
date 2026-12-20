import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Cloud,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  Film,
  GitBranch,
  Globe,
  KeyRound,
  Link2,
  Mic,
  PowerOff,
  Save,
  Server,
  Terminal,
  Video,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { InfraConfig } from '../types/ugc';

interface ConnectionsViewProps {
  infra: InfraConfig;
  onInfraChange: () => Promise<void>;
  lastWatchdogAt: string | null;
}

interface HealthResponse {
  ok?: boolean;
  service?: string;
  db?: string;
  timestamp?: string;
}

const OPENROUTER_MODELS = [
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
  'nvidia/nemotron-3.5-lightning:free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'anthropic/claude-3.5-sonnet',
  'google/gemini-2.5-flash',
  'openai/gpt-4o-mini',
  'deepseek/deepseek-chat',
];

const GPU_MODELS = ['L40S 48GB', 'RTX 4090 24GB', 'A100 80GB', 'H100 80GB'];
const VIDEO_ENGINES = ['MiniMax H3 + LTX-2.5', 'MiniMax H3', 'LTX-2.5', 'Wan 2.2'];
const CLOUD_PROVIDERS = ['Cloudflare R2', 'Backblaze B2', 'AWS S3'];
const CAPTION_STYLES = ['Word-by-Word Kinetic', 'Hormozi Bold', 'Clean Subtitles', 'None'];
const VPS_INSTALL_CMD = 'bash infra/vps/install_vps.sh';

export function ConnectionsView({
  infra,
  onInfraChange,
  lastWatchdogAt,
}: ConnectionsViewProps) {
  const [form, setForm] = useState<InfraConfig>(infra);

  // Secret / endpoint settings synced via /api/settings
  const [openrouterApiKey, setOpenrouterApiKey] = useState('');
  const [openrouterModel, setOpenrouterModel] = useState('anthropic/claude-3.5-sonnet');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [openaiApiKey, setOpenaiApiKey] = useState('');
  const [vastaiApiKey, setVastaiApiKey] = useState('');
  const [vpsFfmpegEndpoint, setVpsFfmpegEndpoint] = useState('');
  const [vpsBearerToken, setVpsBearerToken] = useState('');
  const [cloudDrivePublicUrl, setCloudDrivePublicUrl] = useState('');

  // $0/mo Serverless Stack settings
  const [workersAiWhisperEnabled, setWorkersAiWhisperEnabled] = useState(true);
  const [openrouterVideoModel, setOpenrouterVideoModel] = useState('minimax/hailuo-3');
  const [githubRepo, setGithubRepo] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [jinaApiKey, setJinaApiKey] = useState('');

  const [showSecrets, setShowSecrets] = useState(false);
  const [copiedId, setCopiedId] = useState<'vps' | 'mcp' | null>(null);

  const [testingHealth, setTestingHealth] = useState(false);
  const [healthStatus, setHealthStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [killingPods, setKillingPods] = useState(false);
  const [podMessage, setPodMessage] = useState<string | null>(null);

  const [savingAll, setSavingAll] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [configuredKeys, setConfiguredKeys] = useState<{
    openrouter?: boolean;
    gemini?: boolean;
    openai?: boolean;
    vastai?: boolean;
    github?: boolean;
  }>({});

  useEffect(() => {
    setForm(infra);
  }, [infra]);

  useEffect(() => {
    let cancelled = false;
    apiRequest<{
      configured?: {
        openrouter?: boolean;
        gemini?: boolean;
        openai?: boolean;
        vastai?: boolean;
        github?: boolean;
      };
      openrouterModel?: string;
      openrouterVideoModel?: string;
      githubRepo?: string;
    }>('/api/settings')
      .then((res) => {
        if (cancelled) return;
        if (res.configured) setConfiguredKeys(res.configured);
        if (res.openrouterModel) setOpenrouterModel(res.openrouterModel);
        if (res.openrouterVideoModel) setOpenrouterVideoModel(res.openrouterVideoModel);
        if (res.githubRepo) setGithubRepo(res.githubRepo);
      })
      .catch(() => {
        // Worker may be starting up
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const mcpUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/mcp` : '/api/mcp';

  async function copyText(text: string, id: 'vps' | 'mcp') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  }

  function buildSettingsPayload() {
    return {
      openrouterApiKey: openrouterApiKey.trim() || undefined,
      openrouterModel: openrouterModel.trim() || 'anthropic/claude-3.5-sonnet',
      geminiApiKey: geminiApiKey.trim() || undefined,
      openaiApiKey: openaiApiKey.trim() || undefined,
      vastaiApiKey: vastaiApiKey.trim() || undefined,
      vpsFfmpegEndpoint: vpsFfmpegEndpoint.trim() || undefined,
      vpsBearerToken: vpsBearerToken.trim() || undefined,
      cloudDrivePublicUrl: cloudDrivePublicUrl.trim() || undefined,
      workersAiWhisperEnabled,
      openrouterVideoModel: openrouterVideoModel.trim() || 'minimax/hailuo-3',
      githubRepo: githubRepo.trim() || undefined,
      githubToken: githubToken.trim() || undefined,
      jinaApiKey: jinaApiKey.trim() || undefined,
    };
  }

  async function handleTestWorkerHealth() {
    setTestingHealth(true);
    setHealthStatus(null);
    try {
      const health = await apiRequest<HealthResponse>('/api/health');
      let settingsNote = 'settings endpoint ready';
      try {
        await apiRequest('/api/settings', {
          method: 'POST',
          body: JSON.stringify(buildSettingsPayload()),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        settingsNote = msg.includes('404')
          ? 'keys managed via worker/.dev.vars or Cloudflare Secrets'
          : msg || 'settings check skipped';
      }
      setHealthStatus({
        ok: Boolean(health.ok),
        message: `${health.service || 'worker'} · DB ${health.db || 'connected'} · ${settingsNote}`,
      });
    } catch (err) {
      setHealthStatus({
        ok: false,
        message: err instanceof Error ? err.message : 'Worker health check failed',
      });
    } finally {
      setTestingHealth(false);
    }
  }

  async function handleKillIdlePods() {
    setKillingPods(true);
    setPodMessage(null);
    try {
      const res = await apiRequest<{ ok?: boolean; terminated?: number; message?: string }>(
        '/api/pods/kill-idle',
        { method: 'POST', body: JSON.stringify({}) }
      );
      setPodMessage(
        res.message ||
          (typeof res.terminated === 'number'
            ? `Terminated ${res.terminated} idle pod(s).`
            : 'Idle pod sweep completed.')
      );
    } catch (err) {
      setPodMessage(err instanceof Error ? err.message : 'Failed to sweep idle pods');
    } finally {
      setKillingPods(false);
    }
  }

  async function handleSaveAll() {
    setSavingAll(true);
    setSaveNotice(null);
    try {
      const sanitizedInfra: InfraConfig = {
        ...form,
        vastServers: Math.max(1, Math.min(64, Number(form.vastServers) || 1)),
        musicDuckDb: Number(form.musicDuckDb) || -18,
      };
      await apiRequest<{ infra: InfraConfig }>('/api/infra', {
        method: 'POST',
        body: JSON.stringify(sanitizedInfra),
      });

      let settingsSynced = true;
      try {
        await apiRequest('/api/settings', {
          method: 'POST',
          body: JSON.stringify(buildSettingsPayload()),
        });
        const refreshed = await apiRequest<{
          configured?: {
            openrouter?: boolean;
            gemini?: boolean;
            openai?: boolean;
            vastai?: boolean;
            github?: boolean;
          };
        }>('/api/settings');
        if (refreshed.configured) setConfiguredKeys(refreshed.configured);
      } catch {
        settingsSynced = false;
      }

      await onInfraChange();
      setSaveNotice({
        ok: true,
        message: settingsSynced
          ? 'All infra & connection settings saved.'
          : 'Infra saved to D1. Store secret keys in worker/.dev.vars or Cloudflare Secrets.',
      });
    } catch (err) {
      setSaveNotice({
        ok: false,
        message: err instanceof Error ? err.message : 'Failed to save connections',
      });
    } finally {
      setSavingAll(false);
    }
  }

  const pipelineNodes = [
    {
      step: '01',
      title: 'Script / URL',
      sub: openrouterModel.split('/')[1] || 'OpenRouter',
    },
    {
      step: '02',
      title: 'Google / Gemini TTS',
      sub: 'Voice Synthesis',
    },
    {
      step: '03',
      title: 'Wan 4.0 Expander',
      sub: form.promptExpander || 'Shot Prompts',
    },
    {
      step: '04',
      title: 'MiniMax H3',
      sub: `${form.vastServers}× ${form.gpuModel}`,
    },
    {
      step: '05',
      title: 'VPS Qwen 4 + FFmpeg',
      sub: form.loudnormTarget || '-14 LUFS',
    },
    {
      step: '06',
      title: 'Cloud Drive',
      sub: form.cloudDelivery || 'R2 / S3',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#DFFF00]">
            <Link2 className="h-3.5 w-3.5" />
            System Topology &amp; Secrets
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F4F3ED]">
            Connections &amp; API Linkage
          </h1>
          <p className="mt-1 text-xs text-[#F4F3ED]/60">
            Watchdog:{' '}
            <span className="font-mono text-[#F4F3ED]/85">
              {lastWatchdogAt ? new Date(lastWatchdogAt).toLocaleString() : 'Waiting for first tick'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowSecrets((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#F4F3ED]/80 transition hover:bg-white/10"
          >
            {showSecrets ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showSecrets ? 'Hide Keys' : 'Reveal Keys'}
          </button>

          <button
            type="button"
            onClick={handleTestWorkerHealth}
            disabled={testingHealth}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#F4F3ED] transition hover:border-[#DFFF00]/50 hover:bg-white/10 disabled:opacity-50"
          >
            <Activity className="h-3.5 w-3.5 text-[#DFFF00]" />
            {testingHealth ? 'Checking...' : 'Test Worker Health'}
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={savingAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#DFFF00] px-4 py-2 text-xs font-bold text-[#0B0D0C] transition hover:brightness-95 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {savingAll ? 'Saving...' : 'Save All Connections'}
          </button>
        </div>
      </div>

      {/* Feedback banners */}
      {healthStatus && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs ${
            healthStatus.ok
              ? 'border-[#DFFF00]/30 bg-[#DFFF00]/10 text-[#F4F3ED]'
              : 'border-red-500/30 bg-red-500/10 text-red-200'
          }`}
        >
          {healthStatus.ok ? (
            <Check className="h-4 w-4 shrink-0 text-[#DFFF00]" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          )}
          <span className="font-mono">{healthStatus.message}</span>
          {Object.entries(configuredKeys).some(([, v]) => v) && (
            <span className="ml-auto rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              Active Keys:{' '}
              {Object.entries(configuredKeys)
                .filter(([, v]) => v)
                .map(([k]) => k)
                .join(', ')}
            </span>
          )}
        </div>
      )}

      {saveNotice && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs ${
            saveNotice.ok
              ? 'border-[#DFFF00]/30 bg-[#DFFF00]/10 text-[#F4F3ED]'
              : 'border-red-500/30 bg-red-500/10 text-red-200'
          }`}
        >
          {saveNotice.ok ? (
            <Check className="h-4 w-4 shrink-0 text-[#DFFF00]" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          )}
          <span>{saveNotice.message}</span>
        </div>
      )}

      {/* $0/mo Serverless Stack */}
      <section className="space-y-4 rounded-2xl border border-[#DFFF00]/30 bg-gradient-to-br from-[#161A14] via-[#121513] to-[#0B0D0C] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFFF00] text-[#0B0D0C]">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-[#F4F3ED]">
                  $0/mo Serverless Stack
                </h2>
                <span className="rounded-full bg-[#DFFF00]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#DFFF00]">
                  ZERO-IDLE-COST
                </span>
              </div>
              <p className="text-[11px] text-[#F4F3ED]/60">
                Run transcription, AI video, FFmpeg rendering &amp; URL scraping without paying for
                idle GPUs or VPS boxes
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Cloudflare Workers AI (Whisper) */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0B0D0C]/90 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#DFFF00]" />
                <span className="font-display text-xs font-semibold text-[#F4F3ED]">
                  Cloudflare Workers AI (Whisper)
                </span>
              </div>
              <label className="flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-[#DFFF00]">
                <input
                  type="checkbox"
                  checked={workersAiWhisperEnabled}
                  onChange={(e) => setWorkersAiWhisperEnabled(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#DFFF00]"
                />
                Enabled
              </label>
            </div>
            <p className="text-[11px] text-[#F4F3ED]/60">
              Native <code className="text-[#DFFF00]">@cf/openai/whisper</code> binding for
              word-level timestamps &amp; Ad Spy transcription at $0/mo free tier.
            </p>
          </div>

          {/* OpenRouter Video API (minimax/hailuo-3) */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0B0D0C]/90 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-[#DFFF00]" />
                <span className="font-display text-xs font-semibold text-[#F4F3ED]">
                  OpenRouter Video API
                </span>
              </div>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F4F3ED]/70">
                Pay-per-clip
              </span>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] text-[#F4F3ED]/60">
                Video Model Slug
              </label>
              <input
                type="text"
                value={openrouterVideoModel}
                onChange={(e) => setOpenrouterVideoModel(e.target.value)}
                placeholder="minimax/hailuo-3"
                className="w-full rounded-lg border border-white/10 bg-[#121513] px-2.5 py-1.5 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>

          {/* GitHub Actions FFmpeg Runner */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0B0D0C]/90 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[#DFFF00]" />
                <span className="font-display text-xs font-semibold text-[#F4F3ED]">
                  GitHub Actions FFmpeg Runner
                </span>
              </div>
              <span className="rounded bg-[#DFFF00]/15 px-2 py-0.5 font-mono text-[10px] text-[#DFFF00]">
                2,000 free min/mo
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] text-[#F4F3ED]/60">
                  GITHUB_REPO
                </label>
                <input
                  type="text"
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  placeholder="user/repo"
                  className="w-full rounded-lg border border-white/10 bg-[#121513] px-2.5 py-1.5 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-[#F4F3ED]/60">
                  GITHUB_TOKEN
                </label>
                <input
                  type={showSecrets ? 'text' : 'password'}
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_... or github_pat_..."
                  className="w-full rounded-lg border border-white/10 bg-[#121513] px-2.5 py-1.5 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Jina Reader URL Extractor */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#0B0D0C]/90 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#DFFF00]" />
                <span className="font-display text-xs font-semibold text-[#F4F3ED]">
                  Jina Reader URL Extractor
                </span>
              </div>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#F4F3ED]/70">
                r.jina.ai
              </span>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] text-[#F4F3ED]/60">
                JINA_API_KEY (Optional for higher RPM)
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={jinaApiKey}
                onChange={(e) => setJinaApiKey(e.target.value)}
                placeholder="Free tier works without key"
                className="w-full rounded-lg border border-white/10 bg-[#121513] px-2.5 py-1.5 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gold Pipeline Diagram */}
      <section className="rounded-2xl border border-[#DFFF00]/25 bg-gradient-to-br from-[#161A14] via-[#121513] to-[#0B0D0C] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#DFFF00]" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-[#DFFF00]">
              Gold Pipeline Diagram
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#F4F3ED]/50">
            End-to-End Autonomous Render Flow
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          {pipelineNodes.map((node, idx) => (
            <div key={node.step} className="relative flex items-center">
              <div className="w-full rounded-xl border border-[#DFFF00]/20 bg-[#0B0D0C]/80 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-[#DFFF00]">
                    STAGE {node.step}
                  </span>
                  {idx < pipelineNodes.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-[#DFFF00]/60 lg:hidden" />
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-[#F4F3ED]">{node.title}</div>
                <div className="mt-0.5 truncate font-mono text-[11px] text-[#F4F3ED]/55">
                  {node.sub}
                </div>
              </div>
              {idx < pipelineNodes.length - 1 && (
                <ArrowRight className="mx-1 hidden h-4 w-4 shrink-0 text-[#DFFF00]/60 lg:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 2x2 Grid of Integration Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. AI & Voice Keys */}
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DFFF00]/15 text-[#DFFF00]">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  1. AI &amp; Voice Keys
                </h3>
                <p className="text-[11px] text-[#F4F3ED]/55">
                  Stored in <code className="text-[#DFFF00]">worker/.dev.vars</code> or Cloudflare
                  Secrets
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestWorkerHealth}
              disabled={testingHealth}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-[#F4F3ED]/85 transition hover:border-[#DFFF00]/40 disabled:opacity-50"
            >
              {testingHealth ? 'Testing...' : 'Test Health'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                OPENROUTER_API_KEY
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={openrouterApiKey}
                onChange={(e) => setOpenrouterApiKey(e.target.value)}
                placeholder="sk-or-v1-..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                OpenRouter Model
              </label>
              <select
                value={openrouterModel}
                onChange={(e) => setOpenrouterModel(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              >
                {OPENROUTER_MODELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                GEMINI_API_KEY (Google TTS)
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                OPENAI_API_KEY (Optional Fallback)
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                placeholder="sk-proj-..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 2. Vast.ai GPU Farm Linkage */}
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DFFF00]/15 text-[#DFFF00]">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  2. Vast.ai GPU Farm Linkage <span className="text-xs font-normal text-[#F4F3ED]/50">(Optional)</span>
                </h3>
                <p className="text-[11px] text-[#F4F3ED]/55">
                  Parallel render nodes for MiniMax H3 &amp; LTX-2.5
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleKillIdlePods}
              disabled={killingPods}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
            >
              <PowerOff className="h-3 w-3" />
              {killingPods ? 'Sweeping...' : 'Kill Idle Pods'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Vast Servers (1–32+)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={64}
                  value={form.vastServers}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      vastServers: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-24 rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs tabular-nums text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1">
                  {[1, 4, 8, 16, 32].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, vastServers: count }))}
                      className={`rounded-lg px-2 py-1 font-mono text-[11px] tabular-nums transition ${
                        form.vastServers === count
                          ? 'bg-[#DFFF00] font-bold text-[#0B0D0C]'
                          : 'bg-white/5 text-[#F4F3ED]/70 hover:bg-white/10'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                GPU Model
              </label>
              <select
                value={form.gpuModel}
                onChange={(e) => setForm((prev) => ({ ...prev, gpuModel: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              >
                {GPU_MODELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Video Engine
              </label>
              <select
                value={form.videoEngine}
                onChange={(e) => setForm((prev) => ({ ...prev, videoEngine: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              >
                {VIDEO_ENGINES.map((eng) => (
                  <option key={eng} value={eng}>
                    {eng}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                VASTAI_API_KEY (Secret / Status)
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={vastaiApiKey}
                onChange={(e) => setVastaiApiKey(e.target.value)}
                placeholder="Configured in Cloudflare Secret"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/35 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>

          {podMessage && (
            <p className="rounded-lg border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-[11px] text-[#F4F3ED]/80">
              {podMessage}
            </p>
          )}
        </section>

        {/* 3. VPS Editing Server Linkage */}
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DFFF00]/15 text-[#DFFF00]">
              <Film className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                3. VPS Editing Server Linkage <span className="text-xs font-normal text-[#F4F3ED]/50">(Optional)</span>
              </h3>
              <p className="text-[11px] text-[#F4F3ED]/55">
                Auto-assembly, Whisper captions, loudnorm &amp; ducking
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                VPS Editor Stack
              </label>
              <input
                type="text"
                value={form.vpsEditor}
                onChange={(e) => setForm((prev) => ({ ...prev, vpsEditor: e.target.value }))}
                placeholder="Qwen 4 + Faster-Whisper + FFmpeg"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Caption Style
              </label>
              <select
                value={form.captionStyle}
                onChange={(e) => setForm((prev) => ({ ...prev, captionStyle: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              >
                {CAPTION_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                vpsFfmpegEndpoint URL
              </label>
              <input
                type="url"
                value={vpsFfmpegEndpoint}
                onChange={(e) => setVpsFfmpegEndpoint(e.target.value)}
                placeholder="https://vps.yourdomain.com:8080/render"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                vpsBearerToken
              </label>
              <input
                type={showSecrets ? 'text' : 'password'}
                value={vpsBearerToken}
                onChange={(e) => setVpsBearerToken(e.target.value)}
                placeholder="Bearer secret..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Loudnorm Target
              </label>
              <input
                type="text"
                value={form.loudnormTarget}
                onChange={(e) => setForm((prev) => ({ ...prev, loudnormTarget: e.target.value }))}
                placeholder="-14 LUFS"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Music Duck (dB)
              </label>
              <input
                type="number"
                value={form.musicDuckDb}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, musicDuckDb: Number(e.target.value) || -18 }))
                }
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs tabular-nums text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0D0C] px-3.5 py-2.5">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#F4F3ED]">
              <input
                type="checkbox"
                checked={form.cropBottom8Pct}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, cropBottom8Pct: e.target.checked }))
                }
                className="h-4 w-4 accent-[#DFFF00]"
              />
              <span>Crop bottom 8% (strip AI watermark / safe zone)</span>
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-[#DFFF00]" />
              <code className="truncate font-mono text-[11px] text-[#F4F3ED]/85">
                {VPS_INSTALL_CMD}
              </code>
            </div>
            <button
              type="button"
              onClick={() => copyText(VPS_INSTALL_CMD, 'vps')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#F4F3ED] transition hover:bg-white/10"
            >
              {copiedId === 'vps' ? (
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
        </section>

        {/* 4. Cloud Drive & Remote MCP Linkage */}
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#121513] p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DFFF00]/15 text-[#DFFF00]">
              <Cloud className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                4. Cloud Drive &amp; Remote MCP Linkage
              </h3>
              <p className="text-[11px] text-[#F4F3ED]/55">
                Final video delivery bucket &amp; agentic MCP endpoint
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Cloud Delivery Provider
              </label>
              <select
                value={form.cloudDelivery}
                onChange={(e) => setForm((prev) => ({ ...prev, cloudDelivery: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              >
                {CLOUD_PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                Output Bucket Path
              </label>
              <input
                type="text"
                value={form.outputBucketPath}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, outputBucketPath: e.target.value }))
                }
                placeholder="r2://cutline-ugc/renders"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block font-mono text-[11px] text-[#F4F3ED]/65">
                cloudDrivePublicUrl
              </label>
              <input
                type="url"
                value={cloudDrivePublicUrl}
                onChange={(e) => setCloudDrivePublicUrl(e.target.value)}
                placeholder="https://cdn.yourdomain.com"
                className="w-full rounded-xl border border-white/10 bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] placeholder:text-[#F4F3ED]/30 focus:border-[#DFFF00]/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 font-mono text-[11px] text-[#F4F3ED]/65">
              <Server className="h-3 w-3 text-[#DFFF00]" />
              Remote MCP Endpoint (JSON-RPC 2.0)
            </label>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DFFF00]/20 bg-[#0B0D0C] px-3 py-2">
              <code className="truncate font-mono text-[11px] text-[#DFFF00]">{mcpUrl}</code>
              <button
                type="button"
                onClick={() => copyText(mcpUrl, 'mcp')}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#DFFF00]/15 px-2.5 py-1 text-[11px] font-semibold text-[#DFFF00] transition hover:bg-[#DFFF00]/25"
              >
                {copiedId === 'mcp' ? (
                  <>
                    <Check className="h-3 w-3" />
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
          </div>
        </section>
      </div>
    </div>
  );
}
