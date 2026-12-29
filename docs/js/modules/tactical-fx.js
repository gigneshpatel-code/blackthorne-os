/**
 * BLACKTHORNE OS — Tactical Close-Up Realism Subsystems
 * - Stage 0: Rapid 1.5s UK MoD TEMPEST Kernel Boot
 * - Global Click-Lock Ripple + Mouse XY Telemetry
 * - Bottom Hardware Telemetry Bezel (SKYNET-5D ephemeris, sparkline, key-rotate timer)
 * - Whitehall Encrypted Dispatch Modal with cryptographic zero-overwrite burn animation
 * - Live File Exfiltration & 64-Sector Decryptor Modal
 */

import { audio } from '../audio.js';

const BOOT_LINES = [
  { delay: 90, pct: 16, text: 'BIOS POST // UKG-MOD HARDENED MOTHERBOARD REV 4.7', tag: '[ OK ]', ok: true },
  { delay: 290, pct: 34, text: 'TPM 2.0 HARDWARE ROOT OF TRUST ATTESTATION', tag: '[ SEALED ]', ok: true },
  { delay: 510, pct: 52, text: 'TEMPEST CLASS-A EMISSIONS SHIELDING MATRIX', tag: '[ 0.00 dBµV ]', ok: true },
  { delay: 730, pct: 70, text: 'CRYPTO SMARTCARD READER // SLOT A TOKEN', tag: '[ DETECTED ]', amber: true },
  { delay: 960, pct: 86, text: 'MOUNTING VOLATILE ZERO-TRACE RAMDISK (64 GB)', tag: '[ ENCRYPTED ]', ok: true },
  { delay: 1180, pct: 100, text: 'KERNEL 6.11.4-MOD LOADED -> HANDOFF PRIVATE GATEWAY', tag: '[ READY ]', amber: true }
];

const DISPATCH_PLAINTEXT = `GAMBIT —

MI5 Box 500 remains blind to Alexei Morozov's London transit. Maintain radio silence outside Blackthorne circuit.

1. Confirm HVT dossier BT-HVT-001 (MOROZOV) and Sokolov biometric lock on CAM-02 (Garage Sub-Level B2).
2. Extract and decrypt /mnt/ironclad_vault/ironclad_ledger.enc before 03:30 Zulu.
3. Cross-reference Hargreaves badge log against Whitehall Annex perimeter.

Authorisation stands under Warrant BT-440-HVT. Burn this dispatch immediately upon receipt.

— CALDWELL // DIRECTORATE`;

const EXFIL_FILES = [
  {
    name: 'ironclad_ledger.enc',
    size: '142.8 MB',
    type: 'AES-256-GCM',
    hash: '9F84A2C10B77E34109D2CC8410F9A12E77C40B19E82D110A4F92C0018E7A22B4'
  },
  {
    name: 'swift_routing_keys.bin',
    size: '18.4 MB',
    type: 'HSM-WRAP',
    hash: '4B109C82E711F024A8390C11D47E2A9B6610C8F2001D4E9A7712B0F4C8319D02'
  },
  {
    name: 'whitehall_leak_audit.db',
    size: '84.2 MB',
    type: 'SQLITE-ENC',
    hash: 'C72100F8E4B2991A0D84C3128F90E114A22B7D90E4C118F7A3309B12E6C4018F'
  },
  {
    name: 'vanguard_uplink_certs.pem',
    size: '4.6 MB',
    type: 'GOST-R-X509',
    hash: '2A09E441C87B120F99D30A8E41C2B770F1298A4C66E01D88B4429C01E7A310F5'
  },
  {
    name: 'canary_wharf_cctv_raw.mkv',
    size: '312.0 MB',
    type: 'RAW-OPTICS',
    hash: 'E8410C99A27F4401B8D2C019E47A33F0128C99A40B7E112D8F04C661A9E204B7'
  }
];

const HEX_POOL = '0123456789ABCDEF';

