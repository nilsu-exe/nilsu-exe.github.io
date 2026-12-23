// ---------- System Tray Clock ----------
const trayClock = document.getElementById("trayClock");
function updateClock() {
  trayClock.textContent = new Date().toTimeString().slice(0, 5);
}
updateClock();
setInterval(updateClock, 1000);

// ---------- VHS Glitch Bars + Pixel-Dither & Code-Fragment Background ----------
const cosmos = document.getElementById("cosmosCanvas");
const cctx = cosmos.getContext("2d");
let starsOn = true;

function resizeCosmos() {
  cosmos.width = window.innerWidth;
  cosmos.height = window.innerHeight;
}
resizeCosmos();
window.addEventListener("resize", resizeCosmos);

const glitchSlices = Array.from({ length: 14 }, () => ({
  x: Math.random() * window.innerWidth,
  w: 18 + Math.random() * 90,
  y: Math.random() * window.innerHeight,
  h: 60 + Math.random() * 220,
  speed: 0.25 + Math.random() * 0.55,
  color: Math.random() > 0.45
    ? "rgba(54, 80, 173, 0.14)"
    : (Math.random() > 0.22 ? "rgba(148, 190, 222, 0.09)" : "rgba(179, 60, 76, 0.08)"),
}));

const pixelBlocks = Array.from({ length: 34 }, () => ({
  x: Math.floor(Math.random() * 140) * 10,
  y: Math.floor(Math.random() * 90) * 10,
  phase: Math.random() * Math.PI * 2,
}));

// Deep-space starfield + tilted spiral galaxy arms
const stars = Array.from({ length: 130 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  r: 0.5 + Math.random() * 1.35,
  phase: Math.random() * Math.PI * 2,
  speed: 0.5 + Math.random() * 1.4,
}));

const galaxyPoints = Array.from({ length: 160 }, (_, i) => {
  const arm = i % 2;
  const dist = Math.pow(Math.random(), 0.75) * 230;
  const angle = dist * 0.024 + arm * Math.PI + (Math.random() - 0.5) * 0.55;
  return {
    dist,
    angle,
    size: 0.6 + Math.random() * 1.4,
    alpha: Math.max(0.06, 0.34 - dist / 760),
    tint: Math.random() > 0.35 ? "ice" : "sapphire",
  };
});

function drawGalaxy(ctx, w, h, t) {
  ctx.save();
  ctx.translate(w * 0.78, h * 0.72);
  ctx.rotate(-0.34);
  ctx.scale(1.45, 0.52);

  // Soft glowing core
  const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 120);
  core.addColorStop(0, "rgba(220, 234, 255, 0.22)");
  core.addColorStop(0.45, "rgba(74, 104, 198, 0.11)");
  core.addColorStop(1, "rgba(5, 7, 14, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.fill();

  // Spiral dust stars
  for (const p of galaxyPoints) {
    const a = p.angle + t * 0.03;
    const x = Math.cos(a) * p.dist;
    const y = Math.sin(a) * p.dist;
    ctx.fillStyle = p.tint === "ice"
      ? `rgba(210, 228, 250, ${p.alpha})`
      : `rgba(120, 150, 235, ${p.alpha})`;
    ctx.fillRect(x, y, p.size, p.size);
  }
  ctx.restore();
}

let ct = 0;
function tickCosmos() {
  requestAnimationFrame(tickCosmos);
  cctx.clearRect(0, 0, cosmos.width, cosmos.height);
  if (!starsOn) return;

  ct += 0.02;

  // Tilted deep-space spiral galaxy
  drawGalaxy(cctx, cosmos.width, cosmos.height, ct);

  // Twinkling starfield
  for (const s of stars) {
    const a = 0.16 + 0.5 * (0.5 + 0.5 * Math.sin(ct * s.speed + s.phase));
    cctx.fillStyle = `rgba(224, 234, 248, ${a})`;
    cctx.beginPath();
    cctx.arc(s.x % cosmos.width, s.y % cosmos.height, s.r, 0, Math.PI * 2);
    cctx.fill();
  }

  // Vertical VHS cobalt / ice / crimson glitch bars
  for (const g of glitchSlices) {
    g.y += g.speed;
    if (g.y > cosmos.height + 40) {
      g.y = -g.h - 20;
      g.x = Math.random() * cosmos.width;
    }
    cctx.fillStyle = g.color;
    cctx.fillRect(g.x, g.y, g.w, g.h);
  }

  // Blinking stark-white pixel-dither blocks
  for (const b of pixelBlocks) {
    const on = Math.sin(ct * 1.8 + b.phase) > 0.35;
    if (!on) continue;
    cctx.fillStyle = "rgba(230, 236, 245, 0.2)";
    cctx.fillRect(b.x % cosmos.width, b.y % cosmos.height, 6, 6);
  }
}
tickCosmos();

