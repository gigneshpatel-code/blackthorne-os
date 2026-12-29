/**
 * BLACKTHORNE OS — Module 04: Classified UK Intelligence Vault (Dossiers & Intercepts)
 * Searchable STRAP 3 files, tactical wireframe portraits, clickable redaction bars, cross-module jumps.
 */

import { audio } from '../audio.js';
import { DOSSIERS } from '../data.js';

export class DossierVault {
  constructor(app) {
    this.app = app;
    this.listEl = document.getElementById('dossier-list');
    this.viewerEl = document.getElementById('dossier-viewer');
    this.searchInput = document.getElementById('dossier-search');
    this.btnDeclassifyAll = document.getElementById('btn-declassify-all');

    this.activeId = DOSSIERS[0].id;
    this.revealedSet = new Set();

    this.bindEvents();
    this.renderList();
    this.renderViewer();
  }

  bindEvents() {
    this.searchInput.addEventListener('input', () => {
      audio.keyClick();
      this.renderList(this.searchInput.value.trim().toLowerCase());
    });

    this.btnDeclassifyAll.addEventListener('click', () => {
      audio.accessGranted();
      this.viewerEl.querySelectorAll('.redacted').forEach((el) => {
        el.classList.add('revealed');
        if (el.dataset.redKey) this.revealedSet.add(el.dataset.redKey);
      });
    });
  }

