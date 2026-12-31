// L’océan : eau, hoquet, marée, courants, bulles et poissons-lanternes.
(function () {
  const { T, lisse, PAUSE_BULLE, ennemi } = globalThis.REGLES;
  let N, bulles; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N, bulles } = m); });

  // Masses d'eau : [x0, x1, h bas, h haut] ; on nage dès que le milieu du corps y est
  const dansEau = (x, y, t) => N.eaux.some(([a, b, bas, haut, , gain]) => x >= a * T && x < b * T && y < -bas * T && y > -(haut + (gain ? gain * maree(t) : 0)) * T);
  // Le hoquet : temps écoulé depuis le dernier « hic » (négatif pendant la seconde d'alerte qui précède le suivant)
  const ALERTE = 1;
  function hoquet(t) {
    if (!N.hic) return null;
    const d = t - N.hic.premier; if (d < 0) return d > -ALERTE ? d : null;
    const u = d % N.hic.periode; return u > N.hic.periode - ALERTE ? u - N.hic.periode : u;
  }
  // Marée, de 0 (basse) à 1 (haute) : elle monte d'un coup après le hic, reste, puis redescend
  function maree(t) {
    const u = hoquet(t); if (u === null || u < 0) return 0;
    return u < 0.7 ? lisse(u / 0.7) : u < 3.6 ? 1 : u < 5.6 ? 1 - lisse((u - 3.6) / 2) : 0;
  }
  // Les courants poussent les nageurs ; certains s'inversent tant que la mer est haute
  const pousse = (c, t) => (c[5] && maree(t) > 0.5 ? -c[4] : c[4]);
  const courant = (x, y, t) => N.courants.reduce((s, c) => s + (x > c[0] * T && x < c[1] * T && y < -c[2] * T && y > -c[3] * T ? pousse(c, t) : 0), 0);
  const poids = (x, y) => { const z = N.apesanteur.find(([a, b, bas, haut]) => x > a * T && x < b * T && y < -bas * T && y > -haut * T); return z ? z[4] : 1; };
  // Bulle : elle suit son trajet, éclate au bout, puis renaît au départ. `tour` compte ses vies.
  const RAYON_BULLE = 34, ALERTE_BULLE = 1.6; // elle prévient pendant ses dernières secondes
  function bulle(i, t) {
    const [a, b, c, d, duree, decalage] = bulles[i], s = t + decalage, cycle = duree + PAUSE_BULLE, k = (s % cycle) / duree;
    return { x: (a + (c - a) * k) * T, y: -(b + (d - b) * k) * T, vive: k < 1, tour: Math.floor(s / cycle), k, alerte: Math.max(0, 1 - ((1 - k) * duree) / ALERTE_BULLE) }; // alerte : 0, puis monte à 1 à l'éclatement
  }
  // Poisson-lanterne : il guette, ouvre les yeux (alerte), fonce tout droit, puis revient. e.guet = temps depuis qu'il a vu Plumo.
  const GUET = { portee: 4.2, alerte: 0.55, charge: 0.5, distance: 5, retour: 2, repos: 0.6 };
  function place(e, i) {
    const m = ennemi(i, e.t);
    if (m.type !== 'baudroie') return m;
    const g = e.guet[i], [ux, uy] = e.vise[i], c = GUET.alerte + GUET.charge;
    const k = g <= GUET.alerte ? 0 : g < c ? lisse((g - GUET.alerte) / GUET.charge) : g < c + GUET.retour ? 1 - lisse((g - c) / GUET.retour) : 0;
    m.x += ux * k * GUET.distance * T; m.y += uy * k * GUET.distance * T;
    m.etat = g === 0 ? 'guet' : g <= GUET.alerte ? 'alerte' : g < c ? 'charge' : 'retour';
    m.dir = m.etat === 'guet' ? (e.x > m.x ? 1 : -1) : ux < 0 ? -1 : 1;
    return m;
  }
  function majGuet(e, dt, dire) {
    N.ennemis.forEach((m, i) => {
      if (m.type !== 'baudroie') return;
      if (e.fuite[i] > 0) { e.guet[i] = 0; return; } // effrayé : il ferme les yeux
      if (e.guet[i] > 0) { e.guet[i] += dt; if (e.guet[i] > GUET.alerte + GUET.charge + GUET.retour + GUET.repos) e.guet[i] = 0; return; }
      const q = ennemi(i, e.t), dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy);
      if (e.nage && e.invincible <= 0 && d < GUET.portee * T) { e.guet[i] = dt; e.vise[i] = [dx / (d || 1), dy / (d || 1)]; dire('baudroie', { x: q.x, y: q.y }); }
    });
  }
  function creverBulle(e, dire) {
    if (e.bulle < 0) return;
    const b = bulle(e.bulle, e.t); e.crevees[e.bulle] = b.tour; e.bulle = -1;
    dire('pop', { x: e.x, y: e.y - 19 });
  }

  Object.assign(globalThis.REGLES, { dansEau, hoquet, maree, pousse, courant, poids, RAYON_BULLE, bulle, place, majGuet, creverBulle });
})();
