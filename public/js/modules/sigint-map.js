/**
 * BLACKTHORNE OS — Module 02: Global & UK/Europe SIGINT Proxy & Target Map
 * Crisp procedural vector landmasses, lat/lon graticule, animated relay pulses, and target triangulation.
 */

import { audio } from '../audio.js';
import { SIGINT_NODES } from '../data.js';

// Simplified tactical vector coastline polygons [lon, lat]
const LANDMASSES = [
  // Great Britain
  [[-5.5, 50.1], [-3.0, 50.6], [-4.8, 51.6], [-3.2, 53.4], [-5.2, 55.2], [-5.8, 57.8], [-3.1, 58.6], [-1.8, 57.6], [-2.0, 55.6], [0.2, 53.5], [1.7, 52.5], [1.3, 51.2], [-1.5, 50.7], [-5.5, 50.1]],
  // Ireland
  [[-10.2, 51.8], [-9.8, 53.8], [-7.5, 55.2], [-5.8, 54.4], [-6.2, 52.2], [-8.5, 51.5], [-10.2, 51.8]],
  // Iceland
  [[-24.2, 64.0], [-22.5, 65.8], [-15.0, 66.2], [-13.8, 64.8], [-19.5, 63.4], [-24.2, 64.0]],
  // Continental Europe + Scandinavia + Western Russia
  [[-9.2, 37.0], [-8.8, 43.2], [-1.8, 43.4], [-4.5, 48.2], [2.2, 51.0], [5.2, 53.2], [8.5, 54.2], [8.6, 57.1], [10.6, 57.7], [11.5, 55.6], [10.8, 59.8], [5.2, 60.5], [8.8, 63.5], [15.0, 68.5], [27.5, 70.8], [32.0, 69.0], [41.0, 66.5], [58.0, 69.5], [68.0, 72.0], [110.0, 73.5], [160.0, 66.0], [142.0, 54.0], [132.0, 43.0], [122.0, 38.0], [120.0, 24.0], [106.0, 10.5], [102.0, 2.0], [98.0, 16.0], [88.0, 22.0], [77.5, 8.2], [68.0, 23.0], [56.0, 25.5], [48.0, 30.0], [36.0, 36.5], [26.5, 38.5], [23.5, 37.5], [19.5, 40.5], [15.5, 38.0], [12.5, 41.8], [13.5, 45.5], [9.0, 44.4], [5.0, 43.3], [0.5, 40.5], [-5.5, 36.0], [-9.2, 37.0]],
  // Africa
  [[-17.2, 14.8], [-13.2, 27.8], [-5.8, 35.8], [10.5, 37.2], [11.5, 33.2], [25.0, 31.8], [32.5, 31.2], [43.2, 12.2], [51.2, 11.8], [41.0, -2.5], [35.0, -24.0], [20.0, -34.8], [14.5, -22.5], [12.0, -6.0], [8.8, 4.2], [-7.5, 4.5], [-16.5, 11.0], [-17.2, 14.8]],
  // North America
  [[-166.0, 65.5], [-140.0, 70.0], [-95.0, 69.0], [-64.0, 62.0], [-53.0, 47.0], [-67.0, 44.5], [-75.5, 35.5], [-81.0, 25.0], [-83.0, 29.5], [-97.0, 26.0], [-87.0, 21.0], [-78.0, 8.5], [-85.0, 9.5], [-105.0, 20.0], [-117.0, 32.5], [-124.5, 42.0], [-124.0, 49.0], [-138.0, 59.0], [-162.0, 55.0], [-166.0, 65.5]],
  // South America
  [[-78.0, 8.5], [-62.0, 10.5], [-50.0, 1.5], [-35.0, -6.0], [-41.0, -22.5], [-53.0, -34.0], [-67.5, -55.0], [-74.5, -46.0], [-71.5, -18.0], [-81.2, -5.0], [-78.0, 8.5]],
  // Greenland
  [[-52.0, 60.2], [-44.0, 60.0], [-20.0, 70.0], [-22.0, 81.5], [-56.0, 81.5], [-58.0, 72.0], [-52.0, 60.2]],
  // Australia
  [[114.0, -22.0], [130.0, -12.0], [142.5, -11.0], [153.5, -28.0], [146.0, -39.0], [131.0, -31.8], [115.0, -34.0], [114.0, -22.0]]
];

