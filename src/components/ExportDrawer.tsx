import { useEffect, useState } from 'react';
import { Check, Cloud, Copy, Download, Save, Server, Terminal, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { VPS_AUTO_EDITOR_SCRIPT } from '../lib/creatorCast';
import type { InfraConfig } from '../types/ugc';

interface ExportDrawerProps {
  open: boolean;
  infra: InfraConfig;
  onInfraSaved: (next: InfraConfig) => void;
  onClose: () => void;
}

export function ExportDrawer({
  open,
  infra,
  onInfraSaved,
  onClose,
}: ExportDrawerProps) {
  const [form, setForm] = useState<InfraConfig>(infra);
  const [savingInfra, setSavingInfra] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [infraError, setInfraError] = useState<string | null>(null);

  const [copied, setCopied] = useState<string | null>(null);
  const [testingMcp, setTestingMcp] = useState(false);
  const [mcpTools, setMcpTools] = useState<Array<{ name: string; description: string }> | null>(
    null
  );
  const [mcpError, setMcpError] = useState<string | null>(null);

  useEffect(() => {
    setForm(infra);
  }, [infra]);

  if (!open) return null;

  const mcpUrl = `${window.location.origin}/api/mcp`;
  const mcpConfigJson = JSON.stringify(
    {
      mcpServers: {
        adfoundry: {
          url: mcpUrl,
          transport: 'http',
        },
      },
    },
    null,
    2
  );

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  }

  async function handleSaveInfra(e: React.FormEvent) {
    e.preventDefault();
    setSavingInfra(true);
    setInfraError(null);
    setSavedNotice(false);
    try {
      const res = await apiRequest<{ infra: InfraConfig }>('/api/infra', {
        method: 'PATCH',
        body: JSON.stringify(form),
      });
      onInfraSaved(res.infra);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      setInfraError(err instanceof Error ? err.message : 'Failed to save VPS settings');
    } finally {
      setSavingInfra(false);
    }
  }

  async function testMcpEndpoint() {
    setTestingMcp(true);
    setMcpError(null);
    try {
      const res = await apiRequest<{
        result?: { tools: Array<{ name: string; description: string }> };
      }>('/api/mcp', {
        method: 'POST',
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      });
      setMcpTools(res.result?.tools || []);
    } catch (err) {
      setMcpError(err instanceof Error ? err.message : 'MCP check failed');
    } finally {
      setTestingMcp(false);
    }
  }

  async function downloadWorkspaceJson() {
    const data = await apiRequest<Record<string, unknown>>('/api/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adfoundry-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col border-l border-white/[0.1] bg-[#131614]"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F4F3ED]">
              VPS Editor, Vast.ai Fleet & MCP
            </h2>
            <p className="mt-0.5 text-xs text-[#9CA39E]">
              Google TTS → Qwen 4.0 → MiniMax H3 (1–32+ GPUs) → VPS Qwen 4 Edit → Cloud Delivery
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#9CA39E] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
            aria-label="Close VPS and MCP drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 text-xs">
          {/* Interactive VPS & Vast.ai Fleet Settings */}
          <form onSubmit={handleSaveInfra} className="space-y-4 border-b border-white/[0.08] pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-[#DFFF00]" />
                <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  Vast.ai GPU Fleet & VPS Auto-Editor
                </h3>
              </div>
              {savedNotice && (
                <span className="font-medium text-[#DFFF00]">Saved to server</span>
              )}
            </div>

            {infraError && (
              <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-200">
                {infraError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-medium text-[#9CA39E]">
                  Parallel Vast.ai GPU Servers (1–32+)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  list="vast-servers-options"
                  value={form.vastServers}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    if (!Number.isNaN(next)) {
                      setForm((prev) => ({ ...prev, vastServers: Math.max(1, Math.floor(next)) }));
                    }
                  }}
                  placeholder="e.g. 6, 12, 32"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="vast-servers-options">
                  {[1, 2, 4, 6, 8, 12, 16, 24, 32].map((n) => (
                    <option key={n} value={n}>
                      {n} Parallel Server{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block font-medium text-[#9CA39E]">Vast.ai GPU Profile</label>
                <input
                  type="text"
                  list="gpu-model-options"
                  value={form.gpuModel}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      gpuModel: e.target.value,
                    }))
                  }
                  placeholder="Any GPU (e.g. L40S 48GB, H100 80GB)"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="gpu-model-options">
                  <option value="L40S 48GB">L40S 48GB (Recommended)</option>
                  <option value="RTX 6000 Ada 48GB">RTX 6000 Ada 48GB</option>
                  <option value="RTX 4090 24GB">RTX 4090 24GB</option>
                  <option value="RTX 5090 32GB">RTX 5090 32GB</option>
                  <option value="A100 80GB">A100 80GB</option>
                  <option value="H100 80GB">H100 80GB</option>
                </datalist>
              </div>

              <div>
                <label className="block font-medium text-[#9CA39E]">FFmpeg Loudnorm Target</label>
                <input
                  type="text"
                  list="loudnorm-target-options"
                  value={form.loudnormTarget}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, loudnormTarget: e.target.value }))
                  }
                  placeholder="e.g. -14 LUFS / -1.0 dBTP"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="loudnorm-target-options">
                  <option value="-14 LUFS / -1.0 dBTP">-14 LUFS / -1.0 dBTP (Social Standard)</option>
                  <option value="-16 LUFS / -1.5 dBTP">-16 LUFS / -1.5 dBTP (Podcast / Mobile)</option>
                  <option value="-12 LUFS / -1.0 dBTP">-12 LUFS / -1.0 dBTP (Loud Ad Punch)</option>
                  <option value="-23 LUFS / -2.0 dBTP">-23 LUFS / -2.0 dBTP (EBU R128 Broadcast)</option>
                </datalist>
              </div>

              <div>
                <label className="block font-medium text-[#9CA39E]">Music Bed Ducking (dB)</label>
                <input
                  type="number"
                  step="any"
                  list="music-duck-options"
                  value={form.musicDuckDb}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    if (!Number.isNaN(next)) {
                      setForm((prev) => ({ ...prev, musicDuckDb: next }));
                    }
                  }}
                  placeholder="e.g. -18"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="music-duck-options">
                  <option value="-12">-12 dB (Subtle Duck)</option>
                  <option value="-15">-15 dB</option>
                  <option value="-18">-18 dB (Standard UGC)</option>
                  <option value="-24">-24 dB (Heavy Voice Focus)</option>
                  <option value="-30">-30 dB (Whisper Bed)</option>
                </datalist>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-medium text-[#9CA39E]">
                  VPS Auto-Caption Preset (Faster-Whisper VAD)
                </label>
                <input
                  type="text"
                  list="caption-style-options"
                  value={form.captionStyle}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, captionStyle: e.target.value }))
                  }
                  placeholder="Any caption style (e.g. Bold Sans-Serif + Lime Highlight)"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="caption-style-options">
                  <option value="Bold Sans-Serif + Lime Highlight" />
                  <option value="Hormozi Pop-In Word-by-Word" />
                  <option value="Minimal Clean Lower-Third" />
                  <option value="Karaoke Pill Highlight" />
                  <option value="None (Clean Video)" />
                </datalist>
              </div>

              <div>
                <label className="block font-medium text-[#9CA39E]">Cloud Delivery Target</label>
                <input
                  type="text"
                  list="cloud-delivery-options"
                  value={form.cloudDelivery}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      cloudDelivery: e.target.value,
                    }))
                  }
                  placeholder="Any provider or endpoint (e.g. Cloudflare R2, s3://...)"
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
                <datalist id="cloud-delivery-options">
                  <option value="Cloudflare R2">Cloudflare R2 (Zero Egress)</option>
                  <option value="Backblaze B2">Backblaze B2</option>
                  <option value="AWS S3">AWS S3</option>
                  <option value="Google Cloud Storage">Google Cloud Storage</option>
                  <option value="Wasabi S3">Wasabi S3</option>
                  <option value="Custom S3-Compatible Endpoint">Custom S3-Compatible Endpoint</option>
                </datalist>
              </div>

              <div>
                <label className="block font-medium text-[#9CA39E]">Output Bucket Path</label>
                <input
                  value={form.outputBucketPath}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, outputBucketPath: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-white/[0.1] bg-[#0B0D0C] px-3 py-2 font-mono text-xs text-[#F4F3ED] focus:border-[#DFFF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#E2E4DC]">
                <input
                  type="checkbox"
                  checked={form.cropBottom8Pct}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, cropBottom8Pct: e.target.checked }))
                  }
                  className="h-3.5 w-3.5 accent-[#DFFF00]"
                />
                Auto-crop bottom 8% on VPS (removes phone UI artifacts)
              </label>

              <button
                type="submit"
                disabled={savingInfra}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DFFF00] px-3.5 py-2 text-xs font-semibold text-[#0B0D0C] hover:bg-[#d2f000] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {savingInfra ? 'Saving...' : 'Save Pipeline Config'}
              </button>
            </div>
          </form>

          {/* VPS Auto-Editor Install & FFmpeg Framework */}
          <section className="space-y-2.5 border-b border-white/[0.08] pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#DFFF00]" />
                <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  VPS Qwen 4 + Faster-Whisper + FFmpeg Framework
                </h3>
              </div>
              <button
                type="button"
                onClick={() => copyValue('vps', VPS_AUTO_EDITOR_SCRIPT)}
                className="inline-flex items-center gap-1 font-medium text-[#DFFF00] hover:underline"
              >
                {copied === 'vps' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied === 'vps' ? 'Copied Script' : 'Copy VPS Script'}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-white/[0.08] bg-[#0B0D0C] p-3 font-mono text-[11px] leading-relaxed text-[#E2E4DC]">
              {VPS_AUTO_EDITOR_SCRIPT}
            </pre>
          </section>

          {/* Remote MCP Endpoint */}
          <section className="space-y-2.5 border-b border-white/[0.08] pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[#DFFF00]" />
                <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
                  Remote MCP Automation Endpoint
                </h3>
              </div>
              <button
                type="button"
                onClick={testMcpEndpoint}
                disabled={testingMcp}
                className="text-xs font-medium text-[#DFFF00] hover:underline"
              >
                {testingMcp ? 'Checking...' : 'List MCP Tools'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0B0D0C] p-3 font-mono text-xs text-[#E2E4DC]">
              {mcpConfigJson}
            </pre>
            <button
              type="button"
              onClick={() => copyValue('mcp', mcpConfigJson)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#181C1A] px-3 py-1.5 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
            >
              {copied === 'mcp' ? (
                <Check className="h-3.5 w-3.5 text-[#DFFF00]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied === 'mcp' ? 'Copied Config' : 'Copy MCP Config'}
            </button>

            {mcpError && <p className="text-red-400">{mcpError}</p>}

            {mcpTools && (
              <div className="mt-2 divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-[#0B0D0C]">
                {mcpTools.map((t) => (
                  <div key={t.name} className="px-3 py-2">
                    <div className="font-mono font-medium text-[#DFFF00]">{t.name}</div>
                    <div className="text-[#9CA39E]">{t.description}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Workspace Snapshot */}
          <section className="space-y-2">
            <h3 className="font-display text-sm font-semibold text-[#F4F3ED]">
              Workspace Backup Snapshot
            </h3>
            <p className="text-[#9CA39E]">
              Download all URL scans, custom avatars, batches, scenes, research teardowns, and
              tracker metrics as JSON.
            </p>
            <button
              type="button"
              onClick={downloadWorkspaceJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#181C1A] px-3.5 py-2 text-xs font-medium text-[#F4F3ED] hover:border-white/[0.2]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Workspace JSON
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
