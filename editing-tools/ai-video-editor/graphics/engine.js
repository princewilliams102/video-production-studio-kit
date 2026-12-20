const DEFAULT_DATA = {
  "stat-card": {
    eyebrow: "30-DAY OUTPUT",
    headline: "Views Generated With AI Editing",
    value: 30,
    suffix: "M+",
    badge: "Zero manual timeline cuts",
    subcopy: "Automated VAD silence removal + parameterized HTML/CSS/JS overlays."
  },
  "comparison-split": {
    eyebrow: "WORKFLOW SHIFT",
    headline: "Manual Edit Bay vs. AI Pipeline",
    leftTitle: "Old Manual Way",
    leftItems: ["Scrubbing waveforms by hand", "Weeks of editor turnaround", "Static one-off keyframes"],
    rightTitle: "AI Agent Pipeline",
    rightItems: ["Automated VAD & retake cuts", "Minutes from A-roll to export", "Reusable 50+ template library"]
  },
  "timeline-steps": {
    eyebrow: "THE 4-STEP SYSTEM",
    headline: "From Raw A-Roll to Finished Edit",
    steps: [
      { num: "01", title: "Library", desc: "Build HTML/CSS/JS motion templates" },
      { num: "02", title: "VAD Cut", desc: "Split audio waveform on silences" },
      { num: "03", title: "Filter", desc: "Remove retakes & verbal mistakes" },
      { num: "04", title: "Composite", desc: "Overlay graphics onto clean cuts" }
    ]
  },
  "quote-callout": {
    eyebrow: "CORE THESIS",
    headline: "Ideation for humans is expensive. Selection is cheap.",
    subcopy: "Generate 30 style & font pairings in parallel, then apply your taste to pick the winner."
  },
  "bar-chart": {
    eyebrow: "RENDER BENCHMARK",
    headline: "Time to Edit a 60s Intro",
    bars: [
      { label: "Manual Premiere", value: 900, display: "15m 00s" },
      { label: "First Agent Run", value: 120, display: "2m 00s" },
      { label: "Parallel Loop", value: 45, display: "45s" },
      { label: "Optimized Skill", value: 12, display: "12s" }
    ]
  },
  "quadrant-matrix": {
    eyebrow: "4 CLASSES OF AI EDITS",
    headline: "Choose Your Content Quadrant",
    cells: [
      { title: "Faceful Short", desc: "Talking head + kinetic overlays (Reels/TikTok)", highlight: false },
      { title: "Faceful Long", desc: "A-roll + source footage + motion graphics (YouTube)", highlight: true },
      { title: "Faceless Short", desc: "B-roll / retro UI + voiceover", highlight: false },
      { title: "Faceless Long", desc: "Documentary / explainer animations", highlight: false }
    ]
  }
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function fadeSlideStyle(progress, delay = 0, duration = 0.45) {
  const p = easeOutCubic((progress - delay) / duration);
  const y = (1 - p) * 28;
  return `opacity:${p.toFixed(4)};transform:translateY(${y.toFixed(2)}px);`;
}

function renderTemplate(name, data, t) {
  const d = { ...DEFAULT_DATA[name], ...(data || {}) };

  if (name === "stat-card") {
    const countP = easeOutCubic(t / 1.4);
    const current = Math.round((d.value || 0) * countP);
    return `
      <div class="mg-card" style="${fadeSlideStyle(t, 0, 0.5)}">
        <div class="eyebrow">${d.eyebrow}</div>
        <div class="headline">${d.headline}</div>
        <div class="stat-value">${current}${d.suffix || ""}</div>
        <div class="badge" style="${fadeSlideStyle(t, 0.4, 0.4)}">${d.badge}</div>
        <p class="subcopy" style="${fadeSlideStyle(t, 0.6, 0.45)}">${d.subcopy}</p>
      </div>
    `;
  }

  if (name === "comparison-split") {
    return `
      <div style="${fadeSlideStyle(t, 0, 0.4)}">
        <div class="eyebrow">${d.eyebrow}</div>
        <div class="headline">${d.headline}</div>
        <div class="split-grid">
          <div class="mg-card split-col" style="${fadeSlideStyle(t, 0.25, 0.5)}">
            <h3>${d.leftTitle}</h3>
            <ul class="split-list">
              ${d.leftItems.map((item, i) => `<li style="${fadeSlideStyle(t, 0.45 + i * 0.2, 0.4)}">✕ ${item}</li>`).join("")}
            </ul>
          </div>
          <div class="mg-card split-col" style="${fadeSlideStyle(t, 0.4, 0.5)}">
            <h3 style="color:var(--accent)">${d.rightTitle}</h3>
            <ul class="split-list">
              ${d.rightItems.map((item, i) => `<li style="${fadeSlideStyle(t, 0.65 + i * 0.2, 0.4)}">✓ ${item}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  if (name === "timeline-steps") {
    return `
      <div>
        <div class="eyebrow" style="${fadeSlideStyle(t, 0, 0.35)}">${d.eyebrow}</div>
        <div class="headline" style="${fadeSlideStyle(t, 0.1, 0.4)}">${d.headline}</div>
        <div class="steps-row">
          ${d.steps.map((s, i) => `
            <div class="step-item mg-card" style="${fadeSlideStyle(t, 0.3 + i * 0.28, 0.45)}">
              <div class="step-num">${s.num}</div>
              <div class="step-title">${s.title}</div>
              <div class="step-desc">${s.desc}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  if (name === "quote-callout") {
    return `
      <div class="mg-card" style="${fadeSlideStyle(t, 0, 0.5)}">
        <div class="eyebrow">${d.eyebrow}</div>
        <div class="headline" style="font-size:86px;${fadeSlideStyle(t, 0.15, 0.5)}">“${d.headline}”</div>
        <p class="subcopy" style="${fadeSlideStyle(t, 0.5, 0.5)}">${d.subcopy}</p>
      </div>
    `;
  }

  if (name === "bar-chart") {
    const maxVal = Math.max(...d.bars.map((b) => b.value), 1);
    return `
      <div class="mg-card" style="${fadeSlideStyle(t, 0, 0.4)}">
        <div class="eyebrow">${d.eyebrow}</div>
        <div class="headline">${d.headline}</div>
        <div class="bars-wrap">
          ${d.bars.map((b, i) => {
            const p = easeOutCubic((t - (0.3 + i * 0.25)) / 0.8);
            const widthPct = ((b.value / maxVal) * 100 * p).toFixed(2);
            return `
              <div class="bar-row" style="${fadeSlideStyle(t, 0.25 + i * 0.2, 0.4)}">
                <div class="bar-label">${b.label}</div>
                <div class="bar-track"><div class="bar-fill" style="width:${widthPct}%"></div></div>
                <div class="bar-val">${b.display}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  if (name === "quadrant-matrix") {
    return `
      <div>
        <div class="eyebrow" style="${fadeSlideStyle(t, 0, 0.35)}">${d.eyebrow}</div>
        <div class="headline" style="${fadeSlideStyle(t, 0.1, 0.4)}">${d.headline}</div>
        <div class="quad-grid">
          ${d.cells.map((c, i) => `
            <div class="quad-cell ${c.highlight ? "highlight" : ""}" style="${fadeSlideStyle(t, 0.25 + i * 0.2, 0.45)}">
              <h3>${c.title}</h3>
              <p>${c.desc}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return `<div class="mg-card"><div class="headline">Unknown template: ${name}</div></div>`;
}

// State & Deterministic Seeking API
const stage = document.getElementById("canvas-stage");
const root = document.getElementById("graphic-root");
const templateSelect = document.getElementById("template-select");
const fontSelect = document.getElementById("font-select");
const facecamToggle = document.getElementById("facecam-toggle");
const facecamSlot = document.getElementById("facecam-slot");
const scrubber = document.getElementById("timeline-scrubber");
const timeReadout = document.getElementById("time-readout");
const playBtn = document.getElementById("play-btn");
const resetBtn = document.getElementById("reset-btn");

const state = {
  template: "stat-card",
  t: 1.8,
  duration: 4.0,
  playing: false,
  customData: null,
};

function draw() {
  root.innerHTML = renderTemplate(state.template, state.customData, state.t);
  if (scrubber) scrubber.value = state.t.toFixed(2);
  if (timeReadout) timeReadout.textContent = `${state.t.toFixed(2)}s`;
}

function fitStage() {
  if (document.body.classList.contains("render-mode")) return;
  const wrap = document.querySelector(".stage-wrap");
  if (!wrap) return;
  const scale = Math.min((wrap.clientWidth - 48) / 1920, (wrap.clientHeight - 48) / 1080);
  stage.style.transform = `scale(${Math.max(0.2, scale)})`;
}

window.addEventListener("resize", fitStage);

// Expose deterministic frame-stepping API for Playwright/headless capture
window.__seekTo = (seconds) => {
  state.playing = false;
  state.t = Math.max(0, seconds);
  draw();
};

window.__configure = (opts = {}) => {
  if (opts.template) state.template = opts.template;
  if (opts.palette) stage.dataset.palette = opts.palette;
  if (opts.bg) stage.dataset.bg = opts.bg;
  if (opts.card) stage.dataset.card = opts.card;
  if (opts.font) stage.dataset.font = opts.font;
  if (opts.data) state.customData = opts.data;
  if (opts.renderMode) document.body.classList.add("render-mode");
  draw();
};

// Interactive UI bindings
if (templateSelect) {
  templateSelect.addEventListener("change", (e) => {
    state.template = e.target.value;
    state.t = 0;
    state.playing = true;
    playBtn.textContent = "Pause";
  });
}

document.querySelectorAll("[data-palette]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-palette]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    stage.dataset.palette = btn.dataset.palette;
  });
});

document.querySelectorAll("[data-bg]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-bg]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    stage.dataset.bg = btn.dataset.bg;
  });
});

