// Le décor des niveaux : sols, arbres, murs, vents, girouettes, objets.
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2;
  const { hasard, hex, melange, rgb, lueur, ovale, MIRETTE, hibou } = globalThis.PINCEAUX;
  let N; // le niveau chargé
  M.quandCharge((m) => { ({ N } = m); });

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
  function grandeLanterne(c, x, y, t, vive) {
    lueur(c, x, y - 96, vive ? 230 + Math.sin(t * 3) * 10 : 150, vive ? 0.9 : 0.55);
    c.fillStyle = '#5c4a3a'; c.fillRect(x - 5, y - 52, 10, 54); c.fillRect(x - 24, y - 6, 48, 8);
    c.fillStyle = '#ffdf7e'; c.beginPath(); c.roundRect(x - 23, y - 124, 46, 66, 10); c.fill(); c.fillStyle = '#fffbe0'; ovale(c, x, y - 88, 9, 15 + Math.sin(t * 8) * 2);
    c.strokeStyle = '#a8792f'; c.lineWidth = 5; c.beginPath(); c.roundRect(x - 23, y - 124, 46, 66, 10); c.moveTo(x - 30, y - 126); c.lineTo(x, y - 146); c.lineTo(x + 30, y - 126); c.closePath(); c.stroke();
  }

  function arbre(c, x, y, g, p) {
    const h = 110 + hasard(g) * 90, w = 14 + hasard(g + 1) * 8;
    c.fillStyle = rgb(melange(p.terre, p.fond, 0.45));
    c.beginPath(); c.moveTo(x - w, y + 4); c.quadraticCurveTo(x - w * 0.4, y - h * 0.4, x - w * 0.35, y - h); c.lineTo(x + w * 0.35, y - h); c.quadraticCurveTo(x + w * 0.4, y - h * 0.4, x + w, y + 4); c.fill();
    for (let i = 0; i < 5; i++) {
      c.fillStyle = rgb(melange(p.feuille, p.fond, 0.5 - i * 0.08));
      ovale(c, x + (hasard(g + i * 7) - 0.5) * 96, y - h - (hasard(g + i * 5) - 0.25) * 62, 44 - i * 2, 34 - i * 2);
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
  function plumeDoree(c, x, y, t) {
    lueur(c, x, y, 52, 0.6); c.save(); c.translate(x, y + Math.sin(t * 2) * 5); c.rotate(0.45 + Math.sin(t * 1.4) * 0.15);
    c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(-13, 2, 0, -23); c.quadraticCurveTo(13, 2, 0, 20); c.fill();
    c.strokeStyle = '#fff3c4'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, -15); c.stroke(); c.restore();
  }

  Object.assign(globalThis.PINCEAUX, {
    grandeLanterne, cristal, stalactite, arbre, mur, interieurs, cloche, bourrasque, grandVent, girouette, rafale, plumeSemee, bateauPirate, sol, buche,
    vent, plumeDoree,
  });
})();
