/* global THREE, CHRISTMAS_CONFIG */
(function () {
  "use strict";

  const CFG = window.CHRISTMAS_CONFIG || {};

  // -----------------------------
  // 1. Áp dụng cấu hình chữ
  // -----------------------------
  document.title = CFG.pageTitle || "Merry Christmas 🎄";
  const letterTitleEl = document.getElementById("letter-title");
  if (letterTitleEl && CFG.letterHeader) {
    letterTitleEl.textContent = CFG.letterHeader;
  }

  // -----------------------------
  // 2. Hệ thống tuyết rơi 2D Canvas
  // -----------------------------
  function createSnowSystem(canvas, options) {
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext("2d");
    const opts = Object.assign(
      {
        dotCount: 70,
        flakeCount: 16,
        minSpeed: 0.35,
        maxSpeed: 1.25,
        minSize: 1.5,
        maxSize: 4.2,
        glow: false,
        color: "255, 255, 255"
      },
      options
    );

    let width = 0;
    let height = 0;
    let rafId = null;
    let running = false;
    const particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(randomY) {
      const isFlake = particles.filter((p) => p.isFlake).length < opts.flakeCount && Math.random() < 0.25;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 40,
        r: isFlake
          ? 5 + Math.random() * 5.5
          : opts.minSize + Math.random() * (opts.maxSize - opts.minSize),
        vy: opts.minSpeed + Math.random() * (opts.maxSpeed - opts.minSpeed),
        vx: (Math.random() - 0.5) * 0.45,
        swayAmp: 0.3 + Math.random() * 0.65,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.42 + Math.random() * 0.52,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        isFlake
      };
    }

    function init() {
      resize();
      particles.length = 0;
      const total = opts.dotCount + opts.flakeCount;
      for (let i = 0; i < total; i++) {
        const p = spawn(true);
        p.isFlake = i < opts.flakeCount;
        if (p.isFlake) {
          p.r = 5.5 + Math.random() * 5.5;
          p.alpha = 0.55 + Math.random() * 0.4;
        }
        particles.push(p);
      }
    }

    function drawSnowflake(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(${opts.color}, ${alpha})`;
      ctx.lineWidth = Math.max(1, r * 0.14);
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.stroke();

        const b = r * 0.58;
        ctx.beginPath();
        ctx.moveTo(0, -b);
        ctx.lineTo(-r * 0.28, -b - r * 0.22);
        ctx.moveTo(0, -b);
        ctx.lineTo(r * 0.28, -b - r * 0.22);
        ctx.stroke();
      }
      ctx.restore();
    }

    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.swayFreq;
        p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        if (p.y > height + 24) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        if (p.isFlake) {
          if (opts.glow) {
            ctx.save();
            ctx.shadowBlur = 12;
            ctx.shadowColor = "rgba(220, 245, 255, 0.7)";
            drawSnowflake(p.x, p.y, p.r, p.rot, p.alpha);
            ctx.restore();
          } else {
            drawSnowflake(p.x, p.y, p.r, p.rot, p.alpha);
          }
        } else {
          ctx.beginPath();
          if (opts.glow) {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2);
            g.addColorStop(0, `rgba(${opts.color}, ${p.alpha})`);
            g.addColorStop(0.5, `rgba(${opts.color}, ${p.alpha * 0.45})`);
            g.addColorStop(1, `rgba(${opts.color}, 0)`);
            ctx.fillStyle = g;
            ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          } else {
            ctx.fillStyle = `rgba(${opts.color}, ${p.alpha})`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(step);
    }

    window.addEventListener("resize", resize);
    init();

    return {
      start() {
        if (running) return;
        running = true;
        step();
      },
      stop() {
        running = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  const frontSnow = createSnowSystem(document.getElementById("snow-canvas-front"), {
    dotCount: 78,
    flakeCount: 14,
    minSpeed: 0.35,
    maxSpeed: 1.2,
    minSize: 1.4,
    maxSize: 3.8,
    glow: false
  });
  frontSnow.start();

  const modalSnow = createSnowSystem(document.getElementById("snow-canvas-modal"), {
    dotCount: 52,
    flakeCount: 12,
    minSpeed: 0.25,
    maxSpeed: 0.85,
    minSize: 2.0,
    maxSize: 5.5,
    glow: true
  });

  // -----------------------------
  // 3. Hộp nhạc Giáng Sinh (Web Audio API - không cần file MP3!)
  // -----------------------------
  class MusicBox {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.timer = null;
      this.stepIdx = 0;
      this.masterGain = null;

      // Giai điệu "We Wish You a Merry Christmas" (tần số Hz, độ dài beat)
      this.tempoMs = 340;
      this.melody = [
        [293.66, 1], [392.0, 1], [392.0, 0.5], [440.0, 0.5], [392.0, 0.5], [369.99, 0.5],
        [329.63, 1], [329.63, 1], [329.63, 1],
        [440.0, 1], [440.0, 0.5], [493.88, 0.5], [440.0, 0.5], [392.0, 0.5],
        [369.99, 1], [293.66, 1], [293.66, 1],
        [493.88, 1], [493.88, 0.5], [523.25, 0.5], [493.88, 0.5], [440.0, 0.5],
        [392.0, 1], [329.63, 1], [293.66, 0.5], [293.66, 0.5],
        [329.63, 1], [440.0, 1], [369.99, 1],
        [392.0, 2.2], [0, 0.8],
        // Điệp khúc
        [293.66, 1], [392.0, 1], [392.0, 1], [392.0, 1],
        [369.99, 2], [369.99, 1],
        [392.0, 1], [369.99, 1], [329.63, 1],
        [293.66, 2], [440.0, 1],
        [493.88, 1], [440.0, 0.5], [440.0, 0.5], [392.0, 1], [587.33, 1],
        [293.66, 1], [293.66, 0.5], [293.66, 0.5],
        [329.63, 1], [440.0, 1], [369.99, 1],
        [392.0, 2.5], [0, 1.0]
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.22;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    playChime(freq, durSec) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.18, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.52, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.55, durSec * 1.9));

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + Math.max(0.6, durSec * 2.0));
      osc2.stop(now + Math.max(0.6, durSec * 2.0));
    }

    scheduleNext() {
      if (!this.isPlaying) return;
      const [freq, beats] = this.melody[this.stepIdx];
      const ms = beats * this.tempoMs;
      if (freq > 0) this.playChime(freq, ms / 1000);
      this.stepIdx = (this.stepIdx + 1) % this.melody.length;
      this.timer = setTimeout(() => this.scheduleNext(), ms);
    }

    start() {
      if (this.isPlaying) return;
      if (!this.ensureContext()) return;
      this.isPlaying = true;
      this.scheduleNext();
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      this.start();
      return true;
    }
  }

  const musicBox = new MusicBox();
  const musicToggleBtn = document.getElementById("music-toggle");
  let userMutedMusic = false;

  function syncMusicUI() {
    if (!musicToggleBtn) return;
    musicToggleBtn.classList.toggle("is-playing", musicBox.isPlaying);
    musicToggleBtn.setAttribute("aria-pressed", String(musicBox.isPlaying));
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", () => {
      const playing = musicBox.toggle();
      userMutedMusic = !playing;
      syncMusicUI();
    });
  }

  // -----------------------------
  // 4. Hiệu ứng tim bay mini
  // -----------------------------
  function burstHearts(x, y, layerEl, count) {
    if (!layerEl) return;
    const emojis = ["💗", "💖", "❤️", "💕", "✨"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "mini-heart";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const dist = 55 + Math.random() * 95;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist - 20}px`);
      el.style.setProperty("--size", `${15 + Math.random() * 14}px`);
      el.style.setProperty("--dur", `${1.05 + Math.random() * 0.65}s`);
      el.style.setProperty("--hrot", `${(Math.random() - 0.5) * 55}deg`);
      layerEl.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  // -----------------------------
  // 5. Texture thủ tục bằng Canvas (không cần file ảnh ngoài)
  // -----------------------------
  function makeBrickTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e6d8cc";
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const bh = 256 / rows;
    const bw = 256 / cols;
    const palette = ["#b83a2d", "#c44434", "#a93125", "#cc4c3b", "#b2372a"];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.fillRect(col * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(col * bw + offset + 2, r * bh + 2, bw - 4, 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 2.0);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeWoodFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#c8b9b2";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#cfc1ba" : "#bfaead";
      ctx.fillRect(0, i * 32, 256, 30);
      ctx.fillStyle = "rgba(110, 88, 78, 0.16)";
      ctx.fillRect(0, i * 32 + 30, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeRugTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    const cx = 128;
    const cy = 128;
    const rings = [
      { r: 124, color: "#9f1c1e" },
      { r: 112, color: "#d6a438" },
      { r: 103, color: "#b32122" },
      { r: 78, color: "#c92b28" },
      { r: 72, color: "#e8be55" },
      { r: 64, color: "#9f1c1e" }
    ];
    rings.forEach((ring) => {
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
    });

    // Hoa văn bông tuyết vàng nhỏ giữa thảm
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(255, 226, 138, 0.85)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 44);
      ctx.stroke();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeCandyCaneTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 128, 256);

    ctx.lineWidth = 22;
    for (let y = -128; y < 384; y += 64) {
      ctx.strokeStyle = "#d92222";
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.lineTo(138, y + 86);
      ctx.stroke();

      ctx.strokeStyle = "#1d8c46";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-10, y + 30);
      ctx.lineTo(138, y + 116);
      ctx.stroke();
      ctx.lineWidth = 22;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2.2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeYellowGiftTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f2c324";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "rgba(255, 248, 204, 0.55)";
    for (let x = 16; x < 128; x += 32) {
      for (let y = 16; y < 128; y += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#d68d08";
    ctx.fillRect(54, 0, 20, 128);
    ctx.fillRect(0, 54, 128, 20);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function drawStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawSnowflakeDecal(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(-r * 0.28, -r * 0.82);
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.28, -r * 0.82);
      ctx.stroke();
    }
    ctx.restore();
  }

  function makeGlassDecalTexture(withText) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 420;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 420);

    // Ánh phản chiếu nhẹ mặt kính
    const grad = ctx.createLinearGradient(0, 0, 512, 420);
    grad.addColorStop(0, "rgba(255,255,255,0.22)");
    grad.addColorStop(0.28, "rgba(210,232,255,0.06)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.14)");
    grad.addColorStop(1, "rgba(180,212,248,0.12)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 420);

    // Dây treo bông tuyết & sao từ mép trên
    const hangs = withText
      ? [
          { x: 64, len: 70, kind: "star", r: 16 },
          { x: 145, len: 108, kind: "flake", r: 22 },
          { x: 245, len: 52, kind: "star", r: 12 },
          { x: 432, len: 118, kind: "flake", r: 20 }
        ]
      : [
          { x: 74, len: 92, kind: "flake", r: 22 },
          { x: 158, len: 62, kind: "star", r: 14 },
          { x: 256, len: 108, kind: "flake", r: 26 },
          { x: 356, len: 76, kind: "star", r: 15 },
          { x: 438, len: 96, kind: "flake", r: 20 }
        ];

    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = 2.5;
    hangs.forEach((h) => {
      ctx.beginPath();
      ctx.moveTo(h.x, 0);
      ctx.lineTo(h.x, h.len);
      ctx.stroke();
      if (h.kind === "flake") {
        drawSnowflakeDecal(ctx, h.x, h.len + h.r * 0.6, h.r);
      } else {
        drawStar(ctx, h.x, h.len + h.r * 0.6, h.r, h.r * 0.45, "rgba(255,255,255,0.92)");
      }
    });

    // Vài ngôi sao rải rác góc kính
    drawStar(ctx, 56, 210, 11, 5, "rgba(255,255,255,0.82)");
    drawStar(ctx, 456, 224, 13, 6, "rgba(255,255,255,0.82)");
    drawStar(ctx, 396, 174, 8, 3.5, "rgba(255,255,255,0.72)");

    if (withText) {
      const lines = (CFG.cubeGlassText || "merry\nchristmas").split("\n");
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.shadowColor = "rgba(54, 102, 168, 0.45)";
      ctx.shadowBlur = 10;
      ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const baseX = 328;
      const baseY = 98;
      lines.forEach((line, idx) => {
        ctx.fillText(line.trim(), baseX, baseY + idx * 46);
      });
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeInteriorWindowTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#cfe1fa");
    g.addColorStop(1, "#eaf2fe");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Tuyết chấm nhẹ ngoài cửa sổ
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // -----------------------------
  // 6. Khởi tạo Scene 3D Three.js
  // -----------------------------
  const sceneContainer = document.getElementById("scene-container");
  const fallbackEl = document.getElementById("webgl-fallback");
  const speechBubbleEl = document.getElementById("speech-bubble");
  const speechBubbleTextEl = document.getElementById("speech-bubble-text");
  const hintPillEl = document.getElementById("hint-pill");
  const dioramaHeartsLayer = document.getElementById("diorama-hearts-layer");

  let bearGroup = null;
  let bearAnchor = null;
  let bearBounce = 0;
  let isDioramaActive = true;
  let renderer = null;
  let camera = null;
  let scene = null;
  let dioramaRoot = null;
  let cloudGroups = [];
  let bulbMeshes = [];
  let flames = [];
  let fireLight = null;
  let giftBoxes = [];
  let raycaster = null;
  let pointerVec = null;

  // Góc nhìn & tương tác kéo xoay mượt (góc +0.46 nhìn thẳng vào 2 mặt kính trước +Z và +X)
  let targetYaw = 0.46;
  let currentYaw = 0.46;
  let targetPitch = 0.08;
  let currentPitch = 0.08;
  let targetZoom = 1.0;
  let currentZoom = 1.0;
  let isDragging = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let hasInteracted = false;

  const baseCamDistance = 9.1;
  const baseCamHeight = 3.05;
  const lookTargetY = 1.6;

  // Đổi lời chúc của gấu bông
  const bearMessages =
    Array.isArray(CFG.bearMessages) && CFG.bearMessages.length > 0
      ? CFG.bearMessages
      : ["Merry Christmas!"];
  let messageIdx = 0;
  let messageTimer = null;

  function setBearMessage(idx, popBubble) {
    messageIdx = (idx + bearMessages.length) % bearMessages.length;
    if (!speechBubbleTextEl || !speechBubbleEl) return;
    speechBubbleTextEl.classList.add("changing");
    setTimeout(() => {
      speechBubbleTextEl.textContent = bearMessages[messageIdx];
      speechBubbleTextEl.classList.remove("changing");
      if (popBubble) {
        speechBubbleEl.classList.remove("pop");
        void speechBubbleEl.offsetWidth;
        speechBubbleEl.classList.add("pop");
      }
    }, 140);
  }

  function startBearMessageLoop() {
    stopBearMessageLoop();
    const interval = CFG.bearMessageIntervalMs || 3200;
    messageTimer = setInterval(() => {
      if (isDioramaActive) {
        setBearMessage(messageIdx + 1, false);
      }
    }, interval);
  }

  function stopBearMessageLoop() {
    if (messageTimer) {
      clearInterval(messageTimer);
      messageTimer = null;
    }
  }

  function triggerBearCheer(screenX, screenY) {
    bearBounce = 1.0;
    setBearMessage(messageIdx + 1, true);
    startBearMessageLoop();
    burstHearts(screenX, screenY, dioramaHeartsLayer, 8);
  }

  if (speechBubbleEl) {
    speechBubbleEl.addEventListener("click", (e) => {
      e.stopPropagation();
      const rect = speechBubbleEl.getBoundingClientRect();
      triggerBearCheer(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  function buildScene() {
    if (typeof THREE === "undefined") {
      if (fallbackEl) fallbackEl.classList.remove("hidden");
      return false;
    }

    scene = new THREE.Scene();

    const w = sceneContainer.clientWidth || window.innerWidth;
    const h = sceneContainer.clientHeight || window.innerHeight;
    camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, baseCamHeight, baseCamDistance);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    sceneContainer.appendChild(renderer.domElement);

    raycaster = new THREE.Raycaster();
    pointerVec = new THREE.Vector2();

    // Ánh sáng dịu ấm + bầu trời mùa đông xanh pastel
    const hemiLight = new THREE.HemisphereLight(0xeef5ff, 0x8eaad0, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ea, 1.05);
    keyLight.position.set(5.5, 9.0, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 24;
    const s = 5.2;
    keyLight.shadow.camera.left = -s;
    keyLight.shadow.camera.right = s;
    keyLight.shadow.camera.top = s;
    keyLight.shadow.camera.bottom = -s;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2dcff, 0.45);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    dioramaRoot = new THREE.Group();
    scene.add(dioramaRoot);

    // Vật liệu chung
    const blueFrameMat = new THREE.MeshStandardMaterial({
      color: 0x6296d1,
      roughness: 0.42,
      metalness: 0.1
    });
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x76a6dd,
      roughness: 0.48,
      metalness: 0.05
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.0
    });
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x99b9df,
      roughness: 0.7,
      metalness: 0.02
    });

    // -----------------------------
    // A. Đế tròn phủ tuyết
    // -----------------------------
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.5, 0.34, 64), pedestalMat);
    pedestal.position.y = 0.0;
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    dioramaRoot.add(pedestal);

    const rimGeo = new THREE.TorusGeometry(3.36, 0.06, 12, 64);
    const rimMesh = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: 0xaed0f5, roughness: 0.5 }));
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = 0.16;
    dioramaRoot.add(rimMesh);

    // Những mảng tuyết mềm trên mặt đế tròn
    function addSnowPatch(parent, x, y, z, rx, rz, h) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.08, h, 24), snowMat);
      m.scale.set(rx, 1, rz);
      m.position.set(x, y + h * 0.45, z);
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    const baseSnowCoords = [
      [-1.85, 1.65, 0.65, 0.4, 0.06],
      [-2.35, 0.45, 0.5, 0.36, 0.055],
      [-1.05, 2.38, 0.72, 0.36, 0.06],
      [0.35, 2.55, 0.66, 0.32, 0.06],
      [1.8, 1.98, 0.58, 0.38, 0.06],
      [2.52, 0.72, 0.52, 0.36, 0.06],
      [2.32, -0.7, 0.62, 0.42, 0.06],
      [1.3, -2.05, 0.68, 0.4, 0.055],
      [-0.4, -2.35, 0.85, 0.42, 0.06],
      [-2.0, -1.5, 0.64, 0.38, 0.06]
    ];
    baseSnowCoords.forEach(([x, z, rx, rz, h]) => addSnowPatch(dioramaRoot, x, 0.16, z, rx, rz, h));

    // -----------------------------
    // B. Sàn, tường & khung hộp kính 3D
    // -----------------------------
    const boxSize = 3.12;
    const half = boxSize / 2;
    const floorY = 0.2;
    const wallH = 2.56;
    const roofY = floorY + wallH;

    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxSize, 0.08, boxSize),
      new THREE.MeshStandardMaterial({ map: makeWoodFloorTexture(), roughness: 0.72 })
    );
    floorMesh.position.set(0, floorY, 0);
    floorMesh.receiveShadow = true;
    dioramaRoot.add(floorMesh);

    // Tường sau trái (-X) & tường sau phải (-Z)
    const wallThickness = 0.09;
    const backWallLeft = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, wallH, boxSize),
      wallMat
    );
    backWallLeft.position.set(-half + wallThickness / 2, floorY + wallH / 2, 0);
    backWallLeft.receiveShadow = true;
    backWallLeft.castShadow = true;
    dioramaRoot.add(backWallLeft);

    const backWallRight = new THREE.Mesh(
      new THREE.BoxGeometry(boxSize, wallH, wallThickness),
      wallMat
    );
    backWallRight.position.set(0, floorY + wallH / 2, -half + wallThickness / 2);
    backWallRight.receiveShadow = true;
    backWallRight.castShadow = true;
    dioramaRoot.add(backWallRight);

    // Cửa sổ hình vòm trên tường trái (-X)
    const winGroup = new THREE.Group();
    const winFrame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0xeff5ff, roughness: 0.45 })
    );
    winFrame.rotation.z = Math.PI / 2;
    winGroup.add(winFrame);
    const winPane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.075, 24),
      new THREE.MeshStandardMaterial({
        map: makeInteriorWindowTexture(),
        emissive: 0xbdd6fb,
        emissiveIntensity: 0.25,
        roughness: 0.2
      })
    );
    winPane.rotation.z = Math.PI / 2;
    winGroup.add(winPane);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.72, 0.045), snowMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.72), snowMat);
    winGroup.add(crossV, crossH);
    winGroup.position.set(-half + wallThickness + 0.01, floorY + 1.56, 0.15);
    dioramaRoot.add(winGroup);

    // Trần hộp (mái)
    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(boxSize + 0.12, 0.12, boxSize + 0.12),
      blueFrameMat
    );
    roofMesh.position.set(0, roofY + 0.02, 0);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    dioramaRoot.add(roofMesh);

    // 4 cột góc xanh
    const postGeo = new THREE.BoxGeometry(0.11, wallH + 0.08, 0.11);
    const corners = [
      [-half, -half],
      [half, -half],
      [-half, half],
      [half, half]
    ];
    corners.forEach(([cx, cz]) => {
      const post = new THREE.Mesh(postGeo, blueFrameMat);
      post.position.set(cx, floorY + wallH / 2, cz);
      post.castShadow = true;
      dioramaRoot.add(post);
    });

    // Thanh ngang dưới & trên mặt kính
    const railHGeo = new THREE.BoxGeometry(boxSize + 0.08, 0.09, 0.09);
    const railDGeo = new THREE.BoxGeometry(0.09, 0.09, boxSize + 0.08);
    [floorY + 0.01, roofY].forEach((ry) => {
      const rF = new THREE.Mesh(railHGeo, blueFrameMat);
      rF.position.set(0, ry, half);
      dioramaRoot.add(rF);
      const rR = new THREE.Mesh(railDGeo, blueFrameMat);
      rR.position.set(half, ry, 0);
      dioramaRoot.add(rR);
    });

    // 2 tấm kính trong suốt có hoa văn bông tuyết & chữ "merry christmas"
    const glassFrontMat = new THREE.MeshStandardMaterial({
      map: makeGlassDecalTexture(false),
      transparent: true,
      opacity: 0.92,
      roughness: 0.12,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(boxSize - 0.08, wallH - 0.08), glassFrontMat);
    glassFront.position.set(0, floorY + wallH / 2, half + 0.01);
    dioramaRoot.add(glassFront);

    const glassRightMat = new THREE.MeshStandardMaterial({
      map: makeGlassDecalTexture(true),
      transparent: true,
      opacity: 0.96,
      roughness: 0.12,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const glassRight = new THREE.Mesh(new THREE.PlaneGeometry(boxSize - 0.08, wallH - 0.08), glassRightMat);
    glassRight.rotation.y = Math.PI / 2;
    glassRight.position.set(half + 0.01, floorY + wallH / 2, 0);
    dioramaRoot.add(glassRight);

    // Tuyết phủ trên mái hộp
    [
      [-0.85, -0.78, 0.56, 0.42],
      [0.25, -0.92, 0.62, 0.38],
      [0.98, -0.35, 0.48, 0.52],
      [-0.95, 0.85, 0.52, 0.42],
      [-0.1, 1.05, 0.58, 0.34],
      [0.52, 1.12, 0.44, 0.28]
    ].forEach(([x, z, rx, rz]) => addSnowPatch(dioramaRoot, x, roofY + 0.08, z, rx, rz, 0.065));

    // -----------------------------
    // C. Dây đèn LED Giáng sinh đủ màu
    // -----------------------------
    const bulbColors = [0xff2f4f, 0x20e06a, 0xffe042, 0x45e6ff];
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x264366 });

    function addFairyString(points) {
      const curve = new THREE.CatmullRomCurve3(points);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.014, 6, false), wireMat);
      dioramaRoot.add(wire);

      const count = 9;
      for (let i = 1; i < count; i++) {
        const t = i / count;
        const pos = curve.getPoint(t);
        const col = bulbColors[i % bulbColors.length];
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 1.4,
          roughness: 0.2
        });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), mat);
        bulb.position.copy(pos);
        bulb.position.y -= 0.03;
        dioramaRoot.add(bulb);
        bulbMeshes.push({ mesh: bulb, phase: i * 0.9 + Math.random() * 1.5, baseColor: col });
      }
    }

    // Dây trên mặt trước
    addFairyString([
      new THREE.Vector3(-half, roofY - 0.04, half + 0.07),
      new THREE.Vector3(-0.65, roofY - 0.22, half + 0.08),
      new THREE.Vector3(0.45, roofY - 0.14, half + 0.08),
      new THREE.Vector3(half, roofY - 0.04, half + 0.07)
    ]);
    // Dây trên mặt phải
    addFairyString([
      new THREE.Vector3(half + 0.07, roofY - 0.04, half),
      new THREE.Vector3(half + 0.08, roofY - 0.2, 0.55),
      new THREE.Vector3(half + 0.08, roofY - 0.16, -0.55),
      new THREE.Vector3(half + 0.07, roofY - 0.04, -half)
    ]);
    // Dây dọc cột trái trước
    addFairyString([
      new THREE.Vector3(-half - 0.05, roofY - 0.08, half + 0.06),
      new THREE.Vector3(-half - 0.07, roofY - 0.9, half + 0.06),
      new THREE.Vector3(-half - 0.06, roofY - 1.7, half + 0.06),
      new THREE.Vector3(-half - 0.04, floorY + 0.12, half + 0.06)
    ]);
    // Dây dọc cột trước phải
    addFairyString([
      new THREE.Vector3(half + 0.06, roofY - 0.08, half + 0.05),
      new THREE.Vector3(half + 0.07, roofY - 0.92, half + 0.05),
      new THREE.Vector3(half + 0.06, roofY - 1.75, half + 0.05),
      new THREE.Vector3(half + 0.04, floorY + 0.12, half + 0.05)
    ]);

    // -----------------------------
    // D. Nơ ruy-băng vàng lớn trên mái hộp
    // -----------------------------
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xffd52e,
      roughness: 0.26,
      metalness: 0.15
    });
    const bowGroup = new THREE.Group();
    bowGroup.position.set(-0.32, roofY + 0.09, -0.08);
    bowGroup.rotation.y = 0.42;

    // 2 dải băng ruy-băng vàng dán ngang dọc trên mái hộp
    const bandA = new THREE.Mesh(new THREE.BoxGeometry(boxSize + 0.16, 0.04, 0.34), ribbonMat);
    bandA.position.set(0, roofY + 0.09, -0.08);
    dioramaRoot.add(bandA);
    const bandB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, boxSize + 0.16), ribbonMat);
    bandB.position.set(-0.32, roofY + 0.09, 0);
    dioramaRoot.add(bandB);

    // Nút giữa nơ
    const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.28, 20), ribbonMat);
    knot.rotation.z = Math.PI / 2;
    knot.position.y = 0.2;
    knot.castShadow = true;
    bowGroup.add(knot);

    // 2 vòng cánh nơ lớn uốn cong mềm
    const loopLeftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.18, 0),
      new THREE.Vector3(-0.62, 0.62, 0.1),
      new THREE.Vector3(-1.05, 0.36, 0.04),
      new THREE.Vector3(-0.78, 0.04, -0.06),
      new THREE.Vector3(-0.08, 0.12, 0)
    ]);
    const loopLeft = new THREE.Mesh(new THREE.TubeGeometry(loopLeftCurve, 32, 0.09, 12, false), ribbonMat);
    loopLeft.scale.set(1, 1, 1.5);
    loopLeft.castShadow = true;
    bowGroup.add(loopLeft);

    const loopRightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.18, 0),
      new THREE.Vector3(0.62, 0.62, -0.08),
      new THREE.Vector3(1.05, 0.36, -0.04),
      new THREE.Vector3(0.78, 0.04, 0.08),
      new THREE.Vector3(0.08, 0.12, 0)
    ]);
    const loopRight = new THREE.Mesh(new THREE.TubeGeometry(loopRightCurve, 32, 0.09, 12, false), ribbonMat);
    loopRight.scale.set(1, 1, 1.5);
    loopRight.castShadow = true;
    bowGroup.add(loopRight);

    dioramaRoot.add(bowGroup);

    // -----------------------------
    // E. Cây thông nhỏ xinh trên mái hộp
    // -----------------------------
    const treeGroup = new THREE.Group();
    treeGroup.position.set(0.84, roofY + 0.08, 0.56);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.38, 16),
      new THREE.MeshStandardMaterial({ color: 0x4d2a16, roughness: 0.9 })
    );
    trunk.position.y = 0.19;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x155d21, roughness: 0.72 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x1c722a, roughness: 0.68 });
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.62, 16), pineMat1);
    cone1.position.y = 0.54;
    cone1.castShadow = true;
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 16), pineMat2);
    cone2.position.y = 0.84;
    cone2.castShadow = true;
    treeGroup.add(cone1, cone2);

    // Ngôi sao tuyết nhỏ trên đỉnh thông
    const starTop = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshStandardMaterial({ color: 0xfff8d6, emissive: 0xffe48a, emissiveIntensity: 0.7 })
    );
    starTop.position.y = 1.14;
    treeGroup.add(starTop);

    dioramaRoot.add(treeGroup);

    // -----------------------------
    // F. Hai đám mây trắng 3D lơ lửng phía trên
    // -----------------------------
    function makeCartoonCloud(scale) {
      const g = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.65,
        metalness: 0.0
      });
      const puffs = [
        [0, 0, 0, 0.52, 0.34, 0.36],
        [-0.36, -0.05, 0.02, 0.36, 0.27, 0.3],
        [0.36, -0.04, -0.02, 0.34, 0.26, 0.3],
        [0.12, 0.14, 0.02, 0.32, 0.25, 0.28]
      ];
      puffs.forEach(([x, y, z, sx, sy, sz]) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), cloudMat);
        m.scale.set(sx, sy, sz);
        m.position.set(x, y, z);
        g.add(m);
      });
      g.scale.setScalar(scale);
      return g;
    }

    const cloudLeft = makeCartoonCloud(1.0);
    cloudLeft.position.set(-0.98, roofY + 1.48, 0.05);
    dioramaRoot.add(cloudLeft);

    const cloudRight = makeCartoonCloud(0.86);
    cloudRight.position.set(0.95, roofY + 1.98, 0.25);
    dioramaRoot.add(cloudRight);

    // 2 hạt mây nhỏ bay từ cây thông lên đám mây phải (giống video!)
    const miniPuff1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), snowMat);
    miniPuff1.position.set(0.92, roofY + 1.38, 0.38);
    const miniPuff2 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), snowMat);
    miniPuff2.position.set(0.88, roofY + 1.24, 0.44);
    dioramaRoot.add(miniPuff1, miniPuff2);

    cloudGroups = [
      { mesh: cloudLeft, baseY: cloudLeft.position.y, baseX: cloudLeft.position.x, speed: 0.9, phase: 0 },
      { mesh: cloudRight, baseY: cloudRight.position.y, baseX: cloudRight.position.x, speed: 0.72, phase: 2.1 }
    ];

    // -----------------------------
    // G. Nội thất phòng Giáng sinh ấm cúng
    // -----------------------------
    // 1. Thảm tròn đỏ viền vàng giữa phòng
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.025, 48),
      new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.92 })
    );
    rug.position.set(0.08, floorY + 0.055, 0.02);
    rug.receiveShadow = true;
    dioramaRoot.add(rug);

    // 2. Lò sưởi gạch đỏ sát tường sau (-Z)
    const fpGroup = new THREE.Group();
    fpGroup.position.set(0.32, floorY + 0.04, -half + wallThickness + 0.34);

    const brickMat = new THREE.MeshStandardMaterial({ map: makeBrickTexture(), roughness: 0.85 });
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.38, 0.56), brickMat);
    chimney.position.y = 1.19;
    chimney.castShadow = true;
    chimney.receiveShadow = true;
    fpGroup.add(chimney);

    const fpBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.96, 0.64), brickMat);
    fpBody.position.y = 0.48;
    fpBody.castShadow = true;
    fpBody.receiveShadow = true;
    fpGroup.add(fpBody);

    // Mặt kệ gỗ lò sưởi
    const mantle = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.09, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x7a4b2a, roughness: 0.65 })
    );
    mantle.position.y = 0.98;
    mantle.castShadow = true;
    fpGroup.add(mantle);

    // Hốc lửa tối bên trong
    const firebox = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.56, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1e1310, roughness: 1 })
    );
    firebox.position.set(0, 0.32, 0.24);
    fpGroup.add(firebox);

    // Ngọn lửa 3D bập bùng
    const flameColors = [0xff5500, 0xffaa00, 0xfff088];
    const flameSizes = [
      [0.22, 0.42, 0.32, 0.28],
      [0.15, 0.34, 0.3, 0.33],
      [0.09, 0.24, 0.27, 0.35]
    ];
    flameSizes.forEach(([r, h, y, z], idx) => {
      const f = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 10),
        new THREE.MeshBasicMaterial({ color: flameColors[idx] })
      );
      f.position.set(idx === 1 ? 0.08 : idx === 2 ? -0.05 : 0, y, z);
      fpGroup.add(f);
      flames.push({ mesh: f, baseScaleY: 1, phase: idx * 1.4 });
    });

    // Ánh lửa ấm tỏa vào phòng
    fireLight = new THREE.PointLight(0xff8a3c, 1.3, 4.8);
    fireLight.position.set(0, 0.55, 0.75);
    fpGroup.add(fireLight);

    // 4 chiếc tất Giáng sinh đầy màu sắc treo trước lò sưởi
    const stockingColors = [0xd92626, 0xf2c21a, 0x209944, 0x2c72d9];
    stockingColors.forEach((col, i) => {
      const st = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 });
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.06), sMat);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.06), sMat);
      foot.position.set(0.04, -0.11, 0);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.07), snowMat);
      cuff.position.y = 0.12;
      st.add(leg, foot, cuff);
      st.position.set(-0.48 + i * 0.32, 0.76, 0.36);
      st.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
      fpGroup.add(st);
    });

    // 2 cây nến trắng nhỏ trên kệ lò sưởi
    [-0.5, 0.48].forEach((cx) => {
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12), snowMat);
      candle.position.set(cx, 1.11, 0.14);
      const wick = new THREE.Mesh(
        new THREE.ConeGeometry(0.025, 0.07, 8),
        new THREE.MeshBasicMaterial({ color: 0xffc83b })
      );
      wick.position.set(cx, 1.23, 0.14);
      fpGroup.add(candle, wick);
    });

    dioramaRoot.add(fpGroup);

    // 3. Ghế bành màu nâu ấm bên trái
    const chairGroup = new THREE.Group();
    const chairMat = new THREE.MeshStandardMaterial({ color: 0xb67442, roughness: 0.62 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.74), chairMat);
    seat.position.y = 0.24;
    seat.castShadow = true;
    seat.receiveShadow = true;
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.94, 0.74), chairMat);
    backrest.position.set(-0.29, 0.56, 0);
    backrest.rotation.z = 0.08;
    backrest.castShadow = true;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 0.16), chairMat);
    armL.position.set(0.02, 0.38, -0.34);
    armL.castShadow = true;
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 0.16), chairMat);
    armR.position.set(0.02, 0.38, 0.34);
    armR.castShadow = true;
    const legGeo = new THREE.BoxGeometry(0.11, 0.16, 0.11);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x6c3e20, roughness: 0.7 });
    [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(legGeo, legMat);
      l.position.set(lx, 0.08, lz);
      chairGroup.add(l);
    });
    chairGroup.add(seat, backrest, armL, armR);
    chairGroup.position.set(-0.88, floorY + 0.04, 0.26);
    chairGroup.rotation.y = 0.42;
    dioramaRoot.add(chairGroup);

    // 4. Hộp quà vàng họa tiết (phía sau ghế)
    const yellowGift = new THREE.Group();
    const yBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.52, 0.56),
      new THREE.MeshStandardMaterial({ map: makeYellowGiftTexture(), roughness: 0.45 })
    );
    yBox.position.y = 0.26;
    yBox.castShadow = true;
    yellowGift.add(yBox);
    const yBow = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 18), new THREE.MeshStandardMaterial({ color: 0xffd52e }));
    yBow.position.y = 0.55;
    yellowGift.add(yBow);
    yellowGift.position.set(-0.68, floorY + 0.04, -0.78);
    yellowGift.rotation.y = 0.28;
    yellowGift.userData = { isGift: true, baseY: yellowGift.position.y, wiggle: 0 };
    dioramaRoot.add(yellowGift);
    giftBoxes.push(yellowGift);

    // 5. Hộp quà đỏ lớn thắt nơ vàng (bên phải)
    const redGift = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: 0xd91919, roughness: 0.38 });
    const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.72), redMat);
    rBox.position.y = 0.31;
    rBox.castShadow = true;
    redGift.add(rBox);
    const rLid = new THREE.Mesh(new THREE.BoxGeometry(0.81, 0.14, 0.77), redMat);
    rLid.position.y = 0.58;
    rLid.castShadow = true;
    redGift.add(rLid);
    const rStrip1 = new THREE.Mesh(new THREE.BoxGeometry(0.83, 0.68, 0.14), ribbonMat);
    rStrip1.position.y = 0.33;
    const rStrip2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.79), ribbonMat);
    rStrip2.position.y = 0.33;
    redGift.add(rStrip1, rStrip2);
    const rLoopL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 18), ribbonMat);
    rLoopL.position.set(-0.09, 0.72, 0);
    rLoopL.rotation.y = Math.PI / 6;
    const rLoopR = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 18), ribbonMat);
    rLoopR.position.set(0.09, 0.72, 0);
    rLoopR.rotation.y = -Math.PI / 6;
    redGift.add(rLoopL, rLoopR);
    redGift.position.set(0.92, floorY + 0.04, 0.18);
    redGift.rotation.y = -0.22;
    redGift.userData = { isGift: true, baseY: redGift.position.y, wiggle: 0 };
    dioramaRoot.add(redGift);
    giftBoxes.push(redGift);

    // 6. Kẹo gậy Giáng sinh sọc đỏ-trắng-xanh (bên ngoài góc phải hộp)
    const caneCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 1.32, 0),
      new THREE.Vector3(-0.05, 1.56, 0),
      new THREE.Vector3(-0.24, 1.62, 0),
      new THREE.Vector3(-0.38, 1.46, 0),
      new THREE.Vector3(-0.38, 1.32, 0)
    ]);
    const caneMesh = new THREE.Mesh(
      new THREE.TubeGeometry(caneCurve, 44, 0.095, 14, false),
      new THREE.MeshStandardMaterial({ map: makeCandyCaneTexture(), roughness: 0.25, metalness: 0.05 })
    );
    caneMesh.position.set(2.18, 0.18, 1.38);
    caneMesh.rotation.y = 0.45;
    caneMesh.rotation.z = -0.08;
    caneMesh.castShadow = true;
    dioramaRoot.add(caneMesh);

    // 7. Chú gấu bông xám-nâu đội mũ ông già Noel (NHÂN VẬT CHÍNH!)
    bearGroup = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xb7a79c, roughness: 0.82 });
    const innerFurMat = new THREE.MeshStandardMaterial({ color: 0xdccfc6, roughness: 0.88 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d1414, roughness: 0.22 });
    const santaRedMat = new THREE.MeshStandardMaterial({ color: 0xe3242b, roughness: 0.58 });

    // Thân tròn mũm mĩm
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 20), furMat);
    belly.scale.set(1.0, 1.08, 0.92);
    belly.position.y = 0.4;
    belly.castShadow = true;
    bearGroup.add(belly);

    const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), innerFurMat);
    bellyPatch.scale.set(1, 1.05, 0.45);
    bellyPatch.position.set(0, 0.37, 0.28);
    bearGroup.add(bellyPatch);

    // Hai chân ngồi duỗi ra trước
    [-0.24, 0.24].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 16), furMat);
      leg.scale.set(0.95, 0.85, 1.38);
      leg.position.set(lx, 0.14, 0.3);
      leg.castShadow = true;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), innerFurMat);
      paw.scale.set(0.9, 0.9, 0.3);
      paw.position.set(lx, 0.14, 0.51);
      bearGroup.add(leg, paw);
    });

    // Hai tay mũm mĩm
    [-0.36, 0.36].forEach((ax, idx) => {
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), furMat);
      arm.scale.set(0.85, 1.45, 0.85);
      arm.position.set(ax, 0.48, 0.12);
      arm.rotation.z = idx === 0 ? 0.52 : -0.52;
      arm.rotation.x = -0.35;
      arm.castShadow = true;
      bearGroup.add(arm);
    });

    // Đầu gấu tròn dễ thương
    const head = new THREE.Group();
    head.position.set(0, 0.96, 0.04);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.35, 28, 24), furMat);
    skull.scale.set(1.06, 0.96, 0.98);
    skull.castShadow = true;
    head.add(skull);

    // Tai gấu
    [-0.28, 0.28].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), furMat);
      ear.position.set(ex, 0.26, -0.02);
      const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), innerFurMat);
      earIn.scale.set(1, 1, 0.4);
      earIn.position.set(ex, 0.26, 0.07);
      head.add(ear, earIn);
    });

    // Mõm tròn + mũi đen
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), innerFurMat);
    snout.scale.set(1.18, 0.88, 0.72);
    snout.position.set(0, -0.06, 0.28);
    head.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), darkMat);
    nose.scale.set(1.25, 0.85, 0.85);
    nose.position.set(0, -0.015, 0.37);
    head.add(nose);

    // Mắt hạt cườm đen long lanh + má hồng nhẹ
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf08c8c, transparent: true, opacity: 0.42 });
    [-0.14, 0.14].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), darkMat);
      eye.position.set(ex, 0.07, 0.31);
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      spark.position.set(ex + 0.012, 0.084, 0.344);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), blushMat);
      blush.scale.set(1.2, 0.65, 0.3);
      blush.position.set(ex * 1.45, -0.02, 0.29);
      head.add(eye, spark, blush);
    });

    // Mũ ông già Noel đỏ lệch duyên dáng + viền bông trắng + cục pom-pom
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.04, 0.27, 0.0);
    hatGroup.rotation.z = -0.22;
    hatGroup.rotation.x = -0.08;

    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.068, 12, 24), snowMat);
    brim.rotation.x = Math.PI / 2;
    hatGroup.add(brim);

    const hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(0.06, 0.26, -0.02),
      new THREE.Vector3(0.22, 0.38, -0.04),
      new THREE.Vector3(0.36, 0.26, -0.02)
    ]);
    const hatCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.23, 0.5, 20),
      santaRedMat
    );
    hatCone.position.set(0.05, 0.24, -0.01);
    hatCone.rotation.z = -0.34;
    hatCone.castShadow = true;
    hatGroup.add(hatCone);

    const tipTail = new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 14, 0.065, 10, false), santaRedMat);
    hatGroup.add(tipTail);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), snowMat);
    pom.position.set(0.37, 0.24, -0.02);
    hatGroup.add(pom);

    head.add(hatGroup);
    bearGroup.add(head);

    // Điểm neo bong bóng thoại ngay trên mũ chú gấu
    bearAnchor = new THREE.Object3D();
    bearAnchor.position.set(0.08, 1.88, 0.06);
    bearGroup.add(bearAnchor);

    bearGroup.position.set(0.02, floorY + 0.04, 0.52);
    bearGroup.rotation.y = 0.42;
    bearGroup.userData = { isBear: true };
    dioramaRoot.add(bearGroup);

    // -----------------------------
    // H. Tương tác kéo xoay, cuộn zoom & chạm gấu bông/quà
    // -----------------------------
    const dom = renderer.domElement;

    dom.addEventListener("pointerdown", (e) => {
      isDragging = true;
      pointerDownX = lastPointerX = e.clientX;
      pointerDownY = lastPointerY = e.clientY;
      dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      targetYaw -= dx * 0.0068;
      targetPitch = Math.max(-0.22, Math.min(0.42, targetPitch + dy * 0.0045));

      if (!hasInteracted && (Math.abs(e.clientX - pointerDownX) > 8 || Math.abs(e.clientY - pointerDownY) > 8)) {
        hasInteracted = true;
        if (hintPillEl) hintPillEl.classList.add("faded");
      }
    });

    function onPointerEnd(e) {
      if (!isDragging) return;
      isDragging = false;
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved < 7 && isDioramaActive) {
        handleSceneTap(e.clientX, e.clientY);
      }
    }

    dom.addEventListener("pointerup", onPointerEnd);
    dom.addEventListener("pointercancel", onPointerEnd);

    dom.addEventListener(
      "wheel",
      (e) => {
        if (!isDioramaActive) return;
        e.preventDefault();
        targetZoom = Math.max(0.76, Math.min(1.28, targetZoom + e.deltaY * 0.0007));
      },
      { passive: false }
    );

    window.addEventListener("resize", () => {
      if (!renderer || !camera) return;
      const nw = sceneContainer.clientWidth || window.innerWidth;
      const nh = sceneContainer.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    // Hiển thị bong bóng thoại ngay lập tức
    if (speechBubbleTextEl) speechBubbleTextEl.textContent = bearMessages[0];
    if (speechBubbleEl) speechBubbleEl.classList.add("visible");
    startBearMessageLoop();

    return true;
  }

  function handleSceneTap(clientX, clientY) {
    if (!raycaster || !camera) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerVec, camera);

    if (bearGroup) {
      const hits = raycaster.intersectObject(bearGroup, true);
      if (hits.length > 0) {
        triggerBearCheer(clientX, clientY);
        return;
      }
    }

    for (let i = 0; i < giftBoxes.length; i++) {
      const hits = raycaster.intersectObject(giftBoxes[i], true);
      if (hits.length > 0) {
        giftBoxes[i].userData.wiggle = 1.0;
        burstHearts(clientX, clientY, dioramaHeartsLayer, 5);
        return;
      }
    }
  }

  // -----------------------------
  // 7. Vòng lặp render 3D mượt mà
  // -----------------------------
  const clock = new THREE.Clock();
  const tempVec = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (!renderer || !scene || !camera) return;

    const t = clock.getElapsedTime();

    // Lắc nhẹ tự động khi người dùng chưa kéo
    const idleOffset = isDragging ? 0 : Math.sin(t * 0.42) * 0.14;
    currentYaw += (targetYaw + idleOffset - currentYaw) * 0.065;
    currentPitch += (targetPitch - currentPitch) * 0.065;
    currentZoom += (targetZoom - currentZoom) * 0.08;

    // Điều chỉnh khoảng cách camera hợp lý cho cả điện thoại dọc & PC ngang
    const aspect = camera.aspect;
    const portraitBoost = aspect < 0.85 ? (0.85 - aspect) * 6.2 : 0;
    const dist = (baseCamDistance + portraitBoost) * currentZoom;

    camera.position.x = Math.sin(currentYaw) * dist;
    camera.position.z = Math.cos(currentYaw) * dist;
    camera.position.y = baseCamHeight + currentPitch * 3.8 + Math.sin(t * 0.5) * 0.08;
    camera.lookAt(0, lookTargetY, 0);

    // Đám mây lơ lửng nhẹ
    cloudGroups.forEach((c) => {
      c.mesh.position.y = c.baseY + Math.sin(t * c.speed + c.phase) * 0.12;
      c.mesh.position.x = c.baseX + Math.cos(t * c.speed * 0.6 + c.phase) * 0.08;
    });

    // Đèn fairy lights nhấp nháy ấm áp
    bulbMeshes.forEach((b) => {
      const pulse = 0.8 + 0.85 * (0.5 + 0.5 * Math.sin(t * 3.2 + b.phase));
      b.mesh.material.emissiveIntensity = pulse;
    });

    // Lửa lò sưởi bập bùng
    flames.forEach((f) => {
      const s = 0.85 + Math.sin(t * 11 + f.phase) * 0.18 + Math.cos(t * 17 + f.phase) * 0.1;
      f.mesh.scale.set(1, s, 1);
    });
    if (fireLight) {
      fireLight.intensity = 1.15 + Math.sin(t * 9.5) * 0.25 + Math.cos(t * 14.2) * 0.12;
    }

    // Chú gấu bông thở nhẹ & nảy vui khi chạm
    if (bearGroup) {
      if (bearBounce > 0.001) {
        bearBounce *= 0.88;
      } else {
        bearBounce = 0;
      }
      const bounceY = Math.abs(Math.sin(bearBounce * Math.PI * 2.5)) * bearBounce * 0.26;
      bearGroup.position.y = 0.24 + bounceY;
      bearGroup.rotation.z = Math.sin(t * 1.4) * 0.03;
      bearGroup.scale.set(1 + Math.sin(t * 2.1) * 0.012, 1 - Math.sin(t * 2.1) * 0.012 + bearBounce * 0.08, 1);

      // Cập nhật vị trí bong bóng thoại bám theo đỉnh mũ chú gấu
      if (bearAnchor && speechBubbleEl && isDioramaActive) {
        bearAnchor.getWorldPosition(tempVec);
        tempVec.project(camera);
        if (tempVec.z < 1) {
          const sx = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;
          speechBubbleEl.style.left = `${sx}px`;
          speechBubbleEl.style.top = `${sy}px`;
        }
      }
    }

    // Hộp quà rung nhẹ khi bấm
    giftBoxes.forEach((gb) => {
      if (gb.userData.wiggle > 0.005) {
        gb.userData.wiggle *= 0.88;
        const wv = gb.userData.wiggle;
        gb.position.y = gb.userData.baseY + Math.abs(Math.sin(wv * 10)) * wv * 0.16;
        gb.rotation.z = Math.sin(wv * 18) * wv * 0.15;
      } else {
        gb.position.y = gb.userData.baseY;
        gb.rotation.z = 0;
      }
    });

    renderer.render(scene, camera);
  }

  // -----------------------------
  // 8. Scene 2: Modal Lá Thư + Gõ chữ + Mưa ảnh Polaroid
  // -----------------------------
  const dioramaSceneEl = document.getElementById("diorama-scene");
  const openLetterBtn = document.getElementById("open-letter-btn");
  const closeLetterBtn = document.getElementById("close-letter-btn");
  const letterOverlay = document.getElementById("letter-overlay");
  const letterBodyEl = document.getElementById("letter-body");
  const polaroidLayer = document.getElementById("polaroid-layer");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const heartsBurstLayer = document.getElementById("hearts-burst-layer");

  let typingTimer = null;
  let polaroidTimer = null;
  let isLetterOpen = false;
  let polaroidIdx = 0;

  function buildLetterText() {
    if (Array.isArray(CFG.letterParagraphs) && CFG.letterParagraphs.length > 0) {
      return CFG.letterParagraphs.join("\n");
    }
    return "Thân gửi em,\nChúc em một mùa Giáng sinh an lành và hạnh phúc! 💗";
  }

  function clearTyping() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
  }

  function startTypewriter() {
    clearTyping();
    if (!letterBodyEl) return;

    const fullText = buildLetterText();
    const chars = Array.from(fullText); // Giữ nguyên emoji UTF-16!
    const speed = CFG.typingSpeedMs || 42;
    let i = 0;

    letterBodyEl.textContent = "";
    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    const textNode = document.createTextNode("");
    letterBodyEl.appendChild(textNode);
    letterBodyEl.appendChild(cursor);

    function typeNext() {
      if (!isLetterOpen) return;
      if (i < chars.length) {
        const ch = chars[i];
        textNode.nodeValue += ch;
        i++;
        let delay = speed;
        if (ch === "," || ch === ";") delay = speed * 3.8;
        else if (ch === "." || ch === "!" || ch === "?") delay = speed * 6.2;
        else if (ch === "\n") delay = speed * 7.5;
        typingTimer = setTimeout(typeNext, delay);
      } else {
        // Gõ xong thư -> bắt đầu mưa ảnh Polaroid!
        startPolaroidRain();
      }
    }

    typingTimer = setTimeout(typeNext, 420);
  }

  function spawnPolaroid(forcedLeftPct) {
    if (!polaroidLayer || !isLetterOpen) return;
    const list = Array.isArray(CFG.polaroids) ? CFG.polaroids : [];
    if (list.length === 0) return;

    const item = list[polaroidIdx % list.length];
    polaroidIdx++;

    const card = document.createElement("div");
    card.className = "polaroid";

    // Phân bố đẹp quanh viền trái/phải và rải nhẹ khắp màn hình
    let leftPct;
    if (typeof forcedLeftPct === "number") {
      leftPct = forcedLeftPct;
    } else if (Math.random() < 0.72) {
      leftPct = Math.random() < 0.5 ? 4 + Math.random() * 24 : 72 + Math.random() * 20;
    } else {
      leftPct = 22 + Math.random() * 54;
    }

    const duration = 7.5 + Math.random() * 4.2;
    const rotStart = (Math.random() - 0.5) * 30;
    const rotEnd = rotStart + (Math.random() - 0.5) * 32;
    const driftX = (Math.random() - 0.5) * 70;

    card.style.left = `${Math.max(2, Math.min(86, leftPct))}%`;
    card.style.setProperty("--fall-duration", `${duration}s`);
    card.style.setProperty("--rot-start", `${rotStart}deg`);
    card.style.setProperty("--rot-end", `${rotEnd}deg`);
    card.style.setProperty("--drift-x", `${driftX}px`);

    const tape = document.createElement("div");
    tape.className = "polaroid-tape";
    tape.style.background = item.tapeColor || "#f03e3e";
    tape.style.setProperty("--tape-rot", `${(Math.random() - 0.5) * 14}deg`);

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.caption || "Kỷ niệm Giáng sinh";
    img.loading = "eager";

    card.appendChild(tape);
    card.appendChild(img);

    if (item.caption) {
      const cap = document.createElement("div");
      cap.className = "polaroid-caption";
      cap.textContent = item.caption;
      card.appendChild(cap);
    }

    polaroidLayer.appendChild(card);
    setTimeout(() => card.remove(), duration * 1000 + 300);
  }

  function startPolaroidRain() {
    stopPolaroidRain();
    // Thả ngay 3 tấm đầu tiên so le cho rực rỡ
    spawnPolaroid(8 + Math.random() * 14);
    setTimeout(() => spawnPolaroid(74 + Math.random() * 12), 450);
    setTimeout(() => spawnPolaroid(28 + Math.random() * 16), 950);

    polaroidTimer = setInterval(() => {
      if (isLetterOpen) spawnPolaroid();
    }, 1550);
  }

  function stopPolaroidRain() {
    if (polaroidTimer) {
      clearInterval(polaroidTimer);
      polaroidTimer = null;
    }
  }

  function openLetter() {
    if (isLetterOpen) return;
    isLetterOpen = true;
    isDioramaActive = false;

    if (speechBubbleEl) speechBubbleEl.classList.remove("visible");
    if (dioramaSceneEl) dioramaSceneEl.classList.add("blurred");
    if (letterOverlay) {
      letterOverlay.classList.add("open");
      letterOverlay.setAttribute("aria-hidden", "false");
    }

    modalSnow.start();
    startTypewriter();

    if (CFG.enableMusic !== false && !userMutedMusic && !musicBox.isPlaying) {
      musicBox.start();
      syncMusicUI();
    }
  }

  function closeLetter() {
    if (!isLetterOpen) return;
    isLetterOpen = false;
    isDioramaActive = true;

    clearTyping();
    stopPolaroidRain();

    if (letterOverlay) {
      letterOverlay.classList.remove("open");
      letterOverlay.setAttribute("aria-hidden", "true");
    }
    if (dioramaSceneEl) dioramaSceneEl.classList.remove("blurred");
    if (speechBubbleEl) speechBubbleEl.classList.add("visible");

    setTimeout(() => {
      if (!isLetterOpen) {
        modalSnow.stop();
        if (polaroidLayer) polaroidLayer.innerHTML = "";
      }
    }, 460);
  }

  if (openLetterBtn) openLetterBtn.addEventListener("click", openLetter);
  if (closeLetterBtn) closeLetterBtn.addEventListener("click", closeLetter);

  if (letterOverlay) {
    letterOverlay.addEventListener("click", (e) => {
      if (e.target === letterOverlay) closeLetter();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isLetterOpen) closeLetter();
  });

  if (waxSealBtn) {
    waxSealBtn.addEventListener("click", () => {
      const rect = waxSealBtn.getBoundingClientRect();
      burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, heartsBurstLayer, 14);
      spawnPolaroid(6 + Math.random() * 20);
      setTimeout(() => spawnPolaroid(72 + Math.random() * 18), 220);
    });
  }

  // -----------------------------
  // 9. Khởi chạy
  // -----------------------------
  if (buildScene()) {
    animate();
  }
})();
