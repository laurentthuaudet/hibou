// Le bateau pirate (niveaux 11 et 12) : tonneaux, canons, cordes, pont qui penche.
(function () {
  const { T, P, blesser } = globalThis.REGLES;
  let N; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N } = m); });

  // Tonneaux d'un chemin à l'instant t : ils tremblent (alerte) au départ, roulent, tombent d'un pont à l'autre
  const TONNEAU = { alerte: 0.9, chute: 9, rayon: 18 };
  function tonneauxDe(i, t) {
    const { c, v, per, dec } = N.tonneaux[i], liste = [];
    const durees = c.slice(1).map(([x, h], k) => Math.abs(x - c[k][0]) / v + Math.abs(h - c[k][1]) / TONNEAU.chute), total = durees.reduce((a, b) => a + b, TONNEAU.alerte);
    for (let u = (((t + dec) % per) + per) % per; u < total; u += per) {
      if (u < TONNEAU.alerte) { liste.push({ x: c[0][0] * T, y: -c[0][1] * T, alerte: 1 - u / TONNEAU.alerte, tour: 0 }); continue; }
      let s = u - TONNEAU.alerte, k = 0, roule = 0; while (k < durees.length - 1 && s > durees[k]) { s -= durees[k]; roule += Math.abs(c[k + 1][0] - c[k][0]); k++; }
      const q = Math.min(1, s / durees[k]), [x0, h0] = c[k], [x1, h1] = c[k + 1];
      liste.push({ x: (x0 + (x1 - x0) * q) * T, y: -(h0 + (h1 - h0) * q) * T, alerte: 0, tour: ((roule + Math.abs(x1 - x0) * q) * T) / TONNEAU.rayon * Math.sign(c[1][0] - c[0][0]) });
    }
    return liste;
  }
  const CANON = { alerte: 1, vitesse: 7.2 };
  function canon(i, t) {
    const [x, h, sens, portee, per, dec] = N.canons[i], u = (t + dec) % per, d = u * CANON.vitesse;
    return { x: x * T, y: -h * T, sens, alerte: u > per - CANON.alerte ? 1 - (per - u) / CANON.alerte : 0, boulet: d < portee ? { x: (x + sens * (0.6 + d)) * T, y: -h * T } : null, u };
  }
  function noeud(i, t) { // bout d'une corde qui se balance
    const [x, h, l, a, per, dec] = N.cordes[i], g = a * Math.sin((t * Math.PI * 2) / per + dec);
    return { x: (x + Math.sin(g) * l) * T, y: (-h + Math.cos(g) * l) * T, ax: x * T, ay: -h * T };
  }
  // Inclinaison du pont, de -1 à 1, avec un palier de chaque côté
  const penche = (e) => { const r = N.roulis; if (!r || e.x < r.x0 * T || e.x > r.x1 * T) return 0; return Math.max(-1, Math.min(1, 1.5 * Math.sin((e.t * Math.PI * 2) / r.periode))); };
  // Un tonneau : on rebondit dessus en tombant, sinon il blesse
  function contactTonneau(e, q, yAvant, dire) {
    const sommet = q.y - 2 * TONNEAU.rayon;
    if (Math.abs(q.x - e.x) > TONNEAU.rayon + 12 || e.y <= sommet || e.y - P.hauteur > q.y - 4) return;
    if (e.vy > 0 && yAvant <= sommet + 14) { e.y = sommet; e.vy = -P.rebond; e.auSol = false; e.support = null; e.coyote = 0; e.pique = false; e.libre = true; e.ailes = 1; dire('tonneauRebond', { x: q.x, y: sommet }); } else blesser(e, q.x, dire);
  }
  const contactBoulet = (e, q, dire) => { if (Math.abs(q.x - e.x) < 24 && q.y > e.y - P.hauteur - 6 && q.y < e.y + 8) blesser(e, q.x, dire); };
  function majBateau(e, yAvant, dt, dire) {
    N.tonneaux.forEach((_, i) => tonneauxDe(i, e.t).forEach((q) => !q.alerte && contactTonneau(e, q, yAvant, dire)));
    N.canons.forEach((_, i) => { const q = canon(i, e.t); if (Math.abs(q.x - e.x) < 16 * T && Math.abs(q.y - e.y) < 9 * T) { if (q.u < dt * 1.01) dire('tir', { x: q.x + q.sens * 30, y: q.y }); if (q.alerte > 0 && q.alerte <= dt * 1.01 / CANON.alerte) dire('meche'); } if (q.boulet) contactBoulet(e, q.boulet, dire); });
    e.lache = Math.max(0, e.lache - dt);
    if (e.corde < 0 && !e.auSol && e.lache <= 0 && e.sonne <= 0) N.cordes.forEach((_, i) => {
      const q = noeud(i, e.t), mx = e.x, my = e.y - 34; let pres = false; // on peut attraper tout le bas de la corde
      for (const k of [0.68, 0.76, 0.84, 0.92, 1]) if (Math.hypot(q.ax + (q.x - q.ax) * k - mx, q.ay + (q.y - q.ay) * k - my) < 34) pres = true;
      if (pres && e.corde < 0) { e.corde = i; e.pique = false; e.vy = 0; dire('corde'); }
    });
  }

  Object.assign(globalThis.REGLES, { TONNEAU, tonneauxDe, canon, noeud, penche, contactTonneau, contactBoulet, majBateau });
})();
