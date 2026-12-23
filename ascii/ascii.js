const canvas = document.getElementById("asciiCanvas");
const ctx = canvas.getContext("2d");
const video = document.getElementById("webcam");
const sampleCanvas = document.createElement("canvas");
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

const btnCam = document.getElementById("btnCam");
const btnFreeze = document.getElementById("btnFreeze");
const btnSnap = document.getElementById("btnSnap");
const btnCopy = document.getElementById("btnCopy");
const statusDot = document.getElementById("statusDot");
const modeBadge = document.getElementById("modeBadge");
const fpsBadge = document.getElementById("fpsBadge");

const densityEl = document.getElementById("density");
const densityVal = document.getElementById("densityVal");
const contrastEl = document.getElementById("contrast");
const contrastVal = document.getElementById("contrastVal");
const brightnessEl = document.getElementById("brightness");
const brightnessVal = document.getElementById("brightnessVal");
const optRain = document.getElementById("optRain");
const optMirror = document.getElementById("optMirror");
const optInvert = document.getElementById("optInvert");

const RAMP = " .:-=+*#%@MW&8B$";
const RAIN_GLYPHS = "01アイウエオカキクケコｻｼｽｾｿ#$%@";

let stream = null;
let palette = document.querySelector("#paletteRow button.active")?.dataset.pal || "rgb";
let frozen = false;
let lastTextFrame = "";
let rainDrops = [];
let frames = 0;
let lastFpsAt = performance.now();
let t = 0;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = Math.max(320, Math.floor(rect.width));
  canvas.height = Math.max(240, Math.floor(rect.height));
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Palette switcher
document.querySelectorAll("#paletteRow button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#paletteRow button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    palette = btn.dataset.pal;
  });
});

densityEl.addEventListener("input", () => { densityVal.textContent = `${densityEl.value} cols`; });
contrastEl.addEventListener("input", () => { contrastVal.textContent = `${parseFloat(contrastEl.value).toFixed(2)}x`; });
brightnessEl.addEventListener("input", () => { brightnessVal.textContent = `${parseFloat(brightnessEl.value).toFixed(2)}x`; });

btnFreeze.addEventListener("click", () => {
  frozen = !frozen;
  btnFreeze.textContent = frozen ? "RESUME" : "PAUSE";
});

