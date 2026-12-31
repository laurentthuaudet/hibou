// Le perroquet (niveau 11).
(function () {
  const { T, P, phaseDe, passer, blesser, TONNEAU, contactTonneau, contactBoulet } = globalThis.REGLES;
  let N; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N } = m); });

  // vol -> ordre (tonneaux ; canons ; vent et tonneaux ; puis tout à la fois) -> annonce -> plonge -> remonte (une à trois fois) -> on recommence.
  // Un hululement pendant l'annonce ou le plongeon l'étourdit : il veut l'imiter et oublie de voler.
  const PERRO = { etourdi: 4.5, annonce: 1.5, vitesse: 500, hauteur: 46 };
  // Une ligne par phase : lancers [genre, côté (1 : devant le vent, -1 : l'autre bord)], écart en s, vent, plongeons
  const ORDRES = [
    { lancers: [['tonneau', 1], ['tonneau', 1], ['tonneau', 1]], ecart: 1.5, vent: 0, charges: 1 },
    { lancers: [['boulet', 1], ['boulet', -1], ['boulet', 1], ['boulet', -1]], ecart: 1.35, vent: 0, charges: 2 },
    { lancers: [['tonneau', 1], ['tonneau', -1], ['tonneau', 1]], ecart: 1.6, vent: 95, charges: 3 },
    { lancers: [['tonneau', 1], ['boulet', -1], ['tonneau', 1], ['boulet', 1], ['tonneau', -1]], ecart: 1.9, vent: 95, charges: 3 },
  ];
  function lancer(b, genre, cote, h, v) { const A = N.boss; b.plumes.push({ genre, x: (cote < 0 ? A.x0 + 0.6 : A.x1 - 0.6) * T, y: -(A.h + h) * T, vx: -cote * v, t: 0, tour: 0 }); }
  function houPerroquet(e, dire) {
    const b = e.boss; if (b.etat !== 'annonce' && b.etat !== 'plonge') return;
    passer(b, 'etourdi'); b.vy = 0; dire('etourdi', { x: b.x, y: b.y });
  }
  function majPerroquet(e, yAvant, dt, dire) {
    const A = N.boss, b = e.boss, gauche = A.x0 * T, droite = A.x1 * T, sol = -A.h * T, phase = phaseDe(b), debut = b.t === 0; b.t += dt;
    const vers = (x, y, v) => { const k = Math.min(1, v * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; };
    if (b.etat !== 'ordre') b.vent = 0;
    if (['vol', 'ordre', 'annonce'].includes(b.etat)) b.dir = e.x > b.x ? 1 : -1;
    switch (b.etat) {
      case 'attente': if (e.x > gauche + 2.5 * T && e.y <= sol + 1) { passer(b, 'vol'); b.cote = 1; b.plumes = []; dire('boss'); } return;
      case 'vaincu': b.y += (sol - b.y) * Math.min(1, 6 * dt); return;
      case 'vol': vers((gauche + droite) / 2, sol - 6 * T, 3); if (b.t > 1.2) { b.lancees = 0; b.cote = e.x > (gauche + droite) / 2 ? -1 : 1; passer(b, 'ordre'); } break;
      case 'ordre': {
        if (debut) dire('ordre', { n: phase });
        vers((gauche + droite) / 2 + Math.sin(b.t * 1.4) * 5 * T, sol - 6.2 * T, 3);
        const { lancers, ecart, vent, charges } = ORDRES[phase], n = lancers.length;
        b.vent = b.t > 0.8 ? -b.cote * vent : 0;
        if (b.lancees < n && b.t > 0.7 + b.lancees * ecart) {
          const [genre, bord] = lancers[b.lancees];
          if (genre === 'boulet') { lancer(b, genre, bord * b.cote, 0.55, 330); dire('meche'); } else { lancer(b, genre, bord * b.cote, 0, 215); dire('tonneau'); }
          b.lancees++;
        }
        if (b.t > 0.7 + n * ecart + 0.6 && !b.plumes.length) { // le pont est dégagé : un seul danger à la fois
          b.charges = charges; passer(b, 'annonce'); }
        break;
      }
      case 'annonce': {
        if (debut) dire('vise', { n: phase });
        const s = b.x > e.x ? 1 : -1; vers(Math.max(gauche + 50, Math.min(droite - 50, e.x + s * 4.2 * T)), sol - 4.4 * T, 4);
        if (b.t > PERRO.annonce) { const dx = e.x - b.x, dy = e.y - 20 - b.y, l = Math.hypot(dx, dy) || 1; b.vise = [dx / l, Math.max(0.35, dy / l)]; passer(b, 'plonge'); dire('croa'); }
        break;
      }
      case 'plonge':
        b.x += b.vise[0] * PERRO.vitesse * dt; b.y += b.vise[1] * PERRO.vitesse * dt; b.dir = b.vise[0] > 0 ? 1 : -1;
        if (Math.abs(b.x - e.x) < 34 && b.y > e.y - P.hauteur - 14 && b.y - 34 < e.y) blesser(e, b.x, dire);
        if (b.y > sol - 6 || b.x < gauche + 20 || b.x > droite - 20) { b.y = Math.min(b.y, sol - 6); b.charges--; passer(b, 'remonte'); }
        break;
      case 'remonte': vers(b.x, sol - 5 * T, 3.5); if (b.t > 1) passer(b, b.charges > 0 ? 'annonce' : 'vol'); break;
      case 'etourdi': {
        b.vy = Math.min(700, b.vy + 1500 * dt); b.y = Math.min(sol, b.y + b.vy * dt);
        const sommet = b.y - PERRO.hauteur;
        if (b.t > 0.15 && e.vy > 0 && Math.abs(e.x - b.x) < 54 && yAvant <= sommet + 14 && e.y >= sommet) {
          e.y = sommet; e.vy = -600; e.auSol = false; e.libre = true; e.pique = false; e.ailes = 1; e.invincible = Math.max(e.invincible, 1); b.pv--; b.plumes = [];
          if (b.pv > 0) { passer(b, 'touche'); dire('bossTouche', { x: b.x, y: b.y - 30 }); } else { passer(b, 'vaincu'); e.vaincu = true; dire('vaincu', { x: b.x, y: b.y - 30 }); }
        } else if (b.t > PERRO.etourdi) passer(b, 'vol');
        break;
      }
      case 'touche': vers(b.x, sol - 6 * T, 3); if (b.t > 1.3) passer(b, 'vol'); break;
    }
    for (const q of b.plumes) {
      q.t += dt; if (q.t < 1) continue;
      q.x += q.vx * dt; q.tour += (q.vx * dt) / TONNEAU.rayon;
      if (q.genre === 'boulet') { if (q.t - dt < 1) dire('tir', { x: q.x, y: q.y }); contactBoulet(e, q, dire); } else contactTonneau(e, q, yAvant, dire);
    }
    b.plumes = b.plumes.filter((q) => q.x > gauche && q.x < droite);
  }

  Object.assign(globalThis.REGLES, { PERRO, ORDRES, houPerroquet, majPerroquet });
})();
