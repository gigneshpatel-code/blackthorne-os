/**
 * BLACKTHORNE OS — Module 03: Live Intrusion & Cipher Decryption Suite
 * Firewall bypass layers, AES-256 key matrix cracker, live packet sniffer, and hex inspector.
 */

import { audio } from '../audio.js';
import { INTRUSION_TARGETS } from '../data.js';

const HEX_CHARS = '0123456789ABCDEF';
const PROTOS = ['TLS1.3', 'GOST-R', 'SSH-2', 'DMR-ENC', 'SWIFT', 'QUIC', 'ICMP'];

function randHex(len = 2) {
  let out = '';
  for (let i = 0; i < len; i++) out += HEX_CHARS[Math.floor(Math.random() * 16)];
  return out;
}

export class IntrusionSuite {
  constructor(app) {
    this.app = app;
    this.targetSelect = document.getElementById('intrusion-target-select');
    this.btnExecute = document.getElementById('btn-execute-breach');
    this.btnReset = document.getElementById('btn-reset-breach');
    this.fwLayersEl = document.getElementById('fw-layers');
    this.breachBadge = document.getElementById('breach-status-badge');
    this.breachBar = document.getElementById('breach-progress-bar');
    this.breachPct = document.getElementById('breach-pct');
    this.cipherMatrixEl = document.getElementById('cipher-matrix');
    this.cipherRateEl = document.getElementById('cipher-rate');
    this.cipherKeyOutEl = document.getElementById('cipher-key-out');
    this.packetStreamEl = document.getElementById('packet-stream');
    this.packetCountEl = document.getElementById('packet-count');
    this.hexDumpEl = document.getElementById('hex-dump');

    this.targetIdx = 0;
    this.breaching = false;
    this.lockedCells = 0;
    this.packets = [];
    this.packetCounter = 0;
    this.breachTimer = null;
    this.pktInterval = null;

    this.initUI();
    this.bindEvents();
    this.startAmbientPackets();
  }

  initUI() {
    this.renderFirewallLayers();
    this.renderCipherMatrix();
  }

  bindEvents() {
    this.targetSelect.addEventListener('change', () => {
      this.targetIdx = Number(this.targetSelect.value) || 0;
      const target = INTRUSION_TARGETS[this.targetIdx];
      if (this.app.sigintMap && target) {
        this.app.sigintMap.setTargetById(target.nodeId);
      }
      this.resetBreach();
    });

    this.btnExecute.addEventListener('click', () => this.startBreach());
    this.btnReset.addEventListener('click', () => {
      audio.keyClick();
      this.resetBreach();
    });
  }

  renderFirewallLayers() {
    const target = INTRUSION_TARGETS[this.targetIdx];
    this.fwLayersEl.innerHTML = '';
    target.layers.forEach((layer, idx) => {
      const div = document.createElement('div');
      div.className = 'fw-node';
      div.dataset.layer = String(idx);
      div.innerHTML = `
        <div class="fw-node-title">L${idx + 1} · ${layer}</div>
        <div class="fw-node-state">ARMED</div>
      `;
      div.addEventListener('click', () => {
        audio.hopLock();
        div.classList.remove('probing');
        div.classList.add('bypassed');
        div.querySelector('.fw-node-state').textContent = 'BYPASSED';
        this.recalculateManualProgress();
      });
      this.fwLayersEl.appendChild(div);
    });
  }

  renderCipherMatrix() {
    this.cipherMatrixEl.innerHTML = '';
    for (let i = 0; i < 32; i++) {
      const cell = document.createElement('div');
      cell.className = 'cipher-cell';
      cell.textContent = randHex(2);
      this.cipherMatrixEl.appendChild(cell);
    }
  }

  recalculateManualProgress() {
    const nodes = [...this.fwLayersEl.querySelectorAll('.fw-node')];
    const done = nodes.filter((n) => n.classList.contains('bypassed')).length;
    const pct = Math.round((done / nodes.length) * 100);
    this.breachBar.style.width = `${pct}%`;
    this.breachPct.textContent = `${pct}%`;
    if (pct === 100) {
      const target = INTRUSION_TARGETS[this.targetIdx];
      this.breachBadge.textContent = 'ROOT ACCESS';
      this.breachBadge.className = 'badge badge-green';
      this.cipherKeyOutEl.textContent = `KEY: ${target.finalKey}`;
    }
  }

  resetBreach() {
    if (this.breachTimer) clearInterval(this.breachTimer);
    this.breachTimer = null;
    this.breaching = false;
    this.lockedCells = 0;
    this.breachBar.style.width = '0%';
    this.breachPct.textContent = '0%';
    this.breachBadge.textContent = 'STANDBY';
    this.breachBadge.className = 'badge badge-amber';
    this.cipherRateEl.textContent = '0.00 MH/s';
    this.cipherKeyOutEl.textContent = 'KEY: [ LOCKED — AWAITING INJECTION ]';
    this.renderFirewallLayers();
    this.renderCipherMatrix();
  }

