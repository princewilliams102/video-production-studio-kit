import { getIdleStatus } from "../api.js";
import { studioState } from "../state.js";

export async function renderLogsView(root) {
  let idleText = "Idle watchdog: unavailable";
  try {
    const idle = await getIdleStatus();
    idleText = `Idle: ${idle.idle_seconds}s / ${idle.idle_shutdown_minutes * 60}s (active_jobs=${idle.active_jobs})`;
  } catch (_) {
    // ignore
  }
  const lines = studioState.logs.map((l) => `<div>${l}</div>`).join("");
  root.innerHTML = `
    <h2>6. Logs — Gateway & Idle Watchdog</h2>
    <div class="card"><strong>${idleText}</strong></div>
    <div class="card" style="font-family: monospace; font-size: 12px;">${lines || "No events logged yet."}</div>
  `;
}
