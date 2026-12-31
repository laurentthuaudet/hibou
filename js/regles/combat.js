// Cœurs, blessures, chutes, et ce que les combats ont en commun.
(function () {
  const { T, P, creverBulle } = globalThis.REGLES;
  let N; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N } = m); });

  const BOSS = { pv: 3, largeur: 38, hauteur: 62, assomme: 4.2 };
  const phaseDe = (b) => b.total - b.pv; // 0 au début, puis une de plus à chaque coup reçu
  const combat = (e) => !!e.boss && e.boss.etat !== 'attente' && e.boss.etat !== 'vaincu';
  function passer(b, etat) { b.etat = etat; b.t = 0; }

  function reapparaitre(e, x, y) {
    Object.assign(e, { x, y, vx: 0, vy: 0, auSol: true, support: null, planeur: false, pique: false, invincible: 1.6, sonne: 0.25, tampon: 0, libre: false, nage: false, elan: 0, bond: 0, bulle: -1, porte: null, corde: -1 });
  }
  function perdreCoeur(e, dire) {
    e.coeurs--;
    if (e.coeurs > 0) return false;
    // Plus de cœurs : retour à la dernière lanterne, sans autre pénalité.
    const l = N.lanternes[e.lanterne];
    const x = (l ? l.x : N.depart.x) * T, y = -(l ? l.h : N.depart.h) * T;
    reapparaitre(e, x, y);
    e.surX = x; e.surY = y;
    e.coeurs = P.coeurs; e.morts.fill(false);
    // Le Roi Corbeau garde ses blessures : on reprend le combat là où on en était
    if (combat(e)) Object.assign(e.boss, { etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, plumes: [], ombre: false, vent: 0 });
    dire('evanoui');
    return true;
  }
  function chuter(e, dire) {
    e.chutes++;
    dire('chute');
    if (!perdreCoeur(e, dire)) reapparaitre(e, e.surX, e.surY);
  }
  function blesser(e, depuisX, dire) {
    if (e.invincible > 0) return;
    creverBulle(e, dire); e.corde = -1; e.lache = 0.6;
    dire('blesse');
    if (perdreCoeur(e, dire)) return;
    e.pique = false; e.invincible = 1.6; e.sonne = 0.28; e.auSol = false; e.libre = true;
    e.vx = (e.x < depuisX ? -1 : 1) * 260; e.vy = -360;
  }

  Object.assign(globalThis.REGLES, { BOSS, phaseDe, combat, passer, reapparaitre, chuter, blesser });
})();
