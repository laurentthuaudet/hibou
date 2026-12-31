// Règles de la poursuite (niveau 10). Aucun accès à la page : tourne aussi dans Node (tests/poursuite.mjs).
// Tout se mesure en cases, dans le cadre de l'écran : x de 0 à LARGE entre les deux troncs, y vers le haut.
// L'écran monte tout seul : ce qui tient aux arbres descend donc à la vitesse de défilement.
(function () {
  const LARGE = 14, HAUT = 14, POUPE = 9.4, R = 0.3;
  const P = { vx: 7, vHaut: 5.6, vBas: 6.4, chute: 0.9, acc: 42, yMin: 0.7, yMax: 8.4, coeurs: 3, invincible: 2.3, rayonHou: 6, poseHou: 0.8,
    alerteTonneau: 1.3, alerteTir: 1.3, vise: 0.5, vTir: 6.2, alerteAbeilles: 2.2, fige: 1, vAbeilles: 7.5, marge: 0, vent: 3.4, alerteVent: 1.1, souffle: 1.3 };
  let N, FIN, SECTIONS, TRAVERSEES, BRANCHES, TONNEAUX, TIRS, ABEILLES, RAFALES, REPLIQUES, PLUMES, LUCIOLES;
  const DUREE = 1.7; // d'un tronc à l'autre
  function charger(niveau) {
    N = niveau; ({ fin: FIN, sections: SECTIONS, traversees: TRAVERSEES, branches: BRANCHES, tonneaux: TONNEAUX, abeilles: ABEILLES, rafales: RAFALES, repliques: REPLIQUES } = N.poursuite);
    TIRS = N.poursuite.tirs.map((t) => ({ t })); PLUMES = N.plumes; LUCIOLES = N.lucioles;
  }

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
      lecon: 9, chrono: 0, chutes: 0, prises: LUCIOLES.map(() => false), plumes: PLUMES.map(() => false), nbLucioles: 0, tirs: {}, essaims: {}, touches: 0, fini: false, perdu: false };
  }
  // Après trois coups : on reprend à la dernière lanterne, en gardant ce qu'on a trouvé
  const reprendre = (e) => Object.assign(creer(e.section), { prises: e.prises, plumes: e.plumes, nbLucioles: e.nbLucioles, chrono: e.chrono, chutes: e.chutes + 1, touches: e.touches });
  // Rafale en cours : sens, alerte (de 1 à 0 avant le souffle)
  function rafale(e) {
    for (const [q, sens] of RAFALES) { const s = e.t - q; if (q >= e.debut && s > -P.alerteVent && s < P.souffle) return { sens, alerte: s < 0 ? -s / P.alerteVent : 0, force: s < 0 ? 0 : Math.min(1, s * 6, (P.souffle - s) * 4) }; }
    return null;
  }
  // Ce qui est à l'écran à l'instant e.t (dessin et collisions). Rien de ce qui précède la dernière lanterne ne revient.
  function objets(e) {
    const t = e.t, o = { branches: [], tonneaux: [], tirs: [], abeilles: [] };
    for (const [q, cote, l] of BRANCHES) { if (q < e.debut || t < q || t > q + 6) continue; const y = descendu(q, t); if (y > -3) o.branches.push({ y, cote, l, g: q }); }
    for (const [q, x] of TONNEAUX) { const s = t - q; if (q >= e.debut && s > -P.alerteTonneau && s < 2) o.tonneaux.push(s < 0 ? { x, y: POUPE - 0.2, alerte: -s / P.alerteTonneau } : { x, y: chute(s), s }); }
    TIRS.forEach(({ t: q }, i) => {
      const s = t - q, v = e.tirs[i]; if (q < e.debut || s < -P.alerteTir || s > 3) return;
      if (s < 0) o.tirs.push({ ...bouche(t), alerte: -s / P.alerteTir, v }); else if (v) o.tirs.push({ x: v.x + v.dx * P.vTir * s, y: v.y + v.dy * P.vTir * s, s, v });
    });
    ABEILLES.forEach(([q, cote], i) => {
      const s = t - q, v = e.essaims[i]; if (!v || q < e.debut || s < -P.alerteAbeilles || s > 3) return;
      const x = LARGE / 2 + cote * (LARGE / 2 + 1.5 - P.vAbeilles * Math.max(0, s));
      o.abeilles.push({ i, cote, x, y: v.y, alerte: s < 0 ? -s / P.alerteAbeilles : 0, fuite: v.fuite });
    });
    return o;
  }
  // entree : { dir, haut, bas, hou }
  function avancer(e, entree, dt, dire = () => {}) {
    if (e.perdu || e.fini) return;
    const avant = e.t; e.t += dt; e.chrono += dt;
    const passe = (q) => q >= e.debut && avant < q && e.t >= q;
    e.invincible = Math.max(0, e.invincible - dt); e.pose = Math.max(0, e.pose - dt); e.hou += dt; e.battu += dt;
    if (entree.dir) e.dir = entree.dir;
    const vers = (v, but) => v + borne(but - v, -P.acc * dt, P.acc * dt);
    const vent = rafale(e);
    e.vx = vers(e.vx, entree.dir * P.vx + (vent ? vent.sens * vent.force * P.vent : 0));
    e.vy = vers(e.vy, entree.haut ? P.vHaut : entree.bas ? -P.vBas : -P.chute);
    if (entree.haut && e.battu > 0.32) { e.battu = 0; dire('aile'); }
    e.x = borne(e.x + e.vx * dt, 0.7, LARGE - 0.7); e.y = borne(e.y + e.vy * dt, P.yMin, P.yMax);

    SECTIONS.forEach((s, i) => { if (i && passe(s.t)) { e.section = i; e.debut = s.t; e.coeurs = P.coeurs; dire('section', i); } });
    TRAVERSEES.forEach(([q]) => { if (passe(q)) dire('traverse'); if (passe(q + DUREE)) dire('atterrit'); });
    RAFALES.forEach(([q]) => { if (passe(q - P.alerteVent)) dire('rafaleAlerte'); if (passe(q)) dire('rafale'); });
    REPLIQUES.forEach(([q, texte]) => passe(q) && dire('replique', texte));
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
    if (e.hou < 0.35) for (const a of o.abeilles) if (!a.fuite && (a.alerte || Math.hypot(a.x - e.x, a.y - e.y) < P.rayonHou)) // dès qu'elles s'annoncent, un « hou » suffit
      { e.essaims[a.i].fuite = 0.001; a.fuite = 0.001; dire('disperse', a); }

    LUCIOLES.forEach(([q, x], i) => { if (e.t > q && e.t < q + 6 && !e.prises[i] && Math.hypot(x - e.x, descendu(q, e.t) - e.y) < 0.85) { e.prises[i] = true; e.nbLucioles++; dire('luciole', { x, y: descendu(q, e.t) }); } });
    PLUMES.forEach(([q, x], i) => { if (e.t > q && e.t < q + 6 && !e.plumes[i] && Math.hypot(x - e.x, descendu(q, e.t) - e.y) < 1.3) { e.plumes[i] = true; dire('plume', { x, y: descendu(q, e.t) }); } });

    if (e.invincible <= 0) {
      const pres = (x, y, r) => Math.hypot(x - e.x, y - e.y) < r + R + P.marge;
      const quoi = o.branches.some((b) => { const w = b.cote < 0 ? 0 : LARGE, bout = w - b.cote * (b.l - 0.25); return pres(borne(e.x, Math.min(w, bout), Math.max(w, bout)), b.y, 0.26); }) ? 'branche'
        : o.tonneaux.some((q) => !q.alerte && pres(q.x, q.y, 0.42)) ? 'tonneau'
          : o.tirs.some((q) => !q.alerte && pres(q.x, q.y, 0.3)) ? 'boulet'
            : o.abeilles.some((a) => !a.alerte && !a.fuite && pres(a.x, a.y, 0.5)) ? 'abeilles' : null;
      if (quoi) { e.coeurs--; e.touches++; e.invincible = P.invincible; e.vy = -5; dire('blesse', quoi); if (e.coeurs <= 0) { e.perdu = true; dire('perdu'); } }
    }
    if (e.t > FIN && Math.abs(e.x - corde(e.t).x) < 0.8 && e.y > corde(e.t).y - 0.4) { e.fini = true; dire('fini'); }
  }
  // La corde que Mirette laisse pendre à la fin
  const corde = (t) => ({ x: bord(TRAVERSEES.at(-1)[1], 5.6) + Math.sin(t * 1.6) * 0.5, y: POUPE - 5.4 * doux(borne((t - FIN) / 1.2, 0, 1)) });
  // Une fois la corde attrapée : le bateau roule toujours et Plumo grimpe un peu
  function pendre(e, dt) { e.t += dt; e.pendu = (e.pendu || 0) + dt; const q = corde(e.t); e.x += (q.x - e.x) * Math.min(1, 9 * dt); e.y += (q.y + Math.min(3.4, e.pendu * 1.6) - e.y) * Math.min(1, 6 * dt); e.vx = e.vy = 0; e.battu = 9; }

  globalThis.POURSUITE = { P, LARGE, HAUT, POUPE, charger, creer, reprendre, avancer, pendre, objets, rafale, bateau, bord, bouche, chemin, descendu, corde,
    get FIN() { return FIN; }, get SECTIONS() { return SECTIONS; }, get LUCIOLES() { return LUCIOLES; }, get PLUMES() { return PLUMES; }, get COTE() { return TRAVERSEES.at(-1)[1]; } };
})();
