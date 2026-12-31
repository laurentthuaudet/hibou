// Plumo, Mirette, le Maître, les corbeaux et les ennemis de la forêt et de l’océan. L’équipage pirate est dans pirates.js.
(function () {
  const TAU = Math.PI * 2;
  const { borne, lueur, ovale, etoile } = globalThis.PINCEAUX;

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
  function plumeNoire(c, q, t, sol) {
    if (q.t < 0.65) { // ombre au sol : elle annonce où la plume va tomber
      c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 30); c.fillStyle = '#ff8a5c'; ovale(c, q.x, sol, 26, 5); c.globalAlpha = 1;
    }
    c.save(); c.translate(q.x + (q.t < 0.65 ? Math.sin(t * 40) * 2 : 0), q.y); c.fillStyle = '#232a3c';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-13, -26, 0, -52); c.quadraticCurveTo(13, -26, 0, 0); c.fill();
    c.strokeStyle = '#8b97b5'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -46); c.stroke(); c.restore();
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

  Object.assign(globalThis.PINCEAUX, { GRAND_DUC, MIRETTE, hibou, corbeau, plumeNoire, ennemi });
})();
