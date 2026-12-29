/**
 * BLACKTHORNE OS — Module 01: Interactive Exploit Terminal
 * Real interactive commands + Tab autocomplete + Command history + F2 Movie-Magic auto-typing.
 */

import { audio } from '../audio.js';
import { MOVIE_MAGIC_COMMANDS } from '../data.js';

const COMMAND_LIST = [
  'help', 'scan', 'trace', 'decrypt', 'inject', 'exfil',
  'intercept', 'dossier', 'cctv', 'whoami', 'status', 'alert', 'purge', 'clear'
];

export class ExploitTerminal {
  constructor(app) {
    this.app = app;
    this.outputEl = document.getElementById('terminal-output');
    this.inputEl = document.getElementById('terminal-input');
    this.promptEl = document.getElementById('term-prompt');
    this.btnClear = document.getElementById('btn-term-clear');
    this.btnScript = document.getElementById('btn-term-script');

    this.history = [];
    this.historyIdx = -1;
    this.magicQueueIdx = 0;
    this.magicCharIdx = 0;

    this.bindEvents();
  }

  bindEvents() {
    this.outputEl.addEventListener('click', () => this.inputEl.focus());
    this.btnClear.addEventListener('click', () => {
      audio.keyClick();
      this.outputEl.innerHTML = '';
      this.printLine('BUFFER CLEARED // AUDIT STREAM CONTINUES ON WHITEHALL-SUB-01', 'term-dim');
    });

    this.btnScript.addEventListener('click', () => {
      audio.hopLock();
      const cmd = MOVIE_MAGIC_COMMANDS[this.magicQueueIdx % MOVIE_MAGIC_COMMANDS.length];
      this.magicQueueIdx++;
      this.runCommand(cmd);
    });

    this.inputEl.addEventListener('keydown', (e) => {
      // Movie-Magic Mode: actor can mash any printable keys to type scripted exploits cleanly
      if (this.app.movieMagic && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        audio.keyClick();
        const targetCmd = MOVIE_MAGIC_COMMANDS[this.magicQueueIdx % MOVIE_MAGIC_COMMANDS.length];
        if (this.magicCharIdx < targetCmd.length) {
          this.magicCharIdx = Math.min(targetCmd.length, this.magicCharIdx + 3);
          this.inputEl.value = targetCmd.slice(0, this.magicCharIdx);
        } else {
          this.runCommand(targetCmd);
          this.inputEl.value = '';
          this.magicCharIdx = 0;
          this.magicQueueIdx++;
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        const raw = this.inputEl.value.trim();
        this.inputEl.value = '';
        this.magicCharIdx = 0;
        if (raw) {
          this.history.unshift(raw);
          this.historyIdx = -1;
          this.runCommand(raw);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (this.history.length > 0) {
          this.historyIdx = Math.min(this.history.length - 1, this.historyIdx + 1);
          this.inputEl.value = this.history[this.historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (this.historyIdx > 0) {
          this.historyIdx--;
          this.inputEl.value = this.history[this.historyIdx];
        } else {
          this.historyIdx = -1;
          this.inputEl.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const cur = this.inputEl.value.trim().toLowerCase();
        const match = COMMAND_LIST.find((c) => c.startsWith(cur));
        if (match) this.inputEl.value = match + ' ';
      } else if (e.key.length === 1) {
        audio.keyClick();
      }
    });
  }

  initBanner(operativeId, compartment) {
    const shortName = operativeId.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 14) || 'gambit';
    this.promptEl.textContent = `${shortName}@blackthorne:~/ops#`;
    this.outputEl.innerHTML = '';

    const lines = [
      { text: 'BLACKTHORNE SOD-OS v4.7.2-MOD (KERNEL 6.11.4-HARDENED-TEMPEST)', cls: 'term-warn' },
      { text: `SESSION AUTH: ${operativeId} // CLEARANCE: ${compartment} // WARRANT BT-440`, cls: 'term-ok' },
      { text: 'ENCRYPTED CIRCUIT: LDN-VAUXHALL -> MENWITH-HILL -> REYKJAVIK -> WHITEHALL-SUB', cls: 'term-dim' },
      { text: 'Type "help" for tactical command index. Alt+M toggles staged payload macro mode.', cls: 'term-dim' },
      { text: '──────────────────────────────────────────────────────────────────────────', cls: 'term-dim' }
    ];
    lines.forEach((l) => this.printLine(l.text, l.cls));
  }

  printLine(text, cls = '') {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.textContent = text;
    this.outputEl.appendChild(div);
    this.outputEl.scrollTop = this.outputEl.scrollHeight;
  }

  printSequence(entries) {
    entries.forEach((entry) => {
      setTimeout(() => {
        this.printLine(entry.text, entry.cls || '');
        if (entry.sound === 'lock') audio.hopLock();
        else if (entry.sound === 'tick') audio.cipherTick();
      }, entry.delay);
    });
  }

  runCommand(raw) {
    audio.keyClick();
    this.printLine(`${this.promptEl.textContent} ${raw}`, 'term-cmd');

    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'help':
        this.printLine('BLACKTHORNE TACTICAL COMMAND INDEX:', 'term-warn');
        this.printLine('  scan <ip|host>     Stealth SYN/FIN vulnerability probe on remote host');
        this.printLine('  trace <node>       Route 4-hop SIGINT lock on target (updates SIGINT Map)');
        this.printLine('  inject [payload]   Launch live firewall bypass & cipher breach (updates Cipher Suite)');
        this.printLine('  decrypt <file>     Crack AES-256-GCM / GOST-R encrypted payload');
        this.printLine('  exfil              Silent encrypted exfiltration to Whitehall-Sub-01');
        this.printLine('  intercept          Jump to live DMR 438.925 MHz surveillance & audio deck');
        this.printLine('  dossier            Open classified UK Eyes Only STRAP 3 Intel Vault');
        this.printLine('  cctv               Switch to 4-camera London surveillance grid');
        this.printLine('  status / whoami    Display circuit health, kernel flags, and operative clearance');
        this.printLine('  alert              Trigger priority FLASH counter-intrusion warning');
        this.printLine('  purge / clear      Wipe local terminal buffer or rotate ephemeral keys');
        break;

      case 'whoami':
        this.printLine(`OPERATIVE : ${this.app.operativeId}`, 'term-ok');
        this.printLine(`CLEARANCE : ${this.app.compartment} // UK EYES ONLY // STRAP 3`);
        this.printLine('AUTHORITY : HM GOVERNMENT — SECRET OPERATIONS DEPARTMENT (BLACKTHORNE)');
        this.printLine('EXIT IP   : 185.220.41.9 [REYKJAVIK-FARICE ZERO-LOG]');
        break;

      case 'status':
        this.printLine('[OK] CIRCUIT     : 4-HOP ONION · ML-KEM-1024 · 14.2 ms RTT', 'term-ok');
        this.printLine('[OK] TEMPEST     : EMISSIONS SHIELDED (CLASS-A)');
        this.printLine('[OK] SKYNET-5D   : SATCOM DOWNLINK LOCKED (-58 dBm)');
        this.printLine('[!!] THREATCON   : AMBER — ACTIVE PROBES ON NODE MSK-07', 'term-warn');
        break;

      case 'scan': {
        const target = parts[1] || '194.84.22.14';
        this.printSequence([
          { delay: 80, text: `[SCAN] Initialising stealth SYN probe against ${target} via REYKJAVIK-FARICE...`, cls: 'term-cyan', sound: 'tick' },
          { delay: 340, text: `PORT      STATE     SERVICE         FINGERPRINT` },
          { delay: 560, text: `22/tcp    OPEN      ssh-hardened    OpenSSH 9.6p1 [KEY-ONLY]`, cls: 'term-dim' },
          { delay: 800, text: `443/tcp   OPEN      gost-tls-gw     Vanguard-GW 2.4 [VULN: CVE-2026-4410]`, cls: 'term-warn', sound: 'tick' },
          { delay: 1080, text: `8443/tcp  FILTERED  satcom-uplink   Military Telemetry Multiplexer`, cls: 'term-dim' },
          { delay: 1360, text: `[RESULT] 1 exploitable vector identified on 443/tcp -> Ready for "inject"`, cls: 'term-ok', sound: 'lock' }
        ]);
        break;
      }

      case 'trace': {
        const city = (parts[1] || 'moscow').toLowerCase();
        const mapId = city.includes('zurich') ? 'ZRH' : city.includes('kalin') ? 'KAL' : city.includes('sing') ? 'SGP' : 'MSK';
        if (this.app.sigintMap) {
          this.app.sigintMap.setTargetById(mapId);
          this.app.sigintMap.triggerTracePulse();
        }
        this.printSequence([
          { delay: 90, text: `[SIGINT] Locking SKYNET-5D transponder onto node ${mapId}...`, cls: 'term-cyan', sound: 'tick' },
          { delay: 420, text: `  HOP 1  10.44.8.19      LONDON-VAUXHALL        2.4 ms`, cls: 'term-dim' },
          { delay: 680, text: `  HOP 2  172.29.114.2    MENWITH-HILL           6.9 ms`, cls: 'term-dim' },
          { delay: 940, text: `  HOP 3  185.220.41.9    REYKJAVIK-FARICE      17.8 ms`, cls: 'term-dim' },
          { delay: 1220, text: `  HOP 4  TARGET LOCKED   ${mapId} TRIANGULATED  48.6 ms [±12m CEP]`, cls: 'term-ok', sound: 'lock' }
        ]);
        break;
      }

      case 'inject':
      case 'breach':
        if (this.app.intrusion) {
          this.app.intrusion.startBreach();
        }
        this.printSequence([
          { delay: 100, text: '[EXPLOIT] Loading Blackthorne kernel payload: bt-zero-day.bin (18.4 KB)...', cls: 'term-warn', sound: 'tick' },
          { delay: 460, text: '[EXPLOIT] Bypassing Perimeter WAF via fragmented TLS handshake...', cls: 'term-cyan' },
          { delay: 920, text: '[EXPLOIT] Escalating ring-0 privilege on remote multiplexer...', cls: 'term-warn', sound: 'tick' },
          { delay: 1480, text: '[EXPLOIT] ROOT SHELL HOOKED -> Synchronised with CIPHER SUITE (MOD-03)', cls: 'term-ok', sound: 'lock' }
        ]);
        break;

      case 'decrypt': {
        const file = parts[1] || '/var/vault/ironclad_ledger.enc';
        this.printSequence([
          { delay: 100, text: `[CRYPTO] Mounting ${file} [AES-256-GCM / STRAP-3 WRAPPED]...`, cls: 'term-cyan', sound: 'tick' },
          { delay: 450, text: `[CRYPTO] Keystream block 0x0000..0x4000 : 884.2 MH/s [PASS]`, cls: 'term-dim', sound: 'tick' },
          { delay: 840, text: `[CRYPTO] Keystream block 0x4000..0x8000 : 912.6 MH/s [PASS]`, cls: 'term-dim', sound: 'tick' },
          { delay: 1240, text: `[DECRYPTED] CLEAR TEXT EXTRACTED:`, cls: 'term-ok', sound: 'lock' },
          { delay: 1380, text: `   SETTLEMENT #ZH-88412 | £4,850,000 GBP | BENEFICIARY: V. SOKOLOV`, cls: 'term-warn' },
          { delay: 1520, text: `   HANDOFF: CANARY WHARF GARAGE B2 · 03:30 ZULU · TOKEN: IRONCLAD-9`, cls: 'term-warn' }
        ]);
        break;
      }

      case 'exfil':
        if (this.app.tacticalFx) {
          this.app.tacticalFx.openExfil(true);
        }
        this.printSequence([
          { delay: 100, text: '[EXFIL] Compressing target memory image -> ironclad_ledger.enc', cls: 'term-cyan', sound: 'tick' },
          { delay: 480, text: '[EXFIL] [██████░░░░░░░░░░░░░░]  31% · 41.2 MB/s · CHAFF ACTIVE', cls: 'term-dim' },
          { delay: 900, text: '[EXFIL] [█████████████░░░░░░░]  68% · 48.6 MB/s · ZERO LOGS', cls: 'term-dim', sound: 'tick' },
          { delay: 1360, text: '[EXFIL] [████████████████████] 100% · 142.8 MB SECURED AT WHITEHALL-SUB-01', cls: 'term-ok', sound: 'lock' },
          { delay: 1580, text: '[CLEAN] Remote syslog truncated. Ephemeral sockets destroyed.', cls: 'term-ok' }
        ]);
        break;

      case 'intercept':
      case 'cctv':
        this.printLine('[OPTICS] Routing workspace to MOD-05 SURVEILLANCE & AUDIO INTERCEPT...', 'term-cyan');
        this.app.setWorkspace('surveillance');
        break;

      case 'target':
      case 'hvt':
      case 'dossier':
      case 'vault':
        this.printLine('[VAULT] Opening HIGH VALUE TARGET dossier: ALEXEI VIKTOROVICH MOROZOV [BT-HVT-001]...', 'term-warn');
        if (this.app.dossiers) this.app.dossiers.selectDossierById('BT-HVT-001');
        this.app.setWorkspace('dossiers');
        break;

      case 'alert':
        this.printLine('[FLASH] Raising priority counter-intrusion interrupt...', 'term-err');
        this.app.showFlashAlert();
        break;

      case 'purge':
        this.printSequence([
          { delay: 80, text: '[PURGE] Zeroing volatile RAM pages and rotating 4-hop circuit keys...', cls: 'term-warn', sound: 'tick' },
          { delay: 560, text: '[PURGE] COMPLETE — New session key bound. Zero forensic residue.', cls: 'term-ok', sound: 'lock' }
        ]);
        if (this.app.sigintMap) this.app.sigintMap.rerouteHops();
        break;

      case 'clear':
        this.outputEl.innerHTML = '';
        break;

      default:
        this.printLine(`[BLACKTHORNE-SH] Executing tactical routine "${cmd}" ${arg ? `(${arg})` : ''}...`, 'term-dim');
        setTimeout(() => {
          this.printLine(`[OK] Command "${cmd}" acknowledged. Type "help" for full module index.`, 'term-warn');
        }, 260);
        break;
    }
  }
}
