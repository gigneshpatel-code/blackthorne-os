/**
 * BLACKTHORNE OS — Core Kernel Controller
 * Orchestrates Stages (Uplink -> Login -> Desktop), Workspaces, Zulu Telemetry, and Hidden Film-Set Hotkeys.
 */

import { audio } from './audio.js';
import { UplinkAndLoginController } from './uplink-login.js';
import { ExploitTerminal } from './modules/terminal.js';
import { SigintMap } from './modules/sigint-map.js';
import { IntrusionSuite } from './modules/intrusion.js';
import { DossierVault } from './modules/dossiers.js';
import { SurveillanceDeck } from './modules/surveillance.js';

const WORKSPACES = ['command', 'terminal', 'sigint', 'intrusion', 'dossiers', 'surveillance'];

class BlackthorneOS {
  constructor() {
    this.currentStage = 'uplink';
    this.currentWorkspace = 'command';
    this.operativeId = 'BT-049-KESTREL';
    this.compartment = 'OMEGA-4';
    this.movieMagic = false;
    this.threatRed = false;

    this.stageEls = {
      uplink: document.getElementById('stage-uplink'),
      login: document.getElementById('stage-login'),
      desktop: document.getElementById('stage-desktop')
    };

    this.workspaceEl = document.getElementById('os-workspace');
    this.flashModal = document.getElementById('flash-alert-modal');
    this.directorModal = document.getElementById('director-modal');
    this.magicLedDot = document.getElementById('magic-led-dot');
    this.btnMagic = document.getElementById('btn-magic-led');
    this.btnAudio = document.getElementById('btn-audio-toggle');
    this.btnThreatcon = document.getElementById('btn-threatcon');

    // Instantiate subsystems
    this.uplinkLogin = new UplinkAndLoginController(this);
    this.terminal = new ExploitTerminal(this);
    this.sigintMap = new SigintMap(this);
    this.intrusion = new IntrusionSuite(this);
    this.dossiers = new DossierVault(this);
    this.surveillance = new SurveillanceDeck(this);

    this.bindControls();
    this.bindFilmSetHotkeys();
    this.startClocksAndTelemetry();

    // Begin Take 1 at Stage 1 (Private Encrypted Connection Handshake)
    this.resetTake();
  }

