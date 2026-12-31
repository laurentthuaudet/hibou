// Assemblage de l’image, dessinée au canvas (aucune image) : couleurs du moment, puis tout le monde de l’arrière vers l’avant.
(function () {
  const M = globalThis.MOTEUR, T = M.T, TAU = Math.PI * 2;
  const {
    borne, hasard, hex, melange, rgb, lueur, ovale, GRAND_DUC, MIRETTE, hibou, corbeau, plumeNoire, ennemi, neige, fond, nuages, tempete,
    foudre, pluie, lune, grandeLanterne, cristal, stalactite, arbre, mur, interieurs, cloche, bourrasque, grandVent, girouette, rafale, plumeSemee,
    bateauPirate, sol, buche, vent, plumeDoree, corail, eau, filets, poussiere, coquille, baudroie, grandeBaleine, baleineArene, echoDormant, geyser,
    obscurite, bulleAir,
  } = globalThis.PINCEAUX;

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
