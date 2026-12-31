// L’océan d’étoiles : eau, courants, coraux, coquilles, baudroies, la baleine et l’obscurité des fonds.
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2;
  const { calme, borne, hasard, hex, melange, rgb, lueur, ovale, etoile } = globalThis.PINCEAUX;
  let N; // le niveau chargé
  M.quandCharge((m) => { ({ N } = m); });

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

  Object.assign(globalThis.PINCEAUX, {
    corail, eau, filets, poussiere, coquille, baudroie, grandeBaleine, baleineArene, echoDormant, geyser, obscurite, bulleAir,
  });
})();
