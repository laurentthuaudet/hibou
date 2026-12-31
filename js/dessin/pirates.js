// Dessin du bateau pirate (niveaux 11 et 12) : gréement, tonneaux, canons, cordes, équipage, perroquet, Nelson.
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2, { hibou, lueur, ovale, MIRETTE } = globalThis.DESSIN.outils;
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const trait = (c, couleur, l) => { c.strokeStyle = couleur; c.lineWidth = l; c.lineCap = 'round'; c.lineJoin = 'round'; };
  let cage = 0, avant = 0; // ouverture de la cage

  function mat(c, [x, bas, haut, haubans = bas], i, t) { // grands mâts et voiles, derrière le jeu
    const X = x * T, y0 = -haut * T, y1 = -bas * T; c.fillStyle = '#3a2a2c'; c.fillRect(X - 13, y0, 26, y1 - y0); c.fillStyle = '#4a3532'; c.fillRect(X - 13, y0, 8, y1 - y0);
    const h = Math.min(330, (y1 - y0) * 0.5), l = 210, g = Math.sin(t * 1.6 + i) * 14;
    trait(c, '#3a2a2c', 12); c.beginPath(); c.moveTo(X - l, y0 + 50); c.lineTo(X + l, y0 + 50); c.stroke();
    c.fillStyle = '#4a4468'; c.globalAlpha = 0.8; c.beginPath(); c.moveTo(X - l + 12, y0 + 56); c.lineTo(X + l - 12, y0 + 56); c.quadraticCurveTo(X + l + 34 + g, y0 + 56 + h / 2, X + l - 6, y0 + 56 + h); c.quadraticCurveTo(X, y0 + 26 + h, X - l + 6, y0 + 56 + h); c.quadraticCurveTo(X - l + 40 + g, y0 + 56 + h / 2, X - l + 12, y0 + 56); c.fill(); c.globalAlpha = 1;
    if (i % 2 === 0) { const y = y0 + 56 + h * 0.45; c.fillStyle = '#a9a3b8'; ovale(c, X, y, 44, 38); c.fillRect(X - 24, y + 20, 48, 34); c.fillStyle = '#4a4468'; ovale(c, X - 17, y, 11, 12); ovale(c, X + 17, y, 11, 12); c.fillRect(X - 9, y + 38, 4, 16); c.fillRect(X + 5, y + 38, 4, 16); }
    c.fillStyle = '#b8433a'; c.beginPath(); c.moveTo(X, y0 - 34); c.quadraticCurveTo(X - 40, y0 - 44 + g, X - 78, y0 - 26 + g); c.lineTo(X, y0 - 8); c.fill(); trait(c, '#3a2a2c', 5); c.beginPath(); c.moveTo(X, y0); c.lineTo(X, y0 - 38); c.stroke();
    trait(c, 'rgba(160,140,120,.28)', 2); c.beginPath(); for (const s of [-1, 1]) for (const d of [150, 230, 310]) { c.moveTo(X, y0 + 40); c.lineTo(X + s * d, -haubans * T); } c.stroke();
  }
  // Bois du pont, de la cale et des mâts ; renvoie true si c'est à lui de dessiner
  function bois(c, s, cam, H) {
    if (!['pont', 'caisse', 'mat'].includes(s.aspect)) return false;
    const bas = s.epais ? cam.y + H + 10 : s.y + s.h, h = bas - s.y;
    if (s.aspect === 'caisse') {
      c.fillStyle = '#8a5e38'; c.fillRect(s.x, s.y, s.w, s.h); trait(c, '#5e3d24', 6); c.strokeRect(s.x + 3, s.y + 3, s.w - 6, s.h - 6); c.beginPath(); c.moveTo(s.x + 6, s.y + 6); c.lineTo(s.x + s.w - 6, s.y + s.h - 6); c.moveTo(s.x + s.w - 6, s.y + 6); c.lineTo(s.x + 6, s.y + s.h - 6); c.stroke(); return true;
    }
    if (s.aspect === 'mat') { const g = c.createLinearGradient(s.x, 0, s.x + s.w, 0); g.addColorStop(0, '#8a5c38'); g.addColorStop(1, '#4a3022'); c.fillStyle = g; c.fillRect(s.x, s.y, s.w, h); trait(c, '#d9b98a', 5); c.beginPath(); for (let y = s.y + 60; y < bas; y += 170) for (const d of [0, 9, 18]) { c.moveTo(s.x, y + d); c.lineTo(s.x + s.w, y + d + 5); } c.stroke(); return true; }
    const g = c.createLinearGradient(0, s.y, 0, s.y + 460); g.addColorStop(0, '#7a4f30'); g.addColorStop(1, '#2c1c1c'); c.fillStyle = g; c.fillRect(s.x, s.y, s.w, h);
    trait(c, 'rgba(38,22,18,.6)', 3); c.beginPath(); for (let y = s.y + 42; y < Math.min(bas, s.y + 900); y += 30) { c.moveTo(s.x, y); c.lineTo(s.x + s.w, y); const k = Math.round((y - s.y) / 30); for (let x = s.x + 60 + (k % 3) * 70; x < s.x + s.w; x += 210) { c.moveTo(x, y); c.lineTo(x, Math.min(bas, y + 30)); } } c.stroke();
    if (s.epais && s.w > 5 * T) for (let x = s.x + 90; x < s.x + s.w - 60; x += 230) { const y = s.y + 118; c.fillStyle = '#d9a13c'; ovale(c, x, y, 25, 25); c.fillStyle = '#ffd98a'; ovale(c, x, y, 18, 18); lueur(c, x, y, 58, 0.35); }
    c.fillStyle = '#a87748'; c.fillRect(s.x - 3, s.y, s.w + 6, 13); c.fillStyle = '#c9965c'; c.fillRect(s.x - 3, s.y, s.w + 6, 4); c.fillStyle = '#5e3d24'; for (let x = s.x + 34; x < s.x + s.w - 6; x += 46) c.fillRect(x, s.y + 1, 2.5, 12);
    return true;
  }
  function tonneau(c, x, y, tour, alerte, t) {
    if (alerte) x += Math.sin(t * 40) * 2.5; c.save(); c.translate(x, y - 18); c.rotate(tour);
    c.fillStyle = '#b87a44'; ovale(c, 0, 0, 19, 19); c.fillStyle = '#8f5a30'; ovale(c, 0, 0, 14, 14); trait(c, '#ffd9a0', 2); c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.stroke();
    trait(c, '#5e3a20', 3); c.beginPath(); for (const d of [-6, 0, 6]) { const l = Math.sqrt(196 - d * d); c.moveTo(-l, d); c.lineTo(l, d); } c.stroke(); c.fillStyle = '#4a4653'; for (let k = 0; k < 4; k++) ovale(c, Math.cos(k * TAU / 4) * 16.5, Math.sin(k * TAU / 4) * 16.5, 2.6, 2.6); c.restore();
  }
  function boulet(c, x, y) { lueur(c, x, y, 34, 0.75); c.fillStyle = '#1d1b24'; ovale(c, x, y, 12, 12); c.fillStyle = '#6d6a7c'; ovale(c, x - 4, y - 4, 4, 3); }
  function canon(c, q, t) {
    c.save(); c.translate(q.x, q.y); c.scale(q.sens, 1); const recul = q.u < 0.25 ? -10 * (1 - q.u / 0.25) : 0;
    c.fillStyle = '#6b4629'; c.beginPath(); c.moveTo(-34, 29); c.lineTo(20, 29); c.lineTo(12, 6); c.lineTo(-28, 6); c.fill(); c.fillStyle = '#2a1c1a'; ovale(c, -22, 24, 9, 9); ovale(c, 9, 24, 9, 9);
    c.translate(recul, 0); c.fillStyle = '#3b3845'; c.beginPath(); c.roundRect(-34, -14, 58, 28, [12, 3, 3, 12]); c.fill(); c.fillStyle = '#55515f'; c.fillRect(20, -17, 10, 34); c.fillRect(-12, -15, 6, 30);
    trait(c, '#d9c39a', 3); c.beginPath(); c.moveTo(-26, -13); c.quadraticCurveTo(-30, -24, -20, -27 + (q.alerte || 0) * 10); c.stroke();
    if (q.alerte) { lueur(c, -20, -27 + q.alerte * 10, 16 + 12 * q.alerte + Math.sin(t * 40) * 4, 1); lueur(c, 32, 0, 18 + 34 * q.alerte, 0.8); }
    if (q.u < 0.4) { c.globalAlpha = 1 - q.u / 0.4; c.fillStyle = '#d8d3cc'; for (let i = 0; i < 6; i++) ovale(c, 40 + q.u * 90 * hasard(i), (hasard(i + 4) - 0.5) * 50, 14, 11); c.globalAlpha = 1; } c.restore();
  }
  function corde(c, q, tenue) {
    trait(c, '#6b4629', 10); c.beginPath(); c.moveTo(q.ax - 60, q.ay); c.lineTo(q.ax + 60, q.ay); c.stroke(); trait(c, '#d9b98a', 6); c.beginPath(); c.moveTo(q.ax, q.ay); c.lineTo(q.x, q.y); c.stroke();
    lueur(c, q.x, q.y, tenue ? 26 : 40, 0.4); c.fillStyle = '#efd6a6'; ovale(c, q.x, q.y, 10, 12);
  }
  // Matelots : des rats. `peur` : ils se cachent les yeux et ne blessent plus.
  function rat(c, m, t, sabre, peur) {
    const p = Math.sin(t * 11) * 5; c.save(); c.translate(m.x + (peur ? Math.sin(t * 50) * 1.5 : 0), m.y); c.scale(m.dir, 1); if (peur) { c.scale(1, 0.8); c.globalAlpha = 0.75; }
    trait(c, '#c98d86', 3.5); c.beginPath(); c.moveTo(-12, -9); c.quadraticCurveTo(-28, -4, -31, -18 + p * 0.5); c.stroke(); trait(c, '#3a2d33', 5); c.beginPath(); c.moveTo(-5, -9); c.lineTo(-5 + p, 0); c.moveTo(6, -9); c.lineTo(6 - p, 0); c.stroke();
    c.fillStyle = '#6d6470'; ovale(c, 0, -15, 14, 12); c.fillStyle = '#e8e2d2'; ovale(c, 2, -13, 10, 9); c.fillStyle = sabre ? '#b8433a' : '#3f78a8'; for (const y of [-17, -11]) c.fillRect(-8, y, 20, 3);
    c.fillStyle = '#6d6470'; ovale(c, 7, -29, 12, 10); ovale(c, 18, -27, 7, 5); ovale(c, -2, -37, 5, 6); c.fillStyle = '#e59a92'; ovale(c, 25, -28, 3, 3);
    c.fillStyle = sabre ? '#23212e' : '#b8433a'; c.beginPath(); c.moveTo(-6, -33); c.quadraticCurveTo(7, -48, 19, -33); c.quadraticCurveTo(7, -36, -6, -33); c.fill(); c.beginPath(); c.moveTo(-5, -34); c.lineTo(-17, -31 + p * 0.4); c.lineTo(-13, -38); c.fill();
    if (peur) { c.fillStyle = '#6d6470'; ovale(c, 11, -29, 6, 5); } else { c.fillStyle = '#fff'; ovale(c, 11, -31, 3.6, 4); c.fillStyle = '#1d1a1a'; ovale(c, 12.2, -31, 1.7, 2.2); }
    if (sabre && !peur) { trait(c, '#efe6d2', 4.5); c.beginPath(); c.moveTo(14, -17); c.quadraticCurveTo(26, -34, 16, -56); c.stroke(); trait(c, '#d9a13c', 5); c.beginPath(); c.moveTo(9, -20); c.lineTo(19, -15); c.stroke(); }
    c.restore();
  }
  function mouette(c, m, t) {
    const b = Math.sin(t * 9) * 14; c.save(); c.translate(m.x, m.y - 12); c.scale(m.dir, 1); trait(c, '#e9eef4', 7); c.beginPath(); c.moveTo(-26, -b); c.quadraticCurveTo(-12, -9, 0, 0); c.quadraticCurveTo(12, -9, 26, -b); c.stroke(); trait(c, '#5b6272', 5); c.beginPath(); c.moveTo(-28, -b); c.lineTo(-22, -b * 0.8 - 2); c.moveTo(28, -b); c.lineTo(22, -b * 0.8 - 2); c.stroke();
    c.fillStyle = '#f6f8fb'; ovale(c, 2, 2, 15, 9); ovale(c, 14, -4, 7, 7); c.fillStyle = '#f0a83a'; c.beginPath(); c.moveTo(19, -6); c.lineTo(31, -2); c.lineTo(19, 1); c.fill(); c.fillStyle = '#1d1a1a'; ovale(c, 16, -6, 1.8, 2.2); trait(c, '#1d1a1a', 2); c.beginPath(); c.moveTo(12, -10); c.lineTo(19, -8); c.stroke(); c.restore();
  }
  function perroquet(c, x, y, h, t, ech = 1.35) { // (x, y) : ses pattes
    const vole = ['vol', 'ordre', 'annonce', 'remonte', 'touche'].includes(h.etat), plonge = h.etat === 'plonge', sonne = h.etat === 'etourdi' || h.etat === 'vaincu', crie = h.etat === 'ordre' && Math.sin(t * 18) > -0.3;
    c.save(); c.translate(x + (h.etat === 'annonce' && h.t > 0.9 ? Math.sin(t * 60) * 3 : 0), y); c.scale(h.dir * ech, ech); if (plonge) { c.translate(0, -16); c.rotate(0.75); c.translate(0, 16); }
    const aile = (cote) => { const a = vole ? Math.sin(t * 15) * 0.9 : plonge ? 0.9 : 0.1; c.save(); c.translate(cote * 5 - 2, -24); c.rotate(cote * a * 0.9 + (vole ? cote * 0.5 : 0)); for (const [f, l, w] of [['#2f7fd0', vole ? 40 : 24, 8], ['#ffd24d', vole ? 27 : 16, 7], ['#d8432f', vole ? 16 : 10, 7]]) { c.fillStyle = f; if (vole) ovale(c, cote * l * 0.55, 0, l * 0.6, w); else ovale(c, -cote * 2, l * 0.4, w * 0.8, l * 0.6); } c.restore(); };
    trait(c, '#2f7fd0', 6); c.beginPath(); c.moveTo(-7, -8); c.quadraticCurveTo(-18, 2, -24, vole ? 8 : -2); c.stroke(); trait(c, '#d8432f', 6); c.beginPath(); c.moveTo(-5, -7); c.quadraticCurveTo(-14, 5, -18, vole ? 13 : 0); c.stroke();
    if (vole || plonge) aile(-1); trait(c, '#8a7a6a', 3); c.beginPath(); c.moveTo(-3, -5); c.lineTo(-3, 0); c.moveTo(4, -5); c.lineTo(4, 0); c.stroke();
    c.fillStyle = '#d8432f'; ovale(c, 0, -19, 13, 17); c.fillStyle = '#e8694a'; ovale(c, 4, -17, 8, 12); c.fillStyle = '#d8432f'; ovale(c, 3, -39, 12, 11); aile(1);
    trait(c, '#ffd24d', 4); c.beginPath(); for (const d of [-6, 0, 6]) { c.moveTo(-3 + d * 0.4, -48); c.lineTo(-9 + d, -58 + Math.sin(t * 5 + d) * 1.5); } c.stroke();
    c.fillStyle = '#fff6e6'; ovale(c, 8, -40, 7, 6.5); if (sonne) { trait(c, '#1d1a1a', 2.4); c.beginPath(); c.moveTo(5, -43); c.lineTo(11, -37); c.moveTo(11, -43); c.lineTo(5, -37); c.stroke(); } else { c.fillStyle = '#1d1a1a'; ovale(c, 9.5, -40, 2.6, 3); trait(c, '#8f2318', 2.6); c.beginPath(); c.moveTo(3, -48); c.lineTo(14, -45); c.stroke(); }
    c.fillStyle = '#2b2730'; const o = crie ? 5 : 0; c.beginPath(); c.moveTo(13, -46); c.quadraticCurveTo(28, -42 - o, 20, -29 - o); c.lineTo(13, -36); c.fill(); c.beginPath(); c.moveTo(12, -35); c.lineTo(18, -30 + o); c.lineTo(11, -30 + o * 0.6); c.fill(); c.restore();
    if (crie) { trait(c, '#ffe2a0', 4); for (const k of [0, 1, 2]) { c.globalAlpha = 0.8 - k * 0.22; c.beginPath(); c.arc(x + h.dir * 34, y - 50, 18 + k * 14, h.dir > 0 ? -0.6 : Math.PI - 0.6, h.dir > 0 ? 0.6 : Math.PI + 0.6); c.stroke(); } c.globalAlpha = 1; }
    if (sonne) for (let i = 0; i < 4; i++) { const a = t * 4 + (i * TAU) / 4; lueur(c, x + Math.cos(a) * 30, y - 84 + Math.sin(a) * 8, 13); c.fillStyle = '#fff0b8'; ovale(c, x + Math.cos(a) * 30, y - 84 + Math.sin(a) * 8, 4, 4); }
  }
  // Capitaine Nelson : pas de nez (un pansement), une jambe de bois. (x, y) : ses pieds
  function nelson(c, x, y, t, o = {}) {
    const { dir = -1, ech = 1.7, pas = 0, leve = false } = o; c.save(); c.translate(x, y); c.scale(-dir * -1 * ech, ech); const s = Math.sin(pas) * 5;
    c.fillStyle = '#3a2d33'; c.fillRect(-13 + s, -16, 10, 16); c.beginPath(); c.roundRect(-14 + s, -5, 18, 6, 3); c.fill(); c.fillStyle = '#a87748'; c.beginPath(); c.moveTo(3 - s, -18); c.lineTo(13 - s, -18); c.lineTo(10 - s, 0); c.lineTo(6 - s, 0); c.fill();
    c.fillStyle = '#8f2f38'; c.beginPath(); c.moveTo(-20, -52); c.quadraticCurveTo(-27, -24, -23, -13); c.lineTo(22, -13); c.quadraticCurveTo(27, -26, 19, -52); c.fill(); c.fillStyle = '#efe6d2'; c.fillRect(-4, -50, 9, 34); c.fillStyle = '#d9a13c'; for (const h of [-44, -34, -24]) { ovale(c, -8, h, 2.3, 2.3); ovale(c, 9, h, 2.3, 2.3); } c.fillStyle = '#2a1c1a'; c.fillRect(-23, -24, 46, 5); c.fillStyle = '#d9a13c'; c.fillRect(-5, -26, 10, 9);
    trait(c, '#7a2630', 11); c.beginPath(); c.moveTo(-18, -46); c.lineTo(-29, leve ? -70 : -26); c.moveTo(17, -46); c.lineTo(28, -27); c.stroke(); c.fillStyle = '#e9b48f'; ovale(c, -29, leve ? -75 : -22, 5.5, 5.5); ovale(c, 28, -22, 5.5, 5.5);
    c.fillStyle = '#e9b48f'; ovale(c, 1, -67, 18, 18); c.fillStyle = '#4c3227'; c.beginPath(); c.moveTo(-16, -62); c.quadraticCurveTo(1, -28, 19, -62); c.quadraticCurveTo(1, -54, -16, -62); c.fill(); c.fillStyle = '#7d2f2a'; ovale(c, 2, -54, 6, 2.8);
    if (o.nez) { c.fillStyle = '#f0b93a'; ovale(c, 4, -65, 5, 6.5); c.fillStyle = '#ffe9a8'; ovale(c, 2.6, -67.5, 1.6, 2); } else { c.fillStyle = '#f4ead6'; c.save(); c.translate(3, -65); c.rotate(0.6); c.fillRect(-8, -2.5, 16, 5); c.rotate(-1.2); c.fillRect(-8, -2.5, 16, 5); c.restore(); }
    c.fillStyle = '#fff'; ovale(c, -5, -72, 4.4, 5); ovale(c, 10, -72, 4.4, 5); c.fillStyle = '#1d1a1a'; ovale(c, -3.6, -71, 2, 2.6); ovale(c, 11.4, -71, 2, 2.6); trait(c, '#4c3227', 4); c.beginPath(); if (o.nez) { c.moveTo(-11, -79); c.quadraticCurveTo(-6, -83, -1, -80); c.moveTo(16, -79); c.quadraticCurveTo(11, -83, 6, -80); } else { c.moveTo(-12, -80); c.lineTo(-1, -77); c.moveTo(16, -80); c.lineTo(6, -77); } c.stroke();
    c.fillStyle = '#23212e'; c.beginPath(); c.moveTo(-34, -80); c.quadraticCurveTo(0, -122, 35, -80); c.quadraticCurveTo(0, -92, -34, -80); c.fill(); trait(c, '#d9a13c', 2.6); c.beginPath(); c.moveTo(-33, -81); c.quadraticCurveTo(0, -93, 34, -81); c.stroke(); c.fillStyle = '#efe6d2'; ovale(c, 0, -96, 5.5, 5); c.restore();
  }
  function dessinCage(c, N, e, t) {
    cage = e.vaincu ? Math.min(1, cage + Math.max(0, Math.min(0.1, t - avant)) * 0.8) : 0; avant = t;
    const g = Math.sin(t * 1.3) * 8 * (1 - cage), x = N.cage.x * T + g, y = -N.cage.h * T, sol = -N.boss.h * T, k = cage * cage * (3 - 2 * cage);
    trait(c, '#6f6b78', 4); c.beginPath(); c.moveTo(N.cage.x * T, y - 700); c.lineTo(x, y - 86); c.stroke(); lueur(c, x, y - 36, 80, 0.35);
    c.fillStyle = '#5a5664'; c.beginPath(); c.roundRect(x - 42, y - 4, 84, 9, 4); c.fill(); c.beginPath(); c.moveTo(x - 40, y - 62); c.quadraticCurveTo(x, y - 108, x + 40, y - 62); c.fill();
    const mx = x + (N.cage.x * T - 70 - x) * k, my = y - 4 + (sol - y + 4) * k; hibou(c, mx, my, { dir: e.x < mx ? -1 : 1, vx: 0, vy: 0, auSol: cage === 0 || cage === 1, ouvert: cage > 0 && cage < 1 ? 1 : 0, battu: (t % 0.45), marche: 0, clin: t % 2.9 < 0.12, inquiet: !e.vaincu }, t, MIRETTE, 0.85);
    trait(c, '#8d8998', 4); c.beginPath(); for (const d of cage > 0 ? [-38, 38] : [-38, -19, 0, 19, 38]) { c.moveTo(x + d, y - 2); c.lineTo(x + d, y - 64); } c.stroke();
  }

  function nid(c, x, y, t, vide) { // la cachette du perroquet
    c.fillStyle = '#ffd766'; for (const [d, h] of [[-19, 9], [-9, 14], [13, 11], [22, 8]]) ovale(c, x + d, y - h, 5, 4); c.strokeStyle = '#d5d8e2'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 22, y - 10); c.lineTo(x - 34, y - 27); c.moveTo(x + 20, y - 8); c.lineTo(x + 32, y - 24); c.stroke(); c.fillStyle = '#d5d8e2'; ovale(c, x - 36, y - 30, 4.5, 6, -0.5); ovale(c, x + 34, y - 27, 4.5, 6, 0.6);
    if (!vide) { const h = y - 34 - Math.sin(t * 2.4) * 4; lueur(c, x, h, 60, 1); c.fillStyle = '#f0b93a'; c.beginPath(); c.moveTo(x - 1, h - 15); c.quadraticCurveTo(x + 9, h - 2, x + 11, h + 7); c.quadraticCurveTo(x + 6, h + 15, x - 1, h + 11); c.quadraticCurveTo(x - 9, h + 14, x - 11, h + 6); c.quadraticCurveTo(x - 8, h - 3, x - 1, h - 15); c.fill(); c.fillStyle = '#fff0b8'; ovale(c, x - 2, h - 3, 2.4, 6, 0.2); c.fillStyle = '#a8731c'; ovale(c, x - 5, h + 9, 2.4, 1.8); ovale(c, x + 5, h + 9.5, 2.4, 1.8); }
    c.strokeStyle = '#8a6a44'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 9; i++) { const d = hasard(i) * 14; c.moveTo(x - 32 + d, y - 2 - (i % 4) * 3); c.lineTo(x + 32 - hasard(i + 9) * 14, y - 3 - ((i + 2) % 4) * 3); } c.stroke();
  }

  globalThis.PIRATES = {
    bois, rat, mouette, perroquet, nelson, tonneau, boulet,
    derriere(c, N, visible, t) { (N.mats || []).forEach((m, i) => visible(m[0] * T - 320, 640) && mat(c, m, i, t)); },
    devant(c, N, e, visible, t, vue) {
      if (N.nez && visible(N.nez.x * T)) nid(c, N.nez.x * T, -N.nez.h * T, t, e.nez);
      if (N.cage && visible(N.cage.x * T)) dessinCage(c, N, e, t);
      N.cordes.forEach((_, i) => { const q = M.noeud(i, e.t); if (visible(q.ax - 300, 600)) corde(c, q, e.corde === i); });
      N.canons.forEach((_, i) => { const q = M.canon(i, e.t); if (visible(q.x)) canon(c, q, t); if (q.boulet && visible(q.boulet.x)) boulet(c, q.boulet.x, q.boulet.y); });
      N.tonneaux.forEach((_, i) => M.tonneauxDe(i, e.t).forEach((q) => visible(q.x) && tonneau(c, q.x, q.y, q.tour, q.alerte, t)));
      if (!e.boss || N.boss.qui !== 'perroquet') return;
      const b = e.boss, A = N.boss;
      for (const q of b.plumes) {
        if (q.t < 1) { // où, et à quelle hauteur
          const s = Math.sign(q.vx), x = q.x + s * 22, y = q.genre === 'boulet' ? q.y : q.y - 18; lueur(c, x, y, 30 + q.t * 30, 0.9); trait(c, '#ffb35c', 7); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 24); for (const k of [0, 1]) { c.beginPath(); c.moveTo(x + s * (18 + k * 20), y - 13); c.lineTo(x + s * (30 + k * 20), y); c.lineTo(x + s * (18 + k * 20), y + 13); c.stroke(); } c.globalAlpha = 1;
        }
        if (q.genre === 'boulet') boulet(c, q.x, q.y); else tonneau(c, q.x, q.y, q.tour, q.t < 1, t);
      }
      if (b.vent) { trait(c, '#dce8f2', 3.5); const l = (A.x1 - A.x0) * T, s = Math.sign(b.vent); for (let i = 0; i < 26; i++) { const k = (hasard(i) + t * 0.55) % 1, x = A.x0 * T + (s > 0 ? k : 1 - k) * l, y = -(A.h + 0.3 + hasard(i + 40) * 6) * T; c.globalAlpha = Math.sin(k * Math.PI) * 0.6; c.beginPath(); c.moveTo(x - s * 60, y); c.quadraticCurveTo(x - s * 22, y - 8, x, y); c.stroke(); } c.globalAlpha = 1; }
      if (b.etat === 'annonce' && b.t > 0.4) { trait(c, '#ff8f6b', 4); c.setLineDash([10, 14]); c.globalAlpha = 0.6; c.beginPath(); c.moveTo(b.x, b.y - 20); c.lineTo(e.x, e.y - 20); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      perroquet(c, b.x, b.y, b, t);
    },
  };
})();
