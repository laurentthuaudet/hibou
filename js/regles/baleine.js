// La baleine (niveau 8).
(function () {
  const { T, P, reapparaitre, blesser } = globalThis.REGLES;
  let N; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N } = m); });

  // e.phase : 0 sur son dos (déloger les éclats), 1 dans son ventre (trouver la lune), 2 réveiller les trois échos,
  // 3 le geyser, 4 guérie. C'est aussi le nombre d'étoiles rallumées, sauf 4.
  const dansJet = (e) => { const B = N.baleine; return !!B && e.phase === 3 && e.x > B.jet[0] * T && e.x < (B.jet[1] + 1) * T && -e.y / T >= B.jet[2] - 1; };
  function majBaleine(e, dt, hic, pique, dire) {
    const B = N.baleine, [d0, d1, dh] = B.dos, dos = -dh * T;
    if (e.phase === 0) {
      const reste = e.eclats.filter((v) => v > 0).length;
      if (hic) { // la secousse court sur son dos : d'un côté, de l'autre, puis des deux
        const droite = { x: d1 * T, dir: -1 }, gauche = { x: d0 * T, dir: 1 };
        e.vagues = reste === 1 ? [gauche, droite] : reste === 2 ? [gauche] : [droite];
      }
      e.vagues = e.vagues.map((v) => ({ x: v.x + v.dir * 390 * dt, dir: v.dir })).filter((v) => v.x > d0 * T - 5 && v.x < d1 * T + 5);
      for (const v of e.vagues) if (Math.abs(v.x - e.x) < 32 && e.y > dos - 40 && e.y <= dos + 2) blesser(e, v.x, dire);
      if (pique && e.auSol && e.y === dos) B.eclats.forEach((x, i) => {
        if (e.eclats[i] <= 0 || Math.abs(e.x - x * T) > 46) return;
        e.eclats[i]--; e.vy = -430; e.auSol = false; e.libre = true;
        dire(e.eclats[i] ? 'eclatFendu' : 'eclat', { x: x * T, y: dos });
      });
      if (e.eclats.every((v) => v <= 0)) {
        e.phase = 1; e.vagues = [];
        dire('avalee');
        reapparaitre(e, B.entree.x * T, -B.entree.h * T); e.surX = e.x; e.surY = e.y; e.coeurs = P.coeurs;
      }
    } else if (e.phase === 1) {
      if (Math.hypot(e.x - B.lune.x * T, e.y - 19 + B.lune.h * T) < 100) { e.phase = 2; dire('lune'); }
    } else if (e.phase === 2) {
      e.echos = e.echos.map((v) => Math.max(0, v - dt));
      if (e.hulule === 0) B.echos.forEach(([x, h], i) => {
        if (Math.hypot(e.x - x * T, e.y - 19 + h * T) > B.portee * T) return;
        e.echos[i] = B.tenue; dire('echo', { x: x * T, y: -h * T, n: e.echos.filter((v) => v > 0).length });
      });
      if (e.echos.every((v) => v > 0)) { e.phase = 3; e.portes = e.portes.map(() => Infinity); dire('peur'); }
    } else if (e.phase === 3 && -e.y / T > B.jet[3]) { e.phase = 4; e.vaincu = true; e.vol = true; e.nage = false; e.libre = true; dire('vaincu', { x: e.x, y: e.y - 40 }); }
  }

  Object.assign(globalThis.REGLES, { dansJet, majBaleine });
})();
