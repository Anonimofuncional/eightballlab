
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const panel = $("#panel");
const floatingButton = $("#floatingButton");
const closeButtons = $$(".close-btn, .close-btn-mobile");

function setMenu(open) {
  panel.classList.toggle("open", open);
  $(".table-stage").style.opacity = open ? ".35" : ".82";
}

floatingButton.addEventListener("click", () => {
  setMenu(!panel.classList.contains("open"));
});
closeButtons.forEach(btn => btn.addEventListener("click", () => setMenu(false)));

function activateTab(name) {
  $$(".screen").forEach(s => s.classList.toggle("active", s.id === name));
  $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  $$(".mobile-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
}
$$("[data-tab]").forEach(btn => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));

const persistIds = [
  "tableDetection","ballDetection","pocketDetection","predictionLines","allBallPaths",
  "ghostBall","showPockets","pocketStates","lineThickness","maxCollisions",
  "updateRate","animations","autoSave"
];

function saveSettings() {
  const payload = {};
  persistIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    payload[id] = el.type === "checkbox" ? el.checked : el.value;
  });
  localStorage.setItem("eightballlab.settings", JSON.stringify(payload));
}

function loadSettings() {
  try {
    const payload = JSON.parse(localStorage.getItem("eightballlab.settings") || "{}");
    persistIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el || payload[id] === undefined) return;
      if (el.type === "checkbox") el.checked = !!payload[id];
      else el.value = payload[id];
    });
  } catch {}
}

function syncUI() {
  $("#lineThicknessValue").textContent = Number($("#lineThickness").value).toFixed(1);
  $("#maxCollisionsValue").textContent = $("#maxCollisions").value;
  $("#updateRateValue").textContent = `${$("#updateRate").value} Hz`;
  $("#ballsStat").textContent = $("#ballDetection").checked ? "16" : "—";
  $("#pocketsStat").textContent = $("#pocketDetection").checked ? "6" : "—";

  const animations = $("#animations").checked;
  document.documentElement.style.setProperty("--anim", animations ? "1" : "0");
  drawDemo();
}

persistIds.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("input", () => {
    syncUI();
    if ($("#autoSave").checked) saveSettings();
  });
  el.addEventListener("change", () => {
    syncUI();
    if ($("#autoSave").checked) saveSettings();
  });
});

loadSettings();
syncUI();

const canvas = $("#demoCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawDemo();
}

function roundedRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r);
  ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r);
  ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}

function drawBall(x, y, r, fill, text = "") {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI*2);
  ctx.fillStyle = fill;
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(0,0,0,.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
  if (text) {
    ctx.fillStyle = fill === "#111111" ? "#ffffff" : "#111111";
    ctx.font = "700 10px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y+0.5);
  }
  ctx.restore();
}

function drawDemo() {
  const rect = canvas.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);

  const tableW = w * .87;
  const tableH = tableW * .5;
  const cx = w/2, cy = h/2;

  roundedRect(ctx, cx-tableW/2-22, cy-tableH/2-22, tableW+44, tableH+44, 26);
  ctx.fillStyle = "#24180f";
  ctx.fill();

  roundedRect(ctx, cx-tableW/2, cy-tableH/2, tableW, tableH, 20);
  ctx.fillStyle = "#0d5b45";
  ctx.fill();

  if ($("#showPockets").checked) {
    const pockets = [
      [-.5,-.5],[0,-.53],[.5,-.5],
      [-.5,.5],[0,.53],[.5,.5]
    ];
    ctx.fillStyle = "rgba(0,0,0,.88)";
    pockets.forEach(([px,py]) => {
      ctx.beginPath();
      ctx.arc(cx + px*tableW, cy + py*tableH, 14, 0, Math.PI*2);
      ctx.fill();
    });
  }

  const cue = [cx-tableW*.28, cy+tableH*.08];
  const b1 = [cx+tableW*.18, cy-tableH*.09];
  const b2 = [cx+tableW*.29, cy+tableH*.13];
  const b8 = [cx+tableW*.36, cy-tableH*.02];

  drawBall(cue[0], cue[1], 12, "#f6f6f6");
  drawBall(b1[0], b1[1], 12, "#f1cf2f", "1");
  drawBall(b2[0], b2[1], 12, "#2d67d8", "2");
  drawBall(b8[0], b8[1], 12, "#111111", "8");

  if ($("#predictionLines").checked) {
    ctx.save();
    ctx.strokeStyle = "#ff9900";
    ctx.globalAlpha = .9;
    ctx.lineWidth = Number($("#lineThickness").value);
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.moveTo(cue[0], cue[1]);
    ctx.lineTo(b1[0], b1[1]);
    if ($("#allBallPaths").checked) {
      ctx.lineTo(cx+tableW*.44, cy-tableH*.31);
    }
    ctx.stroke();
    ctx.restore();
  }

  if ($("#ghostBall").checked) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.68)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4,4]);
    ctx.beginPath();
    ctx.arc(b1[0]-24, b1[1]+10, 12, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
}

window.addEventListener("resize", resizeCanvas);
requestAnimationFrame(resizeCanvas);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

// iOS Safari installation hint
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const hint = $("#installHint");
if (isIos && !isStandalone && localStorage.getItem("eightballlab.installHintDismissed") !== "1") {
  setTimeout(() => hint.classList.add("visible"), 900);
}
$("#dismissHint").addEventListener("click", () => {
  hint.classList.remove("visible");
  localStorage.setItem("eightballlab.installHintDismissed", "1");
});
