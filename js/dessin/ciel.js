// Tout ce qui est derrière le jeu ou tombe du ciel : fonds, lune, nuages, pluie, neige, tempête, foudre.
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2;
  const { calme, borne, hasard, melange, rgb, lueur, ovale } = globalThis.PINCEAUX;
  let N; // le niveau chargé
  M.quandCharge((m) => { ({ N } = m); });

  function lune(c, x, y, r, t) {
    lueur(c, x, y, r * 3.6, 0.55 + Math.sin(t * 1.6) * 0.08); c.fillStyle = '#fbf3d6'; ovale(c, x, y, r, r);
    c.fillStyle = 'rgba(196,188,160,.5)'; ovale(c, x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.19); ovale(c, x + r * 0.34, y + r * 0.28, r * 0.17, r * 0.14); ovale(c, x + r * 0.2, y - r * 0.45, r * 0.11, r * 0.1);
  }

  // Un sapin par rangée, gardé en image : bien plus rapide que des centaines de triangles par image.
  const sapins = [];
  function sapin(k, couleur) {
    const teinte = rgb(couleur.map((v) => Math.round(v / 3) * 3));
    const s = sapins[k] || (sapins[k] = { toile: document.createElement('canvas'), teinte: '' });
    if (s.teinte !== teinte) {
      s.teinte = teinte; s.toile.width = 128; s.toile.height = 256;
      const g = s.toile.getContext('2d'); g.fillStyle = teinte; g.beginPath();
      for (let n = 0; n < 3; n++) { const yb = 256 - 256 * n * 0.27, lw = 64 * (1 - n * 0.25); g.moveTo(64 - lw, yb); g.lineTo(64, yb - 118); g.lineTo(64 + lw, yb); }
      g.fill();
    }
    return s.toile;
  }
  function aurore(c, L, H, cam, t) {
    for (let k = 0; k < 2; k++) {
      const y0 = H * (0.14 + k * 0.1), g = c.createLinearGradient(0, y0 - 30, 0, y0 + 170), v = k ? '90,190,220' : '110,240,190';
      g.addColorStop(0, `rgba(${v},0)`); g.addColorStop(0.35, `rgba(${v},.3)`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g;
      const o = (x) => Math.sin(x * 0.005 + t * 0.25 + k * 2 + cam.x * 0.0003) * 38 + Math.sin(x * 0.013 - t * 0.2) * 14;
      c.beginPath(); for (let x = 0; x <= L + 20; x += 20) c.lineTo(x, y0 - 30 + o(x)); for (let x = L + 20; x >= 0; x -= 20) c.lineTo(x, y0 + 150 + o(x)); c.fill();
    }
  }
  function neige(c, L, H, cam, force, t) {
    if (force <= 0.02) return;
    c.fillStyle = 'rgba(240,250,255,.75)'; c.beginPath();
    for (let i = 0; i < 150 * force; i++) {
      const z = 0.5 + hasard(i) * 0.7, l = L + 40, h = H + 40;
      const x = ((((hasard(i + 900) * 2000 - t * 45 * z + Math.sin(t + i) * 14 - cam.x * z) % l) + l) % l) - 20, y = ((((hasard(i + 500) * 900 + t * 62 * z - cam.y * z) % h) + h) % h) - 20;
      c.moveTo(x, y); c.arc(x, y, 1.1 + z * 1.5, 0, TAU);
    }
    c.fill();
  }

  // La baleine, ombre lointaine faite d'étoiles : on la devine dans la seconde moitié du niveau
  function baleine(c, x, y, k, t, a, lune = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(t * 0.3) * 0.04);
    c.globalAlpha = a; c.fillStyle = '#070920';
    const q = Math.sin(t * 0.8) * 16;
    c.beginPath(); c.moveTo(-190, 6); c.bezierCurveTo(-190, -76, -60, -92, 40, -58); c.quadraticCurveTo(130, -28, 188, -14 + q * 0.6);
    c.quadraticCurveTo(200, -52 + q, 244, -58 + q); c.quadraticCurveTo(232, -26 + q, 214, -8 + q); c.quadraticCurveTo(238, 10 + q, 240, 36 + q); c.quadraticCurveTo(204, 26 + q, 186, 6 + q * 0.6);
    c.quadraticCurveTo(80, 62, -40, 66); c.bezierCurveTo(-140, 70, -190, 50, -190, 6); c.fill();
    c.beginPath(); c.moveTo(-50, 40); c.quadraticCurveTo(-30, 100, 24, 112); c.quadraticCurveTo(14, 70, 6, 44); c.fill();
    if (lune > 0) { lueur(c, -40, 2, 120, a * lune); c.globalAlpha = a * lune; c.fillStyle = '#fff3cf'; ovale(c, -40, 2, 27, 27); } // la lune, dans son ventre
    c.fillStyle = '#dbe6ff';
    for (const [u, v, r] of [[-168, -20, 2], [-120, -62, 2.6], [-50, -72, 2], [30, -52, 2.8], [110, -26, 2], [182, -8, 2.4], [70, 34, 2], [-20, 58, 2.6], [-110, 56, 2], [10, 92, 2], [-140, 2, 3.4]]) { c.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 2 + u)); ovale(c, u, v, r, r); }
    c.restore();
  }
  function fondOcean(c, L, H, cam, p, t, e, eclairci) {
    c.fillStyle = '#fff';
    for (let i = 0; i < 150; i++) {
      c.globalAlpha = 0.3 + 0.45 * hasard(i) + 0.2 * Math.sin(t * 1.5 + i);
      const r = hasard(i + 300) * 1.8 + 0.6; c.fillRect((((hasard(i + 100) * L * 1.2 - cam.x * 0.012) % (L * 1.2)) + L * 1.2) % (L * 1.2), hasard(i + 200) * H * 0.9, r, r);
    }
    c.globalAlpha = 1;
    if (N.baleine && eclairci > 0) { c.globalAlpha = eclairci; lune(c, L * 0.7, H * 0.24, 74, t); c.globalAlpha = 1; }
    const u = e.phase >= 3 ? null : M.hoquet(e.t), sursaut = u !== null && u >= 0 && u < 0.6 ? Math.sin((u / 0.6) * Math.PI) * 22 : 0;
    if (p.t > 0.4 && (!N.noir || eclairci > 0)) baleine(c, L * (1.35 - (p.t - 0.4) * 1.5), H * 0.27 - sursaut, N.lueurLune ? 1.15 : 0.9, t, borne((p.t - 0.4) * 4, 0, 0.8), !N.lueurLune ? 0 : e.fini ? Math.max(0, Math.sin(t * 1.6)) : u !== null && u >= 0 ? borne(1.6 - u, 0, 1) : 0);
    // longues vagues, de plus en plus proches
    for (let k = 0; k < 4; k++) {
      const f = [0.05, 0.12, 0.22, 0.36][k], base = H * (0.58 + 0.11 * k) + borne(-cam.y * f * 0.35, -60, 210) - sursaut * (k + 1) * 0.4, dx = cam.x * f + k * 700 + t * (6 + k * 5);
      const vague = (x) => base + Math.sin(x * 0.006 + k * 2) * 20 + Math.sin(x * 0.017 + k + t * 0.4) * 9;
      c.fillStyle = rgb(melange(melange(p.bas, p.loin, 0.55), p.pres, k / 3));
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= L + 24; x += 24) c.lineTo(x, vague(x + dx)); c.lineTo(L, H); c.fill();
      c.strokeStyle = 'rgba(190,215,255,.22)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= L + 24; x += 24) c.lineTo(x, vague(x + dx)); c.stroke();
    }
  }
  function fond(c, L, H, cam, p, t, e, eclairci) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(p.haut)); g.addColorStop(0.85, rgb(p.bas));
    c.fillStyle = g; c.fillRect(0, 0, L, H);
    if (N.ocean) return fondOcean(c, L, H, cam, p, t, e, eclairci);
    const nuit = p.nuit;
    if (nuit > 0) {
      c.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) {
        c.globalAlpha = nuit * (0.35 + 0.45 * hasard(i) + 0.2 * Math.sin(t * 1.5 + i));
        const r = hasard(i + 300) * 1.3 + 0.5;
        c.fillRect(hasard(i + 100) * L, hasard(i + 200) * H * 0.65, r * 1.4, r * 1.4);
      }
      c.globalAlpha = nuit;
      const lx = L * 0.76 - cam.x * 0.015, ly = H * 0.24 + p.t * 240;
      lueur(c, lx, ly, 130, nuit * 0.25);
      c.globalAlpha = nuit; c.fillStyle = '#f7f0d8'; ovale(c, lx, ly, 36, 36);
      c.fillStyle = 'rgba(190,190,170,.35)'; ovale(c, lx - 10, ly - 6, 8, 7); ovale(c, lx + 12, ly + 10, 6, 5); ovale(c, lx + 8, ly - 15, 4, 4);
      c.globalAlpha = 1;
    }
    const jour = p.jour;
    if (jour > 0) {
      const sx = L * 0.72, sy = H * (0.95 - 0.5 * jour);
      lueur(c, sx, sy, 330, 0.75 * jour); c.fillStyle = '#fff2c4'; ovale(c, sx, sy, 44, 44);
    }
    if (N.aurore) aurore(c, L, H, cam, t);
    // collines puis rangées de sapins, avec parallaxe
    for (let k = 0; k < 4; k++) {
      const f = [0.05, 0.12, 0.24, 0.42][k], q = k / 3;
      const base = H * (0.6 + 0.1 * k) + borne(-cam.y * f * 0.35, -60, 210);
      const dx = cam.x * f + k * 700;
      const relief = (x) => base + Math.sin(x * 0.0042 + k * 2) * 42 + Math.sin(x * 0.011 + k) * 16;
      const teinte = melange(melange(p.bas, p.loin, 0.55), p.pres, q);
      c.fillStyle = rgb(teinte);
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= L + 24; x += 24) c.lineTo(x, relief(x + dx));
      c.lineTo(L, H); c.fill();
      if (k === 0) continue;
      const e = 24 + k * 16, img = sapin(k, teinte);
      for (let i = Math.floor(dx / e) - 1; i < (dx + L) / e + 1; i++) {
        const r = hasard(i * 3 + k * 1000); if (r < 0.25) continue;
        const wx = i * e + r * e * 0.6, x = wx - dx, h = (34 + r * 46) * (0.6 + k * 0.45), w = h * 0.26, y = relief(wx) + 8;
        if (y - h < H) c.drawImage(img, x - w, y - h, w * 2, h);
      }
    }
  }
  function nuages(c, L, H, cam, p, t) {
    if (p.voile <= 0) return;
    const [n0, pas, bas, etendue] = N.nuages;
    c.fillStyle = rgb(p.nuage, p.voile);
    for (let i = 0; i < 26; i++) {
      const x = (n0 + i * pas) * T + hasard(i) * 200 + Math.sin(t * 0.1 + i) * 30 - cam.x * 1, y = -(bas + hasard(i + 50) * etendue) * T - cam.y;
      if (x < -200 || x > L + 200 || y < -80 || y > H + 80) continue;
      const s = 0.6 + hasard(i + 9) * 0.7;
      c.beginPath(); c.roundRect(x - 95 * s, y - 8 * s, 190 * s, 24 * s, 12 * s); c.moveTo(x - 3 * s, y - 8 * s); c.arc(x - 30 * s, y - 8 * s, 27 * s, 0, TAU); c.moveTo(x + 57 * s, y - 13 * s); c.arc(x + 22 * s, y - 13 * s, 35 * s, 0, TAU); c.fill();
    }
  }
  // Tempête : feuilles et longs traits emportés devant tout le paysage
  function tempete(c, L, H, cam, t) {
    c.strokeStyle = '#c9d6e6'; c.lineWidth = 1.8; c.lineCap = 'round';
    for (let i = 0; i < (calme ? 14 : 44); i++) {
      const z = 0.5 + hasard(i) * 0.7, l = L + 300, x = ((((hasard(i + 40) * 3000 + t * (240 + 260 * z) - cam.x * z) % l) + l) % l) - 150, y = ((((hasard(i + 90) * 1400 + Math.sin(t * 0.8 + i) * 40 - cam.y * z) % H) + H) % H);
      c.globalAlpha = 0.12 + 0.14 * z; if (i % 4) { c.beginPath(); c.moveTo(x - 70 * z, y + 5); c.quadraticCurveTo(x - 25, y - 9, x, y); c.stroke(); } else { c.globalAlpha *= 1.8; c.fillStyle = '#7f6a58'; ovale(c, x, y, 7 * z, 3.4 * z, t * 5 + i); }
    }
    c.globalAlpha = 1;
  }
  function foudre(c, f, t, haut) {
    if (f.alerte > 0) {
      const r = 30 + f.alerte * 24;
      c.globalAlpha = 0.35 + 0.5 * f.alerte * (0.6 + 0.4 * Math.sin(t * 40)); c.fillStyle = '#bfe9ff'; ovale(c, f.x, f.y, r, 9);
      c.strokeStyle = '#e9f8ff'; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 5; i++) { const x = f.x + (hasard(i + Math.floor(t * 14)) - 0.5) * 60, y = f.y - hasard(i * 3 + Math.floor(t * 14)) * 46; c.moveTo(x, y); c.lineTo(x + 5, y - 9); c.lineTo(x - 2, y - 11); c.lineTo(x + 3, y - 20); }
      c.stroke(); c.globalAlpha = 1;
    }
    if (f.frappe) {
      const g = Math.floor(t * 24);
      for (const [l, a] of [[24, 0.28], [10, 0.7], [4, 1]]) {
        c.strokeStyle = l === 4 ? '#ffffff' : '#9fdcff'; c.globalAlpha = a; c.lineWidth = l; c.lineJoin = 'round'; c.beginPath(); c.moveTo(f.x, f.y);
        for (let y = f.y - 46, i = 0; y > haut - 60; y -= 46, i++) c.lineTo(f.x + (hasard(i + g) - 0.5) * 44, y);
        c.stroke();
      }
      c.globalAlpha = 1; lueur(c, f.x, f.y, 90, 0.8);
    }
  }
  function pluie(c, L, H, cam, force, t) {
    if (force <= 0.02) return;
    c.strokeStyle = 'rgba(200,225,235,.34)'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < 170 * force; i++) {
      const z = 0.6 + hasard(i) * 0.6, y = (hasard(i + 500) * 900 + t * 950 * z - cam.y) % (H + 60), x = (hasard(i + 900) * 2000 + t * 170 - cam.x * z - y * 0.1) % (L + 60);
      const px = (x < 0 ? x + L + 60 : x) - 30, py = (y < 0 ? y + H + 60 : y) - 30;
      c.moveTo(px, py); c.lineTo(px + 4 * z, py + 22 * z);
    }
    c.stroke();
  }

  Object.assign(globalThis.PINCEAUX, { neige, fond, nuages, tempete, foudre, pluie, lune });
})();