export class TacticalFX {
  constructor(app) {
    this.app = app;
    this.bootTimers = [];
    this.dispatchBurned = false;
    this.dispatchBurning = false;
    this.exfilSelectedIdx = 0;
    this.exfilRunning = false;
    this.exfilTimer = null;
    this.exfilDoneSet = new Set();

    // Bezel state
    this.keyRotateSec = 59;
    this.satAz = 142.4;
    this.satEl = 31.8;
    this.sparkData = Array.from({ length: 30 }, () => 0.25 + Math.random() * 0.55);

    this.bindElements();
    this.bindEvents();
    this.initExfilUI();
    this.startBezelLoops();
  }

  bindElements() {
    this.bootLog = document.getElementById('boot-log');
    this.bootBar = document.getElementById('boot-progress-bar');
    this.bootStatus = document.getElementById('boot-status');
    this.bootPct = document.getElementById('boot-pct');

    this.bezelSat = document.getElementById('bezel-sat');
    this.bezelKeyTimer = document.getElementById('bezel-key-timer');
    this.bezelCursorXY = document.getElementById('bezel-cursor-xy');
    this.bezelSpark = document.getElementById('bezel-sparkline');

    this.btnComms = document.getElementById('btn-comms');
    this.dispatchModal = document.getElementById('dispatch-modal');
    this.dispatchBody = document.getElementById('dispatch-body');
    this.btnDispatchBurn = document.getElementById('btn-dispatch-burn');
    this.btnDispatchClose = document.getElementById('btn-dispatch-close');

    this.exfilModal = document.getElementById('exfil-modal');
    this.exfilFileList = document.getElementById('exfil-file-list');
    this.exfilSectorGrid = document.getElementById('exfil-sector-grid');
    this.exfilActiveFile = document.getElementById('exfil-active-file');
    this.exfilPct = document.getElementById('exfil-pct');
    this.exfilProgressBar = document.getElementById('exfil-progress-bar');
    this.exfilRate = document.getElementById('exfil-rate');
    this.exfilHash = document.getElementById('exfil-hash');
    this.btnExfilStart = document.getElementById('btn-exfil-start');
    this.btnExfilPurge = document.getElementById('btn-exfil-purge');
    this.btnExfilClose = document.getElementById('btn-exfil-close');
  }

  bindEvents() {
    // Global tactile click-lock ripple & mouse coordinate bezel tracker
    window.addEventListener('mousedown', (e) => {
      const ripple = document.createElement('div');
      ripple.className = 'click-ripple';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 360);
    });

    window.addEventListener('mousemove', (e) => {
      if (this.bezelCursorXY) {
        const x = String(Math.round(e.clientX)).padStart(4, '0');
        const y = String(Math.round(e.clientY)).padStart(4, '0');
        this.bezelCursorXY.textContent = `X:${x} Y:${y}`;
      }
    });

    // Whitehall Dispatch events
    this.btnComms.addEventListener('click', () => {
      audio.hopLock();
      this.openDispatch(false);
    });
    this.btnDispatchBurn.addEventListener('click', () => this.burnDispatch());
    this.btnDispatchClose.addEventListener('click', () => this.closeDispatch());

