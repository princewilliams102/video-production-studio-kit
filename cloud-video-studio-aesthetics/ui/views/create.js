import { buildPlan, estimateCost } from "../api.js";
import { logEvent, studioState } from "../state.js";

export function renderCreateView(root) {
  root.innerHTML = `
    <h2>1. Create — Brief & Campaign Setup</h2>
    <div class="card">
      <label>Brand Name</label>
      <input id="inp-brand" placeholder="e.g. Movenstaq" />
      <label>Product / Offer</label>
      <input id="inp-product" placeholder="e.g. Solar Inverter 5kVA Pack" />
      <label>One-Brief AI Intake</label>
      <textarea id="inp-brief" rows="4" placeholder="Describe the offer, target audience, and CTA..."></textarea>
      <div style="margin-top: 12px; display: flex; gap: 10px;">
        <button id="btn-build-plan">Build Production Plan</button>
        <button id="btn-est-cost" class="btn-secondary">Estimate Cost</button>
      </div>
    </div>
  `;

  root.querySelector("#btn-build-plan").addEventListener("click", async () => {
    try {
      const res = await buildPlan({
        brand_name: root.querySelector("#inp-brand").value,
        product_name: root.querySelector("#inp-product").value,
        brief: root.querySelector("#inp-brief").value || "High-converting UGC product ad",
      });
      studioState.currentPlan = res.plan;
      logEvent(`Built plan ${res.plan_id} (${res.plan.scenes.length} beats).`);
    } catch (err) {
      logEvent(`Plan error: ${err.message}`);
    }
  });

  root.querySelector("#btn-est-cost").addEventListener("click", async () => {
    try {
      const cost = await estimateCost({ video_count: 1, image_count: 2 });
      document.getElementById("cost-box").textContent = `Estimate: $${cost.total_usd} (~₦${cost.total_ngn})`;
    } catch (err) {
      logEvent(`Cost error: ${err.message}`);
    }
  });
}