export class SigintMap {
  constructor(app) {
    this.app = app;
    this.canvas = document.getElementById('sigint-map-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.nodeListEl = document.getElementById('sigint-node-list');
    this.targetLabelEl = document.getElementById('map-target-label');
    this.hopReadoutEl = document.getElementById('map-hop-readout');
    this.topbarRouteEl = document.getElementById('topbar-route');

    this.mode = 'europe'; // 'europe' (UK/EUR tactical default) or 'global'
    this.hopIds = ['LDN', 'MWH', 'REK', 'ZRH'];
    this.targetId = 'MSK';
    this.pulseT = 0;
    this.traceRings = [];
    this.radarAngle = 0;
    this.raf = null;

    this.bindEvents();
    document.getElementById('btn-map-europe').classList.add('active');
    document.getElementById('btn-map-global').classList.remove('active');
    this.renderNodeList();
    this.updateLabels();
    this.resize();
    this.start();
  }

  bindEvents() {
    document.getElementById('btn-map-global').addEventListener('click', (e) => {
      audio.keyClick();
      this.mode = 'global';
      e.target.classList.add('active');
      document.getElementById('btn-map-europe').classList.remove('active');
    });

    document.getElementById('btn-map-europe').addEventListener('click', (e) => {
      audio.keyClick();
      this.mode = 'europe';
      e.target.classList.add('active');
      document.getElementById('btn-map-global').classList.remove('active');
    });

    document.getElementById('btn-map-reroute').addEventListener('click', () => {
      this.rerouteHops();
    });

    document.getElementById('btn-map-ping').addEventListener('click', () => {
      this.triggerTracePulse();
    });

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let closest = null;
      let minDist = 24;
      SIGINT_NODES.forEach((node) => {
        const pt = this.project(node.lon, node.lat);
        const d = Math.hypot(pt.x - mx, pt.y - my);
        if (d < minDist) {
          minDist = d;
          closest = node;
        }
      });
      if (closest) {
        this.setTargetById(closest.id);
        this.triggerTracePulse();
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.hoverPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoverPt = null;
    });

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 640;
    const h = parent.clientHeight || 360;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  project(lon, lat) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (this.mode === 'europe') {
      const minLon = -28, maxLon = 48;
      const minLat = 32, maxLat = 71;
      const x = ((lon - minLon) / (maxLon - minLon)) * w;
      const y = ((maxLat - lat) / (maxLat - minLat)) * h;
      return { x, y };
    }
    const minLon = -170, maxLon = 175;
    const minLat = -58, maxLat = 82;
    const x = ((lon - minLon) / (maxLon - minLon)) * w;
    const y = ((maxLat - lat) / (maxLat - minLat)) * h;
    return { x, y };
  }

  unproject(x, y) {
    const w = this.canvas.width || 1;
    const h = this.canvas.height || 1;
    if (this.mode === 'europe') {
      const minLon = -28, maxLon = 48;
      const minLat = 32, maxLat = 71;
      return {
        lon: minLon + (x / w) * (maxLon - minLon),
        lat: maxLat - (y / h) * (maxLat - minLat)
      };
    }
    const minLon = -170, maxLon = 175;
    const minLat = -58, maxLat = 82;
    return {
      lon: minLon + (x / w) * (maxLon - minLon),
      lat: maxLat - (y / h) * (maxLat - minLat)
    };
  }

  getNode(id) {
    return SIGINT_NODES.find((n) => n.id === id) || SIGINT_NODES[0];
  }

  setTargetById(id) {
    if (!SIGINT_NODES.some((n) => n.id === id)) return;
    this.targetId = id;
    audio.hopLock();
    this.renderNodeList();
    this.updateLabels();
  }

  rerouteHops() {
    const pool = ['CHEL', 'MWH', 'REK', 'ZRH', 'CYP', 'NYC'];
    const filtered = pool.filter((id) => id !== this.targetId);
    // Shuffle 3 intermediate hops after London Vauxhall
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
    this.hopIds = ['LDN', filtered[0], filtered[1], filtered[2]];
    audio.hopLock();
    this.renderNodeList();
    this.updateLabels();
    this.triggerTracePulse();
  }

