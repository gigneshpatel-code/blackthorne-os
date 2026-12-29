/**
 * BLACKTHORNE OS — Stage 1 (Private Encrypted Handshake) & Stage 2 (Clearance Login)
 */

import { audio } from './audio.js';

const UPLINK_STEPS = [
  { delay: 220, hop: 0, state: 'active', pct: 12, text: 'INIT TEMPEST CLASS-A INTERFACE [eth0-enc] ... OK' },
  { delay: 560, hop: 0, state: 'locked', ms: '3.1 ms', pct: 26, text: 'HOP 01 LOCKED: LONDON-VAUXHALL [10.44.8.19] · MUTUAL TLS 1.3 VERIFIED', ok: true },
  { delay: 920, hop: 1, state: 'active', pct: 40, text: 'NEGOTIATING ML-KEM-1024 + X25519 HYBRID KEY EXCHANGE...' },
  { delay: 1380, hop: 1, state: 'locked', ms: '6.8 ms', pct: 56, text: 'HOP 02 LOCKED: MENWITH-HILL RELAY-7B · UKUSA CIPHER SUITE ENGAGED', ok: true },
  { delay: 1760, hop: 2, state: 'active', pct: 70, text: 'ROUTING DARK-FIBRE FARICE-1 SUBSEA CIRCUIT VIA REYKJAVIK...' },
  { delay: 2240, hop: 2, state: 'locked', ms: '17.4 ms', pct: 84, text: 'HOP 03 LOCKED: REYKJAVIK ZERO-LOG PROXY · ORIGIN IP MASKED', ok: true },
  { delay: 2640, hop: 3, state: 'active', pct: 92, text: 'BRIDGING AIR-GAP GATEWAY: WHITEHALL-SUB-01 [BLACKTHORNE CORE]...' },
  { delay: 3150, hop: 3, state: 'locked', ms: '14.2 ms', pct: 100, text: 'PRIVATE CIRCUIT ESTABLISHED · ZERO-TRACE VERIFIED · READY FOR CLEARANCE', ok: true }
];

export class UplinkAndLoginController {
  constructor(app) {
    this.app = app;
    this.timers = [];
    this.signalRaf = null;
    this.bioRaf = null;
    this.bioScanProgress = 0;
    this.bioScanning = false;
    this.uplinkDone = false;

    // Movie-Magic auto-fill state for Login
    this.magicTargetId = 'BT-049-KESTREL';
    this.magicTargetPass = 'IRONCLAD-WHITEHALL-440';
    this.magicIdIdx = 0;
    this.magicPassIdx = 0;

    this.bindElements();
    this.bindEvents();
  }

  bindElements() {
    this.logEl = document.getElementById('uplink-log');
    this.progressBar = document.getElementById('uplink-progress-bar');
    this.progressPct = document.getElementById('uplink-progress-pct');
    this.statusText = document.getElementById('uplink-status-text');
    this.circuitState = document.getElementById('uplink-circuit-state');
    this.fpEl = document.getElementById('uplink-fingerprint');
    this.btnProceed = document.getElementById('btn-uplink-proceed');
    this.signalCanvas = document.getElementById('uplink-signal-canvas');

    this.loginForm = document.getElementById('login-form');
    this.inputId = document.getElementById('input-operative-id');
    this.inputPass = document.getElementById('input-passphrase');
    this.selectComp = document.getElementById('select-compartment');
    this.errorBanner = document.getElementById('login-error-banner');
    this.btnAuth = document.getElementById('btn-authenticate');
    this.btnReneg = document.getElementById('btn-renegotiate');

    this.bioCanvas = document.getElementById('biometric-canvas');
    this.bioTokenStatus = document.getElementById('bio-token-status');
    this.bioHash = document.getElementById('bio-hash');
    this.bioClearance = document.getElementById('bio-clearance');
    this.bioBarFill = document.getElementById('bio-bar-fill');
  }