btnSnap.addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = `ascii-cam-${Date.now()}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
});

btnCopy.addEventListener("click", async () => {
  if (!lastTextFrame) return;
  try {
    await navigator.clipboard.writeText(lastTextFrame);
    btnCopy.textContent = "COPIED!";
    setTimeout(() => { btnCopy.textContent = "COPY TXT"; }, 1200);
  } catch {
    btnCopy.textContent = "FAILED";
    setTimeout(() => { btnCopy.textContent = "COPY TXT"; }, 1200);
  }
});

async function toggleCamera() {
  if (stream) {
    stream.getTracks().forEach((tr) => tr.stop());
    stream = null;
    video.srcObject = null;
    btnCam.textContent = "▶ START CAMERA";
    btnCam.classList.remove("stop");
    statusDot.classList.remove("live");
    modeBadge.textContent = "MODE: DEMO_SIGNAL";
    return;
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    btnCam.textContent = "■ STOP CAMERA";
    btnCam.classList.add("stop");
    statusDot.classList.add("live");
    modeBadge.textContent = "MODE: LIVE_WEBCAM";
  } catch (err) {
    modeBadge.textContent = "CAM DENIED — DEMO ACTIVE";
  }
}
btnCam.addEventListener("click", toggleCamera);

function colorFor(luma, r, g, b, boost) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const k = Math.max(0.28, Math.min(1, (luma / 255) * boost));
  if (palette === "rgb") {
    // Lift & brighten RGB channels so thin characters pop like a 24-bit ANSI terminal
    const lift = 28 * boost;
    return `rgb(${clamp(r * boost + lift)},${clamp(g * boost + lift)},${clamp(b * boost + lift)})`;
  }
  if (palette === "cobalt") {
    const hi = luma > 180 ? 245 : 155;
    return `rgb(${clamp(hi * k)}, ${clamp(215 * k)}, ${clamp(255 * k)})`;
  }
  if (palette === "silver") {
    const v = clamp(255 * k);
    return `rgb(${v}, ${clamp(v + 6)}, ${clamp(v + 12)})`;
  }
  if (palette === "amber") return `rgb(${clamp(255 * k)}, ${clamp(195 * k)}, ${clamp(65 * k)})`;
  // Matrix green
  const hi = luma > 195 ? 195 : 55;
  return `rgb(${clamp(hi * k)}, ${clamp(255 * k)}, ${clamp(140 * k)})`;
}

function renderFrame() {
  requestAnimationFrame(renderFrame);
  if (frozen) return;

  t += 0.04;
  frames++;
  const now = performance.now();
  if (now - lastFpsAt >= 500) {
    fpsBadge.textContent = `${Math.round((frames * 1000) / (now - lastFpsAt))} FPS`;
    frames = 0;
    lastFpsAt = now;
  }

  const cols = parseInt(densityEl.value, 10);
  const contrast = parseFloat(contrastEl.value);
  const brightness = parseFloat(brightnessEl.value);
  const invert = optInvert.checked;
  const rainOn = optRain.checked;
  const mirror = optMirror.checked;

  const cellW = canvas.width / cols;
  const cellH = cellW * 1.85;
  const rows = Math.max(12, Math.floor(canvas.height / cellH));

  if (rainDrops.length !== cols) {
    rainDrops = Array.from({ length: cols }, () => Math.random() * rows);
  }

  let data = null;
  const hasCam = stream && video.readyState >= 2 && video.videoWidth > 0;
  if (hasCam) {
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    sampleCtx.save();
    if (mirror) {
      sampleCtx.translate(cols, 0);
      sampleCtx.scale(-1, 1);
    }
    sampleCtx.drawImage(video, 0, 0, cols, rows);
    sampleCtx.restore();
    data = sampleCtx.getImageData(0, 0, cols, rows).data;
  }

  ctx.fillStyle = "#020305";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = `700 ${Math.max(8, Math.ceil(cellH * 1.04))}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "top";

  const textLines = [];

  for (let y = 0; y < rows; y++) {
    let line = "";
    for (let x = 0; x < cols; x++) {
      let r, g, b, luma;
      if (data) {
        const idx = (y * cols + x) * 4;
        r = data[idx];
        g = data[idx + 1];
        b = data[idx + 2];
        luma = 0.299 * r + 0.587 * g + 0.114 * b;
      } else {
        // Moody deep-space / cybercore nebula wave when camera is off
        const nx = (x / cols - 0.5) * 4.2;
        const ny = (y / rows - 0.5) * 4.2;
        const dist = Math.hypot(nx, ny);
        const wave = Math.sin(dist * 3.1 - t * 1.8) + Math.cos(nx * 2.0 + t * 0.8) * 0.55;
        const glow = Math.max(0, Math.min(1, (wave + 1.35) / 2.8));
        luma = Math.floor(glow * 155);
        const swirl = 0.5 + 0.5 * Math.sin(nx * 1.4 - ny * 1.1 + t * 0.7);
        r = Math.floor(24 + glow * (55 + swirl * 62));
        g = Math.floor(32 + glow * (68 + (1 - swirl) * 58));
        b = Math.floor(72 + glow * (115 + (1 - swirl) * 35));
      }

      // Contrast & brightness adjustment (keep waiting demo calmer than live webcam)
      const effectiveBoost = hasCam ? brightness : Math.min(0.95, brightness * 0.68);
      luma = Math.max(0, Math.min(255, ((luma - 128) * contrast + 128) * effectiveBoost));
      if (invert && hasCam) luma = 255 - luma;

      let ch = RAMP[Math.floor((luma / 255) * (RAMP.length - 1))];
      let fill = colorFor(luma, r, g, b, effectiveBoost);

      // Subtle falling glyph trail on dark pixels
      if (rainOn && luma < 72) {
        const d = Math.abs(y - rainDrops[x]);
        if (d < 1.2) {
          ch = RAIN_GLYPHS[(x + y + Math.floor(t * 8)) % RAIN_GLYPHS.length];
          fill = palette === "matrix" ? "#b8ffcf" : "#e6f2ff";
        } else if (d < 5) {
          ch = RAIN_GLYPHS[(x * 3 + y) % RAIN_GLYPHS.length];
          fill = palette === "matrix" ? "rgba(57, 255, 136, 0.32)" : "rgba(140, 185, 255, 0.32)";
        }
      }

      line += ch;
      if (ch !== " ") {
        ctx.fillStyle = fill;
        ctx.fillText(ch, x * cellW, y * cellH);
      }
    }
    textLines.push(line);
  }

  for (let x = 0; x < cols; x++) {
    rainDrops[x] += 0.35 + (x % 5) * 0.08;
    if (rainDrops[x] > rows + 6) rainDrops[x] = -Math.random() * 12;
  }

  lastTextFrame = textLines.join("\n");
}

requestAnimationFrame(renderFrame);
