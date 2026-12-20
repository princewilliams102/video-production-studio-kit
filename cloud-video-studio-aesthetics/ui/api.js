export async function apiFetch(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json();
}

export const getPodStatus = () => apiFetch("/api/pod/status");
export const wakePod = () => apiFetch("/api/pod/wake", { method: "POST" });
export const stopPod = () => apiFetch("/api/pod/stop", { method: "POST" });
export const getIdleStatus = () => apiFetch("/api/pod/idle-status");
export const getPresets = () => apiFetch("/presets");
export const parseBrief = (body) => apiFetch("/api/briefs/parse", { method: "POST", body: JSON.stringify(body) });
export const buildPlan = (body) => apiFetch("/api/plans/build", { method: "POST", body: JSON.stringify(body) });
export const checkCompliance = (body) => apiFetch("/api/compliance/check", { method: "POST", body: JSON.stringify(body) });
export const estimateCost = (body) => apiFetch("/api/cost/estimate", { method: "POST", body: JSON.stringify(body) });
export const getVault = () => apiFetch("/api/vault");