  startBreach() {
    this.resetBreach();
    this.breaching = true;
    const target = INTRUSION_TARGETS[this.targetIdx];
    const keyBytes = target.finalKey.replace(/-/g, '').match(/.{1,2}/g) || [];
    const cells = [...this.cipherMatrixEl.querySelectorAll('.cipher-cell')];
    const fwNodes = [...this.fwLayersEl.querySelectorAll('.fw-node')];

    this.breachBadge.textContent = 'BREACHING';
    this.breachBadge.className = 'badge badge-crimson';
    audio.hopLock();

    let ticks = 0;
    this.breachTimer = setInterval(() => {
      ticks++;
      const rate = (780 + Math.random() * 195).toFixed(2);
      this.cipherRateEl.textContent = `${rate} MH/s`;

      // Lock one cipher byte every 2 ticks
      if (ticks % 2 === 0 && this.lockedCells < cells.length) {
        const cell = cells[this.lockedCells];
        cell.classList.remove('cracking');
        cell.classList.add('locked');
        cell.textContent = keyBytes[this.lockedCells % keyBytes.length] || randHex(2);
        this.lockedCells++;
        audio.cipherTick();
      }

      // Scramble unlocked cells
      for (let i = this.lockedCells; i < cells.length; i++) {
        cells[i].classList.add('cracking');
        cells[i].textContent = randHex(2);
      }

      const pct = Math.min(100, Math.round((this.lockedCells / cells.length) * 100));
      this.breachBar.style.width = `${pct}%`;
      this.breachPct.textContent = `${pct}%`;

      // Update firewall layers proportionally
      const layerThresholds = [22, 48, 76, 100];
      fwNodes.forEach((node, idx) => {
        const stateEl = node.querySelector('.fw-node-state');
        if (pct >= layerThresholds[idx]) {
          node.classList.remove('probing');
          node.classList.add('bypassed');
          stateEl.textContent = 'BYPASSED';
        } else if (idx === 0 || pct >= layerThresholds[idx - 1]) {
          node.classList.add('probing');
          stateEl.textContent = 'INJECTING';
        }
      });

      // Inject rapid breach packets
      this.pushPacket(true);

      if (this.lockedCells >= cells.length) {
        clearInterval(this.breachTimer);
        this.breachTimer = null;
        this.breaching = false;
        this.breachBadge.textContent = 'ROOT ACCESS';
        this.breachBadge.className = 'badge badge-green';
        this.cipherRateEl.textContent = 'KEY LOCKED';
        this.cipherKeyOutEl.textContent = `KEY: ${target.finalKey}`;
        audio.accessGranted();
      }
    }, 95);
  }

  startAmbientPackets() {
    for (let i = 0; i < 8; i++) this.pushPacket(false);
    this.pktInterval = setInterval(() => {
      if (this.app.currentStage === 'desktop') {
        this.pushPacket(false);
      }
    }, 1100);
  }

  pushPacket(isBreach) {
    this.packetCounter++;
    const target = INTRUSION_TARGETS[this.targetIdx];
    const proto = PROTOS[Math.floor(Math.random() * PROTOS.length)];
    const port = isBreach ? 443 : [22, 443, 8443, 5060, 1194][Math.floor(Math.random() * 5)];
    const flag = isBreach ? 'INJECT' : Math.random() > 0.85 ? 'ENCRYPT' : 'SYN/ACK';
    const ts = new Date().toISOString().slice(11, 19);

    const payloadHex = this.generateHexBlock(target.name, proto, isBreach);
    const pkt = { id: this.packetCounter, ts, proto, route: `185.220.41.9 → ${target.ip}:${port}`, flag, isBreach, payloadHex };
    this.packets.unshift(pkt);
    if (this.packets.length > 26) this.packets.pop();

    this.packetCountEl.textContent = `${this.packetCounter} PKTS`;

    const row = document.createElement('div');
    row.className = 'pkt-row';
    row.innerHTML = `
      <span class="dim mono-num">${pkt.ts}</span>
      <span class="pkt-proto">${pkt.proto}</span>
      <span>${pkt.route}</span>
      <span class="pkt-flag ${isBreach ? 'alert' : ''}">${pkt.flag}</span>
    `;
    row.addEventListener('click', () => {
      audio.keyClick();
      this.packetStreamEl.querySelectorAll('.pkt-row').forEach((r) => r.classList.remove('selected'));
      row.classList.add('selected');
      this.hexDumpEl.textContent = pkt.payloadHex;
    });

    this.packetStreamEl.prepend(row);
    while (this.packetStreamEl.children.length > 26) {
      this.packetStreamEl.lastElementChild.remove();
    }

    if (isBreach && this.packetCounter % 3 === 0) {
      this.hexDumpEl.textContent = pkt.payloadHex;
    }
  }

  generateHexBlock(targetName, proto, isBreach) {
    const header = `FRAME #${this.packetCounter} // ${proto} // ${targetName} ${isBreach ? '[EXPLOIT RING-0]' : '[PASSIVE TAP]'}\n`;
    let body = '';
    const sampleAscii = isBreach
      ? 'BT_PAYLOAD_0x440_BYPASS_OK..'
      : 'UKG_SOD_ENC_STREAM_NOMINAL..';
    for (let row = 0; row < 5; row++) {
      const addr = (row * 16).toString(16).toUpperCase().padStart(4, '0');
      const bytes = [];
      for (let b = 0; b < 8; b++) bytes.push(randHex(2));
      const asciiSlice = sampleAscii.slice((row * 5) % 14, ((row * 5) % 14) + 8);
      body += `0x${addr}: ${bytes.join(' ')}  |${asciiSlice}|\n`;
    }
    return header + body;
  }
}