  renderList(filter = '') {
    this.listEl.innerHTML = '';
    const items = DOSSIERS.filter((d) => {
      if (!filter) return true;
      return (
        d.title.toLowerCase().includes(filter) ||
        d.code.toLowerCase().includes(filter) ||
        d.id.toLowerCase().includes(filter) ||
        d.location.toLowerCase().includes(filter)
      );
    });

    items.forEach((d) => {
      const card = document.createElement('div');
      card.className = `dossier-item ${d.isTarget ? 'is-hvt' : ''} ${d.id === this.activeId ? 'active' : ''}`;
      card.innerHTML = `
        <div class="di-code">
          <span>${d.id} · ${d.code}</span>
          ${d.isTarget ? '<span class="di-target-pill">TARGET</span>' : ''}
        </div>
        <div class="di-name">${d.title}</div>
        <div class="di-meta">
          <span>${d.status}</span>
          <span>${d.clearance}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        audio.keyClick();
        this.activeId = d.id;
        this.renderList(this.searchInput.value.trim().toLowerCase());
        this.renderViewer();
      });
      this.listEl.appendChild(card);
    });
  }

  selectDossierById(id) {
    if (!DOSSIERS.some((d) => d.id === id)) return;
    this.activeId = id;
    this.renderList(this.searchInput.value.trim().toLowerCase());
    this.renderViewer();
  }

  renderRichSegments(segments, dossierId, prefix) {
    return segments
      .map((seg, idx) => {
        if (typeof seg === 'string') return seg;
        const key = `${dossierId}-${prefix}-${idx}`;
        const revealed = this.revealedSet.has(key) ? 'revealed' : '';
        return `<span class="redacted ${revealed}" data-red-key="${key}" title="Click to decrypt redacted STRAP 3 segment">${seg.redacted}</span>`;
      })
      .join('');
  }

  buildPortraitSvg(seed) {
    if (seed === 'farice') {
      return `
        <svg viewBox="0 0 100 110" aria-hidden="true">
          <rect x="6" y="6" width="88" height="98" fill="none" stroke="currentColor" stroke-width="1" opacity="0.4"/>
          <circle cx="50" cy="52" r="28" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="4 3"/>
          <path d="M16,66 Q38,44 50,52 T84,38" fill="none" stroke="currentColor" stroke-width="2"/>
          <circle cx="50" cy="52" r="4" fill="currentColor"/>
          <line x1="12" y1="86" x2="88" y2="86" stroke="currentColor" stroke-width="1" opacity="0.5"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 100 110" aria-hidden="true">
        <rect x="5" y="5" width="90" height="100" fill="none" stroke="currentColor" stroke-width="1" opacity="0.35"/>
        <ellipse cx="50" cy="40" rx="18" ry="22" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <path d="M20,98 C22,74 34,66 50,66 C66,66 78,74 80,98" fill="none" stroke="currentColor" stroke-width="1.5"/>
        <line x1="36" y1="37" x2="45" y2="37" stroke="currentColor" stroke-width="1.3"/>
        <line x1="55" y1="37" x2="64" y2="37" stroke="currentColor" stroke-width="1.3"/>
        <line x1="50" y1="16" x2="50" y2="62" stroke="currentColor" stroke-width="0.7" opacity="0.45"/>
        <line x1="28" y1="40" x2="72" y2="40" stroke="currentColor" stroke-width="0.7" opacity="0.45"/>
        <rect x="30" y="20" width="40" height="40" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.7"/>
      </svg>`;
  }

  buildPortraitBlock(d) {
    if (d.photo) {
      return `
        <div class="dv-photo-frame ${d.isTarget ? 'is-target-photo' : ''}">
          <div class="dv-photo-inner">
            <img src="${d.photo}" alt="${d.title}" class="dv-photo-img" />
            <div class="dv-photo-reticle" aria-hidden="true"></div>
            ${d.isTarget ? '<div class="dv-photo-target-tag">TARGET</div>' : ''}
          </div>
          <div class="dv-portrait-tag">${d.photoCaption || 'SURVEILLANCE · VERIFIED'}</div>
        </div>
      `;
    }
    return `
      <div class="dv-portrait">
        ${this.buildPortraitSvg(d.portraitSeed)}
        <div class="dv-portrait-tag">BIO-MATCH · VERIFIED</div>
      </div>
    `;
  }

  renderViewer() {
    const d = DOSSIERS.find((x) => x.id === this.activeId) || DOSSIERS[0];

    const hvtExtendedHtml = d.publicRole
      ? `
      <div class="dv-hvt-meta-grid">
        <div class="dv-kv"><div class="dv-kv-label">PUBLIC PROFILE &amp; FORMER SERVICE</div><div class="dv-kv-val">${d.publicRole}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">SANCTIONS &amp; DESIGNATIONS</div><div class="dv-kv-val status-crimson">${d.sanctions}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">TRAVEL DOCUMENTS &amp; ALIASES</div><div class="dv-kv-val">${d.passports}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">UK FINANCIAL &amp; PROPERTY NEXUS</div><div class="dv-kv-val status-amber">${d.ukFootprint}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">BIOMETRIC IDENTIFIERS</div><div class="dv-kv-val">${d.biometrics}</div></div>
      </div>
      `
      : '';

    const associatesHtml = d.associates
      ? `
      <div class="dv-section">
        <h4>KNOWN OPERATIONAL NETWORK &amp; ASSOCIATES</h4>
        <div class="dv-body-text">
          ${d.associates.map((a) => `<div style="margin-bottom:4px;color:#d9d4c7;">&#9656; ${a}</div>`).join('')}
        </div>
      </div>
      `
      : '';

    this.viewerEl.innerHTML = `
      <div class="dv-header ${d.isTarget ? 'dv-header-target' : ''}">
        <div class="dv-header-main">
          <div class="dv-stamp-row">
            ${d.isTarget ? '<div class="dv-target-stamp">TARGET</div>' : ''}
            <div class="dv-stamp">${d.classification}</div>
          </div>
          <h2 class="dv-title">${d.title}</h2>
          ${d.nativeName ? `<div class="dv-native-name">${d.nativeName}</div>` : ''}
          <div class="dv-subtitle">FILE REF: ${d.id} // ${d.code} // HANDLER: ${d.handler}</div>
        </div>
        ${this.buildPortraitBlock(d)}
      </div>

      <div class="dv-kv-grid">
        <div class="dv-kv"><div class="dv-kv-label">OPERATIONAL STATUS</div><div class="dv-kv-val status-amber">${d.status}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">THREAT CLASSIFICATION</div><div class="dv-kv-val status-crimson">${d.threat}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">ACTIVE CORRIDOR</div><div class="dv-kv-val">${d.location}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">DATE OF BIRTH / ORIGIN</div><div class="dv-kv-val">${d.dob}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">NATIONALITY</div><div class="dv-kv-val">${d.nationality}</div></div>
        <div class="dv-kv"><div class="dv-kv-label">COMPARTMENT</div><div class="dv-kv-val">${d.clearance}</div></div>
      </div>

      ${hvtExtendedHtml}

      <div class="dv-section">
        <h4>EXECUTIVE INTELLIGENCE ASSESSMENT (CLICK REDACTED BLOCKS TO DECLASSIFY)</h4>
        <div class="dv-body-text">${this.renderRichSegments(d.summary, d.id, 'sum')}</div>
      </div>

      <div class="dv-section">
        <h4>FINANCIAL TELEMETRY &amp; COVERT ATTRIBUTION</h4>
        <div class="dv-body-text">${this.renderRichSegments(d.intel, d.id, 'int')}</div>
      </div>

      ${associatesHtml}

      <div class="dv-section">
        <h4>SURVEILLANCE MOVEMENT LOG &amp; SIGINT INTERCEPTS</h4>
        <div class="dv-body-text">
          ${d.intercepts.map((line) => `<div style="margin-bottom:5px;color:#d9d4c7;">${line}</div>`).join('')}
        </div>
      </div>

      <div class="dv-actions">
        <button class="btn-tac btn-primary" id="btn-dv-trace" type="button">TRACE TARGET ON SIGINT MAP</button>
        <button class="btn-tac" id="btn-dv-cctv" type="button">OPEN LONDON SURVEILLANCE</button>
        <button class="btn-tac" id="btn-dv-exfil" type="button">EXFILTRATE TARGET FILES</button>
      </div>
    `;

    // Bind clickable redacted blocks
    this.viewerEl.querySelectorAll('.redacted').forEach((el) => {
      el.addEventListener('click', () => {
        audio.hopLock();
        el.classList.toggle('revealed');
        if (el.classList.contains('revealed')) {
          this.revealedSet.add(el.dataset.redKey);
        } else {
          this.revealedSet.delete(el.dataset.redKey);
        }
      });
    });

    document.getElementById('btn-dv-trace').addEventListener('click', () => {
      audio.hopLock();
      if (this.app.sigintMap) {
        this.app.sigintMap.setTargetById(d.nodeId);
        this.app.sigintMap.triggerTracePulse();
      }
      this.app.setWorkspace('sigint');
    });

    document.getElementById('btn-dv-cctv').addEventListener('click', () => {
      audio.keyClick();
      this.app.setWorkspace('surveillance');
    });

    document.getElementById('btn-dv-exfil').addEventListener('click', () => {
      audio.hopLock();
      if (this.app.tacticalFx) {
        this.app.tacticalFx.openExfil(true);
      }
    });
  }
}
