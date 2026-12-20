import { getVault } from "../api.js";
import { studioState } from "../state.js";

export async function renderVaultView(root) {
  root.innerHTML = `<h2>5. Vault — Deliverables & ZIP Packages</h2><p class="muted">Loading vault...</p>`;
  try {
    const data = await getVault();
    studioState.vaultItems = data.items || [];
  } catch (_) {
    // keep cached items
  }
  const rows = studioState.vaultItems
    .map(
      (j) => `
      <div class="card">
        <strong>${j.title}</strong> <span class="badge">${j.status}</span>
        <div class="muted">${j.job_id} · ${j.track}</div>
        <a href="/api/exports/${j.job_id}/package.zip" style="color: #f59e0b; font-size: 13px;">Download production_package.zip</a>
      </div>`
    )
    .join("");
  root.innerHTML = `<h2>5. Vault — Deliverables & ZIP Packages</h2>${rows || '<p class="muted">No jobs yet.</p>'}`;
}
