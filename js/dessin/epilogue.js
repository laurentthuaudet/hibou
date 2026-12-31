// Épilogue du Vol 3 : à l'aube, le bateau pirate ramène Plumo et Mirette à l'école de vol. jeu.js l'ouvre et lui passe les images.
(function () {
  const { hibou, lueur, ovale, bateauPirate, MIRETTE, GRAND_DUC } = globalThis.DESSIN.outils, TAU = Math.PI * 2;
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => k * k * (3 - 2 * k);
  const mel = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
  const ROULE = 5.5, FREIN = 3, V = 270, ARRET = V * (ROULE + FREIN / 2), ATTERRI = ROULE + FREIN + 2; // secondes, px/s
  let actif = false, t = 0, part = 0, fini = null;

  // Position du bateau, puis son départ
  function bateau() {
    if (t < ROULE) return V * t;
    const u = Math.min(FREIN, t - ROULE); return V * ROULE + V * (u - (u * u) / (2 * FREIN)) + 70 * part * part;
  }
  function collines(c, L, sol, cam, f, haut, teinte, graine) { // un plan de forêt, qui défile à sa vitesse
    c.fillStyle = teinte; c.beginPath(); c.moveTo(0, sol + 4);
    for (let x = 0; x <= L + 20; x += 20) { const w = x + cam * f; c.lineTo(x, sol - haut - Math.sin(w * 0.004 + graine) * 26 - Math.sin(w * 0.0093 + graine * 2) * 13); }
    c.lineTo(L + 20, sol + 4); c.fill();
    const pas = 74, i0 = Math.floor((cam * f) / pas) - 1;
    for (let i = i0; i < i0 + L / pas + 3; i++) { const x = i * pas + hasard(i + graine) * 40 - cam * f, w = x + cam * f, y = sol - haut - Math.sin(w * 0.004 + graine) * 26 - Math.sin(w * 0.0093 + graine * 2) * 13 + 8, h = 60 + hasard(i * 3 + graine) * 60; for (const k of [0, 0.3, 0.58]) { c.beginPath(); c.moveTo(x, y - h * (1 - k * 0.55) - h * 0.12); c.lineTo(x + h * (0.17 + k * 0.17), y - h * (0.62 - k)); c.lineTo(x - h * (0.17 + k * 0.17), y - h * (0.62 - k)); c.fill(); } }
  }
  function ecole(c, x, y) { // le grand chêne creux
    c.fillStyle = '#4f3a2c'; c.beginPath(); c.moveTo(x - 62, y + 4); c.quadraticCurveTo(x - 34, y - 60, x - 40, y - 250); c.lineTo(x + 44, y - 250); c.quadraticCurveTo(x + 38, y - 60, x + 74, y + 4); c.fill();
    c.fillStyle = '#4f7a4c'; for (let i = 0; i < 11; i++) ovale(c, x + Math.cos(i * 1.9) * 105, y - 292 + Math.sin(i * 1.9) * 44, 72, 54); c.fillStyle = '#6a9a58'; for (let i = 0; i < 8; i++) ovale(c, x - 14 + Math.cos(i * 2.3) * 92, y - 312 + Math.sin(i * 2.3) * 34, 48, 32);
    c.fillStyle = '#ffd98a'; ovale(c, x + 2, y - 150, 21, 26); lueur(c, x + 2, y - 150, 74, 0.5); c.strokeStyle = '#33241b'; c.lineWidth = 5; c.beginPath(); c.ellipse(x + 2, y - 150, 21, 26, 0, 0, TAU); c.moveTo(x + 2, y - 176); c.lineTo(x + 2, y - 124); c.stroke();
  }
  const pose = (dir, clin) => ({ dir, vx: 0, vy: 0, auSol: true, ouvert: 0, battu: 9, marche: 0, clin: t % clin < 0.12 });
  // Du pont jusqu'à l'herbe, ailes ouvertes
  function descendre(c, x0, y0, x1, y1, depuis, couleurs, ech, clin) {
    const k = borne((t - depuis) / 1.4, 0, 1), vole = k > 0 && k < 1, salue = part > 0 && part < 4;
    hibou(c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k * k - Math.sin(k * Math.PI) * 46, { ...pose(1, clin), vx: vole ? 90 : 0, auSol: !vole, ouvert: vole ? 1 : salue ? 0.6 + Math.sin(t * 9) * 0.3 : 0, battu: vole ? t % 0.45 : 9 }, t, couleurs, ech);
  }

  function rendre(c, toile, dt, parti) {
    t += dt; if (parti) part += dt;
    const H = 560, ech = Math.max(toile.height / H, toile.width / 1300), e = Math.min(ech, toile.width / 760), // tout le monde tient dans l'image, même en portrait
      L = toile.width / e, Hv = toile.height / e;
    c.setTransform(e, 0, 0, e, 0, 0);
    const sol = Hv * 0.6, jour = doux(borne(t / 13, 0, 1)), off = borne((L - 700) / 2, -60, 150), b = bateau(), cam = Math.min(b, ARRET) - off;
    const ciel = c.createLinearGradient(0, 0, 0, sol); ciel.addColorStop(0, mel([28, 34, 78], [112, 178, 214], jour)); ciel.addColorStop(0.65, mel([120, 82, 124], [250, 206, 160], jour)); ciel.addColorStop(1, mel([226, 128, 104], [255, 236, 190], jour)); c.fillStyle = ciel; c.fillRect(0, 0, L, Hv);
    c.fillStyle = '#fff6dc'; for (let i = 0; i < 50; i++) { c.globalAlpha = (1 - jour) * (0.3 + 0.5 * hasard(i)); ovale(c, hasard(i + 5) * L, hasard(i + 60) * sol * 0.6, 1.5, 1.5); } c.globalAlpha = 1;
    const sx = L * 0.24, sy = sol - 40 - jour * 190; lueur(c, sx, sy, 190, 0.9); c.fillStyle = '#fff0c4'; ovale(c, sx, sy, 36, 36);
    collines(c, L, sol, cam, 0.2, 74, mel([86, 66, 112], [150, 176, 178], jour), 1); collines(c, L, sol, cam, 0.45, 26, mel([52, 46, 84], [96, 142, 124], jour), 4);
    c.save(); c.translate(-cam, 0);
    ecole(c, ARRET + 750, sol + 6);
    const g = c.createLinearGradient(0, sol, 0, Hv); g.addColorStop(0, mel([70, 92, 74], [118, 160, 88], jour)); g.addColorStop(0.18, mel([66, 58, 62], [120, 90, 62], jour)); g.addColorStop(1, mel([32, 28, 40], [70, 52, 44], jour)); c.fillStyle = g; c.fillRect(cam, sol, L, Hv - sol);
    c.strokeStyle = mel([88, 116, 84], [142, 186, 98], jour); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = Math.floor(cam / 26); i < (cam + L) / 26; i++) { const x = i * 26 + hasard(i) * 16, h = 7 + hasard(i + 7) * 9; c.moveTo(x, sol + 2); c.lineTo(x + 4, sol - h); } c.stroke();
    // le bateau et son équipage
    const roule = t < ROULE + FREIN || part > 0, rebond = roule ? Math.sin(t * 17) * 1.5 : 0;
    bateauPirate(c, b, sol + 4, t, roule ? b : 0.0001 + ARRET, false);
    const Q = globalThis.PIRATES, pont = sol + 4 + rebond;
    Q.nelson(c, b + 52, pont - 155, t, { dir: 1, ech: 0.92, nez: true, leve: part > 0 });
    c.fillStyle = '#d8432f'; ovale(c, b + 262, pont - 146, 9, 9); c.fillStyle = '#fff'; ovale(c, b + 265, pont - 148, 3, 2.2); c.fillStyle = '#1d1a1a'; ovale(c, b + 266, pont - 147, 1.4, 1.4); c.fillStyle = '#2b2730'; c.beginPath(); c.moveTo(b + 270, pont - 150); c.quadraticCurveTo(b + 280, pont - 146, b + 271, pont - 139); c.fill(); c.fillStyle = '#8a8693'; c.beginPath(); c.moveTo(b + 248, pont - 141); c.lineTo(b + 277, pont - 141); c.lineTo(b + 272, pont - 111); c.lineTo(b + 253, pont - 111); c.fill(); // le perroquet dans son seau
    const saut = ROULE + FREIN;
    descendre(c, Math.min(b, ARRET) + 366, pont - 110, ARRET + 545, sol + 3, saut + 0.2, MIRETTE, 0.82, 2.9);
    descendre(c, Math.min(b, ARRET) + 322, pont - 112, ARRET + 495, sol + 3, saut, undefined, 1, 3.4);
    hibou(c, ARRET + 628, sol + 5, { ...pose(-1, 4.3), ouvert: t > saut && t < ATTERRI ? 0.5 + 0.4 * Math.sin(t * 8) : 0 }, t, GRAND_DUC, 1.75);
    c.restore();
    if (part > 2) { c.globalAlpha = borne((part - 2) / 1.2, 0, 1); c.textAlign = 'center'; c.fillStyle = '#fff8e4'; c.shadowColor = '#3a2b3c'; c.shadowBlur = 16; c.font = `600 ${Math.min(110, L * 0.16)}px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`; c.fillText('Fin', L / 2, Hv * 0.34); c.shadowBlur = 0; c.globalAlpha = 1; }
    if (fini && t > ATTERRI + 0.4) { const f = fini; fini = null; f(); }
  }
  globalThis.EPILOGUE = { ouvrir(f) { actif = true; t = part = 0; fini = f; }, fermer() { actif = false; fini = null; }, rendre, get actif() { return actif; }, get t() { return t; } };
})();