  bindEvents() {
    this.btnProceed.addEventListener('click', () => {
      audio.hopLock();
      this.app.goToStage('login');
    });

    this.btnReneg.addEventListener('click', () => {
      audio.keyClick();
      this.app.resetTake();
    });

    // Movie-Magic keystroke interception on Login inputs
    this.inputId.addEventListener('keydown', (e) => {
      if (this.app.movieMagic && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        audio.keyClick();
        if (this.magicIdIdx < this.magicTargetId.length) {
          this.magicIdIdx = Math.min(this.magicTargetId.length, this.magicIdIdx + 2);
          this.inputId.value = this.magicTargetId.slice(0, this.magicIdIdx);
        } else {
          this.inputPass.focus();
        }
      } else if (e.key.length === 1) {
        audio.keyClick();
      }
    });

    this.inputPass.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        this.triggerDenied();
        return;
      }
      if (this.app.movieMagic && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        audio.keyClick();
        if (this.magicPassIdx < this.magicTargetPass.length) {
          this.magicPassIdx = Math.min(this.magicTargetPass.length, this.magicPassIdx + 2);
          this.inputPass.value = this.magicTargetPass.slice(0, this.magicPassIdx);
        }
      } else if (e.key.length === 1) {
        audio.keyClick();
      }
    });

    this.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.bioScanning) return;

      const opId = this.inputId.value.trim().toUpperCase();
      const pass = this.inputPass.value.trim();

      if (opId === 'DENY' || pass.toUpperCase() === 'DENY') {
        this.triggerDenied();
        return;
      }

      const effectiveId = opId || 'BT-049-KESTREL';
      if (!opId) this.inputId.value = effectiveId;
      if (!pass) this.inputPass.value = '••••••••••••';

      this.runBiometricVerification(effectiveId, this.selectComp.value);
    });
  }

  clearTimers() {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
    if (this.signalRaf) cancelAnimationFrame(this.signalRaf);
    if (this.bioRaf) cancelAnimationFrame(this.bioRaf);
    this.signalRaf = null;
    this.bioRaf = null;
  }

  startUplink() {
    this.clearTimers();
    this.uplinkDone = false;
    this.logEl.innerHTML = '';
    this.progressBar.style.width = '0%';
    this.progressPct.textContent = '0%';
    this.circuitState.textContent = 'INITIALISING';
    this.circuitState.className = 'badge badge-amber';
    this.statusText.textContent = 'NEGOTIATING POST-QUANTUM PRIVATE TUNNEL...';
    this.btnProceed.disabled = true;

    document.querySelectorAll('.relay-node').forEach((n) => {
      n.classList.remove('active', 'locked');
      n.querySelector('.relay-status').textContent = 'WAIT';
      n.querySelector('.hop-ms').textContent = '-- ms';
    });

    this.animateUplinkSignal();

    // Scramble fingerprint during handshake
    const fpInterval = setInterval(() => {
      const chunks = [];
      for (let i = 0; i < 8; i++) {
        chunks.push(Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0'));
      }
      this.fpEl.textContent = chunks.join(':');
      if (this.uplinkDone) {
        clearInterval(fpInterval);
        this.fpEl.textContent = '8F4A:C91D:204B:77E2:A109:5D3C:BB41:09FE';
      }
    }, 95);
    this.timers.push(fpInterval);

    UPLINK_STEPS.forEach((step) => {
      const t = setTimeout(() => {
        const node = document.querySelector(`.relay-node[data-hop="${step.hop}"]`);
        if (node) {
          node.classList.remove('active', 'locked');
          node.classList.add(step.state);
          node.querySelector('.relay-status').textContent = step.state === 'locked' ? 'LOCKED' : 'SYNC';
          if (step.ms) node.querySelector('.hop-ms').textContent = step.ms;
        }
        this.appendUplinkLog(step.text, step.ok ? 'uplink-log-ok' : 'uplink-log-amber');
        this.progressBar.style.width = `${step.pct}%`;
        this.progressPct.textContent = `${step.pct}%`;

        if (step.state === 'locked') {
          audio.hopLock();
        } else {
          audio.cipherTick();
        }

        if (step.pct === 100) {
          this.uplinkDone = true;
          this.circuitState.textContent = 'CIRCUIT LOCKED';
          this.circuitState.className = 'badge badge-green';
          this.statusText.textContent = 'PRIVATE UPLINK VERIFIED — PRESENTING BLACKTHORNE CLEARANCE GATEWAY';
          this.btnProceed.disabled = false;

          // Smooth automatic transition after 1.15s beat (can also click Proceed immediately)
          const autoGo = setTimeout(() => {
            if (this.app.currentStage === 'uplink') {
              this.app.goToStage('login');
            }
          }, 1150);
          this.timers.push(autoGo);
        }
      }, step.delay);
      this.timers.push(t);
    });
  }

  appendUplinkLog(msg, cls = '') {
    const now = new Date();
    const ts = now.toISOString().slice(11, 21);
    const line = document.createElement('div');
    line.className = 'uplink-log-line';
    line.innerHTML = `<span class="uplink-log-ts">[${ts}]</span><span class="${cls}">${msg}</span>`;
    this.logEl.appendChild(line);
    this.logEl.scrollTop = this.logEl.scrollHeight;
  }

  animateUplinkSignal() {
    const canvas = this.signalCanvas;
    const ctx = canvas.getContext('2d');
    let phase = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090b0c';
      ctx.fillRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = 'rgba(229, 164, 53, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

      // Encrypted carrier wave
      ctx.strokeStyle = this.uplinkDone ? '#6ea86a' : '#e5a435';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const amp = this.uplinkDone ? 14 : 20;
        const y =
          h / 2 +
          Math.sin(x * 0.045 + phase) * amp * Math.sin(x * 0.012 - phase * 0.4) +
          (Math.random() - 0.5) * (this.uplinkDone ? 2 : 7);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.12;
      this.signalRaf = requestAnimationFrame(draw);
    };
    draw();
  }

  prepareLogin() {
    this.clearTimers();
    this.bioScanning = false;
    this.bioScanProgress = 0;
    this.magicIdIdx = 0;
    this.magicPassIdx = 0;

    this.inputId.value = '';
    this.inputPass.value = '';
    this.errorBanner.classList.add('hidden');
    this.btnAuth.disabled = false;
    this.btnAuth.textContent = 'AUTHENTICATE & MOUNT OS';
    this.bioTokenStatus.textContent = 'READY (FIDO2-MOD)';
    this.bioHash.textContent = 'STANDBY';
    this.bioClearance.textContent = 'AWAITING CREDENTIALS';
    this.bioBarFill.style.width = '0%';

    this.animateBiometricCanvas();
    setTimeout(() => this.inputId.focus(), 120);
  }

  triggerDenied() {
    audio.accessDenied();
    this.errorBanner.classList.remove('hidden');
    this.bioClearance.textContent = 'REJECTED // AUDIT LOGGED';
    this.bioBarFill.style.width = '100%';
    this.bioBarFill.style.background = '#cf433a';
    this.inputPass.value = '';
    this.magicPassIdx = 0;
    this.inputPass.focus();

    setTimeout(() => {
      this.bioBarFill.style.width = '0%';
      this.bioBarFill.style.background = '#ffbf4d';
    }, 1500);
  }

  runBiometricVerification(operativeId, compartment) {
    this.bioScanning = true;
    this.errorBanner.classList.add('hidden');
    this.btnAuth.disabled = true;
    this.btnAuth.textContent = 'VERIFYING CRYPTO-TOKEN...';
    this.bioTokenStatus.textContent = 'CHALLENGE SENT -> SLOT A';
    this.bioClearance.textContent = `CHECKING ${compartment}...`;
    this.bioScanProgress = 0;

    const steps = [
      { delay: 280, pct: 32, hash: 'SHA3: 4F91..E20A', text: 'SIGNATURE ACCEPTED' },
      { delay: 740, pct: 68, hash: 'BIO: 99C4..7A11 [99.8%]', text: `CLEARANCE: ${compartment} VALID` },
      { delay: 1220, pct: 100, hash: 'MOUNTING SOD-OS v4.7.2', text: 'ACCESS GRANTED // WELCOME' }
    ];

    steps.forEach((s) => {
      const t = setTimeout(() => {
        this.bioScanProgress = s.pct;
        this.bioBarFill.style.width = `${s.pct}%`;
        this.bioHash.textContent = s.hash;
        this.bioClearance.textContent = s.text;
        audio.cipherTick();

        if (s.pct === 100) {
          this.bioTokenStatus.textContent = 'VERIFIED · ZERO-TRUST OK';
          audio.accessGranted();
          const doneT = setTimeout(() => {
            this.bioScanning = false;
            this.app.mountDesktop(operativeId, compartment);
          }, 520);
          this.timers.push(doneT);
        }
      }, s.delay);
      this.timers.push(t);
    });
  }

  animateBiometricCanvas() {
    const canvas = this.bioCanvas;
    const ctx = canvas.getContext('2d');
    let scanY = 0;
    let angle = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090b0c';
      ctx.fillRect(0, 0, w, h);

      // Concentric tactical fingerprint / retinal rings
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.strokeStyle = this.bioScanning ? 'rgba(255, 191, 77, 0.85)' : 'rgba(229, 164, 53, 0.35)';
      ctx.lineWidth = 1.2;

      for (let r = 8; r <= 36; r += 6) {
        ctx.beginPath();
        ctx.arc(0, 0, r, angle * (r % 12 === 0 ? 1 : -1), angle * (r % 12 === 0 ? 1 : -1) + Math.PI * 1.45);
        ctx.stroke();
      }

      // Crosshairs
      ctx.strokeStyle = 'rgba(229, 164, 53, 0.25)';
      ctx.beginPath();
      ctx.moveTo(-40, 0); ctx.lineTo(40, 0);
      ctx.moveTo(0, -40); ctx.lineTo(0, 40);
      ctx.stroke();
      ctx.restore();

      // Scanning laser line
      const speed = this.bioScanning ? 2.4 : 0.7;
      scanY = (scanY + speed) % h;
      ctx.strokeStyle = this.bioScanProgress === 100 ? '#6ea86a' : '#ffbf4d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4, scanY);
      ctx.lineTo(w - 4, scanY);
      ctx.stroke();

      angle += this.bioScanning ? 0.055 : 0.015;
      this.bioRaf = requestAnimationFrame(draw);
    };
    draw();
  }
}