  bindControls() {
    // Dock workspace buttons
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.keyClick();
        this.setWorkspace(btn.dataset.workspace);
      });
    });

    // Pane maximize / restore toggle buttons
    document.querySelectorAll('.pane-expand-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.keyClick();
        const target = btn.dataset.expand;
        if (this.currentWorkspace === target) {
          this.setWorkspace('command');
        } else {
          this.setWorkspace(target);
        }
      });
    });

    // Quick action dock buttons
    document.getElementById('btn-quick-breach').addEventListener('click', () => {
      this.setWorkspace('intrusion');
      this.intrusion.startBreach();
    });

    document.getElementById('btn-quick-trace').addEventListener('click', () => {
      this.setWorkspace('sigint');
      this.sigintMap.rerouteHops();
    });

    document.getElementById('btn-quick-alert').addEventListener('click', () => {
      this.showFlashAlert();
    });

    // Topbar toggles
    this.btnMagic.addEventListener('click', () => this.toggleMovieMagic());
    this.btnAudio.addEventListener('click', () => this.toggleAudio());
    document.getElementById('btn-director-help').addEventListener('click', () => this.toggleDirectorModal());
    document.getElementById('btn-take-reset').addEventListener('click', () => this.resetTake());

    this.btnThreatcon.addEventListener('click', () => {
      audio.keyClick();
      this.threatRed = !this.threatRed;
      this.btnThreatcon.classList.toggle('threat-red', this.threatRed);
      this.btnThreatcon.textContent = this.threatRed ? 'THREATCON: RED' : 'THREATCON: AMBER';
    });

    // Flash alert buttons
    document.getElementById('btn-flash-reroute').addEventListener('click', () => {
      this.hideFlashAlert();
      this.sigintMap.rerouteHops();
      this.terminal.printLine('[COUNTER-MEASURES] Proxy chain rotated. Hostile probe dropped.', 'term-ok');
    });
    document.getElementById('btn-flash-dismiss').addEventListener('click', () => this.hideFlashAlert());

    // Director sheet close
    document.getElementById('btn-close-director').addEventListener('click', () => this.toggleDirectorModal(false));
  }

  bindFilmSetHotkeys() {
    window.addEventListener('keydown', (e) => {
      // F1 or Alt+D: Director Control Sheet
      if (e.key === 'F1' || (e.altKey && e.key.toLowerCase() === 'd')) {
        e.preventDefault();
        this.toggleDirectorModal();
        return;
      }

      // F2 or Alt+M: Movie-Magic Keystroke Assist Toggle
      if (e.key === 'F2' || (e.altKey && e.key.toLowerCase() === 'm')) {
        e.preventDefault();
        this.toggleMovieMagic();
        return;
      }

      // F4: Trigger Priority FLASH Intercept Alert
      if (e.key === 'F4') {
        e.preventDefault();
        this.showFlashAlert();
        return;
      }

      // F8: Instant skip to Desktop (useful for filming mid-scene inserts)
      if (e.key === 'F8') {
        e.preventDefault();
        this.mountDesktop(this.operativeId, this.compartment);
        return;
      }

      // F9: Instant Take Reset back to Stage 1 Private Connection
      if (e.key === 'F9') {
        e.preventDefault();
        this.resetTake();
        return;
      }

      // Alt+S: Toggle synthesized tactical audio
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        this.toggleAudio();
        return;
      }

      // Alt+1..6: Quick workspace switching
      if (e.altKey && e.key >= '1' && e.key <= '6' && this.currentStage === 'desktop') {
        e.preventDefault();
        const ws = WORKSPACES[Number(e.key) - 1];
        if (ws) this.setWorkspace(ws);
        return;
      }

      // Escape: Dismiss overlays
      if (e.key === 'Escape') {
        this.hideFlashAlert();
        this.toggleDirectorModal(false);
      }
    });
  }

  goToStage(stageName) {
    this.currentStage = stageName;
    document.body.className = `stage-${stageName}`;
    Object.entries(this.stageEls).forEach(([key, el]) => {
      el.classList.toggle('active', key === stageName);
    });

    if (stageName === 'uplink') {
      this.uplinkLogin.startUplink();
    } else if (stageName === 'login') {
      this.uplinkLogin.prepareLogin();
    } else if (stageName === 'desktop') {
      this.uplinkLogin.clearTimers();
      this.sigintMap.resize();
      setTimeout(() => document.getElementById('terminal-input')?.focus(), 160);
    }
  }

  mountDesktop(operativeId, compartment) {
    this.operativeId = operativeId || 'BT-049-KESTREL';
    this.compartment = compartment || 'OMEGA-4';
    document.getElementById('topbar-operator').textContent = `OP: ${this.operativeId}`;
    this.terminal.initBanner(this.operativeId, this.compartment);
    this.setWorkspace('command');
    this.goToStage('desktop');
  }

  setWorkspace(name) {
    if (!WORKSPACES.includes(name)) return;
    this.currentWorkspace = name;
    this.workspaceEl.className = `os-workspace ws-${name}`;
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.workspace === name);
    });
    if (name === 'sigint' || name === 'command') {
      setTimeout(() => this.sigintMap.resize(), 40);
    }
    if (name === 'terminal') {
      setTimeout(() => document.getElementById('terminal-input')?.focus(), 40);
    }
  }

  resetTake() {
    this.hideFlashAlert();
    this.toggleDirectorModal(false);
    this.intrusion.resetBreach();
    this.goToStage('uplink');
  }

  toggleMovieMagic() {
    this.movieMagic = !this.movieMagic;
    audio.keyClick();
    this.btnMagic.classList.toggle('active', this.movieMagic);
    this.magicLedDot.classList.toggle('led-amber-on', this.movieMagic);
  }

  toggleAudio() {
    const on = audio.toggle();
    this.btnAudio.classList.toggle('active', on);
    this.btnAudio.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  }

  showFlashAlert() {
    audio.flashAlert();
    this.flashModal.classList.remove('hidden');
  }

  hideFlashAlert() {
    this.flashModal.classList.add('hidden');
  }

  toggleDirectorModal(forceState) {
    const show = typeof forceState === 'boolean' ? forceState : this.directorModal.classList.contains('hidden');
    this.directorModal.classList.toggle('hidden', !show);
  }

  startClocksAndTelemetry() {
    const zuluEls = [
      document.getElementById('uplink-zulu'),
      document.getElementById('login-zulu'),
      document.getElementById('desktop-zulu')
    ];
    const statCpu = document.getElementById('stat-cpu');
    const statMem = document.getElementById('stat-mem');
    const statNet = document.getElementById('stat-net');

    setInterval(() => {
      const now = new Date();
      const iso = now.toISOString();
      const zulu = `${iso.slice(11, 19)}.${iso.slice(20, 21)} Z`;
      zuluEls.forEach((el) => {
        if (el) el.textContent = zulu;
      });
    }, 100);

    setInterval(() => {
      if (this.currentStage !== 'desktop') return;
      const cpu = Math.round(24 + Math.random() * 28 + (this.intrusion.breaching ? 35 : 0));
      const mem = (6.1 + Math.random() * 0.9).toFixed(1);
      const net = (32 + Math.random() * 44 + (this.intrusion.breaching ? 65 : 0)).toFixed(1);
      statCpu.textContent = `${Math.min(99, cpu)}%`;
      statMem.textContent = `${mem}G`;
      statNet.textContent = `${net} MB/s`;
    }, 1400);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.blackthorneOS = new BlackthorneOS();
});
