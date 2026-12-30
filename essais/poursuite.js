// Règles de la poursuite (prototype du Vol 3). Aucun accès à la page : tourne aussi dans Node (tests/poursuite.mjs).
// Tout se mesure en cases, dans le cadre de l'écran : x de 0 à LARGE entre les deux troncs, y vers le haut.
// L'écran monte tout seul : ce qui tient aux arbres descend donc à la vitesse de défilement.
(function () {
  const LARGE = 14, HAUT = 14, POUPE = 9.4, R = 0.36;
  const P = { vx: 7, vHaut: 5.6, vBas: 6.4, chute: 0.9, acc: 42, yMin: 0.7, yMax: 8.4, coeurs: 3, invincible: 1.7, rayonHou: 4.6, poseHou: 1.4,
    alerteTonneau: 0.9, alerteTir: 0.9, vise: 0.3, vTir: 8.5, alerteAbeilles: 1.3, fige: 0.4, vAbeilles: 14 };
  const FIN = 80;
  const SECTIONS = [{ t: 0, v: 5, nom: 'Les branches' }, { t: 26, v: 5.7, nom: 'Les canons' }, { t: 53, v: 6.4, nom: 'L’essaim' }];
  // Le bateau change de tronc : [instant, nouveau côté] (1 = droite). Les longues branches poussent en face de lui.
  const TRAVERSEES = [[13.2, -1], [38.5, 1], [61.5, -1], [70, 1]], DUREE = 1.7;
  // [instant d'entrée en haut de l'écran, côté, longueur]
  const BRANCHES = [
    [3.2, -1, 5.5], [5.8, -1, 7.5], [8.4, 1, 2], [8.8, -1, 6], [10.8, -1, 8.4],
    [16, 1, 7], [18.4, 1, 8.6], [20, -1, 2], [21, 1, 6], [22.6, 1, 8],
    [28.5, 1, 7], [31, 1, 8.8], [33.4, 1, 6.5], [33.6, -1, 2.2], [35.8, 1, 8.8],
    [41.3, -1, 7.5], [43.4, -1, 5], [43.8, 1, 2.6], [45.7, -1, 8.8], [48.3, -1, 7],
    [55.2, -1, 7], [57.2, -1, 8.6], [59.2, -1, 6],
    [64.2, 1, 7.5], [66.2, 1, 8.8], [68, 1, 5.5],
    [72.7, -1, 8], [74.6, -1, 6.5], [76.2, -1, 8.6],
  ];
  const TONNEAUX = [ // [instant du lâcher, x]
    [7.4, 11.6], [9.8, 10], [12, 12],
    [17.4, 3], [19.6, 1.8], [19.9, 4.4], [22, 2.8], [24, 1.6],
    [30, 3.6], [34.6, 2], [37, 4],
    [42.6, 11], [47, 12.4], [47.4, 9.8], [49.8, 11],
    [56.4, 11.4], [60.4, 10.2], [65.2, 2.4], [67.4, 4], [73.8, 11.6], [77, 10.4],
  ];
  const TIRS = [28, 32, 36.4, 41, 44.6, 46.2, 50.6, 58.4, 60, 67, 75.6].map((t) => ({ t })); // boulets visés
  const ABEILLES = [[23.4, 1], [35.2, 1], [48.8, -1], [55.6, -1], [59.6, 1], [63.6, 1], [65.4, -1], [69.4, 1], [73.4, -1], [77.2, 1]]; // [instant de l'attaque, d'où elles viennent]
  const PLUMES = [[9.7, 1.6], [32.1, 12.5], [58.1, 1.7]]; // celles de Mirette, dans les creux entre deux branches
  const LUCIOLES = [];
  const traine = (t0, x0, t1, x1, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1); LUCIOLES.push([t0 + (t1 - t0) * k, x0 + (x1 - x0) * k + Math.sin(k * Math.PI) * 0.6]); } };
  traine(2.4, 7, 6, 9.6, 7); traine(9.6, 7.8, 11.2, 10.6, 5); traine(14, 9, 16, 4.6, 5); traine(17.6, 5, 19, 3, 4); traine(21.6, 6.4, 23, 4, 4);
  traine(27.4, 7, 29, 4.6, 4); traine(32.4, 6, 34, 6, 4); traine(39, 5, 41.4, 9.4, 6); traine(44.4, 7, 46, 10.6, 5); traine(50, 7, 52, 7, 5);
  traine(55.4, 9, 57.4, 11, 5); traine(61.8, 9, 64, 5, 6); traine(68.4, 6, 70, 8, 4); traine(71.4, 8, 73, 10.6, 5); traine(78, 7, 79.6, 9, 4);

  const doux = (k) => k * k * (3 - 2 * k), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const chemin = (t) => SECTIONS.reduce((s, z, i) => { const f = SECTIONS[i + 1]?.t ?? Infinity; return s + z.v * Math.max(0, Math.min(t, f) - z.t); }, 0);
  const descendu = (t0, t) => HAUT + 0.6 - (chemin(t) - chemin(t0)); // hauteur d'une chose accrochée aux arbres
  // Position du bateau : cote de -1 à 1, saut de 0 à 1 pendant la traversée, y de sa poupe
  function bateau(t) {
    let cote = 1, saut = 0;
    for (const [q, c] of TRAVERSEES) if (t >= q) { const k = borne((t - q) / DUREE, 0, 1); cote = -c + 2 * c * doux(k); saut = Math.sin(k * Math.PI); }
    return { cote, saut, y: POUPE - 8.4 * (1 - doux(borne(t / 2.6, 0, 1))) };
  }
  const bord = (cote, d) => LARGE / 2 + cote * (LARGE / 2 - d); // x à `d` cases du tronc où roule le bateau
  const bouche = (t) => { const b = bateau(t); return { x: bord(b.cote, 2.5), y: b.y - 0.5 }; };
  const chute = (s) => POUPE - 0.2 - 3.2 * s - 2.6 * s * s;

  function creer(section = 0) {
    return { t: SECTIONS[section].t, debut: SECTIONS[section].t, section, x: 6, y: 3, vx: 0, vy: 0, dir: 1, coeurs: P.coeurs, invincible: 0, hou: 9, pose: 0, battu: 9,
      lucioles: new Set(), plumes: new Set(), tirs: {}, essaims: {}, touches: 0, fini: false, perdu: false };
  }
  // Ce qui est à l'écran à l'instant e.t (dessin et collisions). Rien de ce qui précède la dernière lanterne ne revient.
  function objets(e) {
    const t = e.t, o = { branches: [], tonneaux: [], tirs: [], abeilles: [] };
    for (const [q, cote, l] of BRANCHES) { const y = descendu(q, t); if (q >= e.debut && t >= q && y > -3) o.branches.push({ y, cote, l, g: q }); }
    for (const [q, x] of TONNEAUX) { const s = t - q; if (q >= e.debut && s > -P.alerteTonneau && s < 2) o.tonneaux.push(s < 0 ? { x, y: POUPE - 0.2, alerte: -s / P.alerteTonneau } : { x, y: chute(s), s }); }
    TIRS.forEach(({ t: q }, i) => {
      const s = t - q, v = e.tirs[i]; if (q < e.debut || s < -P.alerteTir || s > 2.4) return;
      if (s < 0) o.tirs.push({ ...bouche(t), alerte: -s / P.alerteTir, v }); else if (v) o.tirs.push({ x: v.x + v.dx * P.vTir * s, y: v.y + v.dy * P.vTir * s, s, v });
    });
    ABEILLES.forEach(([q, cote], i) => {
      const s = t - q, v = e.essaims[i]; if (!v || q < e.debut || s < -P.alerteAbeilles || s > 2.2) return;
      const x = LARGE / 2 + cote * (LARGE / 2 + 1.5 - P.vAbeilles * Math.max(0, s));
      o.abeilles.push({ i, cote, x, y: v.y, alerte: s < 0 ? -s / P.alerteAbeilles : 0, fuite: v.fuite });
    });
    return o;
  }
  // entree : { dir, haut, bas, hou }
  function avancer(e, entree, dt, dire = () => {}) {
    if (e.perdu || e.fini) return;
    const avant = e.t; e.t += dt;
    const passe = (q) => q >= e.debut && avant < q && e.t >= q;
    e.invincible = Math.max(0, e.invincible - dt); e.pose = Math.max(0, e.pose - dt); e.hou += dt; e.battu += dt;
    if (entree.dir) e.dir = entree.dir;
    const vers = (v, but) => v + borne(but - v, -P.acc * dt, P.acc * dt);
    e.vx = vers(e.vx, entree.dir * P.vx);
    e.vy = vers(e.vy, entree.haut ? P.vHaut : entree.bas ? -P.vBas : -P.chute);
    if (entree.haut && e.battu > 0.32) { e.battu = 0; dire('aile'); }
    e.x = borne(e.x + e.vx * dt, 0.7, LARGE - 0.7); e.y = borne(e.y + e.vy * dt, P.yMin, P.yMax);

    SECTIONS.forEach((s, i) => { if (i && passe(s.t)) { e.section = i; e.debut = s.t; e.coeurs = P.coeurs; dire('section', i); } });
    TRAVERSEES.forEach(([q]) => { if (passe(q)) dire('traverse'); if (passe(q + DUREE)) dire('atterrit'); });
    TONNEAUX.forEach(([q]) => passe(q) && dire('tonneau'));
    TIRS.forEach(({ t: q }, i) => {
      if (passe(q - P.alerteTir)) dire('meche');
      if (passe(q - P.vise)) { const b = bouche(q), dx = e.x - b.x, dy = Math.min(-1, e.y - b.y), l = Math.hypot(dx, dy); e.tirs[i] = { ...b, dx: dx / l, dy: dy / l }; }
      if (passe(q)) dire('tir');
    });
    ABEILLES.forEach(([q], i) => {
      if (passe(q - P.alerteAbeilles)) { e.essaims[i] = { y: e.y, fuite: 0 }; dire('abeilles'); }
      const v = e.essaims[i]; if (!v) return;
      if (e.t < q - P.fige) v.y += (e.y - v.y) * Math.min(1, 9 * dt);
      if (v.fuite) v.fuite += dt;
    });
    const o = objets(e);
    if (entree.hou && e.pose <= 0) { e.pose = P.poseHou; e.hou = 0; dire('hou'); }
    if (e.hou < 0.35) for (const a of o.abeilles) if (!a.alerte && !a.fuite && Math.hypot(a.x - e.x, a.y - e.y) < P.rayonHou) { e.essaims[a.i].fuite = 0.001; a.fuite = 0.001; dire('disperse', a); }

    LUCIOLES.forEach(([q, x], i) => { if (e.t > q && !e.lucioles.has(i) && Math.hypot(x - e.x, descendu(q, e.t) - e.y) < 0.85) { e.lucioles.add(i); dire('luciole', { x, y: descendu(q, e.t) }); } });
    PLUMES.forEach(([q, x], i) => { if (e.t > q && !e.plumes.has(i) && Math.hypot(x - e.x, descendu(q, e.t) - e.y) < 0.95) { e.plumes.add(i); dire('plume', { x, y: descendu(q, e.t) }); } });

    if (e.invincible <= 0) {
      const pres = (x, y, r) => Math.hypot(x - e.x, y - e.y) < r + R;
      const quoi = o.branches.some((b) => { const w = b.cote < 0 ? 0 : LARGE, bout = w - b.cote * (b.l - 0.25); return pres(borne(e.x, Math.min(w, bout), Math.max(w, bout)), b.y, 0.26); }) ? 'branche'
        : o.tonneaux.some((q) => !q.alerte && pres(q.x, q.y, 0.5)) ? 'tonneau'
          : o.tirs.some((q) => !q.alerte && pres(q.x, q.y, 0.3)) ? 'boulet'
            : o.abeilles.some((a) => !a.alerte && !a.fuite && pres(a.x, a.y, 0.65)) ? 'abeilles' : null;
      if (quoi) { e.coeurs--; e.touches++; e.invincible = P.invincible; e.vy = -5; dire('blesse', quoi); if (e.coeurs <= 0) { e.perdu = true; dire('perdu'); } }
    }
    if (e.t > FIN && Math.abs(e.x - corde(e.t).x) < 0.8 && e.y > corde(e.t).y - 0.4) { e.fini = true; dire('fini'); }
  }
  // La corde que Mirette laisse pendre à la fin
  const corde = (t) => ({ x: bord(1, 5.6) + Math.sin(t * 1.6) * 0.5, y: POUPE - 5.4 * doux(borne((t - FIN) / 1.2, 0, 1)) });

  globalThis.POURSUITE = { P, LARGE, HAUT, POUPE, FIN, SECTIONS, BRANCHES, LUCIOLES, PLUMES, TRAVERSEES, creer, avancer, objets, bateau, bord, bouche, chemin, descendu, corde };
})();
