// Le Roi Corbeau (niveau 4).
(function () {
  const { T, BOSS, phaseDe, passer, blesser } = globalThis.REGLES;
  let N; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N } = m); });

  // perche -> (plumes) -> annonce -> charge (une à trois fois) -> assommé -> on recommence
  function majBoss(e, dt, dire) {
    const A = N.boss, b = e.boss, gauche = A.x0 * T, droite = A.x1 * T, sol = -A.h * T;
    b.t += dt;
    const phase = phaseDe(b), bord = b.cote < 0 ? gauche + 80 : droite - 80;
    const vers = (x, y, v) => { const k = Math.min(1, v * dt); b.x += (x - b.x) * k; b.y += (y - b.y) * k; };
    switch (b.etat) {
      case 'attente':
        if (e.x > gauche + 2.5 * T && e.y <= sol + 1) { passer(b, 'perche'); b.cote = 1; b.ombre = false; b.plumes = []; b.salve = false; dire('boss'); }
        return;
      case 'vaincu': return;
      case 'perche':
        if (b.t <= dt * 1.5) { b.ombre = phase > 0; if (b.ombre) dire('ombre'); }
        vers(bord, sol - 5.5 * T, 4); b.dir = -b.cote;
        if (b.t > 1.3) { b.charges = phase + 1; b.lancees = 0; passer(b, 'plumes'); }
        break;
      case 'plumes': {
        const n = 4 + phase * 2;
        vers((gauche + droite) / 2 + Math.sin(b.t * 1.8) * 8 * T * b.cote, sol - 6.5 * T, 3); b.dir = e.x > b.x ? 1 : -1;
        if (b.lancees < n && b.t > 0.5 + b.lancees * 0.5) {
          // une sur deux vise Plumo, les autres ferment les côtés
          const ecart = [0, 3, 0, -3][b.lancees % 4] * T;
          b.plumes.push({ x: Math.max(gauche + 30, Math.min(droite - 30, e.x + ecart)), y: sol - 9 * T, t: 0 });
          b.lancees++; dire('plumeNoire');
        }
        if (b.lancees >= n && b.t > 0.5 + n * 0.5 + 0.7) passer(b, 'annonce');
        break;
      }
      case 'annonce':
        vers(bord, sol, 9); b.dir = -b.cote;
        if (b.t <= dt * 1.5) dire('croa');
        if (b.t > (b.enchaine ? 0.75 : 1)) { b.y = sol; passer(b, 'charge'); }
        break;
      case 'charge':
        b.dir = -b.cote; b.x += b.dir * (560 + phase * 70) * dt; b.y = sol;
        if (b.dir > 0 ? b.x > droite - 60 : b.x < gauche + 60) {
          b.x = b.dir > 0 ? droite - 60 : gauche + 60;
          b.cote = -b.cote; b.charges--; b.enchaine = b.charges > 0;
          passer(b, b.enchaine ? 'annonce' : 'assomme'); dire(b.enchaine ? 'frein' : 'choc', { x: b.x, y: b.y });
        }
        break;
      case 'assomme': if (b.t > BOSS.assomme) passer(b, 'perche'); break;
      case 'touche': vers(b.x, sol - 5 * T, 3); if (b.t > 1.2) passer(b, 'perche'); break;
    }
    for (const q of b.plumes) {
      q.t += dt; if (q.t > 0.65) q.y += 640 * dt;
      if (q.t > 0.65 && Math.abs(q.x - e.x) < 24 && q.y > e.y - 44 && q.y - 34 < e.y) { q.y = sol + 99; blesser(e, q.x, dire); }
    }
    b.plumes = b.plumes.filter((q) => q.y < sol);
  }
  function contactBoss(e, yAvant, pique, dire) {
    const b = e.boss, dx = Math.abs(e.x - b.x), sommet = b.y - BOSS.hauteur;
    if (b.etat === 'charge' && dx < BOSS.largeur + 12 && e.y > sommet + 8) return blesser(e, b.x, dire);
    if (b.etat !== 'assomme' || e.vy <= 0 || dx > 62 || yAvant > sommet + 12 || e.y < sommet) return;
    e.y = sommet; e.vy = -640; e.auSol = false; e.libre = true; e.pique = false; e.ailes = 1;
    if (!pique || b.ombre) { dire(b.ombre ? 'bouclier' : 'ding'); return; }
    b.pv--; b.plumes = []; e.invincible = Math.max(e.invincible, 1);
    if (b.pv > 0) { passer(b, 'touche'); dire('bossTouche', { x: b.x, y: b.y - 40 }); }
    else { passer(b, 'vaincu'); e.vaincu = true; e.vol = true; dire('vaincu', { x: b.x, y: b.y - 40 }); }
  }

  Object.assign(globalThis.REGLES, { majBoss, contactBoss });
})();
