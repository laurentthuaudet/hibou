// Tout le rendu, dessiné au canvas (aucune image).
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  const COULEURS = ['haut', 'bas', 'loin', 'pres', 'terre', 'fond', 'herbe', 'feuille', 'nuage'];
  const heure = (h) => { const o = { neige: 0, ...h }; COULEURS.forEach((k) => { o[k] = hex(h[k]); }); return o; };
  let N, heures, eclaircie, decor;
  function charger() {
    N = M.N; heures = N.heures.map(heure); eclaircie = N.eclaircie && heure(N.eclaircie);
    decor = [];
    N.sols.forEach(([a, b, h, , aspect], i) => {
      if (b - a < 5 || aspect) return;
      for (let x = a + 2; x < b - 1.5; x += 3.2 + hasard(x * 3 + i) * 3) if (!N.sansArbres.some(([u, v]) => x > u && x < v)) decor.push({ x, h, g: x * 9 + i });
    });
  }
  const fondre = (a, b, k) => { const o = {}; for (const c in a) o[c] = Array.isArray(a[c]) ? melange(a[c], b[c], k) : a[c] + (b[c] - a[c]) * k; return o; };
  function palette(t, eclairci) {
    let i = 1;
    while (i < heures.length - 1 && t > heures[i].t) i++;
    const a = heures[i - 1], b = heures[i];
    const p = fondre(a, b, borne((t - a.t) / (b.t - a.t), 0, 1));
    return eclairci > 0 && eclaircie ? { ...fondre(p, eclaircie, eclairci), t } : { ...p, t };
  }

  const halo = document.createElement('canvas');
  halo.width = halo.height = 64;
  { const g = halo.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,240,170,1)'); d.addColorStop(0.18, 'rgba(255,214,100,.65)'); d.addColorStop(1, 'rgba(255,190,70,0)');
    g.fillStyle = d; g.fillRect(0, 0, 64, 64); }
  const lueur = (c, x, y, r, a = 1) => { c.globalAlpha = a; c.drawImage(halo, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const ovale = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };

  // ---------- Hibou (Plumo et le Maître) ----------
  const PLUMO = { corps: '#8f6440', sombre: '#6b4629', ventre: '#f0dcb4', disque: '#f8ebcd', iris: '#ffc531', echarpe: '#e2543a' };
  const GRAND_DUC = { corps: '#6e6a68', sombre: '#4b4848', ventre: '#d9d4c8', disque: '#efeade', iris: '#ff9e2c', echarpe: null };

  const MIRETTE = { corps: '#b7a08a', sombre: '#86705d', ventre: '#fff4e2', disque: '#fffaf0', iris: '#59b6a7', echarpe: '#f0b93a', sansAigrettes: true };

  function aile(c, cote, angle, longueur, teintes) {
    c.save(); c.scale(cote, 1); c.translate(11, -23); c.rotate(angle);
    c.fillStyle = teintes.sombre;
    c.beginPath(); c.moveTo(-3, -5); c.quadraticCurveTo(longueur * 0.6, -11, longueur, 0);
    c.quadraticCurveTo(longueur * 0.95, 7, longueur * 0.76, 5); c.quadraticCurveTo(longueur * 0.7, 13, longueur * 0.5, 9);
    c.quadraticCurveTo(longueur * 0.42, 16, longueur * 0.24, 11); c.quadraticCurveTo(4, 14, -3, 7); c.fill();
    c.strokeStyle = teintes.corps; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(2, -2); c.quadraticCurveTo(longueur * 0.5, -6, longueur * 0.82, 0); c.stroke();
    c.restore();
  }
  // h = { dir, vx, vy, auSol, ouvert (0..1), battu (s), marche, clin, ecrase, inquiet }
  function hibou(c, x, y, h, t, teintes = PLUMO, echelle = 1) {
    c.save(); c.translate(x, y);
    const et = h.ecrase || 0;
    c.scale(echelle * (1 + et), echelle * (1 - et));
    if (h.nage) { c.translate(0, -20); c.rotate(borne(h.vx / 500, -0.5, 0.5) * (h.vy > 150 ? -1 : 1)); c.translate(0, 20); }
    else if (!h.auSol) c.rotate(borne(h.vx / 1500, -0.2, 0.2));
    const d = h.dir, pas = h.auSol && Math.abs(h.vx) > 20 ? h.marche : 0;
    const balance = Math.sin(pas) * 1.6;
    // pattes
    c.fillStyle = '#e8923c';
    const leve = (s) => (h.auSol ? Math.max(0, Math.sin(pas + s)) * 5 : -3);
    ovale(c, -6 + d * Math.cos(pas) * 3, -2 - leve(0), 5, 2.6); ovale(c, 6 - d * Math.cos(pas) * 3, -2 - leve(Math.PI), 5, 2.6);
    c.translate(0, -Math.abs(balance) * 0.8); c.rotate(balance * 0.02);
    // écharpe au vent
    if (teintes.echarpe) {
      c.strokeStyle = teintes.echarpe; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-d * 8, -23);
      const v = borne(Math.abs(h.vx) / 270, 0, 1), o = Math.sin(t * 9) * 3;
      c.quadraticCurveTo(-d * (14 + 8 * v), -20 + o * 0.5, -d * (15 + 17 * v), -12 - 10 * v + o - borne(h.vy / 40, -8, 12)); c.stroke();
    }
    // ailes ouvertes derrière le corps
    if (h.ouvert > 0.05) {
      const bat = h.battu < 0.3 ? Math.sin((h.battu / 0.3) * Math.PI) * 1.2 : Math.sin(t * 5) * 0.06;
      const a = 1.25 - h.ouvert * 1.5 + bat;
      aile(c, 1, a, 20 + 15 * h.ouvert, teintes); aile(c, -1, a, 20 + 15 * h.ouvert, teintes);
    }
    // corps
    c.fillStyle = teintes.corps; ovale(c, 0, -18, 16, 17);
    c.fillStyle = teintes.ventre; ovale(c, d * 3, -13, 11, 11.5);
    c.strokeStyle = teintes.corps; c.lineWidth = 1.6; c.lineCap = 'round';
    for (const [px, py] of [[-4, -13], [3, -13], [-0.5, -8], [6, -8]]) { c.beginPath(); c.moveTo(d * 3 + px - 3, py); c.lineTo(d * 3 + px - 1, py + 2); c.lineTo(d * 3 + px + 1, py); c.stroke(); }
    if (h.ouvert <= 0.05) { c.fillStyle = teintes.sombre; ovale(c, -d * 11, -17, 6, 12, d * 0.25); }
    if (teintes.echarpe) { c.fillStyle = teintes.echarpe; ovale(c, 0, -23, 14, 4.5); }
    // tête et aigrettes
    c.translate(0, borne(h.vy / 200, -2, 2));
    c.fillStyle = teintes.corps;
    if (!teintes.sansAigrettes) for (const s of [-1, 1]) {
      const tombe = h.inquiet ? 4 : 0;
      c.beginPath(); c.moveTo(s * 4, -43); c.quadraticCurveTo(s * 10, -47, s * (16 + tombe), -53 + tombe * 2); c.quadraticCurveTo(s * 18, -44, s * 16, -35); c.fill();
    }
    ovale(c, 0, -34, 17.5, 13.5);
    c.fillStyle = teintes.disque; ovale(c, -7 + d * 3, -33, 9, 9.5); ovale(c, 7 + d * 3, -33, 9, 9.5);
    const ferme = h.clin;
    for (const s of [-1, 1]) {
      const ox = s * 7 + d * 3;
      if (ferme) { c.strokeStyle = teintes.sombre; c.lineWidth = 2; c.beginPath(); c.arc(ox, -34, 5, 0.2, Math.PI - 0.2); c.stroke(); continue; }
      c.fillStyle = teintes.iris; ovale(c, ox, -33.5, 6.4, 6.8);
      c.fillStyle = '#1d1a1a'; ovale(c, ox + d * 1.5, -33.5 + borne(h.vy / 300, -1.5, 1.5), h.inquiet ? 2.6 : 4, h.inquiet ? 2.8 : 4.4);
      c.fillStyle = '#fff'; ovale(c, ox + d * 1.5 + 1.4, -35.5, 1.5, 1.5);
    }
    c.fillStyle = '#e8843c'; c.beginPath(); c.moveTo(d * 4 - 3.4, -30); c.lineTo(d * 4 + 3.4, -30); c.lineTo(d * 4.6, -23.5); c.fill();
    if (teintes === GRAND_DUC) { // lunettes et sourcils
      c.strokeStyle = '#c99b3f'; c.lineWidth = 1.7;
      for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 7 + d * 3, -33.5, 7.6, 0, TAU); c.stroke(); }
      c.strokeStyle = '#efeade'; c.lineWidth = 3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4 + d * 3, -42); c.lineTo(s * 14 + d * 3, -46); c.stroke(); }
    }
    c.restore();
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

  // ---------- Corbeaux ----------
  // h = { dir, etat: 'pose'|'vol'|'charge'|'assomme', roi, ombre, ouvert }
  function corbeau(c, x, y, h, t, echelle = 1) {
    c.save(); c.translate(x, y); c.scale(echelle * h.dir, echelle);
    const vole = h.etat === 'vol', charge = h.etat === 'charge', ko = h.etat === 'assomme';
    if (ko) { c.translate(0, 4); c.rotate(-0.28 + Math.sin(t * 5) * 0.03); }
    if (charge) c.rotate(0.12);
    const NOIR = '#1d2230', BLEU = '#38435c', battue = vole ? Math.sin(t * 9) * 0.8 : charge ? -0.5 : h.ouvert ? -0.35 + Math.sin(t * 7) * 0.25 : 0;
    c.fillStyle = NOIR; // queue
    c.beginPath(); c.moveTo(-22, -30); c.lineTo(-66, -22 + (ko ? 14 : 0)); c.lineTo(-60, -13); c.lineTo(-68, -6); c.lineTo(-20, -12); c.fill();
    c.strokeStyle = '#c9913d'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); // pattes
    if (vole || charge) { c.moveTo(-6, -8); c.lineTo(-18, 0); c.moveTo(6, -8); c.lineTo(-4, 1); } else { c.moveTo(-8, -10); c.lineTo(-8, 0); c.lineTo(-1, 0); c.moveTo(8, -10); c.lineTo(8, 0); c.lineTo(15, 0); }
    c.stroke();
    const ailes = (cx, teinte) => {
      c.save(); c.translate(cx, -38); c.rotate(vole || h.ouvert ? battue : charge ? 0.25 : ko ? 0.5 : 0); c.fillStyle = teinte;
      c.beginPath();
      if (vole || h.ouvert) { c.moveTo(8, 6); c.quadraticCurveTo(-14, -44, -66, -56); c.lineTo(-58, -40); c.lineTo(-68, -34); c.lineTo(-54, -24); c.lineTo(-60, -14); c.lineTo(-42, -8); c.lineTo(-42, 4); c.quadraticCurveTo(-14, 16, 8, 6); }
      else { c.moveTo(14, -6); c.quadraticCurveTo(-14, -18, -50, 8); c.lineTo(-40, 10); c.lineTo(-44, 18); c.lineTo(-28, 17); c.quadraticCurveTo(4, 24, 14, -6); }
      c.fill(); c.restore();
    };
    if (vole || h.ouvert) { c.save(); c.scale(-1, 1); ailes(0, NOIR); c.restore(); }
    c.fillStyle = NOIR; ovale(c, 0, -30, 31, 24, -0.18); ovale(c, 18, -56, 19, 18);
    c.fillStyle = BLEU; ovale(c, 9, -24, 16, 13, -0.3);
    ailes(0, vole || h.ouvert ? NOIR : '#2a3245');
    c.fillStyle = '#8b8f99'; // bec
    const ouvre = charge || ko ? 5 : 0;
    c.beginPath(); c.moveTo(30, -64); c.quadraticCurveTo(52, -63, 62, -51); c.lineTo(32, -53); c.fill();
    c.fillStyle = '#6d727d'; c.beginPath(); c.moveTo(32, -53); c.lineTo(54, -49 + ouvre); c.lineTo(31, -47 + ouvre * 0.5); c.fill();
    if (ko) { c.strokeStyle = '#ffd24d'; c.lineWidth = 3; c.beginPath(); c.moveTo(18, -64); c.lineTo(28, -55); c.moveTo(28, -64); c.lineTo(18, -55); c.stroke(); }
    else { c.fillStyle = charge ? '#ff6a3c' : '#ffd24d'; ovale(c, 23, -60, 6, 6.4); c.fillStyle = '#14161d'; ovale(c, 25, -60, 2.8, 3.6); c.strokeStyle = NOIR; c.lineWidth = 4; c.beginPath(); c.moveTo(14, -69); c.lineTo(31, -64); c.stroke(); }
    if (h.roi) {
      c.save(); c.translate(15, -72); c.rotate(-0.16 + (ko ? -0.3 : 0)); c.fillStyle = '#f0b93a';
      c.beginPath(); c.moveTo(-15, 3); c.lineTo(-18, -16); c.lineTo(-8, -7); c.lineTo(0, -21); c.lineTo(8, -7); c.lineTo(18, -16); c.lineTo(15, 3); c.fill();
      c.fillStyle = '#d9503f'; ovale(c, 0, -3, 3.4, 3.4); c.fillStyle = '#fff0b8'; for (const [a, b] of [[-18, -17], [0, -22], [18, -17]]) ovale(c, a, b, 2.6, 2.6);
      c.restore();
    }
    c.restore();
    if (h.ombre) {
      for (let i = 0; i < 9; i++) { const a = t * 1.6 + (i * TAU) / 9; c.fillStyle = `rgba(14,10,24,${0.34 + 0.12 * Math.sin(t * 4 + i)})`; ovale(c, x + Math.cos(a) * 50, y - 38 + Math.sin(a) * 38, 32, 28); }
      c.strokeStyle = 'rgba(164,132,220,.7)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y - 38, 80 + Math.sin(t * 5) * 4, 64, 0, 0, TAU); c.stroke();
    }
    if (ko) for (let i = 0; i < 4; i++) { const a = t * 4 + (i * TAU) / 4; c.fillStyle = '#ffe58a'; etoile(c, x + h.dir * 14 + Math.cos(a) * 36, y - 88 * echelle + Math.sin(a) * 9, 6); }
  }
  function etoile(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
  function plumeNoire(c, q, t, sol) {
    if (q.t < 0.65) { // ombre au sol : elle annonce où la plume va tomber
      c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 30); c.fillStyle = '#ff8a5c'; ovale(c, q.x, sol, 26, 5); c.globalAlpha = 1;
    }
    c.save(); c.translate(q.x + (q.t < 0.65 ? Math.sin(t * 40) * 2 : 0), q.y); c.fillStyle = '#232a3c';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-13, -26, 0, -52); c.quadraticCurveTo(13, -26, 0, 0); c.fill();
    c.strokeStyle = '#8b97b5'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -46); c.stroke(); c.restore();
  }
  function grandeLanterne(c, x, y, t, vive) {
    lueur(c, x, y - 96, vive ? 230 + Math.sin(t * 3) * 10 : 150, vive ? 0.9 : 0.55);
    c.fillStyle = '#5c4a3a'; c.fillRect(x - 5, y - 52, 10, 54); c.fillRect(x - 24, y - 6, 48, 8);
    c.fillStyle = '#ffdf7e'; c.beginPath(); c.roundRect(x - 23, y - 124, 46, 66, 10); c.fill(); c.fillStyle = '#fffbe0'; ovale(c, x, y - 88, 9, 15 + Math.sin(t * 8) * 2);
    c.strokeStyle = '#a8792f'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 23, y - 124, 46, 66, 10); c.moveTo(x - 30, y - 126); c.lineTo(x, y - 146); c.lineTo(x + 30, y - 126); c.closePath(); c.stroke();
  }

  // ---------- Givre ----------
  function cristal(c, b, reste, t) {
    const actif = reste > 0, fin = actif && reste < 1.2 && Math.sin(t * 28) > 0;
    c.globalAlpha = actif ? (fin ? 0.45 : 0.95) : 0.2;
    if (actif) lueur(c, b.x + b.w / 2, b.y + 10, b.w * 0.85, 0.3);
    c.globalAlpha = actif ? (fin ? 0.45 : 0.95) : 0.45;
    c.fillStyle = '#8fe3ee'; c.strokeStyle = '#e8fdff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + b.w, b.y); c.lineTo(b.x + b.w * 0.9, b.y + 15); c.lineTo(b.x + b.w * 0.7, b.y + 12); c.lineTo(b.x + b.w * 0.56, b.y + 31); c.lineTo(b.x + b.w * 0.4, b.y + 13); c.lineTo(b.x + b.w * 0.22, b.y + 22); c.closePath();
    if (actif) c.fill(); else c.setLineDash([6, 6]);
    c.stroke(); c.setLineDash([]);
    if (actif) { c.fillStyle = '#d9fbff'; c.beginPath(); c.moveTo(b.x + 6, b.y + 2); c.lineTo(b.x + b.w - 8, b.y + 2); c.lineTo(b.x + b.w * 0.55, b.y + 9); c.fill(); }
    c.globalAlpha = 1;
  }
  function stalactite(c, s, t) {
    if (s.brisee) return;
    const x = s.x + (s.tremble ? Math.sin(t * 75) * 3 : 0), y = s.pointe - 58;
    c.fillStyle = '#a9dcea'; c.beginPath(); c.moveTo(x - 19, y - 3); c.lineTo(x + 19, y - 3); c.lineTo(x + 9, y + 26); c.lineTo(x, y + 58); c.lineTo(x - 8, y + 30); c.fill();
    c.fillStyle = '#e6fbff'; c.beginPath(); c.moveTo(x - 12, y - 3); c.lineTo(x - 2, y - 3); c.lineTo(x - 2, y + 40); c.fill();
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

  // ---------- Fond ----------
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

  // ---------- Décor du niveau ----------
  function arbre(c, x, y, g, p) {
    const h = 110 + hasard(g) * 90, w = 14 + hasard(g + 1) * 8;
    c.fillStyle = rgb(melange(p.terre, p.fond, 0.45));
    c.beginPath(); c.moveTo(x - w, y + 4); c.quadraticCurveTo(x - w * 0.4, y - h * 0.4, x - w * 0.35, y - h); c.lineTo(x + w * 0.35, y - h); c.quadraticCurveTo(x + w * 0.4, y - h * 0.4, x + w, y + 4); c.fill();
    for (let i = 0; i < 5; i++) {
      c.fillStyle = rgb(melange(p.feuille, p.fond, 0.5 - i * 0.08));
      ovale(c, x + (hasard(g + i * 7) - 0.5) * 96, y - h - (hasard(g + i * 5) - 0.25) * 62, 44 - i * 2, 34 - i * 2);
    }
  }
  // Coraux et algues, à la place des arbres
  function corail(c, x, y, g, p, t) {
    const genre = hasard(g + 2), couleur = rgb(melange(p.feuille, p.fond, 0.1 + hasard(g + 3) * 0.35)); c.strokeStyle = c.fillStyle = couleur; c.lineCap = 'round';
    if (genre < 0.4) { // algues
      c.lineWidth = 7; c.beginPath();
      for (let i = -1; i <= 1; i++) { const h = 50 + hasard(g + i) * 60, o = Math.sin(t * 1.2 + g + i) * 12; c.moveTo(x + i * 13, y + 3); c.bezierCurveTo(x + i * 13 - 14, y - h * 0.35, x + i * 13 + 14 + o * 0.5, y - h * 0.65, x + i * 13 + o, y - h); } c.stroke();
    } else if (genre < 0.75) { // corail branchu
      const h = 48 + hasard(g) * 34; c.lineWidth = 10; c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x, y - h);
      for (const [k, s] of [[0.3, -1], [0.5, 1], [0.72, -0.7]]) { c.moveTo(x, y - h * k); c.quadraticCurveTo(x + s * 27, y - h * k, x + s * 27, y - h * (k + 0.42)); } c.stroke();
    } else { // corail boule
      const r = 24 + hasard(g) * 14; c.beginPath(); c.arc(x, y + 3, r, Math.PI, TAU); c.fill();
      c.strokeStyle = rgb(melange(p.feuille, [255, 255, 255], 0.3), 0.6); c.lineWidth = 2.5; for (const k of [0.4, 0.7]) { c.beginPath(); c.ellipse(x, y + 3, r * k, r * 0.86, 0, Math.PI, TAU); c.stroke(); }
    }
  }
  const PIERRE = hex('#8b8478'), OMBRE = hex('#3a3835');
  function briques(c, x, y0, l, y1, cam, H, couleur) { // joints d'un mur, limités à l'écran
    c.save(); c.beginPath(); c.rect(x, y0, l, y1 - y0); c.clip();
    c.strokeStyle = couleur; c.lineWidth = 2; c.beginPath();
    for (let r = Math.floor(Math.max(y0, cam.y) / 24); r * 24 < Math.min(y1, cam.y + H); r++) {
      c.moveTo(x, r * 24); c.lineTo(x + l, r * 24);
      for (let k = Math.floor(x / 48); k * 48 < x + l; k++) { const bx = k * 48 + (r & 1) * 24; c.moveTo(bx, r * 24); c.lineTo(bx, r * 24 + 24); }
    }
    c.stroke(); c.restore();
  }
  function mur(c, s, p, cam, H, bas) {
    const base = melange(PIERRE, p.fond, 0.42);
    c.fillStyle = rgb(base); c.fillRect(s.x, s.y, s.w, bas - s.y);
    briques(c, s.x, s.y, s.w, bas, cam, H, rgb(melange(base, OMBRE, 0.5)));
    c.fillStyle = rgb(melange(base, [255, 245, 220], 0.22)); c.fillRect(s.x - 3, s.y - 2, s.w + 6, 7);
  }
  function interieurs(c, p, cam, H, visible, t) {
    (N.cavernes || []).forEach(([a, b, bas, haut]) => {
      if (!visible(a * T, (b - a) * T)) return;
      const sombre = melange(p.fond, [8, 8, 12], 0.45); c.fillStyle = rgb(sombre);
      if (N.tempete) { // salles ouvertes sur la nuit : l'ombre gagne peu à peu, sans coupure
        const g = c.createLinearGradient(a * T, 0, b * T, 0), k = 5 / (b - a); g.addColorStop(0, rgb(sombre, 0)); g.addColorStop(k, rgb(sombre)); g.addColorStop(1 - k, rgb(sombre)); g.addColorStop(1, rgb(sombre, 0)); c.fillStyle = g;
      }
      c.fillRect(a * T - 2, -haut * T, (b - a) * T + 4, (haut - bas) * T + 4);
    });
    if (!N.clocher) return;
    const [a, b, bas, haut] = N.clocher, x = a * T, l = (b - a) * T, y0 = -haut * T, y1 = -bas * T;
    if (!visible(x, l)) return;
    const base = melange(OMBRE, p.fond, 0.45);
    c.fillStyle = rgb(base); c.fillRect(x - 2, y0, l + 4, y1 - y0 + 4);
    briques(c, x, y0, l, y1, cam, H, rgb(melange(base, [0, 0, 0], 0.22)));
    for (const [fx, fh] of [[133, 9], [142, 13], [138, 17], [133, 24], [141.5, 26.5], [138, 36], [138, 42]]) { // fenêtres
      const px = fx * T, py = -fh * T;
      c.fillStyle = rgb(melange(p.haut, p.bas, 0.7)); c.beginPath(); c.moveTo(px - 24, py + 34); c.lineTo(px - 24, py - 14); c.arc(px, py - 14, 24, Math.PI, TAU); c.lineTo(px + 24, py + 34); c.fill();
      c.strokeStyle = rgb(melange(base, [0, 0, 0], 0.4)); c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(px, py - 38); c.lineTo(px, py + 34); c.moveTo(px - 24, py); c.lineTo(px + 24, py); c.stroke();
    }
  }
  function cloche(c, k, sonnee, t) {
    const x = N.cloche.x * T, y = -N.cloche.h * T;
    c.strokeStyle = '#5a4030'; c.lineWidth = 11; c.lineCap = 'butt'; c.beginPath();
    for (const s of [-1, 1]) { c.moveTo(x + s * 70, y + 5 * T); c.lineTo(x + s * 58, y + 6); } c.stroke();
    c.fillStyle = '#74543c'; c.beginPath(); c.roundRect(x - 72, y, 144, 15, 5); c.fill();
    c.save(); c.translate(x, y + 14); c.rotate(Math.sin(t * 9) * 0.45 * k);
    if (sonnee) lueur(c, 0, 60, 120, 0.35 + k * 0.5);
    c.fillStyle = '#6b5a3a'; ovale(c, Math.sin(t * 9 - 1) * 14 * k, 103, 9, 10);
    c.fillStyle = sonnee ? '#e0a83c' : '#94713f';
    c.beginPath(); c.moveTo(-14, 2); c.quadraticCurveTo(-34, 14, -36, 58); c.quadraticCurveTo(-38, 82, -52, 96); c.lineTo(52, 96); c.quadraticCurveTo(38, 82, 36, 58); c.quadraticCurveTo(34, 14, 14, 2); c.fill();
    c.fillStyle = sonnee ? '#fbd77e' : '#ad8a55'; c.fillRect(-41, 74, 82, 5); c.beginPath(); c.moveTo(-22, 20); c.quadraticCurveTo(-29, 38, -29, 64); c.lineTo(-20, 64); c.quadraticCurveTo(-20, 38, -14, 18); c.fill();
    if (!sonnee) { c.fillStyle = 'rgba(150,70,35,.55)'; ovale(c, 14, 40, 11, 15, 0.3); ovale(c, -8, 86, 15, 6); ovale(c, 26, 70, 7, 9); }
    c.restore();
  }
  function bourrasque(c, [a, b, bas, haut], t) {
    c.strokeStyle = '#e8f4f6'; c.lineWidth = 2.4; c.lineCap = 'round';
    const l = (b - a) * T;
    for (let i = 0; i < 26; i++) {
      const k = (t * (0.32 + hasard(i) * 0.2) + hasard(i + 20)) % 1, x = a * T + k * l, y = -(bas + (haut - bas) * hasard(i + 60)) * T + Math.sin(k * 9 + i) * 12;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.5; c.beginPath(); c.moveTo(x - 90, y); c.quadraticCurveTo(x - 40, y - 12, x, y); c.stroke();
      if (i % 3 === 0) { c.fillStyle = '#cf7a30'; c.globalAlpha *= 1.8; ovale(c, x + 14, y + 8, 7, 3.6, t * 6 + i); }
    }
    c.globalAlpha = 1;
  }
  // Grand vent : filets et feuilles qui défilent dans son sens ; ceux d'une girouette ont sa couleur
  function grandVent(c, f, sens, t, cam, L, H) {
    const [a, b, bas, haut] = f.z, x0 = a * T, l = (b - a) * T, y0 = -haut * T, h = (haut - bas) * T, [sx, sy] = sens, long = sx ? l : h, large = sx ? h : l;
    const teinte = f.dirs ? N.girouettes[f.g].teinte : '#dce8f2', n = Math.min(95, Math.round((l * h) / 5600)), v = (f.v || M.P.grandVent) * 0.8;
    c.strokeStyle = teinte; c.lineCap = 'round'; c.lineWidth = 3.2;
    for (let i = 0; i < n; i++) {
      const k = (hasard(i + a) + (t * v * (0.8 + hasard(i + 3) * 0.4)) / long) % 1, w = 12 + hasard(i + 60 + bas) * (large - 24) + Math.sin(k * 8 + i) * 6, s = sx || -sy, u = s > 0 ? k * long : (1 - k) * long;
      const x = x0 + (sx ? u : w), y = y0 + (sx ? w : u); if (x < cam.x - 60 || x > cam.x + L + 60 || y < cam.y - 60 || y > cam.y + H + 60) continue;
      c.globalAlpha = Math.min(1, Math.sin(k * Math.PI) * 1.6) * 0.78; c.save(); c.translate(x, y); c.rotate(Math.atan2(-sy, sx));
      if (i % 4 === 0) { c.fillStyle = f.dirs ? teinte : i % 8 ? '#c98a4b' : '#a9b56a'; c.globalAlpha = Math.min(1, c.globalAlpha * 1.7); ovale(c, 0, 0, 8, 4, Math.sin(t * 7 + i) * 0.9); }
      else { c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-8, -7, 18, 0); if (i % 4 === 1) { c.moveTo(9, -7); c.lineTo(18, 0); c.lineTo(9, 7); } c.stroke(); }
      c.restore();
    }
    c.globalAlpha = 1;
  }
  function girouette(c, q, a, t) {
    const x = q.x * T, y = -q.h * T, haut = y - 92; lueur(c, x, haut, 66 + Math.sin(t * 3) * 4, 0.55);
    c.fillStyle = '#4a4653'; c.fillRect(x - 3.5, haut, 7, 92); c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x + 17, y); c.lineTo(x + 5, y - 13); c.lineTo(x - 5, y - 13); c.fill();
    c.save(); c.translate(x, haut); c.rotate(a + Math.sin(t * 5) * 0.05); c.fillStyle = q.teinte; c.strokeStyle = '#2a2433'; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(42, 0); c.lineTo(17, -17); c.lineTo(17, -6); c.lineTo(-22, -6); c.lineTo(-36, -16); c.lineTo(-30, 0); c.lineTo(-36, 16); c.lineTo(-22, 6); c.lineTo(17, 6); c.lineTo(17, 17); c.closePath(); c.stroke(); c.fill(); c.restore();
    c.fillStyle = '#fff6df'; ovale(c, x, haut, 5, 5);
  }
  function rafale(c, q, r, t, cam, L) {
    const [a, b, bas, haut, v] = q, s = Math.sign(v), force = r.souffle ? 1 : r.alerte * 0.55, vite = r.souffle ? 1500 : 420; if (!force) return;
    c.strokeStyle = r.souffle ? '#f2f7fb' : '#ffd9a0'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const l = (b - a) * T, k = (hasard(i) + (t * vite) / l) % 1, x = (s > 0 ? a * T + k * l : b * T - k * l), y = -(bas + 0.15 + hasard(i + 80) * (haut - bas) * 0.75) * T; if (x < cam.x - 90 || x > cam.x + L + 90) continue;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.65 * force; if (i % 3) { c.beginPath(); c.moveTo(x - s * 80, y); c.quadraticCurveTo(x - s * 30, y - 8, x, y); c.stroke(); } else { c.fillStyle = '#c98a4b'; ovale(c, x, y, 9, 4, t * 12 + i); }
    }
    c.globalAlpha = 1;
  }
  function rocher(c, s, p) {
    const base = melange(PIERRE, p.fond, 0.35), g = c.createLinearGradient(0, s.y, 0, s.y + s.h); g.addColorStop(0, rgb(melange(base, [255, 255, 255], 0.18))); g.addColorStop(1, rgb(base));
    c.fillStyle = g; c.beginPath(); c.moveTo(s.x - 9, s.y + s.h + 3); c.quadraticCurveTo(s.x - 8, s.y + 14, s.x + 6, s.y); c.lineTo(s.x + s.w - 6, s.y); c.quadraticCurveTo(s.x + s.w + 8, s.y + 16, s.x + s.w + 9, s.y + s.h + 3); c.fill();
    c.strokeStyle = rgb(melange(base, OMBRE, 0.6)); c.lineWidth = 2.5; c.beginPath(); c.moveTo(s.x + 14, s.y + 12); c.lineTo(s.x + 24, s.y + 30); c.lineTo(s.x + 18, s.y + 46); c.moveTo(s.x + s.w - 14, s.y + 22); c.lineTo(s.x + s.w - 20, s.y + 38); c.stroke();
    c.fillStyle = rgb(p.herbe); ovale(c, s.x + s.w / 2, s.y + 1, s.w * 0.42, 5);
  }
  function plumeSemee(c, x, y, t, i) {
    lueur(c, x, y - 8, 25, 0.3); c.save(); c.translate(x, y - 5); c.rotate(-1.1 + Math.sin(t * 2.2 + i) * 0.22); c.fillStyle = '#fff4e2'; ovale(c, 0, -10, 5, 15); c.strokeStyle = '#b7a08a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -20); c.stroke(); c.restore();
  }
  // Le bateau à roues : (x, y) au sol, sous sa poupe ; il roule vers la droite
  function bateauPirate(c, x, y, t, roule, passagers = true) {
    const r = (px, ry) => { c.save(); c.translate(px, -ry); c.fillStyle = '#2a1c1a'; ovale(c, 0, 0, ry, ry); c.fillStyle = '#a06a3c'; ovale(c, 0, 0, ry * 0.8, ry * 0.8); c.fillStyle = '#2a1c1a'; ovale(c, 0, 0, ry * 0.62, ry * 0.62); c.rotate(roule / ry); c.strokeStyle = '#c48a52'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; c.moveTo(-Math.cos(a) * ry * 0.72, -Math.sin(a) * ry * 0.72); c.lineTo(Math.cos(a) * ry * 0.72, Math.sin(a) * ry * 0.72); } c.stroke(); c.fillStyle = '#f0b93a'; ovale(c, 0, 0, 6, 6); c.restore(); };
    c.save(); c.translate(x, y + (roule ? Math.sin(t * 17) * 1.5 : 0));
    for (const [m, h] of [[190, 185], [320, 150]]) {
      c.fillStyle = '#6b4629'; c.fillRect(m - 5, -120 - h, 10, h + 20); const g = Math.sin(t * 3 + m) * 6; c.fillStyle = '#4a4266'; c.beginPath(); c.moveTo(m - 50, -108 - h); c.lineTo(m + 46, -108 - h); c.quadraticCurveTo(m + 74 + g, -112 - h / 2, m + 52, -150); c.lineTo(m - 52, -150); c.quadraticCurveTo(m - 22 + g, -112 - h / 2, m - 50, -108 - h); c.fill();
      if (m === 190) { c.fillStyle = '#efe6d2'; ovale(c, m + 14, -222, 18, 16); c.fillRect(m + 5, -212, 18, 12); c.fillStyle = '#4a4266'; ovale(c, m + 8, -222, 4.5, 5); ovale(c, m + 21, -222, 4.5, 5); }
    }
    if (passagers) {
      hibou(c, 72, -146, { dir: -1, vx: 0, vy: 0, auSol: true, ouvert: 0, battu: 9, marche: 0, clin: t % 3 < 0.12, inquiet: true }, t, MIRETTE, 0.9);
      c.save(); c.translate(22, -172 + Math.sin(t * 6) * 2); c.scale(-1, 1); c.fillStyle = '#d8432f'; ovale(c, 0, 0, 12, 18); ovale(c, 0, -19, 11, 10); c.fillStyle = '#2f7fd0'; ovale(c, -8, 2, 5, 13, 0.2); c.fillStyle = '#ffd24d'; ovale(c, -8, -4, 4, 5); c.fillStyle = '#fff'; ovale(c, 3, -21, 4.4, 4.4); c.fillStyle = '#1d1a1a'; ovale(c, 4, -21, 2, 2); c.fillStyle = '#efe0b8'; c.beginPath(); c.moveTo(9, -25); c.quadraticCurveTo(21, -21, 12, -10); c.lineTo(8, -15); c.fill(); c.restore();
    }
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.moveTo(0, -156); c.lineTo(110, -156); c.lineTo(118, -118); c.lineTo(370, -112); c.quadraticCurveTo(430, -118, 470, -146); c.quadraticCurveTo(445, -46, 372, -34); c.lineTo(34, -34); c.quadraticCurveTo(8, -70, 0, -156); c.fill();
    c.strokeStyle = '#5a3520'; c.lineWidth = 3; c.beginPath(); for (const v of [-94, -74, -54]) { c.moveTo(14, v); c.lineTo(420, v - 3); } c.stroke(); c.strokeStyle = '#d9a13c'; c.lineWidth = 6; c.beginPath(); c.moveTo(1, -156); c.lineTo(110, -156); c.lineTo(118, -116); c.lineTo(370, -110); c.quadraticCurveTo(430, -116, 468, -144); c.stroke();
    for (const v of [160, 235, 310]) { c.fillStyle = '#2a1c1a'; ovale(c, v, -84, 12, 12); } c.fillStyle = '#ffd98a'; c.fillRect(28, -138, 22, 25); c.fillRect(64, -138, 22, 25); lueur(c, 57, -126, 80, 0.5);
    r(68, 32); r(196, 26); r(318, 32); c.restore();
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

  function sol(c, s, p, cam, H, L) {
    const bas = s.epais ? cam.y + H + 10 : s.y + s.h, x0 = Math.max(s.x, cam.x - 60), x1 = Math.min(s.x + s.w, cam.x + L + 60);
    if (s.y > cam.y + H || bas < cam.y - 20) return;
    if (s.aspect === 'baleine' || s.aspect === 'dos') return;
    if (globalThis.PIRATES?.bois(c, s, cam, H)) return;
    if (s.aspect === 'rocher') return rocher(c, s, p);
    if (s.aspect === 'pierre') return mur(c, s, p, cam, H, bas);
    const petit = s.w < 4 * T;
    if (N.iles && !s.epais) { // dessous arrondi des îlots flottants
      c.fillStyle = rgb(melange(p.terre, p.fond, 0.6)); c.beginPath(); c.moveTo(s.x + 6, bas - 12);
      const n = Math.max(2, Math.round(s.w / 70)), l = (s.w - 12) / n; for (let i = 0; i < n; i++) c.quadraticCurveTo(s.x + 6 + (i + 0.5) * l, bas + 16 + hasard(i + s.x) * 34, s.x + 6 + (i + 1) * l, bas - 12); c.fill();
    }
    const g = c.createLinearGradient(0, s.y, 0, s.y + 420);
    g.addColorStop(0, rgb(p.terre)); g.addColorStop(1, rgb(p.fond));
    c.fillStyle = g; c.beginPath(); c.roundRect(s.x, s.y, s.w, Math.max(20, bas - s.y), s.epais ? [10, 10, 0, 0] : 10); c.fill();
    if (!petit) { // cailloux et racines
      c.fillStyle = rgb(melange(p.terre, p.fond, 0.55));
      for (let i = Math.ceil(x0 / 46); i * 46 < x1; i++) {
        const r = hasard(i * 1.7 + s.y), px = i * 46 + r * 24;
        if (px < s.x + 16 || px > s.x + s.w - 16) continue;
        if (s.y + 60 + r * 120 < bas) ovale(c, px, s.y + 42 + r * 120, 6 + r * 8, 4 + r * 5, r);
        if (s.y + 220 + r * 160 < bas) ovale(c, px + 9, s.y + 200 + r * 160, 9 - r * 4, 5);
      }
    }
    c.fillStyle = rgb(p.herbe); // tapis d'herbe dentelé
    c.beginPath(); c.moveTo(s.x - 4, s.y + 10); c.quadraticCurveTo(s.x - 4, s.y - 2, s.x + 8, s.y - 2); c.lineTo(s.x + s.w - 8, s.y - 2); c.quadraticCurveTo(s.x + s.w + 4, s.y - 2, s.x + s.w + 4, s.y + 10);
    const n = Math.max(2, Math.round(s.w / 18)), l = (s.w + 8) / n;
    for (let i = n; i > 0; i--) { const xa = s.x - 4 + i * l; c.quadraticCurveTo(xa - l / 2, s.y + 15 + hasard(i + s.x) * 12, xa - l, s.y + 10); }
    c.fill();
    if (s.aspect === 'glace') {
      c.fillStyle = '#8fd6ea'; c.beginPath(); c.roundRect(s.x, s.y - 3, s.w, 13, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = Math.ceil(x0 / 90); i * 90 < x1 - 50; i++) if (i * 90 > s.x + 8 && i * 90 + 44 < s.x + s.w) { c.beginPath(); c.roundRect(i * 90, s.y - 1, 18 + hasard(i) * 26, 3, 2); c.fill(); }
      return;
    }
    if (N.hiver || N.ocean) return;
    c.strokeStyle = rgb(p.herbe); c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath();
    for (let i = Math.ceil(x0 / 31); i * 31 < x1; i++) {
      const r = hasard(i + 0.5), px = i * 31 + r * 14; if (r < 0.4 || px < s.x + 8 || px > s.x + s.w - 8) continue;
      for (const o of [-4, 0, 4]) { c.moveTo(px + o * 0.5, s.y); c.lineTo(px + o * 1.4, s.y - 6 - r * 7 + Math.abs(o)); }
    }
    c.stroke();
  }
  function buche(c, b, p, { morte, tremble = 0, t = 0, feuilles = true } = {}) {
    const x = b.x + (tremble ? Math.sin(t * 70) * 2 : 0), y = b.y;
    c.fillStyle = morte ? rgb(melange(hex('#a3917a'), p.terre, 0.35)) : rgb(melange(hex('#7d5636'), p.terre, 0.3));
    c.beginPath(); c.roundRect(x, y, b.w, 17, 8); c.fill();
    c.strokeStyle = 'rgba(20,15,10,.35)'; c.lineWidth = 1.6; c.beginPath();
    if (morte) for (let i = 1; i < 4; i++) { const px = x + (b.w * i) / 4; c.moveTo(px, y + 1); c.lineTo(px + 5, y + 7); c.lineTo(px - 2, y + 16); }
    else { c.moveTo(x + 14, y + 7); c.lineTo(x + b.w * 0.45, y + 8); c.moveTo(x + b.w * 0.55, y + 11); c.lineTo(x + b.w - 16, y + 11); }
    c.stroke();
    if (!morte && !N.vergues) {
      c.fillStyle = rgb(p.herbe); c.beginPath(); c.roundRect(x + 5, y - 2, b.w - 10, 6, 3); c.fill();
      if (feuilles) { c.fillStyle = rgb(p.feuille); for (let i = 0; i < b.w / 26; i++) ovale(c, x + 12 + i * 26, y + 19 + hasard(i + b.x) * 5, 8, 4.5, 0.6 - hasard(i) * 1.2); }
    }
  }
  function vent(c, a, b, bas, haut, t, force = 1) {
    c.strokeStyle = '#eafcff'; c.lineWidth = 2.4; c.lineCap = 'round';
    const n = Math.round((b - a) * 5), dh = (haut - bas) * T;
    for (let i = 0; i < n; i++) {
      const k = (t * (0.16 + hasard(i) * 0.1) * (17 / (haut - bas)) + hasard(i + 40)) % 1;
      const x = (a + 0.25 + ((b - a - 0.5) * i) / (n - 1)) * T, y = -bas * T - k * dh;
      c.globalAlpha = Math.sin(k * Math.PI) * 0.5 * force;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9 * Math.sin(t * 2 + i), y - 26, x, y - 52); c.stroke();
    }
    c.globalAlpha = 1;
  }

  // Contour d'une masse d'eau. Bassin : seule la surface ondule ; sinon tout le bord tremble, comme une goutte.
  function contourEau(c, [a, b, bas, haut, genre], t) {
    const x0 = a * T, x1 = b * T, y0 = -haut * T, y1 = -bas * T, onde = (s) => Math.sin(s * 0.03 + t * 1.8) * 4 + Math.sin(s * 0.071 - t * 1.3) * 2;
    c.beginPath();
    if (genre === 'profond') c.rect(x0, y0, x1 - x0, y1 - y0);
    else if (genre === 'bassin') {
      c.moveTo(x0, y1); for (let x = x0; x < x1; x += 16) c.lineTo(x, y0 + onde(x)); c.lineTo(x1, y0 + onde(x1)); c.lineTo(x1, y1);
    } else {
      const r = 44, coins = [[x1 - r, y0 + r, -0.25], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.25], [x0 + r, y0 + r, 0.5]];
      const point = (x, y, nx, ny) => { const o = onde(x + y * 1.3); c.lineTo(x + nx * o, y + ny * o); };
      for (let x = x0 + r; x < x1 - r; x += 16) point(x, y0, 0, -1);
      coins.forEach(([x, y, q], i) => {
        for (let k = 0; k <= 4; k++) { const g = (q + k / 16) * TAU; point(x + Math.cos(g) * r, y + Math.sin(g) * r, Math.cos(g), Math.sin(g)); }
        if (i === 0) for (let v = y0 + r + 16; v < y1 - r; v += 16) point(x1, v, 1, 0);
        if (i === 1) for (let v = x1 - r - 16; v > x0 + r; v -= 16) point(v, y1, 0, 1);
        if (i === 2) for (let v = y1 - r - 16; v > y0 + r; v -= 16) point(x0, v, -1, 0);
      });
    }
    c.closePath();
  }
  function eau(c, z, t, devant) {
    const y0 = -z[3] * T, y1 = -z[2] * T;
    contourEau(c, z, t);
    if (devant) { // voile léger sur ce qui nage, et liseré clair
      c.fillStyle = 'rgba(70,170,215,.12)';
      if (z[4] === 'profond') { // on épargne la roche : sinon sa teinte change d'un coup là où l'eau profonde commence
        const x0 = z[0] * T, x1 = z[1] * T;
        for (const s of M.sols) {
          if (s.aspect === 'baleine') continue;
          const a = Math.max(x0, s.x), b = Math.min(x1, s.x + s.w), haut = Math.max(y0, s.y), bas = Math.min(y1, s.epais ? y1 : s.y + s.h);
          if (b > a && bas > haut) c.rect(a, haut, b - a, bas - haut);
        }
        c.fill('evenodd'); return;
      }
      c.fill();
      c.strokeStyle = 'rgba(200,245,255,.8)'; c.lineWidth = 3;
      if (z[4] === 'bassin') { c.save(); c.beginPath(); c.rect(z[0] * T, y0 - 12, (z[1] - z[0]) * T, 24); c.clip(); contourEau(c, z, t); c.stroke(); c.restore(); } else c.stroke();
      return;
    }
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(74,176,214,.8)'); g.addColorStop(1, 'rgba(28,58,128,.9)');
    const teinte = (q, h) => rgb(melange(hex('#1f4a86'), hex('#14285c'), Math.max(0, Math.min(1, (q[3] - h) / (q[3] - q[2])))));
    // Un bassin qui s'ouvre sur l'eau profonde en prend peu à peu la teinte : pas de coupure à la jonction
    const voisin = z[4] === 'bassin' && N.eaux.find((q) => q[4] === 'profond' && (q[0] === z[1] || q[1] === z[0]) && z[2] < q[3]);
    if (z[4] === 'profond') { c.fillStyle = c.createLinearGradient(0, y0, 0, y1); c.fillStyle.addColorStop(0, teinte(z, z[3])); c.fillStyle.addColorStop(1, teinte(z, z[2])); }
    else if (voisin) {
      const f = c.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, 'rgba(74,176,214,.8)');
      f.addColorStop((z[3] - voisin[3]) / (z[3] - z[2]), teinte(voisin, voisin[3])); f.addColorStop(1, teinte(voisin, z[2])); c.fillStyle = f;
    } else c.fillStyle = g;
    c.fill();
    const n = Math.round((z[1] - z[0]) * 1.2); c.fillStyle = 'rgba(215,248,255,.55)'; // petites bulles qui montent
    for (let i = 0; i < n; i++) {
      const k = (t * (0.05 + hasard(i) * 0.05) + hasard(i + 9)) % 1;
      c.globalAlpha = Math.sin(k * Math.PI); ovale(c, (z[0] + 0.6 + (z[1] - z[0] - 1.2) * hasard(i + 70)) * T + Math.sin(t + i) * 6, y1 - 14 - k * (y1 - y0 - 28), 1.5 + hasard(i + 5) * 3, 1.5 + hasard(i + 5) * 3);
    }
    c.globalAlpha = 1;
  }

  // Filets d'eau qui défilent dans le sens du courant
  function filets(c, z, v, t) {
    const l = (z[1] - z[0]) * T, h = (z[3] - z[2]) * T, n = Math.round((l * h) / 26000);
    c.strokeStyle = '#d3f5ff'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const k = (((hasard(i + 20) + (t * v * 0.9) / l) % 1) + 1) % 1, x = z[0] * T + k * l, y = -z[3] * T + 14 + hasard(i + 60) * (h - 28), s = Math.sign(v);
      c.globalAlpha = Math.sin(k * Math.PI) * 0.55; c.beginPath(); c.moveTo(x - s * 26, y); c.quadraticCurveTo(x, y + Math.sin(t * 3 + i) * 5, x + s * 26, y);
      c.moveTo(x + s * 17, y - 6); c.lineTo(x + s * 26, y); c.lineTo(x + s * 17, y + 6); c.stroke();
    }
    c.globalAlpha = 1;
  }
  // Gravité faible : une poussière claire qui monte lentement
  function poussiere(c, [a, b, bas, haut], cam, L, H, t) {
    c.fillStyle = '#d9c8ff';
    for (let i = Math.floor(cam.x / 58); i * 58 < cam.x + L; i++) {
      const x = i * 58 + hasard(i) * 40; if (x < a * T || x > b * T) continue;
      for (let j = 0; j < 4; j++) {
        const y = -bas * T - ((hasard(i * 7 + j) + t * 0.012 * (1 + hasard(i + j))) % 1) * (haut - bas) * T; if (y < cam.y || y > cam.y + H) continue;
        c.globalAlpha = 0.25 + 0.3 * Math.sin(t * 1.4 + i + j * 2) ** 2; c.save(); c.translate(x, y); c.rotate(t * 0.4 + i); c.fillRect(-3.5, -3.5, 7, 7); c.restore();
      }
    }
    c.globalAlpha = 1;
  }
  // Coquille géante : deux valves qui s'écartent vers le sol et le plafond
  function coquille(c, s, reste, t) {
    const k = reste > 0 ? Math.min(1, (M.P.dureePorte - reste) * 6, reste * 2.5) : 0, m = s.h / 2, x = s.x + s.w / 2, bord = reste > 0 && reste < 1.2 ? Math.sin(t * 40) * 2 : 0;
    for (const v of [-1, 1]) {
      const pied = v < 0 ? s.y : s.y + s.h, l = m * (1 - 0.84 * k);
      c.save(); c.translate(x + bord, pied); c.scale(1, -v);
      c.fillStyle = '#c77fa8'; c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(-46, l * 0.7, -10, l); c.lineTo(10, l); c.quadraticCurveTo(46, l * 0.7, 34, -6); c.fill();
      c.strokeStyle = '#f3c3dc'; c.lineWidth = 3; c.beginPath(); for (const o of [-0.7, -0.25, 0.25, 0.7]) { c.moveTo(o * 34, 0); c.quadraticCurveTo(o * 46, l * 0.6, o * 13, l - 6); } c.stroke();
      c.restore();
    }
    if (!k) { c.fillStyle = '#fff3e0'; ovale(c, x, s.y + m, 9, 9); }
  }
  function leurre(m) { return [m.x + m.dir * 30, m.y - 46]; }
  function baudroie(c, m, t, cachee) {
    const [lx, ly] = leurre(m), eveille = m.etat === 'alerte' || m.etat === 'charge', gueule = m.etat === 'charge' ? 0.5 : m.etat === 'alerte' ? 0.3 : 0.12;
    c.save(); c.translate(m.x, m.y - 20); c.scale(m.dir, 1); if (cachee) c.globalAlpha = 0.85;
    c.fillStyle = '#4d6290'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-44, -15 + Math.sin(t * 8) * 4); c.lineTo(-40, 0); c.lineTo(-44, 15 + Math.sin(t * 8) * 4); c.fill();
    c.beginPath(); c.arc(0, 0, 27, gueule, TAU - gueule); c.lineTo(2, 0); c.fill();
    c.fillStyle = '#f4f7ff'; for (let i = 0; i < 4; i++) { const u = 8 + i * 5; for (const v of [-1, 1]) { const y = v * Math.tan(gueule) * (u - 2); c.beginPath(); c.moveTo(u - 2.5, y); c.lineTo(u, y - v * 7); c.lineTo(u + 2.5, y); c.fill(); } }
    if (cachee) { c.strokeStyle = '#c9d6f5'; c.lineWidth = 2.5; c.beginPath(); c.arc(6, -13, 5, 0.2, Math.PI - 0.2); c.stroke(); }
    else { c.fillStyle = eveille ? '#ff5a3c' : '#e8eefc'; ovale(c, 6, -13, 6, eveille ? 7 : 3); c.fillStyle = '#10131f'; ovale(c, 8, -13, 2.4, eveille ? 3 : 2); }
    c.strokeStyle = '#3d4f74'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, -25); c.quadraticCurveTo(8, -46, 30, -28); c.stroke(); c.restore();
    if (cachee) return;
    lueur(c, lx, ly, (eveille ? 34 : 22) + Math.sin(t * 9) * 3); c.fillStyle = eveille ? '#ff8a5c' : '#ffeec2'; ovale(c, lx, ly, 4.5, 4.5);
  }
  // La baleine, tout près : son flanc remplit la grotte
  function grandeBaleine(c, x, sol, t, ouverte, lune) {
    const y = sol - 480, r = 600;
    c.fillStyle = '#26336b'; c.beginPath(); c.moveTo(x + r * 1.6, y - 640); c.bezierCurveTo(x + 60, y - 600, x - 130, y - 190, x - 110, y + 180); c.quadraticCurveTo(x - 90, y + 420, x + 60, sol + 6); c.lineTo(x + r * 1.6, sol + 6); c.fill();
    c.fillStyle = '#8fa0d4'; c.beginPath(); c.moveTo(x - 108, y + 210); c.quadraticCurveTo(x + 120, y + 300, x + r * 1.6, y + 270); c.lineTo(x + r * 1.6, sol + 6); c.lineTo(x + 60, sol + 6); c.quadraticCurveTo(x - 90, y + 420, x - 108, y + 210); c.fill();
    c.strokeStyle = '#6f80b8'; c.lineWidth = 4; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x - 90 + i * 22, y + 226 + i * 44); c.quadraticCurveTo(x + 160, y + 300 + i * 42, x + r * 1.6, y + 280 + i * 42); c.stroke(); }
    lueur(c, x + 420, y + 60, 420, 0.25 + 0.6 * lune); c.globalAlpha = 0.25 + 0.6 * lune; c.fillStyle = '#fff3cf'; ovale(c, x + 420, y + 60, 110, 110); c.globalAlpha = 1;
    c.fillStyle = '#e6edff'; for (let i = 0; i < 14; i++) { c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + i); ovale(c, x + 40 + hasard(i) * 560, y - 260 + hasard(i + 30) * 420, 3, 3); } c.globalAlpha = 1;
    const ex = x + 30, ey = y + 130; // l'œil
    c.fillStyle = '#1a2450'; ovale(c, ex, ey, 62, 56);
    if (ouverte > 0.05) { c.fillStyle = '#f6f0dc'; ovale(c, ex, ey, 50, 44 * ouverte); c.save(); c.beginPath(); c.ellipse(ex, ey, 50, 44 * ouverte, 0, 0, TAU); c.clip(); c.fillStyle = '#4a86b8'; ovale(c, ex - 14, ey + 4, 27, 29); c.fillStyle = '#0c1024'; ovale(c, ex - 17, ey + 4, 15, 17); c.fillStyle = '#fff'; ovale(c, ex - 24, ey - 5, 6, 7); c.restore(); }
    c.strokeStyle = '#141c40'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 52, ey - 44 * ouverte + 4); c.quadraticCurveTo(ex, ey - 62 * ouverte + 12, ex + 52, ey - 26 * ouverte + 4); c.stroke();
  }
  // ---------- Le final ----------
  function lune(c, x, y, r, t) {
    lueur(c, x, y, r * 3.6, 0.55 + Math.sin(t * 1.6) * 0.08); c.fillStyle = '#fbf3d6'; ovale(c, x, y, r, r);
    c.fillStyle = 'rgba(196,188,160,.5)'; ovale(c, x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.19); ovale(c, x + r * 0.34, y + r * 0.28, r * 0.17, r * 0.14); ovale(c, x + r * 0.2, y - r * 0.45, r * 0.11, r * 0.1);
  }
  // Vue de l'extérieur : son dos dépasse de l'eau et sert d'arène
  function baleineArene(c, e, t) {
    const [a, b, h] = N.baleine.dos, x0 = a * T, x1 = b * T, y = -h * T, u = M.hoquet(e.t), alerte = u !== null && u < 0 ? 1 + u : 0, saut = u !== null && u >= 0 && u < 0.5 ? Math.sin((u / 0.5) * Math.PI) : 0;
    const q = Math.sin(t * 1.1) * 14 - saut * 40, g = 14 * alerte;
    c.fillStyle = '#2b3b7c'; // la queue
    c.beginPath(); c.moveTo(x1 - 30, y + 60); c.quadraticCurveTo(x1 + 210, y + 110, x1 + 330, y + 20 + q); c.quadraticCurveTo(x1 + 340, y - 50 + q, x1 + 440, y - 74 + q); c.quadraticCurveTo(x1 + 420, y - 4 + q, x1 + 384, y + 26 + q); c.quadraticCurveTo(x1 + 440, y + 50 + q, x1 + 446, y + 96 + q); c.quadraticCurveTo(x1 + 380, y + 84 + q, x1 + 330, y + 60 + q); c.quadraticCurveTo(x1 + 200, y + 330, x1 - 40, y + 400); c.fill();
    c.beginPath(); c.moveTo(x0 + 26, y); c.lineTo(x1 - 20, y); c.quadraticCurveTo(x1 + 34, y + 10, x1 + 20, y + 200); c.quadraticCurveTo(x1 - 60, y + 480 + g, x0 + 700, y + 490 + g); c.quadraticCurveTo(x0 + 40, y + 490 + g, x0 - 50, y + 300); c.quadraticCurveTo(x0 - 80, y + 30, x0 + 26, y); c.fill();
    c.fillStyle = '#93a4da'; c.beginPath(); c.moveTo(x0 - 62, y + 250); c.quadraticCurveTo(x0 + 500, y + 380, x1 - 60, y + 330); c.quadraticCurveTo(x1 - 160, y + 484 + g, x0 + 700, y + 490 + g); c.quadraticCurveTo(x0 + 20, y + 490 + g, x0 - 62, y + 250); c.fill();
    c.strokeStyle = '#46589c'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + 26, y + 3); c.lineTo(x1 - 20, y + 3); c.stroke();
    const ex = x0 + 70, ey = y + 170, o = alerte || saut ? 0.12 : t % 4.6 < 0.14 ? 0.1 : 0.85; // l'œil se plisse avant le hoquet
    c.fillStyle = '#1b2656'; ovale(c, ex, ey, 40, 36); c.fillStyle = '#f6f0dc'; ovale(c, ex, ey, 32, 28 * o); if (o > 0.5) { c.fillStyle = '#4a86b8'; ovale(c, ex + 6, ey - 4, 17, 18); c.fillStyle = '#0c1024'; ovale(c, ex + 8, ey - 6, 9, 10); c.fillStyle = '#fff'; ovale(c, ex + 3, ey - 11, 4, 4); }
    for (let i = 0; i < 3; i++) { const on = i < e.phase || e.eclats[i] <= 0, sx = x0 + 420 + i * 300, sy = y + 150 + (i % 2) * 40; if (on) lueur(c, sx, sy, 80, 0.8); c.fillStyle = on ? '#fff0b8' : '#40528f'; etoile(c, sx, sy, 20); c.fill(); }
    if (alerte) { c.strokeStyle = '#ffd98a'; c.lineWidth = 5; c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 16)); c.beginPath(); c.moveTo(x0 + 26, y - 3); c.lineTo(x1 - 20, y - 3); c.stroke(); c.globalAlpha = 1; }
    N.baleine.eclats.forEach((x, i) => {
      if (e.eclats[i] <= 0) return; const px = x * T; lueur(c, px, y - 30, 70, 0.6);
      c.save(); c.translate(px, y + 4); c.rotate(0.16 - i * 0.14); c.fillStyle = '#fff3c9'; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-22, -40); c.lineTo(-4, -64); c.lineTo(17, -46); c.lineTo(15, 0); c.fill();
      c.fillStyle = '#e0cf98'; c.beginPath(); c.moveTo(-4, -64); c.lineTo(17, -46); c.lineTo(15, 0); c.lineTo(2, 0); c.fill();
      if (e.eclats[i] < N.baleine.coups) { c.strokeStyle = '#7a6a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -52); c.lineTo(2, -36); c.lineTo(-8, -22); c.lineTo(5, -6); c.stroke(); } c.restore();
    });
    for (const v of e.vagues) { // la secousse
      c.save(); c.translate(v.x, y); c.scale(v.dir, 1); c.fillStyle = '#c9f0ff'; c.beginPath(); c.moveTo(-74, 2); c.quadraticCurveTo(-18, -6, -6, -44); c.quadraticCurveTo(24, -58, 34, -32); c.quadraticCurveTo(14, -36, 22, 2); c.fill();
      c.fillStyle = '#fff'; ovale(c, 18, -46, 9, 7); ovale(c, 32, -34, 6, 6); ovale(c, 2, -48, 6, 6); c.restore();
    }
  }
  function echoDormant(c, x, y, reste, t) {
    const on = reste > 0, s = on ? 1 + Math.sin(t * 9) * 0.06 : 1; if (on) lueur(c, x, y, 110, 0.9);
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = on ? '#ffe9a8' : '#7d86b8'; c.beginPath(); // conque
    c.moveTo(-26, 4); c.bezierCurveTo(-26, -30, 24, -34, 28, -2); c.bezierCurveTo(28, 24, -4, 28, -8, 8); c.bezierCurveTo(-8, -6, 12, -8, 12, 4); c.bezierCurveTo(8, -2, 0, 0, 0, 8); c.bezierCurveTo(4, 20, 20, 14, 20, 0); c.bezierCurveTo(16, -20, -14, -20, -14, 6); c.fill();
    c.strokeStyle = on ? '#fff' : '#a9b2dc'; c.lineWidth = 3; c.stroke();
    if (on) { c.strokeStyle = '#fff3c4'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 42, -Math.PI / 2, -Math.PI / 2 + TAU * (reste / N.baleine.tenue)); c.stroke(); } c.restore();
  }
  function geyser(c, cam, H, t, devant) {
    const [a, b, bas, haut] = N.baleine.jet, x0 = a * T, l = (b - a) * T, y0 = Math.max(-haut * T, cam.y - 20), y1 = Math.min(-bas * T, cam.y + H + 20); if (y1 <= y0) return;
    if (!devant) { const g = c.createLinearGradient(x0, 0, x0 + l, 0); g.addColorStop(0, 'rgba(70,150,215,.55)'); g.addColorStop(0.5, 'rgba(120,205,245,.8)'); g.addColorStop(1, 'rgba(70,150,215,.55)'); c.fillStyle = g; }
    else c.fillStyle = 'rgba(220,245,255,.07)';
    c.beginPath(); c.moveTo(x0, y1); for (let y = y1; y > y0; y -= 24) c.lineTo(x0 + Math.sin(y * 0.02 + t * 9) * 8, y); for (let y = y0; y < y1; y += 24) c.lineTo(x0 + l + Math.sin(y * 0.02 + t * 9 + 2) * 8, y); c.lineTo(x0 + l, y1); c.fill();
    if (devant) return;
    c.strokeStyle = 'rgba(235,250,255,.6)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 26; i++) { const d = H + 200, y = cam.y + H + 100 - ((hasard(i) * d + t * (700 + hasard(i + 9) * 500) + cam.y * -0.3) % d + d) % d, x = x0 + 16 + hasard(i + 40) * (l - 32); if (y < y0 + 10 || y > y1 - 10) continue; c.moveTo(x, y); c.lineTo(x, y + 40 + hasard(i + 3) * 40); } c.stroke();
    if (y0 <= -haut * T + 1) { c.fillStyle = '#e6f8ff'; for (let i = 0; i < 16; i++) ovale(c, x0 + (l * i) / 15 + Math.sin(t * 7 + i) * 8, -haut * T + Math.sin(t * 11 + i * 2) * 14, 34, 26); }
  }

  // L'obscurité : un voile noir percé autour de ce qui éclaire. L'écho d'un hululement s'attarde quelques secondes.
  const voile = document.createElement('canvas'), trou = document.createElement('canvas');
  trou.width = trou.height = 128;
  { const g = trou.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#000'); d.addColorStop(0.55, 'rgba(0,0,0,.85)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }
  function obscurite(c, L, H, cam, e, vue, t) {
    const [clair, noir] = N.noir; if (-(cam.y + H) / T > clair) return;
    const k = 0.5, w = Math.ceil(L * k), h = Math.ceil(H * k); if (voile.width !== w || voile.height !== h) { voile.width = w; voile.height = h; }
    const v = voile.getContext('2d'); v.setTransform(k, 0, 0, k, 0, 0); v.globalCompositeOperation = 'source-over'; v.globalAlpha = 1; v.clearRect(0, 0, L, H);
    const u = M.hoquet(e.t), eclair = u !== null && u >= 0 ? borne(Math.min(u * 8, 1.7 - u), 0, 1) : 0, a = 0.96 * (1 - 0.6 * eclair);
    const g = v.createLinearGradient(0, -clair * T - cam.y, 0, -noir * T - cam.y); g.addColorStop(0, 'rgba(3,5,16,0)'); g.addColorStop(1, `rgba(3,5,16,${a})`);
    v.fillStyle = g; v.fillRect(0, 0, L, H); v.globalCompositeOperation = 'destination-out';
    const percer = (x, y, r, force = 1) => { x -= cam.x; y -= cam.y; if (x < -r || x > L + r || y < -r || y > H + r) return; v.globalAlpha = force; v.drawImage(trou, x - r, y - r, r * 2, r * 2); };
    percer(e.x, e.y - 20, 135);
    for (const q of vue.echos || []) { const d = t - q.t; if (d < 4.2) percer(q.x, q.y, M.P.rayonHou * T * 1.25 * Math.min(1, d / 0.4), borne((4.2 - d) / 1.8, 0, 1)); }
    N.lanternes.forEach((l, i) => percer(l.x * T, -l.h * T - 60, i <= e.lanterne ? 190 : 46, i <= e.lanterne ? 1 : 0.6));
    N.panneaux.forEach((s) => percer(s.x * T, -s.h * T - 40, 60, 0.7));
    N.pages.forEach((s) => e.lecon < s.lecon && percer(s.x * T, -s.h * T, 110));
    N.lucioles.forEach((l, i) => !e.prises[i] && percer(l.x * T, -l.h * T, 40));
    N.plumes.forEach((l, i) => !e.plumes[i] && percer(l.x * T, -l.h * T, 72, 0.9));
    N.ennemis.forEach((m, i) => {
      if (e.morts[i]) return; const q = M.place(e, i);
      if (m.type === 'meduse') percer(q.x, q.y - 12, 62, 0.8);
      if (m.type === 'baudroie' && !(e.fuite[i] > 0)) { const [x, y] = leurre(q), vif = q.etat === 'alerte' || q.etat === 'charge'; percer(x, y, 40); if (vif) percer(q.x, q.y - 20, 85); }
    });
    if (N.baleine) {
      percer(vue.lune.x, vue.lune.y, 430, 0.95); N.baleine.echos.forEach(([x, h], i) => percer(x * T, -h * T, e.echos[i] > 0 ? 190 : 70, 0.9));
      if (e.phase >= 3) { percer(156 * T, e.y - 100, 620); v.globalAlpha = 1; }
    }
    for (const q of N.maitres) if (q.qui === 'baleine') percer((q.x + 5) * T, -q.h * T - 420, 640, e.fini ? 1 : 0.55 + 0.4 * eclair);
    v.globalAlpha = 1; c.drawImage(voile, 0, 0, L, H);
  }
  function bulleAir(c, b, t, pleine) {
    const r = M.RAYON_BULLE * Math.min(1, b.k * 9 + 0.15), o = Math.sin(t * 4 + b.x * 0.02) * 0.05 ;
    // Avant d'éclater : elle rougit, clignote de plus en plus vite, gonfle et tremble, dans un anneau qui se referme
    const a = b.alerte, vif = a > 0 && Math.sin(a * a * 34 + a * 10) > 0 ? 1 : 0, teinte = melange([190, 240, 255], [255, 96, 60], a > 0 ? 0.35 + a * 0.65 : 0);
    if (a > 0) { c.globalAlpha = 0.45 + a * 0.55; c.strokeStyle = '#ffb347'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, r + 6 + (1 - a) * 44, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    c.save(); c.translate(b.x + (calme ? 0 : Math.sin(t * 70) * 3 * a), b.y); c.scale(1 + a * 0.16, 1 + a * 0.16); c.scale(1 + o, 1 - o);
    c.fillStyle = rgb(teinte, (pleine ? 0.16 : 0.24) + (a > 0 ? 0.12 + vif * 0.3 : 0)); ovale(c, 0, 0, r, r);
    c.strokeStyle = a > 0 ? (vif ? '#fff1d6' : rgb(teinte)) : '#dcf7ff'; c.lineWidth = 3 + a * 2.5; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * 0.72, Math.PI * 1.08, Math.PI * 1.42); c.stroke(); c.restore();
  }

  function ennemi(c, m, t) {
    if (m.type === 'mouette') return globalThis.PIRATES.mouette(c, m, t);
    c.save(); c.translate(m.x, m.y); c.scale(m.dir, 1);
    if (m.type === 'crabe') {
      c.strokeStyle = '#a93c2c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      for (const i of [-12, -6, 6, 12]) { const o = Math.sin(t * 13 + i) * 3; c.moveTo(i, -7); c.lineTo(i * 1.5 + o, 0); }
      c.moveTo(-14, -11); c.lineTo(-21, -19); c.moveTo(14, -11); c.lineTo(21, -19); c.moveTo(-5, -16); c.lineTo(-5, -24); c.moveTo(5, -16); c.lineTo(5, -24); c.stroke();
      c.fillStyle = '#e8654a'; ovale(c, 0, -10, 17, 10); ovale(c, -22, -22, 6, 5, 0.6); ovale(c, 22, -22, 6, 5, -0.6);
      c.fillStyle = '#fff'; ovale(c, -5, -25, 3.6, 4); ovale(c, 5, -25, 3.6, 4); c.fillStyle = '#1d1a1a'; ovale(c, -4, -25, 1.7, 2); ovale(c, 6, -25, 1.7, 2);
    } else if (m.type === 'oursin') {
      c.strokeStyle = '#3d2566'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i < 13; i++) { const g = m.x * 0.05 * m.dir + (i / 13) * TAU; c.moveTo(0, -13); c.lineTo(Math.cos(g) * 23, -13 + Math.sin(g) * (Math.sin(g) > 0 ? 13 : 21)); } c.stroke();
      c.fillStyle = '#6b43a3'; ovale(c, 0, -13, 13, 12); c.fillStyle = '#fff'; ovale(c, 4, -15, 3, 3.6); ovale(c, 10, -15, 2.4, 3.4); c.fillStyle = '#1d1a1a'; ovale(c, 5, -15, 1.4, 2); ovale(c, 10.6, -15, 1.2, 2);
    } else if (m.type === 'meduse') {
      const k = Math.sin(t * 3 + m.x * 0.01) * 0.1; lueur(c, 0, -12, 46, 0.35);
      c.strokeStyle = '#f3a6d8'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      for (const i of [-10, -3, 4, 11]) { c.moveTo(i, -10); c.quadraticCurveTo(i + Math.sin(t * 4 + i) * 7, 2, i + Math.sin(t * 4 + i + 1) * 5, 14); } c.stroke();
      c.fillStyle = '#e06bb8'; c.beginPath(); c.ellipse(0, -9, 19 * (1 + k), 18 * (1 - k), 0, Math.PI, TAU); c.fill();
      c.fillStyle = '#ffd9f0'; ovale(c, -7, -19, 4, 3, -0.5);
      c.fillStyle = '#2a1430'; ovale(c, 3, -13, 2, 2.6); ovale(c, 11, -13, 2, 2.6);
    } else if (m.type === 'scarabee') {
      c.strokeStyle = '#1b2230'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath();
      for (const i of [-9, 0, 9]) { const o = Math.sin(t * 12 + i) * 3; c.moveTo(i, -6); c.lineTo(i + o, 0); }
      c.moveTo(15, -12); c.quadraticCurveTo(24, -20, 21, -25); c.stroke();
      c.fillStyle = '#1b2230'; ovale(c, 13, -9, 7, 7);
      c.fillStyle = '#3aa5a0'; c.beginPath(); c.ellipse(-2, -6, 16, 17, 0, Math.PI, TAU); c.fill();
      c.strokeStyle = '#1f6f70'; c.beginPath(); c.moveTo(-2, -22); c.lineTo(-4, -6); c.stroke();
      c.fillStyle = '#c9fff0'; ovale(c, 5, -16, 3, 2, 0.6); c.fillStyle = '#fff'; ovale(c, 15, -10, 2.4, 2.6);
    } else if (m.type === 'corneille') {
      corbeau(c, 0, 4, { dir: 1, etat: 'vol' }, t + m.y, 0.52);
    } else if (m.type === 'herisson') {
      c.fillStyle = '#4a3b35'; c.beginPath(); c.moveTo(-19, -3);
      for (let i = 0; i <= 9; i++) { const a = Math.PI + (i / 9) * Math.PI * 0.86; c.lineTo(Math.cos(a) * 17 - 1, -5 + Math.sin(a) * 16); const b = a + 0.15; c.lineTo(Math.cos(b) * 25 - 1, -5 + Math.sin(b) * 25); }
      c.lineTo(13, -3); c.fill();
      c.fillStyle = '#dcb48c'; c.beginPath(); c.moveTo(6, -15); c.quadraticCurveTo(18, -13, 23, -6); c.quadraticCurveTo(18, 0, 6, -1); c.fill();
      c.fillStyle = '#1d1a1a'; ovale(c, 23, -7, 2.6, 2.4); ovale(c, 13, -9.5, 1.8, 2);
      const o = Math.sin(t * 10) * 2; c.fillStyle = '#b98d66'; ovale(c, -8 + o, -1.5, 4, 2.4); ovale(c, 7 - o, -1.5, 4, 2.4);
    } else {
      const b = Math.sin(t * 13) * 0.55; c.translate(0, -12); c.fillStyle = '#3a3346';
      for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(b); c.beginPath(); c.moveTo(4, -5); c.quadraticCurveTo(18, -17, 32, -5); c.quadraticCurveTo(26, -4, 24, 4); c.quadraticCurveTo(18, -1, 15, 6); c.quadraticCurveTo(10, 1, 4, 6); c.fill(); c.restore(); }
      c.fillStyle = '#544a63'; ovale(c, 0, 0, 10, 11);
      c.beginPath(); c.moveTo(-9, -5); c.lineTo(-8, -18); c.lineTo(-1, -9); c.lineTo(1, -9); c.lineTo(8, -18); c.lineTo(9, -5); c.fill();
      c.fillStyle = '#ffe07a'; ovale(c, -2, -2, 2.6, 3); ovale(c, 5, -2, 2.6, 3); c.fillStyle = '#1d1a1a'; ovale(c, -1, -2, 1.2, 1.6); ovale(c, 6, -2, 1.2, 1.6);
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 4); c.lineTo(2, 8); c.lineTo(3.5, 4); c.fill();
    }
    c.restore();
  }
  function plumeDoree(c, x, y, t) {
    lueur(c, x, y, 52, 0.6); c.save(); c.translate(x, y + Math.sin(t * 2) * 5); c.rotate(0.45 + Math.sin(t * 1.4) * 0.15);
    c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(-13, 2, 0, -23); c.quadraticCurveTo(13, 2, 0, 20); c.fill();
    c.strokeStyle = '#fff3c4'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, -15); c.stroke(); c.restore();
  }

  function monde(c, L, H, cam, e, vue, t, p) {
    const visible = (x, w = 0) => x + w > cam.x - 160 && x < cam.x + L + 160;
    const [da, db, dbas, dhaut] = N.ventDoux, gagne = e.cloche || e.vaincu;
    c.save(); c.translate(-cam.x, -cam.y);
    interieurs(c, p, cam, H, visible, t);
    globalThis.PIRATES?.derriere(c, N, visible, t);
    if (!N.ocean) decor.forEach((d) => visible(d.x * T) && arbre(c, d.x * T, -d.h * T, d.g, p));
    // l'école de vol
    if (visible(N.ecole.x * T - 150, 300)) {
      const x = N.ecole.x * T, y = -N.ecole.h * T, bois = rgb(melange(p.terre, p.fond, 0.3));
      c.fillStyle = bois; c.beginPath(); c.moveTo(x - 60, y + 4); c.quadraticCurveTo(x - 26, y - 90, x - 34, y - 300); c.lineTo(x + 34, y - 300); c.quadraticCurveTo(x + 26, y - 90, x + 62, y + 4); c.fill();
      for (let i = 0; i < 12; i++) { c.fillStyle = rgb(melange(p.feuille, p.herbe, hasard(i))); ovale(c, x + (hasard(i + 3) - 0.5) * 300, y - 320 - hasard(i + 8) * 110, 78, 54); }
      c.fillStyle = '#2b1d14'; ovale(c, x, y - 165, 19, 25);
      c.fillStyle = '#e9cf9a'; c.beginPath(); c.roundRect(x - 78, y - 122, 156, 36, 5); c.fill();
      c.fillStyle = '#4a2f1c'; c.font = '600 21px "Palatino Linotype", Palatino, Georgia, serif'; c.textAlign = 'center'; c.fillText('École de vol', x, y - 97);
    }
    N.vents.forEach((v) => visible(v[0] * T, 300) && vent(c, v[0], v[1], v[2], v[3], t, M.ventActif(v, e.t) ? 1.5 : v[4] ? 0.12 : 1));
    (N.grandesLanternes || []).forEach((q) => visible(q.x * T) && !(q.avantCloche && gagne) && !(q.apresCloche && !gagne) && grandeLanterne(c, q.x * T, -q.h * T, t, gagne));
    N.souffles.forEach((s) => visible(s[0] * T, (s[1] - s[0]) * T) && bourrasque(c, s, t));
    N.flux.forEach((f) => visible(f.z[0] * T, (f.z[1] - f.z[0]) * T) && grandVent(c, f, M.sensFlux(f, e.girouettes), t, cam, L, H));
    if (e.vol) vent(c, da, db, dbas + 6, dhaut, t, 0.6);
    // brume au fond des ravins
    for (let k = 0; k < 2; k++) {
      c.fillStyle = rgb(melange(p.bas, [255, 255, 255], 0.15), k ? 0.6 : 0.35);
      c.beginPath(); c.moveTo(cam.x, cam.y + H + 5);
      for (let x = cam.x; x <= cam.x + L + 30; x += 30) c.lineTo(x, -M.hauteurVide(x / T) * T - 26 + k * 34 + Math.sin(x * 0.012 + t * (0.5 + k * 0.3) + k * 2) * 12);
      c.lineTo(cam.x + L + 30, cam.y + H + 5); c.fill();
    }
    const eaux = N.eaux.map((z) => (z[5] ? [z[0], z[1], z[2], z[3] + z[5] * M.maree(e.t), z[4]] : z));
    N.eaux.forEach((z) => { // trace laissée par la marée haute
      if (!z[5] || !visible(z[0] * T, (z[1] - z[0]) * T)) return;
      c.strokeStyle = 'rgba(200,245,255,.4)'; c.lineWidth = 3; c.setLineDash([10, 14]); c.beginPath(); c.moveTo(z[0] * T, -(z[3] + z[5]) * T); c.lineTo(z[1] * T, -(z[3] + z[5]) * T); c.stroke(); c.setLineDash([]);
    });
    const u = M.hoquet(e.t), agite = u === null ? 0 : u < 0 ? 0.6 + u * 0.6 : Math.max(0, 1 - u); // l'eau frémit avant et après le hic
    const te = t + agite * Math.sin(t * 26) * 0.35;
    eaux.forEach((z) => visible(z[0] * T, (z[1] - z[0]) * T) && eau(c, z, te));
    if (N.baleine) {
      const B = N.baleine;
      if (visible(B.dos[0] * T - 100, 40 * T)) baleineArene(c, e, t);
      if (e.phase === 3) geyser(c, cam, H, t);
      B.echos.forEach(([x, h], i) => e.phase < 3 && visible(x * T) && echoDormant(c, x * T, -h * T + Math.sin(t * 1.4 + i) * 5, e.phase === 2 ? e.echos[i] : 0, t));
      if (visible(vue.lune.x - 200, 400)) lune(c, vue.lune.x, vue.lune.y + Math.sin(t) * 6, 62, t);
      if (vue.peur !== undefined && t - vue.peur < 1.6) for (let i = 0; i < 6; i++) { const k = (t - vue.peur - i * 0.12) / 0.9; if (k <= 0 || k >= 1) continue; c.globalAlpha = 1 - k; c.strokeStyle = '#ffeebc'; c.lineWidth = 12 * (1 - k) + 2; c.beginPath(); c.arc(B.lune.x * T, -B.lune.h * T, k * 1100, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    }
    M.portes.forEach((s) => {
      if (s.aspect !== 'membrane' || !visible(s.x) || e.portes[s.i] > 0) return;
      c.fillStyle = '#c4587f'; c.beginPath(); c.moveTo(s.x, s.y); for (let y = s.y; y <= s.y + s.h; y += 24) c.lineTo(s.x + Math.sin(y * 0.02 + t * 2) * 6, y); for (let y = s.y + s.h; y >= s.y; y -= 24) c.lineTo(s.x + s.w + Math.sin(y * 0.02 + t * 2) * 6, y); c.fill();
    });
    M.portes.forEach((s) => !s.aspect && visible(s.x) && coquille(c, s, e.portes[s.i], t));
    N.courants.forEach((z) => visible(z[0] * T, (z[1] - z[0]) * T) && filets(c, z, M.pousse(z, e.t), t));
    N.apesanteur.forEach((z) => visible(z[0] * T, (z[1] - z[0]) * T) && poussiere(c, z, cam, L, H, t));
    if (N.ocean) decor.forEach((d) => visible(d.x * T) && corail(c, d.x * T, -d.h * T, d.g, p, t)); // devant l'eau, sinon on ne les voit plus
    M.sols.forEach((s) => visible(s.x, s.w) && sol(c, s, p, cam, H, L));
    const dedans = (x) => N.clocher && x > N.clocher[0] * T - 1 && x < N.clocher[1] * T;
    M.branches.forEach((b) => visible(b.x, b.w) && buche(c, b, p, { feuilles: !dedans(b.x) && !N.vergues }));
    M.cristaux.forEach((b) => visible(b.x, b.w) && cristal(c, b, e.cristaux[b.i], t));
    N.stalactites.forEach((s, i) => visible(s[0] * T) && stalactite(c, M.stalactite(i, e.stal[i]), t));
    if (M.combat(e) && N.boss.qui) { c.fillStyle = '#5e3d24'; for (let k = 0; k < 3; k++) c.fillRect(M.herse.x + 4 + k * 15, -(N.boss.h + 7) * T, 9, 7 * T); c.fillStyle = '#d9a13c'; for (const h of [1, 3.5, 6]) c.fillRect(M.herse.x, -(N.boss.h + h) * T, T, 8); }
    else if (M.combat(e)) mur(c, M.herse, p, cam, H, M.herse.y + M.herse.h);
    M.trappes.forEach((b) => { // elle pend à sa charnière, puis se rabat quand la lanterne s'allume
      if (!visible(b.x, b.w)) return;
      const k = vue.trappes?.[b.i] ?? (e.lanterne >= b.lanterne ? 1 : 0);
      c.save(); c.translate(b.cote > 0 ? b.x + b.w : b.x, b.y); c.scale(-b.cote, 1); c.rotate((1 - k) * (Math.PI / 2 - 0.04));
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#80603f' : '#927049'; c.fillRect((b.w * i) / 5, 0, b.w / 5 - 1.5, 15); }
      c.fillStyle = '#b48d5e'; c.fillRect(0, 0, b.w, 3.5); c.fillStyle = '#8b8a86'; for (const u of [0.1, 0.5, 0.86]) c.fillRect(b.w * u, -1.5, 9, 18);
      c.restore(); c.fillStyle = '#8b8a86'; ovale(c, b.cote > 0 ? b.x + b.w - 4 : b.x + 4, b.y + 7, 7, 7);
    });
    M.pourris.forEach((b) => {
      if (e.perces[b.i] || !visible(b.x, b.w)) return;
      for (let i = 0; i < 4; i++) { c.fillStyle = rgb(melange(hex(N.hiver ? (i % 2 ? '#9fd4e4' : '#c2e8f1') : i % 2 ? '#8d7a5c' : '#a08a68'), p.terre, 0.25)); c.beginPath(); c.roundRect(b.x + (b.w * i) / 4 + 1, b.y + hasard(i) * 3, b.w / 4 - 2, 18, 3); c.fill(); }
      c.strokeStyle = '#2a1d15'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(b.x + b.w * 0.3, b.y + 2); c.lineTo(b.x + b.w * 0.42, b.y + 10); c.lineTo(b.x + b.w * 0.52, b.y + 5); c.lineTo(b.x + b.w * 0.66, b.y + 17); c.moveTo(b.x + b.w * 0.42, b.y + 10); c.lineTo(b.x + b.w * 0.38, b.y + 18); c.stroke();
    });
    M.fragiles.forEach((b) => {
      if (!visible(b.x, b.w)) return;
      const k = e.casse[b.i], chute = k - M.DUREE_CASSE;
      if (chute <= 0) buche(c, b, p, { morte: true, tremble: k > 0 ? 1 : 0, t });
      else if (chute < 0.7) { c.globalAlpha = 1 - chute / 0.7; buche(c, { ...b, y: b.y + 700 * chute * chute }, p, { morte: true }); c.globalAlpha = 1; }
      else if (chute > M.DUREE_RETOUR - 0.5) { c.globalAlpha = 0.35; buche(c, b, p, { morte: true }); c.globalAlpha = 1; }
    });
    N.mobiles.forEach((_, i) => { const b = M.mobile(i, e.t); if (visible(b.x, b.w)) buche(c, b, p, { feuilles: !dedans(b.x) }); });
    // nid de départ
    if (N.nid && visible(0, 300)) {
      c.strokeStyle = '#8a6a42'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
        c.strokeStyle = i % 2 ? '#8a6a42' : '#6e5232'; c.beginPath(); c.moveTo(2.5 * T - s * (34 + i * 4), -2 - i * 2.4);
        c.quadraticCurveTo(2.5 * T, 6 - i, 2.5 * T + s * (38 + i * 4), -5 - i * 3); c.stroke();
      }
    }
    N.ronces.forEach(([a, b, h]) => {
      if (!visible(a * T, (b - a) * T)) return;
      const y = -h * T; c.strokeStyle = '#6b2f45'; c.lineWidth = 5; c.lineCap = 'round';
      for (let x = a * T + 4; x < b * T - 8; x += 17) {
        c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x + 5, y - 38, x + 20, y); c.stroke();
        c.fillStyle = '#d9738c'; for (const [ox, oy, r] of [[-2, -14, -0.6], [6, -22, 0], [14, -14, 0.7]]) { c.save(); c.translate(x + ox, y + oy); c.rotate(r); c.beginPath(); c.moveTo(-3.5, 0); c.lineTo(0, -11); c.lineTo(3.5, 0); c.fill(); c.restore(); }
      }
    });
    N.champignons.forEach((m) => {
      if (!visible(m.x * T)) return;
      const x = m.x * T, y = -m.h * T, k = vue.champignon > 0 ? Math.sin(vue.champignon * 25) * vue.champignon * 0.9 : 0;
      c.save(); c.translate(x, y); c.scale(1 + k, 1 - k);
      c.fillStyle = '#f0dfc0'; c.beginPath(); c.roundRect(-12, -18, 24, 20, 6); c.fill();
      c.fillStyle = '#e2603f'; c.beginPath(); c.moveTo(-42, -13); c.quadraticCurveTo(-36, -36, 0, -36); c.quadraticCurveTo(36, -36, 42, -13); c.quadraticCurveTo(0, -5, -42, -13); c.fill();
      c.fillStyle = '#ffeccb'; ovale(c, -18, -22, 7, 5); ovale(c, 6, -27, 8, 5); ovale(c, 25, -18, 5, 4); c.restore();
    });
    (N.semees || []).forEach(([x, h], i) => visible(x * T) && plumeSemee(c, x * T, -h * T, t, i));
    N.girouettes.forEach((q, i) => visible(q.x * T) && girouette(c, q, vue.caps?.[i] ?? M.cap(i, e.girouettes), t));
    N.panneaux.forEach((s) => {
      if (!visible(s.x * T)) return;
      const x = s.x * T, y = -s.h * T; c.fillStyle = '#6d4a2e'; c.fillRect(x - 3, y - 34, 6, 36);
      c.fillStyle = '#d8b680'; c.beginPath(); c.roundRect(x - 23, y - 58, 46, 29, 4); c.fill();
      c.strokeStyle = '#80603c'; c.lineWidth = 2.4; c.beginPath(); for (const [k, w] of [[-50, 14], [-43, 15], [-36, 9]]) { c.moveTo(x - 14, y + k); c.lineTo(x - 14 + w * 1.8, y + k); } c.stroke();
    });
    N.lanternes.forEach((l, i) => {
      if (!visible(l.x * T)) return;
      const x = l.x * T, y = -l.h * T, on = i <= e.lanterne;
      c.strokeStyle = '#4b3a2c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x - 14, y - 84); c.quadraticCurveTo(x - 12, y - 92, x + 2, y - 88); c.stroke();
      if (on) lueur(c, x, y - 64, 92 + Math.sin(t * 7) * 4, 0.75);
      c.fillStyle = on ? '#ffd766' : '#33424a'; c.beginPath(); c.roundRect(x - 9, y - 78, 18, 26, 5); c.fill();
      c.strokeStyle = '#4b3a2c'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x, y - 88); c.lineTo(x, y - 78); c.stroke();
    });
    N.pages.forEach((g) => {
      if (e.lecon >= g.lecon || !visible(g.x * T)) return;
      const x = g.x * T, y = -g.h * T + Math.sin(t * 2) * 6; lueur(c, x, y, 78, 0.7);
      c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3) * 0.12); c.fillStyle = '#fff6df'; c.beginPath(); c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(15, 18); c.lineTo(5, 15); c.lineTo(-4, 20); c.lineTo(-15, 16); c.fill();
      c.strokeStyle = '#94806a'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-9, -12 + i * 7); c.lineTo(9 - (i % 2) * 5, -12 + i * 7); } c.stroke(); c.restore();
    });
    N.lucioles.forEach((l, i) => {
      if (e.prises[i] || !visible(l.x * T)) return;
      const x = l.x * T + Math.sin(t * 1.7 + i) * 3, y = -l.h * T + Math.cos(t * 2.1 + i * 2) * 4;
      lueur(c, x, y, 21 + Math.sin(t * 4 + i) * 3); c.fillStyle = '#fffbe0'; ovale(c, x, y, 4, 4);
    });
    N.plumes.forEach((q, i) => !e.plumes[i] && visible(q.x * T) && plumeDoree(c, q.x * T, -q.h * T, t));
    N.ennemis.forEach((_, i) => { if (!e.morts[i]) { const m = M.place(e, i); if (!visible(m.x)) return; const f = e.fuite[i];
      if (m.type === 'matelot' || m.type === 'sabreur') return globalThis.PIRATES.rat(c, m, t, m.type === 'sabreur', f > 0); if (m.type === 'baudroie') return baudroie(c, m, t, f > 0); if (f > 0) { c.globalAlpha = f > 3.8 ? (f - 3.8) / 0.7 : f < 0.6 ? 0.5 : 0; m.y -= f > 1 ? (4.5 - f) * 260 : 0; if (c.globalAlpha > 0) ennemi(c, m, t); c.globalAlpha = 1; } else ennemi(c, m, t); } });
    N.eclairs.forEach((_, i) => { const f = M.eclair(i, e.t); if (!e.cloche && visible(f.x)) foudre(c, f, t, cam.y); });
    if (N.cloche && visible(N.cloche.x * T)) cloche(c, vue.cloche, e.cloche, t);
    if (vue.mirette) {
      const m = vue.mirette;
      hibou(c, m.x, m.y, { dir: m.dir, vx: m.vx, vy: 0, auSol: m.auSol, ouvert: m.auSol ? 0 : 1, battu: m.auSol ? 9 : (t * 1.0) % 0.45, marche: t * 14, clin: t % 2.9 < 0.12, inquiet: !e.cloche && !N.compagne }, t, MIRETTE, 0.82);
    }
    for (const q of N.maitres) if (visible(q.x * T) && !(q.avantCloche && gagne) && !(q.apresCloche && !gagne)) {
      if (q.qui === 'baleine') { const u = M.hoquet(e.t); grandeBaleine(c, q.x * T, -q.h * T, t, e.fini ? borne(vue.salut * 1.4, 0, 1) : 0, e.fini ? 0.5 + 0.5 * Math.sin(t * 1.6) : u !== null && u >= 0 ? borne(1.6 - u, 0, 1) : 0); continue; }
      if (q.qui === 'nelson') { if (vue.depart || q.present) { const k = q.present ? 1 : borne(vue.depart / 1.6, 0, 1); globalThis.PIRATES.nelson(c, (q.x + 4 * (1 - k)) * T, -q.h * T, t, { pas: k < 1 ? t * 9 : 0 }); } continue; }
      if (q.qui === 'bateau') { const d = Math.max(0, (vue.depart || 0) - 0.3), fuite = 60 * d * d; if (fuite < 2600) bateauPirate(c, q.x * T + fuite, -q.h * T, t, fuite); continue; }
      if (q.qui === 'corbeau') { corbeau(c, q.x * T, -q.h * T, { dir: q.dir, etat: 'pose', roi: true, ouvert: vue.salut > 0.3 }, t, 1.15); continue; }
      const petite = q.qui === 'mirette';
      hibou(c, q.x * T, -q.h * T, { dir: q.dir, vx: 0, vy: 0, auSol: true, ouvert: vue.salut, battu: 9, marche: 0, clin: t % 4.3 < 0.13 }, t, petite ? MIRETTE : GRAND_DUC, petite ? 0.82 : 1.75);
    }
    globalThis.PIRATES?.devant(c, N, e, visible, t, vue);
    if (e.boss && !N.boss.qui && (e.boss.etat !== 'attente' || !gagne)) {
      const b = e.boss, etat = { attente: 'pose', perche: 'vol', plumes: 'vol', annonce: 'vol', charge: 'charge', assomme: 'assomme', touche: 'vol', vaincu: 'pose' }[b.etat];
      if (!(gagne && visible(N.maitres[0].x * T))) corbeau(c, b.x + (b.etat === 'annonce' ? Math.sin(t * 60) * 3 : 0), b.y + (b.etat === 'charge' ? -6 : 0), { dir: b.dir, etat, roi: true, ombre: b.ombre }, t, 1.15);
      b.plumes.forEach((q) => plumeNoire(c, q, t, -N.boss.h * T));
    }
    if (e.hulule < 0.55) { // l'onde du hululement
      for (const d of [0, 0.09, 0.18]) { const k = (e.hulule - d) / 0.45; if (k <= 0 || k >= 1) continue; c.globalAlpha = (1 - k) * 0.8; c.strokeStyle = '#c9f6ff'; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.arc(e.x, e.y - 24, k * M.P.rayonHou * T, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
    }
    if (e.pique) { c.strokeStyle = '#fff6df'; c.lineWidth = 3; c.lineCap = 'round'; for (const [o, l] of [[-16, 50], [0, 80], [16, 58]]) { c.globalAlpha = 0.5; c.beginPath(); c.moveTo(e.x + o, e.y - 52); c.lineTo(e.x + o, e.y - 52 - l); c.stroke(); } c.globalAlpha = 1; }
    if (e.invincible <= 0 || e.fini || Math.floor(e.invincible * 14) % 2 === 0) {
      hibou(c, e.x, e.y, { dir: e.dir, vx: e.vx, vy: e.vy, auSol: e.auSol, nage: e.nage, ouvert: vue.ouvert, battu: e.battu, marche: vue.marche, clin: t % 3.4 < 0.12, ecrase: vue.ecrase, inquiet: !e.auSol && e.vy > 520 }, t);
    }
    eaux.forEach((z) => visible(z[0] * T, (z[1] - z[0]) * T) && eau(c, z, te, true));
    M.bulles.forEach((_, i) => { const b = M.bulle(i, e.t); if (b.vive && e.crevees[i] !== b.tour && visible(b.x)) bulleAir(c, e.bulle === i ? { ...b, x: e.x, y: e.y - 19 } : b, t, e.bulle === i); });
    for (const q of vue.particules) {
      const k = q.vie / q.duree;
      if (q.lumiere) lueur(c, q.x, q.y, q.r * 2.4, k); else { c.globalAlpha = k; c.fillStyle = q.couleur; ovale(c, q.x, q.y, q.r, q.r * (q.plume ? 0.45 : 1), q.vie * 5); c.globalAlpha = 1; }
    }
    c.restore();
  }

  globalThis.DESSIN = {
    charger,
    outils: { hibou, lueur, ovale, etoile, bateauPirate, MIRETTE, GRAND_DUC }, // pour pirates.js, duel-vue.js et epilogue.js
    rendre(c, L, H, cam, e, vue, t) {
      const p = palette(borne((cam.x + L / 2) / (N.finX * T), 0, 1), vue.eclaircie);
      const loin = N.roule ? { x: cam.x + t * N.roule, y: cam.y } : cam; // le bateau avance : seul le paysage défile
      fond(c, L, H, loin, p, t, e, vue.eclaircie); nuages(c, L, H, loin, p, t); pluie(c, L, H, cam, p.pluie, t); neige(c, L, H, cam, p.neige, t); if (N.tempete) tempete(c, L, H, cam, t); // derrière le décor : il ne pleut ni sous terre ni dans le clocher
      c.save(); if (vue.penche) { c.translate(L / 2, H * 0.62); c.rotate(vue.penche * 0.035); c.scale(1.05, 1.05); c.translate(-L / 2, -H * 0.62); }
      monde(c, L, H, cam, e, vue, t, p); c.restore();
      N.rafales.forEach((q, i) => { c.save(); c.translate(-cam.x, -cam.y); rafale(c, q, M.rafale(i, e.t), t, cam, L); c.restore(); });
      if (N.noir) obscurite(c, L, H, cam, e, vue, t);
      if (vue.eclat > 0) { c.fillStyle = `rgba(225,242,255,${vue.eclat})`; c.fillRect(0, 0, L, H); }
    },
  };
})();