document.getElementById("btnStars").addEventListener("click", () => {
  starsOn = !starsOn;
});

// ---------- Mini CRT Oscilloscope Wave ----------
const scope = document.getElementById("scopeCanvas");
const sctx = scope.getContext("2d");
let st = 0;
function drawScope() {
  requestAnimationFrame(drawScope);
  st += 0.06;
  sctx.fillStyle = "#030c12";
  sctx.fillRect(0, 0, scope.width, scope.height);

  // Faint center gridline
  sctx.strokeStyle = "rgba(110, 242, 214, 0.15)";
  sctx.beginPath();
  sctx.moveTo(0, scope.height / 2);
  sctx.lineTo(scope.width, scope.height / 2);
  sctx.stroke();

  // Phosphor frosty-blue sine wave
  sctx.strokeStyle = "#94bede";
  sctx.lineWidth = 1.5;
  sctx.beginPath();
  for (let x = 0; x < scope.width; x++) {
    const y = scope.height / 2 + Math.sin(x * 0.09 + st) * 8 * Math.sin(x * 0.025 + st * 0.4);
    if (x === 0) sctx.moveTo(x, y);
    else sctx.lineTo(x, y);
  }
  sctx.stroke();
}
drawScope();

// ---------- Projects Loader (from projects.json) ----------
const projectsGrid = document.getElementById("projectsGrid");
const projectCount = document.getElementById("projectCount");
const addrField = document.getElementById("addrField");
let allProjects = [];
let activeCat = "all";

function renderProjects() {
  const list = activeCat === "all"
    ? allProjects
    : allProjects.filter((p) => (p.category || "school") === activeCat);

  const pathMap = {
    all: "C:\\Users\\nilsu-exe\\Projects\\",
    live: "C:\\Users\\nilsu-exe\\Projects\\Live_Demos\\",
    school: "C:\\Users\\nilsu-exe\\Projects\\School_And_Other\\",
  };
  addrField.textContent = pathMap[activeCat] || pathMap.all;
  projectCount.textContent = `${list.length} ${list.length === 1 ? "object" : "objects"}`;

  if (!list.length) {
    projectsGrid.innerHTML = `<p class="dim small">No projects in this tab yet—add one in <code>projects.json</code>.</p>`;
    return;
  }

  projectsGrid.innerHTML = list.map((p, i) => {
    const num = String(i + 1).padStart(2, "0");
    const isSchool = p.category === "school";
    const tagsHtml = (p.tags || []).map((t) => `<span>${t}</span>`).join("");
    const liveBtn = p.liveUrl
      ? `<a href="${p.liveUrl}" ${p.liveUrl.startsWith("http") ? 'target="_blank" rel="noreferrer"' : ""} class="y2k-btn y2k-btn-primary">${p.liveLabel || "OPEN ↗"}</a>`
      : "";
    const repoBtn = p.repoUrl
      ? `<a href="${p.repoUrl}" target="_blank" rel="noreferrer" class="y2k-btn">${p.repoLabel || "GITHUB"}</a>`
      : "";

    const noteHtml = p.note ? `<p class="proj-note">⚠ ${p.note}</p>` : "";

    return `
      <article class="proj-card">
        <div class="proj-head">
          <span class="proj-num">${num} // ${p.year || ""}</span>
          ${p.badge ? `<span class="proj-pill ${isSchool ? "pill-school" : ""}">${p.badge}</span>` : ""}
        </div>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        ${noteHtml}
        <div class="proj-tags">${tagsHtml}</div>
        <div class="proj-actions">${liveBtn}${repoBtn}</div>
      </article>
    `;
  }).join("");
}

