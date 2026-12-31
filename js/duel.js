// Règles du duel musical (niveau 12). Aucun accès à la page : tourne aussi dans Node (tests/duel.mjs).
// Nelson joue une phrase (l'appel), Plumo la rend (la réponse), sans que la mesure s'arrête jamais.
(function () {
  // Une lettre par demi-temps : h = hou, g = gauche, d = droite, M = note chantée par Mirette, . = silence.
  // Puis la mélodie (une hauteur par note, 62 = ré) et un accord tous les deux temps.
  const PHASES = [
    { nom: 'Le pas de bois', bpm: 100, phrases: [
      ['h.h.h...', [62, 65, 69], 'Dm Dm'], ['h.h.hh..', [69, 69, 70, 67], 'Dm Gm'], ['hh..hh..', [67, 64, 65, 69], 'C Dm'], ['h.hh.hh.', [74, 72, 69, 65, 62], 'Dm Dm']] },
    { nom: 'Le roulis', bpm: 106, phrases: [
      ['g.d.g.d.', [62, 69, 60, 67], 'Dm C'], ['g.g.d.h.', [62, 62, 70, 67], 'Dm Gm'], ['gd..gd..', [65, 72, 64, 67], 'F C'], ['h.gdh...', [69, 65, 74, 69], 'Dm Dm'], ['g.dhg.d.', [62, 69, 67, 65, 74], 'Dm Dm']] },
    { nom: 'À deux voix', bpm: 112, phrases: [
      ['h.M.h.M.g.M.d.M.', [62, 74, 65, 74, 64, 72, 69, 74], 'Dm Bb C Dm'], ['gdM.gdM.h.M.hhM.', [62, 69, 74, 60, 67, 72, 65, 70, 64, 64, 73], 'Dm C Bb A'], ['h.gdM.h.g.dhM.h.', [69, 65, 69, 74, 70, 65, 72, 69, 74, 62], 'Dm Gm F Dm']] },
  ];
  const SOUFFLE = 2, ELAN = 2; // temps de repos avant l'appel, et d'élan avant la réponse : on voit venir la première note
  const LENT = 0.82; // « Plus lentement », proposé après une manche perdue
  const P = { coeurs: 3, fenetre: 0.17, parfait: 0.07, seuil: 0.65, retardMin: -0.06, retardMax: 0.18 };

  const noire = (e) => 60 / (PHASES[e.phase].bpm * (e.lent ? LENT : 1));
  const phrase = (e) => PHASES[e.phase].phrases[e.phrase][0];
  const debutAppel = (e) => SOUFFLE * noire(e);
  const debutReponse = (e) => (SOUFFLE + ELAN + phrase(e).length / 2) * noire(e);
  const duree = (e) => (SOUFFLE + ELAN + phrase(e).length) * noire(e);
  const tAppel = (e, i) => debutAppel(e) + (i * noire(e)) / 2;
  const tNote = (e, i) => debutReponse(e) + (i * noire(e)) / 2;
  const notes = (e) => { let k = 0; return [...phrase(e)].map((touche, i) => ({ touche, i, m: touche === '.' ? 0 : PHASES[e.phase].phrases[e.phrase][1][k++] })).filter((n) => n.touche !== '.'); };
  // L'accord du temps b : la dominante pendant les repos, qui appelle le retour de la phrase
  function accord(e, b) { const n = phrase(e).length / 2, q = ((b % (SOUFFLE + n)) + SOUFFLE + n) % (SOUFFLE + n); return q < SOUFFLE ? 'A' : PHASES[e.phase].phrases[e.phrase][2].split(' ')[(q - SOUFFLE) >> 1]; }

  // `retard` : décalage habituel du joueur, appris au fil des notes (son Bluetooth, écran lent…)
  const creer = (phase = 0, retard = 0, lent = false) => ({ phase, phrase: 0, t: -2 * noire({ phase, lent }) - 0.3, coeurs: P.coeurs, retard, lent, jugees: {}, fausses: 0, essais: 0, fini: false, perdu: false });

  function avancer(e, dt, dire = () => {}) {
    if (e.fini || e.perdu) return;
    const avant = e.t; e.t += dt;
    const passe = (q) => avant < q && e.t >= q, n = noire(e), b = Math.floor(e.t / n);
    if (b !== Math.floor(avant / n)) dire('temps', { b, rang: (e.t - debutReponse(e)) / n });
    for (const { touche, i } of notes(e)) {
      if (passe(tAppel(e, i))) dire('appel', { touche, i });
      if (touche === 'M') { if (passe(tNote(e, i))) { e.jugees[i] = 'mirette'; dire('mirette', { i }); } }
      else if (!e.jugees[i] && e.t > tNote(e, i) + e.retard + P.fenetre + 0.03) { e.jugees[i] = 'rate'; dire('rate', { touche, i }); }
    }
    if (e.t < duree(e)) return;
    // Fin de la réponse
    const miennes = notes(e).filter((q) => q.touche !== 'M'), bonnes = miennes.filter((q) => ['juste', 'parfait'].includes(e.jugees[q.i])).length;
    const reussi = (bonnes - e.fausses * 0.5) / miennes.length >= P.seuil;
    const longueur = duree(e); e.t -= longueur; e.jugees = {}; e.fausses = 0;
    if (reussi) { e.phrase++; e.essais = 0; dire('reussi', { longueur, bonnes, sur: miennes.length }); } else { e.coeurs--; e.essais++; dire('manque', { longueur, bonnes, sur: miennes.length }); }
    if (e.coeurs <= 0) { e.perdu = true; dire('perdu'); return; }
    if (e.phrase >= PHASES[e.phase].phrases.length) { e.phrase--; e.fini = true; dire(e.phase === PHASES.length - 1 ? 'victoire' : 'phase', e.phase); return; }
  }
  // `age` : temps écoulé depuis l'appui réel (une image a pu passer entre-temps)
  function frapper(e, touche, age = 0, dire = () => {}) {
    if (e.fini || e.perdu) return null;
    const brut = e.t - age, t = brut - e.retard;
    if (t < debutReponse(e) - P.fenetre) return null; // pendant l'appel et l'élan, on peut fredonner sans risque
    let mieux = null;
    for (const n of notes(e)) {
      if (n.touche === 'M' || e.jugees[n.i] || (e.phase > 0 && n.touche !== touche)) continue;
      const d = t - tNote(e, n.i); if (Math.abs(d) <= P.fenetre && (!mieux || Math.abs(d) < Math.abs(mieux.d))) mieux = { ...n, d };
    }
    if (!mieux) { e.fausses++; dire('fausse', { touche }); return 'fausse'; }
    e.retard = Math.max(P.retardMin, Math.min(P.retardMax, e.retard + 0.2 * mieux.d));
    const note = Math.abs(mieux.d) <= P.parfait ? 'parfait' : 'juste'; e.jugees[mieux.i] = note; dire('touche', { touche: mieux.touche, i: mieux.i, m: mieux.m, note }); return note;
  }
  globalThis.DUEL = { P, PHASES, creer, avancer, frapper, SOUFFLE, ELAN, noire, phrase, debutAppel, debutReponse, accord, duree, tAppel, tNote, notes };
})();
