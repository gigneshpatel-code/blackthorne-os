/**
 * BLACKTHORNE OS — Module 05: Surveillance CCTV Grid & Live Audio Intercept Deck
 * Procedural 4-cam London feeds with moving targets, tracking boxes, FLIR/Amber optics, and interactive noise-filtered voice intercept.
 */

import { audio } from '../audio.js';
import { AUDIO_TRANSCRIPT_LINES } from '../data.js';

const CAM_META = [
  { name: 'VAUXHALL CROSS', targetTag: 'SUBJ-01 [94.2%]', xSpeed: 0.42, yBase: 0.68 },
  { name: 'CANARY WHARF B2', targetTag: 'SOKOLOV [97.8%]', xSpeed: -0.34, yBase: 0.64 },
  { name: 'HEATHROW CARGO T4', targetTag: 'CRATE-74455', xSpeed: 0.25, yBase: 0.72 },
  { name: 'WHITEHALL NORTH', targetTag: 'BADGE-WH0192', xSpeed: 0.28, yBase: 0.66 }
];

export class SurveillanceDeck {
  constructor(app) {
    this.app = app;
    this.gridEl = document.getElementById('cctv-grid');
    this.canvases = [0, 1, 2, 3].map((i) => document.getElementById(`cctv-canvas-${i}`));
    this.audioCanvas = document.getElementById('audio-wave-canvas');
    this.transcriptEl = document.getElementById('audio-transcript');
    this.filterSlider = document.getElementById('intercept-filter');
    this.btnPlay = document.getElementById('btn-intercept-play');
    this.btnGrid = document.getElementById('btn-cctv-grid');

    this.opticsMode = 'amber'; // 'amber', 'thermal', 'mono'
    this.focusedCam = null;
    this.audioLive = true;
    this.frameCount = 0;
    this.transcriptStep = 0;

    this.entities = CAM_META.map((m, i) => ({
      x: 70 + i * 55,
      dir: m.xSpeed >= 0 ? 1 : -1,
      speed: Math.abs(m.xSpeed)
    }));

    this.bindEvents();
    this.renderTranscript();
    this.startLoops();
  }