fetch("projects.json")
  .then((r) => r.json())
  .then((data) => {
    allProjects = data.projects || [];
    renderProjects();
  })
  .catch(() => {
    projectsGrid.innerHTML = `<p class="dim small">Could not load <code>projects.json</code>. Serve via localhost or GitHub Pages.</p>`;
  });

document.querySelectorAll(".proj-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".proj-tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    activeCat = tab.dataset.cat;
    renderProjects();
  });
});

// ---------- Window Minimize / Restore ----------
document.querySelectorAll(".win-btn[data-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const win = btn.closest(".y2k-win");
    if (!win) return;
    if (btn.dataset.action === "min") win.classList.toggle("minimized");
    if (btn.dataset.action === "max") win.classList.remove("minimized");
  });
});

// ---------- Start Menu ----------
const startBtn = document.getElementById("startBtn");
const startMenu = document.getElementById("startMenu");
startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startMenu.hidden = !startMenu.hidden;
});
document.addEventListener("click", () => { startMenu.hidden = true; });
startMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => { startMenu.hidden = true; });
});

// ---------- CV Tabs & Skill Filters ----------
document.querySelectorAll(".cv-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".cv-tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll(".cv-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
  });
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    document.querySelectorAll("#skillsGrid .skill-row").forEach((row) => {
      const cats = (row.dataset.cat || "").split(" ");
      row.classList.toggle("hidden", f !== "all" && !cats.includes(f));
    });
  });
});

// ---------- Personal Photo Gallery (photos.json + Live Local Preview) ----------
const photosGrid = document.getElementById("photosGrid");
const photoUpload = document.getElementById("photoUpload");
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCaption = document.getElementById("lbCaption");
const lbClose = document.getElementById("lbClose");

let galleryPhotos = [];

function renderPhotos() {
  if (!galleryPhotos.length) {
    photosGrid.innerHTML = `<p class="dim small">No photos yet—click <strong>+ PREVIEW PHOTO</strong> or add entries to <code>photos.json</code>.</p>`;
    return;
  }

  photosGrid.innerHTML = galleryPhotos.map((ph, idx) => {
    const hasImg = Boolean(ph.src);
    return `
      <figure class="photo-card ${hasImg ? "has-img" : ""}" data-idx="${idx}" style="margin:0;">
        <div class="photo-frame">
          ${hasImg
            ? `<img src="${ph.src}" alt="${ph.caption || "Photo"}" loading="lazy" />`
            : `<div class="photo-placeholder"><span>✦</span><span>PHOTO_SLOT_${String(idx + 1).padStart(2, "0")}</span></div>`}
        </div>
        <figcaption class="photo-meta">
          <span class="photo-caption">${ph.caption || ""}</span>
          ${ph.date ? `<span class="photo-date">${ph.date}</span>` : ""}
        </figcaption>
      </figure>
    `;
  }).join("");

  photosGrid.querySelectorAll(".photo-card.has-img").forEach((card) => {
    card.addEventListener("click", () => {
      const ph = galleryPhotos[Number(card.dataset.idx)];
      if (!ph?.src) return;
      lbImg.src = ph.src;
      lbImg.alt = ph.caption || "Photo";
      lbCaption.textContent = ph.caption || "PHOTO";
      lightbox.hidden = false;
    });
  });
}

fetch("photos.json")
  .then((r) => r.json())
  .then((data) => {
    galleryPhotos = data.photos || [];
    renderPhotos();
  })
  .catch(() => {
    photosGrid.innerHTML = `<p class="dim small">Could not load <code>photos.json</code>.</p>`;
  });

photoUpload.addEventListener("change", (e) => {
  const files = [...(e.target.files || [])];
  if (!files.length) return;
  // Remove empty placeholder slots once user previews real photos
  galleryPhotos = galleryPhotos.filter((p) => p.src);
  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^.]+$/, "");
    galleryPhotos.unshift({
      src: url,
      caption: cleanName,
      date: "LOCAL PREVIEW",
    });
  });
  renderPhotos();
  photoUpload.value = "";
});

lbClose.addEventListener("click", () => { lightbox.hidden = true; });
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.hidden = true; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") lightbox.hidden = true; });
