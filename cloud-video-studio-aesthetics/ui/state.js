export const studioState = {
  activeTab: "create",
  podStatus: null,
  presets: null,
  currentPlan: null,
  vaultItems: [],
  logs: [],
};

export function logEvent(message) {
  const ts = new Date().toISOString();
  studioState.logs.unshift(`[${ts}] ${message}`);
  if (studioState.logs.length > 100) {
    studioState.logs.length = 100;
  }
}