  triggerTracePulse() {
    audio.cipherTick();
    this.traceRings.push({ r: 4, alpha: 1 });
  }

  updateLabels() {
    const target = this.getNode(this.targetId);
    const latStr = `${Math.abs(target.lat).toFixed(4)}°${target.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(target.lon).toFixed(4)}°${target.lon >= 0 ? 'E' : 'W'}`;
    this.targetLabelEl.textContent = `${target.name} [${latStr}, ${lonStr}]`;

    const chain = [...this.hopIds, this.targetId];
    this.hopReadoutEl.textContent = `ROUTE: ${chain.map((id) => this.getNode(id).name).join(' → ')}`;
    if (this.topbarRouteEl) {
      this.topbarRouteEl.textContent = chain.join(' → ');
    }
  }

  renderNodeList() {
    this.nodeListEl.innerHTML = '';
    SIGINT_NODES.forEach((node) => {
      const card = document.createElement('div');
      const isTarget = node.id === this.targetId;
      const isHop = this.hopIds.includes(node.id);
      card.className = `node-card ${isTarget ? 'is-target' : isHop ? 'is-hop' : ''}`;
      card.innerHTML = `
        <div class="node-card-head">
          <span>${node.name}</span>
          <span>${node.latency}ms</span>
        </div>
        <div class="node-card-meta">${node.ip} · ${node.role}</div>
      `;
      card.addEventListener('click', () => {
        this.setTargetById(node.id);
        this.triggerTracePulse();
      });
      this.nodeListEl.appendChild(card);
    });
  }

