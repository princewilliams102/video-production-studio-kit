import { checkCompliance } from "../api.js";
import { logEvent, studioState } from "../state.js";

export function renderStudioView(root) {
  const plan = studioState.currentPlan;
  const scenesHtml = plan
    ? plan.scenes
        .map(
          (s) => `
          <div class="card">
            <strong>${s.slug}</strong> <span class="badge">${s.camera_move}</span>
            <p class="muted">${s.spoken_text}</p>
          </div>`
        )
        .join("")
    : `<p class="muted">No active plan yet. Build one in the Create tab.</p>`;

  root.innerHTML = `
    <h2>2. Studio — Production Plan & Compliance</h2>
    <div style="margin-bottom: 12px;">
      <button id="btn-check-compliance" class="btn-secondary">Run Compliance Linter</button>
    </div>
    ${scenesHtml}
  `;

  root.querySelector("#btn-check-compliance").addEventListener("click", async () => {
    const lines = plan ? plan.scenes.map((s) => s.spoken_text) : [];
    const res = await checkCompliance({ lines });
    logEvent(`Compliance check: passed=${res.passed}, findings=${res.finding_count}`);
  });
}