  bindEvents() {
    document.querySelectorAll('[data-optics]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.keyClick();
        this.opticsMode = btn.dataset.optics;
        document.querySelectorAll('[data-optics]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    this.hoverCam = null;
    this.hoverPt = null;

    document.querySelectorAll('.cctv-cell').forEach((cell) => {
      const idx = Number(cell.dataset.cam);
      const canvas = this.canvases[idx];

      cell.addEventListener('mousemove', (e) => {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        this.hoverCam = idx;
        this.hoverPt = {
          x: ((e.clientX - rect.left) / (rect.width || 1)) * canvas.width,
          y: ((e.clientY - rect.top) / (rect.height || 1)) * canvas.height
        };
      });

      cell.addEventListener('mouseleave', () => {
        if (this.hoverCam === idx) {
          this.hoverCam = null;
          this.hoverPt = null;
        }
      });

      cell.addEventListener('click', () => {
        audio.keyClick();
        if (this.focusedCam === idx) {
          this.focusedCam = null;
          this.gridEl.classList.remove('single-cam');
          document.querySelectorAll('.cctv-cell').forEach((c) => c.classList.remove('focused'));
        } else {
          this.focusedCam = idx;
          this.gridEl.classList.add('single-cam');
          document.querySelectorAll('.cctv-cell').forEach((c) => c.classList.remove('focused'));
          cell.classList.add('focused');
        }
      });
    });

    this.btnGrid.addEventListener('click', () => {
      audio.keyClick();
      this.focusedCam = null;
      this.gridEl.classList.remove('single-cam');
      document.querySelectorAll('.cctv-cell').forEach((c) => c.classList.remove('focused'));
    });

    this.btnPlay.addEventListener('click', () => {
      audio.keyClick();
      this.audioLive = !this.audioLive;
      this.btnPlay.classList.toggle('active', this.audioLive);
      this.btnPlay.textContent = this.audioLive ? '❚❚ LIVE' : '▶ PAUSED';
    });

    this.filterSlider.addEventListener('input', () => {
      this.renderTranscript();
    });
  }

  getPalette() {
    if (this.opticsMode === 'thermal') {
      return {
        bg: '#080a16',
        arch: 'rgba(84, 130, 198, 0.25)',
        line: 'rgba(110, 165, 220, 0.35)',
        subject: '#ff6a2b',
        subjectHot: '#fff1a8',
        box: '#ff5247',
        hud: '#ffbf4d'
      };
    }
    if (this.opticsMode === 'mono') {
      return {
        bg: '#0b0c0d',
        arch: 'rgba(210, 210, 210, 0.14)',
        line: 'rgba(210, 210, 210, 0.24)',
        subject: '#d8d8d8',
        subjectHot: '#ffffff',
        box: '#e5a435',
        hud: '#d9d4c7'
      };
    }
    return {
      bg: '#0b0a08',
      arch: 'rgba(229, 164, 53, 0.13)',
      line: 'rgba(229, 164, 53, 0.26)',
      subject: '#e5a435',
      subjectHot: '#ffe19c',
      box: '#f25950',
      hud: '#ffbf4d'
    };
  }

  renderCamera(idx, canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const pal = this.getPalette();
    const meta = CAM_META[idx];
    const ent = this.entities[idx];

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    // Perspective architectural lines (corridor / street / tarmac)
    const vx = w * (0.45 + idx * 0.04);
    const vy = h * 0.38;
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    const anchors = [[0, h], [w * 0.28, h], [w * 0.72, h], [w, h], [0, 0], [w, 0]];
    anchors.forEach(([ax, ay]) => {
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(ax, ay);
      ctx.stroke();
    });

    // Horizontal perspective depth lines
    for (let i = 1; i <= 5; i++) {
      const y = vy + ((h - vy) * (i * i)) / 25;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Structural pillars / buildings
    ctx.fillStyle = pal.arch;
    ctx.fillRect(14, 24, 38, h - 42);
    ctx.fillRect(w - 58, 28, 44, h - 48);

    // Move target silhouette smoothly
    ent.x += ent.dir * ent.speed;
    if (ent.x > w - 75 || ent.x < 65) ent.dir *= -1;
    const sy = h * meta.yBase;

    // Draw moving figure or crate/vehicle
    ctx.fillStyle = pal.subject;
    if (idx === 2) {
      // Cargo vehicle silhouette
      ctx.fillRect(ent.x - 24, sy - 18, 48, 22);
      ctx.fillStyle = pal.subjectHot;
      ctx.fillRect(ent.x + (ent.dir > 0 ? 18 : -22), sy - 14, 6, 12);
    } else {
      // Human operative silhouette with walking bob
      const bob = Math.sin(this.frameCount * 0.2 + idx) * 1.8;
      ctx.beginPath();
      ctx.arc(ent.x, sy - 24 + bob, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(ent.x - 6, sy - 18 + bob, 12, 20);
      ctx.fillStyle = pal.subjectHot;
      ctx.fillRect(ent.x - 3, sy - 15 + bob, 6, 9);
    }

    // Facial/Object Recognition Tracking Reticle
    const bx = ent.x - 20;
    const by = sy - 36;
    const bw = 40;
    const bh = 46;
    ctx.strokeStyle = pal.box;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.font = '600 8.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = pal.box;
    ctx.fillText(meta.targetTag, bx, by - 4);

    // Camera optical grain (lightweight deterministic bars)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let g = 0; g < 18; g++) {
      const gx = (Math.sin(this.frameCount * 1.7 + g * 19 + idx) * 0.5 + 0.5) * w;
      const gy = (Math.cos(this.frameCount * 2.3 + g * 31) * 0.5 + 0.5) * h;
      ctx.fillRect(gx, gy, 18, 1);
    }

    // Bottom optical telemetry bar
    const now = new Date();
    const tc = `${now.toISOString().slice(11, 19)}:${String(this.frameCount % 24).padStart(2, '0')}`;
    ctx.fillStyle = 'rgba(8, 9, 10, 0.72)';
    ctx.fillRect(0, h - 18, w, 18);
    ctx.fillStyle = pal.hud;
    ctx.font = '500 9px "IBM Plex Mono", monospace';
    ctx.fillText(`TC ${tc}  |  OPTICS: ${this.opticsMode.toUpperCase()}  |  LOCK: ACTIVE`, 8, h - 6);

    // Interactive 2.0x Optical Magnification Loupe following cursor
    if (this.hoverCam === idx && this.hoverPt) {
      const lx = Math.max(26, Math.min(w - 26, this.hoverPt.x));
      const ly = Math.max(26, Math.min(h - 26, this.hoverPt.y));
      const r = 34;
      const srcHalf = r / 2; // 2.0x optical magnification

      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = pal.bg;
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
      ctx.drawImage(
        canvas,
        lx - srcHalf, ly - srcHalf, srcHalf * 2, srcHalf * 2,
        lx - r, ly - r, r * 2, r * 2
      );

      // Subtle green/amber optical tint inside lens
      ctx.fillStyle = 'rgba(229, 164, 53, 0.06)';
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);

      // Precision lens crosshairs
      ctx.strokeStyle = 'rgba(255, 191, 77, 0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx - r, ly); ctx.lineTo(lx - 7, ly);
      ctx.moveTo(lx + 7, ly); ctx.lineTo(lx + r, ly);
      ctx.moveTo(lx, ly - r); ctx.lineTo(lx, ly - 7);
      ctx.moveTo(lx, ly + 7); ctx.lineTo(lx, ly + r);
      ctx.stroke();
      ctx.restore();

      // Outer lens bezel ring + rangefinder ticks
      ctx.save();
      ctx.strokeStyle = '#ffbf4d';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(242, 89, 80, 0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(lx, ly, r + 4, -0.5, 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(lx, ly, r + 4, Math.PI - 0.5, Math.PI + 0.5);
      ctx.stroke();

      // MAG 2.0x tag
      const tagX = lx + r + 6 > w - 58 ? lx - r - 56 : lx + r + 6;
      const tagY = Math.max(14, ly - 6);
      ctx.fillStyle = 'rgba(8, 10, 11, 0.88)';
      ctx.fillRect(tagX, tagY, 52, 13);
      ctx.strokeStyle = 'rgba(229, 164, 53, 0.7)';
      ctx.strokeRect(tagX, tagY, 52, 13);
      ctx.fillStyle = '#ffbf4d';
      ctx.font = '700 8px "IBM Plex Mono", monospace';
      ctx.fillText('MAG 2.0X', tagX + 5, tagY + 9.5);
      ctx.restore();
    }
  }

  renderAudioWave() {
    const ctx = this.audioCanvas.getContext('2d');
    const w = this.audioCanvas.width;
    const h = this.audioCanvas.height;
    const clarity = Number(this.filterSlider.value) / 100; // 0 = noisy, 1 = crisp

    ctx.fillStyle = '#090b0c';
    ctx.fillRect(0, 0, w, h);

    // Center axis
    ctx.strokeStyle = 'rgba(229, 164, 53, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Multi-bar frequency + voice envelope
    const bars = 68;
    const step = w / bars;
    for (let i = 0; i < bars; i++) {
      const t = this.audioLive ? this.frameCount * 0.14 : 4.2;
      const voice = Math.abs(Math.sin(i * 0.24 + t) * Math.cos(i * 0.09 - t * 0.7));
      const noise = (1 - clarity) * Math.random() * 0.65;
      const amp = Math.min(0.95, voice * 0.75 + noise);
      const barH = Math.max(3, amp * (h - 14));

      ctx.fillStyle = clarity > 0.55 ? '#e5a435' : '#cf433a';
      ctx.fillRect(i * step + 1, (h - barH) / 2, step - 2, barH);
    }
  }

  renderTranscript() {
    const clarity = Number(this.filterSlider.value);
    const isClean = clarity >= 55;
    const visibleCount = Math.min(AUDIO_TRANSCRIPT_LINES.length, Math.max(3, this.transcriptStep + 3));
    const slice = AUDIO_TRANSCRIPT_LINES.slice(0, visibleCount);

    this.transcriptEl.innerHTML = slice
      .map(
        (line) => `
        <div class="tr-line">
          <span class="dim">[${line.ts} Z]</span>
          <span class="tr-speaker">${line.speaker}:</span>
          <span>${isClean ? line.clean : line.noisy}</span>
        </div>`
      )
      .join('');
    this.transcriptEl.scrollTop = this.transcriptEl.scrollHeight;
  }

  startLoops() {
    const tick = () => {
      if (this.app.currentStage === 'desktop') {
        this.frameCount++;
        this.canvases.forEach((canvas, idx) => {
          if (canvas) this.renderCamera(idx, canvas);
        });
        this.renderAudioWave();
      }
      requestAnimationFrame(tick);
    };
    tick();

    // Advance live transcript every 4.5s while playing
    setInterval(() => {
      if (this.app.currentStage === 'desktop' && this.audioLive) {
        this.transcriptStep = (this.transcriptStep + 1) % AUDIO_TRANSCRIPT_LINES.length;
        this.renderTranscript();
      }
    }, 4500);
  }
}