    // Exfiltration & Sector Decryptor events
    document.getElementById('btn-quick-exfil').addEventListener('click', () => {
      audio.keyClick();
      this.openExfil();
    });
    this.btnExfilClose.addEventListener('click', () => this.closeExfil());
    this.btnExfilStart.addEventListener('click', () => this.startExfiltration());
    this.btnExfilPurge.addEventListener('click', () => this.purgeExfilCache());
  }

  /* ========================================================================
     STAGE 0: RAPID 1.5s UK MOD TEMPEST KERNEL BOOT
     ======================================================================== */
  clearBootTimers() {
    this.bootTimers.forEach((t) => clearTimeout(t));
    this.bootTimers = [];
  }

  runBootSequence(onComplete) {
    this.clearBootTimers();
    this.bootLog.innerHTML = '';
    this.bootBar.style.width = '0%';
    this.bootPct.textContent = '0%';
    this.bootStatus.textContent = 'VERIFYING HARDWARE ROOT OF TRUST...';

    BOOT_LINES.forEach((item) => {
      const t = setTimeout(() => {
        const row = document.createElement('div');
        row.className = 'boot-line';
        const tagCls = item.ok ? 'boot-tag-ok' : 'boot-tag-amber';
        row.innerHTML = `<span>${item.text}</span><span class="${tagCls}">${item.tag}</span>`;
        this.bootLog.appendChild(row);
        this.bootBar.style.width = `${item.pct}%`;
        this.bootPct.textContent = `${item.pct}%`;
        audio.cipherTick();

        if (item.pct === 100) {
          this.bootStatus.textContent = 'HARDENED KERNEL VERIFIED — ENGAGING PRIVATE CIRCUIT';
          const doneT = setTimeout(() => {
            if (this.app.currentStage === 'boot') onComplete();
          }, 340);
          this.bootTimers.push(doneT);
        }
      }, item.delay);
      this.bootTimers.push(t);
    });
  }

  /* ========================================================================
     BOTTOM HARDWARE TELEMETRY BEZEL
     ======================================================================== */
  startBezelLoops() {
    // 1-second ephemeris drift & cipher key rotation countdown
    setInterval(() => {
      if (this.app.currentStage !== 'desktop') return;

      this.satAz = (this.satAz + 0.04) % 360;
      this.satEl = 31.4 + Math.sin(Date.now() * 0.0004) * 0.6;
      if (this.bezelSat) {
        this.bezelSat.textContent = `SKYNET-5D AZ:${this.satAz.toFixed(1)}° EL:${this.satEl.toFixed(1)}°`;
      }

      this.keyRotateSec--;
      if (this.keyRotateSec <= 0) {
        this.keyRotateSec = 60;
        if (this.bezelKeyTimer) {
          this.bezelKeyTimer.textContent = 'ROTATED';
          this.bezelKeyTimer.style.color = '#6ea86a';
          setTimeout(() => {
            if (this.bezelKeyTimer) this.bezelKeyTimer.style.color = '';
          }, 900);
          return;
        }
      }
      if (this.bezelKeyTimer) {
        this.bezelKeyTimer.textContent = `00:${String(this.keyRotateSec).padStart(2, '0')}`;
      }
    }, 1000);

    // Live animated micro-sparkline canvas
    if (this.bezelSpark) {
      const ctx = this.bezelSpark.getContext('2d');
      setInterval(() => {
        if (this.app.currentStage !== 'desktop') return;
        const loadBoost = this.app.intrusion?.breaching || this.exfilRunning ? 0.35 : 0;
        this.sparkData.shift();
        this.sparkData.push(Math.min(0.98, 0.16 + Math.random() * 0.52 + loadBoost));

        const w = this.bezelSpark.width;
        const h = this.bezelSpark.height;
        ctx.fillStyle = '#070809';
        ctx.fillRect(0, 0, w, h);

        const barW = w / this.sparkData.length;
        this.sparkData.forEach((v, i) => {
          const bh = Math.max(2, v * (h - 2));
          ctx.fillStyle = v > 0.78 ? '#f25950' : '#e5a435';
          ctx.fillRect(i * barW + 0.5, h - bh - 1, Math.max(1.5, barW - 1), bh);
        });
      }, 180);
    }
  }

  /* ========================================================================
     WHITEHALL ENCRYPTED DISPATCH MODAL (Alt+C)
     ======================================================================== */
  rearmDispatch() {
    this.dispatchBurned = false;
    this.dispatchBurning = false;
    this.btnComms.textContent = 'COMMS [1]';
    this.btnComms.classList.remove('read');
    this.btnComms.classList.add('has-unread');
    this.btnDispatchBurn.disabled = false;
    this.btnDispatchBurn.textContent = 'ACKNOWLEDGE & BURN (ZERO-WIPE)';
    this.dispatchBody.className = 'dispatch-body';
    this.dispatchBody.textContent = DISPATCH_PLAINTEXT;
  }

  openDispatch(forceRearmIfBurned = false) {
    if (this.dispatchBurned && forceRearmIfBurned) {
      this.rearmDispatch();
    } else if (!this.dispatchBurned) {
      this.dispatchBody.className = 'dispatch-body';
      this.dispatchBody.textContent = DISPATCH_PLAINTEXT;
      this.btnDispatchBurn.disabled = false;
    }
    this.dispatchModal.classList.remove('hidden');
  }

  closeDispatch() {
    this.dispatchModal.classList.add('hidden');
  }

  burnDispatch() {
    if (this.dispatchBurning || this.dispatchBurned) return;
    this.dispatchBurning = true;
    this.btnDispatchBurn.disabled = true;
    this.btnDispatchBurn.textContent = 'OVERWRITING SECTORS (3-PASS)...';
    this.dispatchBody.classList.add('burning');
    audio.flashAlert();

    const len = DISPATCH_PLAINTEXT.length;
    let pass = 0;
    const scrubTimer = setInterval(() => {
      pass++;
      if (pass <= 6) {
        let scrambled = '';
        for (let i = 0; i < len; i++) {
          const ch = DISPATCH_PLAINTEXT[i];
          if (ch === '\n' || ch === ' ') scrambled += ch;
          else scrambled += HEX_POOL[Math.floor(Math.random() * 16)];
        }
        this.dispatchBody.textContent = scrambled;
        audio.cipherTick();
      } else if (pass <= 9) {
        this.dispatchBody.textContent = Array.from({ length: 10 }, () =>
          '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00'
        ).join('\n');
        audio.cipherTick();
      } else {
        clearInterval(scrubTimer);
        this.dispatchBurning = false;
        this.dispatchBurned = true;
        this.dispatchBody.className = 'dispatch-body purged';
        this.dispatchBody.textContent = '[ DISPATCH PURGED — 3-PASS ZERO OVERWRITE COMPLETE · ZERO RESIDUE ]';
        this.btnDispatchBurn.textContent = 'PURGED';
        this.btnComms.textContent = 'COMMS [0]';
        this.btnComms.classList.remove('has-unread');
        this.btnComms.classList.add('read');
        audio.hopLock();
        if (this.app.terminal) {
          this.app.terminal.printLine('[COMMS] Priority Dispatch #8841 acknowledged and zero-wiped from RAM.', 'term-ok');
        }
        setTimeout(() => this.closeDispatch(), 1050);
      }
    }, 90);
  }

  /* ========================================================================
     LIVE FILE EXFILTRATION & 64-SECTOR DECRYPTOR MODAL (Alt+X)
     ======================================================================== */
  initExfilUI() {
    this.renderExfilFiles();
    this.renderSectorBlocks();
  }

  renderExfilFiles() {
    this.exfilFileList.innerHTML = '';
    EXFIL_FILES.forEach((f, idx) => {
      const done = this.exfilDoneSet.has(idx);
      const div = document.createElement('div');
      div.className = `exfil-file ${idx === this.exfilSelectedIdx ? 'selected' : ''} ${done ? 'done' : ''}`;
      div.innerHTML = `
        <div class="ef-name">${f.name}</div>
        <div class="ef-meta">
          <span>${f.size} · ${f.type}</span>
          <span>${done ? 'SECURED' : 'LOCKED'}</span>
        </div>
      `;
      div.addEventListener('click', () => {
        if (this.exfilRunning) return;
        audio.keyClick();
        this.exfilSelectedIdx = idx;
        this.renderExfilFiles();
        this.resetSectorDisplay();
      });
      this.exfilFileList.appendChild(div);
    });
  }

  renderSectorBlocks() {
    this.exfilSectorGrid.innerHTML = '';
    for (let i = 0; i < 64; i++) {
      const blk = document.createElement('div');
      blk.className = 'sector-block';
      this.exfilSectorGrid.appendChild(blk);
    }
  }

  resetSectorDisplay() {
    const file = EXFIL_FILES[this.exfilSelectedIdx];
    this.exfilActiveFile.textContent = `SECTOR MAP // ${file.name}`;
    const blocks = this.exfilSectorGrid.querySelectorAll('.sector-block');
    const alreadyDone = this.exfilDoneSet.has(this.exfilSelectedIdx);
    blocks.forEach((b) => {
      b.className = alreadyDone ? 'sector-block verified' : 'sector-block';
    });
    this.exfilProgressBar.style.width = alreadyDone ? '100%' : '0%';
    this.exfilPct.textContent = alreadyDone ? '100%' : '0%';
    this.exfilRate.textContent = alreadyDone ? 'COMPLETE' : '0.0 MB/s';
    this.exfilHash.textContent = alreadyDone
      ? `SHA-256 VERIFIED: ${file.hash}`
      : 'SHA-256: [ STANDBY — SELECT VOLUME & INITIATE EXFILTRATION ]';
  }

  openExfil(autoStart = false) {
    this.exfilModal.classList.remove('hidden');
    this.renderExfilFiles();
    this.resetSectorDisplay();
    if (autoStart && !this.exfilRunning) {
      setTimeout(() => this.startExfiltration(), 180);
    }
  }

  closeExfil() {
    this.exfilModal.classList.add('hidden');
  }

  startExfiltration() {
    if (this.exfilRunning) return;
    this.exfilRunning = true;
    const file = EXFIL_FILES[this.exfilSelectedIdx];
    const blocks = [...this.exfilSectorGrid.querySelectorAll('.sector-block')];
    blocks.forEach((b) => { b.className = 'sector-block'; });

    this.btnExfilStart.disabled = true;
    this.btnExfilStart.textContent = 'DECRYPTING & EXFILTRATING...';
    this.exfilHash.textContent = 'SHA-256: COMPUTING STREAM DIGEST...';
    audio.hopLock();

    let cursor = 0;
    this.exfilTimer = setInterval(() => {
      if (cursor > 0 && cursor <= blocks.length) {
        blocks[cursor - 1].className = 'sector-block verified';
      }
      if (cursor < blocks.length) {
        blocks[cursor].className = 'sector-block reading';
        if (cursor + 1 < blocks.length) blocks[cursor + 1].className = 'sector-block reading';
        cursor++;
        const pct = Math.min(100, Math.round((cursor / blocks.length) * 100));
        this.exfilProgressBar.style.width = `${pct}%`;
        this.exfilPct.textContent = `${pct}%`;
        this.exfilRate.textContent = `${(32 + Math.random() * 26).toFixed(1)} MB/s`;
        if (cursor % 3 === 0) audio.cipherTick();
      } else {
        clearInterval(this.exfilTimer);
        this.exfilTimer = null;
        this.exfilRunning = false;
        this.exfilDoneSet.add(this.exfilSelectedIdx);
        this.btnExfilStart.disabled = false;
        this.btnExfilStart.textContent = 'INITIATE EXFILTRATION';
        this.exfilRate.textContent = 'COMPLETE';
        this.exfilHash.textContent = `SHA-256 VERIFIED: ${file.hash}`;
        this.renderExfilFiles();
        audio.accessGranted();
        if (this.app.terminal) {
          this.app.terminal.printLine(`[EXFIL] ${file.name} (${file.size}) decrypted & mirrored to WHITEHALL-SUB-01.`, 'term-ok');
        }
      }
    }, 45);
  }

  purgeExfilCache() {
    if (this.exfilTimer) {
      clearInterval(this.exfilTimer);
      this.exfilTimer = null;
    }
    this.exfilRunning = false;
    this.exfilDoneSet.clear();
    this.btnExfilStart.disabled = false;
    this.btnExfilStart.textContent = 'INITIATE EXFILTRATION';
    audio.keyClick();
    this.renderExfilFiles();
    this.resetSectorDisplay();
    this.exfilHash.textContent = 'SHA-256: [ LOCAL BUFFER ZEROED — ZERO FORENSIC TRACE ]';
  }
}
