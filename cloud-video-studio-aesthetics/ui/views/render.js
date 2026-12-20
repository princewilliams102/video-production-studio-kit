import { apiFetch } from "../api.js";
import { logEvent, studioState } from "../state.js";

export function renderRenderView(root) {
  root.innerHTML = `
    <h2>4. Render — Queue & SSE Stream</h2>
    <div class="card">
      <p class="muted">Submit jobs with Idempotency-Key deduplication.</p>
      <button id="btn-submit-sample-img">Render Sample 4:5 Image Job</button>
    </div>
  `;

  root.querySelector("#btn-submit-sample-img").addEventListener("click", async () => {
    try {
      const res = await apiFetch("/api/images/jobs", {
        method: "POST",
        headers: { "Idempotency-Key": `ui_${Date.now()}` },
        body: JSON.stringify({
          title: "Sample Director Deck Ad",
          mode: "image_variations",
          prompt: "Clean Nigerian lifestyle product photography in warm daylight",
          offer_headline: "Same-Day Abuja & Lagos Delivery",
          offer_badge: "Pay on Delivery",
          aspect_ratios: ["4:5"],
        }),
      });
      logEvent(`Submitted image job ${res.job_id} (${res.status}).`);
      studioState.vaultItems.unshift(res);
    } catch (err) {
      logEvent(`Render submit error: ${err.message}`);
    }
  });
}
