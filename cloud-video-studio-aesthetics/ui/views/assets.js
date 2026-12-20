import { studioState } from "../state.js";

export function renderAssetsView(root) {
  const avatars = (studioState.presets && studioState.presets.avatars) || [];
  const listHtml = avatars
    .map(
      (a) => `
      <div class="card">
        <strong>${a.name}</strong> <span class="badge">${a.voice} · ${a.accent}</span>
        <p class="muted">${a.persona_notes || ""}</p>
      </div>`
    )
    .join("");

  root.innerHTML = `
    <h2>3. Assets — Cast Roster & Reference Library</h2>
    ${listHtml || '<p class="muted">No avatars loaded.</p>'}
  `;
}