document.querySelectorAll("[data-card]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-card]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    stage.dataset.card = btn.dataset.card;
  });
});

if (fontSelect) {
  fontSelect.addEventListener("change", (e) => {
    stage.dataset.font = e.target.value;
  });
}

if (facecamToggle) {
  facecamToggle.addEventListener("change", (e) => {
    facecamSlot.classList.toggle("hidden", !e.target.checked);
  });
}

if (scrubber) {
  scrubber.addEventListener("input", (e) => {
    state.playing = false;
    playBtn.textContent = "Play";
    state.t = parseFloat(e.target.value);
    draw();
  });
}

if (playBtn) {
  playBtn.addEventListener("click", () => {
    state.playing = !state.playing;
    playBtn.textContent = state.playing ? "Pause" : "Play";
  });
}

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    state.t = 0;
    state.playing = true;
    playBtn.textContent = "Pause";
  });
}

// URL query parameter support for headless rendering
const params = new URLSearchParams(window.location.search);
if (params.get("render") === "1") {
  document.body.classList.add("render-mode");
}
if (params.get("template")) state.template = params.get("template");
if (params.get("palette")) stage.dataset.palette = params.get("palette");
if (params.get("bg")) stage.dataset.bg = params.get("bg");
if (params.get("card")) stage.dataset.card = params.get("card");
if (params.get("font")) stage.dataset.font = params.get("font");
if (params.get("data")) {
  try {
    state.customData = JSON.parse(params.get("data"));
  } catch (e) {
    console.warn("Invalid data query JSON", e);
  }
}

let lastTs = performance.now();
function tick(now) {
  const dt = (now - lastTs) / 1000;
  lastTs = now;
  if (state.playing) {
    state.t += dt;
    if (state.t > state.duration) state.t = 0;
    draw();
  }
  requestAnimationFrame(tick);
}

fitStage();
draw();
requestAnimationFrame(tick);
