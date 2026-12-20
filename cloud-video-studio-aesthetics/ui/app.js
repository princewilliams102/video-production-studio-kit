import { getPodStatus, getPresets, stopPod, wakePod } from "./api.js";
import { logEvent, studioState } from "./state.js";
import { renderCreateView } from "./views/create.js";
import { renderStudioView } from "./views/studio.js";
import { renderAssetsView } from "./views/assets.js";
import { renderRenderView } from "./views/render.js";
import { renderVaultView } from "./views/vault.js";
import { renderLogsView } from "./views/logs.js";

const VIEWS = {
  create: renderCreateView,
  studio: renderStudioView,
  assets: renderAssetsView,
  render: renderRenderView,
  vault: renderVaultView,
  logs: renderLogsView,
};

function renderCurrentTab() {
  const root = document.getElementById("view-root");
  const fn = VIEWS[studioState.activeTab] || renderCreateView;
  root.innerHTML = "";
  fn(root);
}

async function refreshPodBadge() {
  const badge = document.getElementById("pod-badge");
  try {
    const status = await getPodStatus();
    studioState.podStatus = status;
    badge.textContent = `${status.pod_id} · ${status.status}`;
  } catch (err) {
    badge.textContent = "Offline Gateway";
    logEvent(`Pod status error: ${err.message}`);
  }
}

document.getElementById("nav-tabs").addEventListener("click", (ev) => {
  const btn = ev.target.closest("button[data-tab]");
  if (!btn) return;
  studioState.activeTab = btn.dataset.tab;
  document.querySelectorAll("#nav-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
  renderCurrentTab();
});

document.getElementById("btn-wake").addEventListener("click", async () => {
  logEvent("Connecting to Studio engine...");
  try {
    await wakePod();
    await refreshPodBadge();
  } catch (err) {
    logEvent(`Wake failed: ${err.message}`);
  }
});

document.getElementById("btn-stop").addEventListener("click", async () => {
  logEvent("Stopping Studio session...");
  try {
    await stopPod();
    await refreshPodBadge();
  } catch (err) {
    logEvent(`Stop failed: ${err.message}`);
  }
});

(async () => {
  try {
    studioState.presets = await getPresets();
  } catch (err) {
    logEvent(`Presets load error: ${err.message}`);
  }
  await refreshPodBadge();
  renderCurrentTab();
})();