  start() {
    const draw = () => {
      this.resize();
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;

      // Deep tactical slate background
      ctx.fillStyle = '#090b0d';
      ctx.fillRect(0, 0, w, h);

      // Lat/Lon Graticule
      ctx.strokeStyle = 'rgba(229, 164, 53, 0.07)';
      ctx.lineWidth = 1;
      const step = this.mode === 'europe' ? 10 : 30;
      for (let lon = -150; lon <= 150; lon += step) {
        const p1 = this.project(lon, 80);
        const p2 = this.project(lon, -55);
        ctx.beginPath(); ctx.moveTo(p1.x, 0); ctx.lineTo(p2.x, h); ctx.stroke();
      }
      for (let lat = -40; lat <= 70; lat += step) {
        const p1 = this.project(-170, lat);
        const p2 = this.project(175, lat);
        ctx.beginPath(); ctx.moveTo(0, p1.y); ctx.lineTo(w, p2.y); ctx.stroke();
      }

      // Landmass polygons
      ctx.fillStyle = 'rgba(229, 164, 53, 0.08)';
      ctx.strokeStyle = 'rgba(229, 164, 53, 0.34)';
      ctx.lineWidth = 1;
      LANDMASSES.forEach((poly) => {
        ctx.beginPath();
        poly.forEach(([lon, lat], idx) => {
          const p = this.project(lon, lat);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Active Relay Chain Arcs
      const chainNodes = [...this.hopIds, this.targetId].map((id) => this.getNode(id));
      for (let i = 0; i < chainNodes.length - 1; i++) {
        const a = this.project(chainNodes[i].lon, chainNodes[i].lat);
        const b = this.project(chainNodes[i + 1].lon, chainNodes[i + 1].lat);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - Math.min(48, Math.hypot(b.x - a.x, b.y - a.y) * 0.22);

        const isFinalLeg = i === chainNodes.length - 2;
        ctx.strokeStyle = isFinalLeg ? 'rgba(242, 89, 80, 0.85)' : 'rgba(255, 191, 77, 0.72)';
        ctx.lineWidth = isFinalLeg ? 1.8 : 1.4;
        ctx.setLineDash(isFinalLeg ? [5, 4] : []);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated travelling packet dot along Quadratic Bezier
        const t = (this.pulseT + i * 0.23) % 1;
        const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
        const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
        ctx.fillStyle = isFinalLeg ? '#ff6a61' : '#ffdf94';
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Target Triangulation Sweep
      const targetPt = this.project(this.getNode(this.targetId).lon, this.getNode(this.targetId).lat);
      ctx.save();
      ctx.translate(targetPt.x, targetPt.y);
      ctx.strokeStyle = 'rgba(242, 89, 80, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.lineTo(-10, 0);
      ctx.moveTo(10, 0); ctx.lineTo(26, 0);
      ctx.moveTo(0, -26); ctx.lineTo(0, -10);
      ctx.moveTo(0, 10); ctx.lineTo(0, 26);
      ctx.stroke();

      // Rotating radar wedge
      ctx.fillStyle = 'rgba(242, 89, 80, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 24, this.radarAngle, this.radarAngle + 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Expanding trace rings
      this.traceRings = this.traceRings.filter((ring) => ring.alpha > 0.03);
      this.traceRings.forEach((ring) => {
        ctx.strokeStyle = `rgba(255, 191, 77, ${ring.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(targetPt.x, targetPt.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ring.r += 1.9;
        ring.alpha *= 0.965;
      });

      // Nodes & Labels (with non-colliding label offsets for dense UK/EUR cluster)
      const labelOffsets = {
        LDN: [8, 12],
        CHEL: [-36, 4],
        MWH: [-34, -8],
        REK: [8, -4],
        ZRH: [8, 10],
        KAL: [8, -6],
        MSK: [10, 4],
        CYP: [8, 4],
        NYC: [8, 4],
        SGP: [8, 4]
      };
      SIGINT_NODES.forEach((node) => {
        const pt = this.project(node.lon, node.lat);
        if (pt.x < -10 || pt.x > w + 10 || pt.y < -10 || pt.y > h + 10) return;
        const isTarget = node.id === this.targetId;
        const isHop = this.hopIds.includes(node.id);

        ctx.fillStyle = isTarget ? '#f25950' : isHop ? '#ffbf4d' : '#6ea86a';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isTarget ? 4.5 : isHop ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();

        const [ox, oy] = labelOffsets[node.id] || [7, 3];
        ctx.font = '600 9.5px "IBM Plex Mono", monospace';
        ctx.fillStyle = isTarget ? '#f25950' : isHop ? '#ffbf4d' : 'rgba(217, 212, 199, 0.72)';
        ctx.fillText(node.id, pt.x + ox, pt.y + oy);
      });

      // Live Mouse-Tracked Lat/Lon Crosshair Hairlines
      if (this.hoverPt) {
        const { x: mx, y: my } = this.hoverPt;
        const { lon, lat } = this.unproject(mx, my);
        const latStr = `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? 'N' : 'S'}`;
        const lonStr = `${Math.abs(lon).toFixed(4)}°${lon >= 0 ? 'E' : 'W'}`;

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 191, 77, 0.34)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, my); ctx.lineTo(w, my);
        ctx.moveTo(mx, 0); ctx.lineTo(mx, h);
        ctx.stroke();
        ctx.setLineDash([]);

        // Center lock box around cursor
        ctx.strokeStyle = 'rgba(255, 191, 77, 0.8)';
        ctx.strokeRect(mx - 8, my - 8, 16, 16);

        // Floating coordinate tag (flip side near right/top edge)
        const tag = `${latStr}  ${lonStr}`;
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        const tw = ctx.measureText(tag).width + 10;
        const tx = mx + tw + 16 > w ? mx - tw - 12 : mx + 12;
        const ty = my - 24 < 6 ? my + 12 : my - 24;
        ctx.fillStyle = 'rgba(9, 11, 13, 0.9)';
        ctx.fillRect(tx, ty, tw, 16);
        ctx.strokeStyle = 'rgba(229, 164, 53, 0.65)';
        ctx.strokeRect(tx, ty, tw, 16);
        ctx.fillStyle = '#ffbf4d';
        ctx.fillText(tag, tx + 5, ty + 11);
        ctx.restore();
      }

      this.pulseT = (this.pulseT + 0.0085) % 1;
      this.radarAngle = (this.radarAngle + 0.045) % (Math.PI * 2);
      this.raf = requestAnimationFrame(draw);
    };
    draw();
  }
}
