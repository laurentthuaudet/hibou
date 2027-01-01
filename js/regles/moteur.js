// Le moteur : état d’une partie et avancée d’un pas (commandes, mouvement, collisions, rencontres). Il réunit les autres fichiers de ce dossier.
(function () {
  const {
    T, P, charger, hauteurVide, PIQUANTS, PEUREUX, mobile, ennemi, eclair, sensFlux, fluxEn, cap, rafale, abrite, pousseeRafale, ventActif, REPOUSSE,
    stalactite, dansEau, hoquet, maree, pousse, courant, poids, RAYON_BULLE, bulle, place, majGuet, creverBulle, BOSS, combat, chuter, blesser, majBoss,
    contactBoss, dansJet, majBaleine, tonneauxDe, canon, noeud, penche, majBateau, PERRO, houPerroquet, majPerroquet,
  } = globalThis.REGLES;
  let N, sols, branches, fragiles, pourris, cristaux, trappes, herse, portes, bulles; // le niveau chargé
  globalThis.REGLES.quandCharge((m) => { ({ N, sols, branches, fragiles, pourris, cristaux, trappes, herse, portes, bulles } = m); });

  function creer() {
    const x = N.depart.x * T, y = -N.depart.h * T;
    return {
      t: 0, chrono: 0,
      x, y, vx: 0, vy: 0, dir: 1,
      auSol: true, support: null, coyote: 0, tampon: 0, ailes: 0, planeur: false, dansVent: false, libre: false, battu: 9,
      nage: false, elan: 0, fond: 0, bond: 0, bulle: -1, corde: -1, lache: 0, repos: 0, crevees: bulles.map(() => -1),
      lecon: N.leconDepart, vol: false, pique: false, trouvee: false, cloche: false,
      perces: N.pourris.map(() => false),
      hulule: 9, cristaux: N.cristaux.map(() => 0), fuite: N.ennemis.map(() => 0), guet: N.ennemis.map(() => 0), vise: N.ennemis.map(() => [0, 0]), portes: N.portes.map(() => 0), girouettes: N.girouettes.map(() => 0), porte: null, stal: N.stalactites.map(() => 0),
      vaincu: false,
      phase: 0, eclats: N.baleine ? N.baleine.eclats.map(() => N.baleine.coups) : [], vagues: [], echos: N.baleine ? N.baleine.echos.map(() => 0) : [],
      boss: N.boss ? { pv: N.boss.pv || BOSS.pv, total: N.boss.pv || BOSS.pv, etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, cote: 1, ombre: false, plumes: [], charges: 0, lancees: 0, enchaine: false } : null,
      coeurs: P.coeurs, invincible: 0, sonne: 0,
      surX: x, surY: y, lanterne: -1,
      morts: N.ennemis.map(() => false),
      casse: N.fragiles.map(() => 0), // 0 = intacte, >0 = temps depuis le contact
      prises: new Uint8Array(N.lucioles.length), nbLucioles: 0,
      plumes: N.plumes.map(() => false), chutes: 0, fini: false,
    };
  }

  const DUREE_CASSE = 0.65, DUREE_RETOUR = 3;
  const fragileActive = (e, i) => e.casse[i] < DUREE_CASSE;

  // Avance d'un pas. entree = { dir: -1|0|1, saut: tenu, appui: vient d'être pressé, bas: piqué demandé, basTenu: tenu, hou: hululement demandé }
  function avancer(e, entree, dt, dire) {
    if (e.fini) return;
    const tAvant = e.t;
    e.t += dt; e.chrono += dt; e.battu += dt; e.hulule += dt;
    e.invincible = Math.max(0, e.invincible - dt);
    e.sonne = Math.max(0, e.sonne - dt);
    for (let i = 0; i < e.cristaux.length; i++) e.cristaux[i] = Math.max(0, e.cristaux[i] - dt);
    for (let i = 0; i < e.fuite.length; i++) e.fuite[i] = Math.max(0, e.fuite[i] - dt);
    if (entree.hou && e.lecon >= 5 && e.hulule > P.poseHou) {
      e.hulule = 0; dire('hou');
      const r = P.rayonHou * T, pres = (x, y) => Math.hypot(x - e.x, y - e.y) < r;
      cristaux.forEach((s, i) => { if (pres(Math.max(s.x, Math.min(s.x + s.w, e.x)), s.y)) e.cristaux[i] = P.dureeCristal; });
      N.ennemis.forEach((m, i) => { if (PEUREUX.includes(m.type) && !e.morts[i]) { const q = ennemi(i, e.t); if (pres(q.x, q.y)) e.fuite[i] = P.dureeFuite; } });
      portes.forEach((s, i) => { if (!s.aspect && pres(s.x + s.w / 2, Math.max(s.y, Math.min(s.y + s.h, e.y)))) { if (!e.portes[i]) dire('porte', { x: s.x + s.w / 2, y: s.y + s.h / 2 }); e.portes[i] = P.dureePorte; } });
      N.girouettes.forEach((q, i) => { if (pres(q.x * T, (-q.h - 1.5) * T)) { if (q.nez && !e.nez) { dire('coincee', { x: q.x * T, y: (-q.h - 2) * T }); return; } e.girouettes[i]++; dire('girouette', { i, x: q.x * T, y: (-q.h - 2) * T }); } });
      if (e.boss && N.boss.qui === 'perroquet' && pres(e.boss.x, e.boss.y)) houPerroquet(e, dire);
      if (e.boss && e.boss.ombre && pres(e.boss.x, e.boss.y)) { e.boss.ombre = false; dire('dissipe', { x: e.boss.x, y: e.boss.y - 40 }); }
    }
    for (let i = 0; i < e.stal.length; i++) {
      const s = stalactite(i, e.stal[i]);
      if (e.stal[i] > 0) {
        e.stal[i] += dt;
        if (!s.brisee && stalactite(i, e.stal[i]).brisee) dire('brise', { x: s.x, y: s.sol });
        if (e.stal[i] > REPOUSSE) e.stal[i] = 0;
      } else if (Math.abs(e.x - s.x) < 62 && e.y > s.haut && e.y <= s.sol + 1) { e.stal[i] = dt; dire('tremble', { x: s.x, y: s.haut }); }
    }
    majGuet(e, dt, dire);
    portes.forEach((s, i) => { // une coquille ne se referme jamais sur Plumo
      if (e.portes[i] > 0) e.portes[i] = Math.max(e.x + P.largeur > s.x && e.x - P.largeur < s.x + s.w ? 0.05 : 0, e.portes[i] - dt);
    });
    const murs = combat(e) ? [...sols, herse] : portes.length ? [...sols, ...portes.filter((s) => !(e.portes[s.i] > 0))] : sols;
    for (let i = 0; i < e.casse.length; i++) if (e.casse[i] > 0) {
      const avant = e.casse[i];
      e.casse[i] += dt;
      if (avant < DUREE_CASSE && e.casse[i] >= DUREE_CASSE) dire('casse', { i });
      if (e.casse[i] > DUREE_CASSE + DUREE_RETOUR) e.casse[i] = 0;
    }

    // Un tronc flottant emmène son passager
    if (e.auSol && e.support && e.support.genre === 'mobile') {
      e.x += mobile(e.support.i, e.t).x - mobile(e.support.i, tAvant).x;
    }

    const hAvant = hoquet(tAvant), hApres = e.phase >= 3 ? null : hoquet(e.t); // la grande frayeur le guérit
    const hic = hApres !== null && hApres >= 0 && (hAvant === null || hAvant < 0);
    if (hApres !== null) {
      if (hApres < 0 && !(hAvant < 0)) dire('grondement');
      if (hic) dire('hic');
    }

    // --- Entrée et sortie de l'eau ---
    e.elan = Math.max(0, e.elan - dt); e.bond = Math.max(0, e.bond - dt);
    const nageait = e.nage;
    const jet = dansJet(e);
    e.nage = jet || dansEau(e.x, e.y - 19, e.t);
    if (e.nage !== nageait) {
      if (Math.abs(e.vy) > 160) dire('plouf', { x: e.x, y: e.y - 19, force: Math.abs(e.vy), sort: e.vy < 0 });
      if (!e.nage) { e.libre = true; e.elan = 0; }
      else if (e.pique) { e.pique = false; e.elan = e.lecon >= 7 ? P.dureeElan : 0; e.fond = P.fondBond * T / 2; e.vy = P.plongeon; }
    }
    const surface = e.nage && !dansEau(e.x, e.y - 49, e.t);

    // --- Commandes ---
    const dir = e.sonne > 0 ? 0 : entree.dir;
    if (dir) e.dir = dir;
    const centre = -e.y / T + 0.4;
    // Les bourrasques poussent les ailes ouvertes
    const souffle = e.planeur ? N.souffles.reduce((s, [a, b, bas, haut, f]) => s + (e.x > a * T && e.x < b * T && centre > bas && centre < haut ? f : 0), 0) : 0;
    const but = e.nage ? dir * (e.bond > 0 ? P.vitesseBond : P.nage) : dir * (e.vol && !e.auSol ? P.vitesseVol : P.vitesse) * (e.pique ? 0.5 : 1) + souffle + pousseeRafale(e) + (e.boss?.vent || 0) + (e.auSol && N.roulis ? penche(e) * N.roulis.force : 0);
    const grand = e.nage || !N.flux.length ? null : fluxEn(e.x / T, centre), [fx, fy] = grand ? sensFlux(grand, e.girouettes) : [0, 0], vFlux = grand ? grand.v || P.grandVent : 0;
    const flot = e.nage ? courant(e.x, e.y - 19, e.t) : 0;
    if (e.sonne <= 0) {
      const a = (e.nage ? P.accNage : e.auSol ? (e.support && e.support.aspect === 'glace' ? P.accGlace : P.accSol) : P.accAir) * dt;
      // Porté : dans l'axe, le vent décide ; en travers, on se déplace, ou on se recentre tout seul
      const porte = e.planeur && grand ? (fx ? fx * vFlux * (dir === -fx ? 0.6 : 1) : dir ? dir * P.travers : Math.max(-90, Math.min(90, ((grand.z[0] + grand.z[1]) * T / 2 - e.x) * 2))) : null;
      e.vx += Math.max(-a, Math.min(a, (porte ?? but + flot) - e.vx));
    }
    e.tampon = entree.appui ? P.memoire : Math.max(0, e.tampon - dt);
    if (e.nage) { e.coyote = surface ? P.coyote : 0; e.ailes = e.lecon >= 1 ? 1 : 0; } // près de la surface, on saute comme depuis le sol
    else if (e.auSol) { e.coyote = P.coyote; e.ailes = e.lecon >= 1 ? 1 : 0; } else e.coyote = Math.max(0, e.coyote - dt);

    if (e.bulle >= 0) {
      const b = bulle(e.bulle, e.t);
      if (b.vive && Math.ceil(b.alerte * 4) > Math.ceil(bulle(e.bulle, tAvant).alerte * 4)) dire('bulleAlerte', { alerte: b.alerte });
      if (e.tampon > 0) { creverBulle(e, dire); e.coyote = P.coyote; e.ailes = e.lecon >= 1 ? 1 : 0; } // on saute depuis la bulle
      else if (!b.vive || e.crevees[e.bulle] === b.tour || entree.bas) { creverBulle(e, dire); e.vy = entree.bas ? 0 : -300; e.libre = true; e.ailes = e.lecon >= 1 ? 1 : 0; }
    }
    if (e.corde >= 0 && (e.tampon > 0 || entree.bas)) { // on lâche avec l'élan du balancier
      const q = noeud(e.corde, e.t), r = noeud(e.corde, tAvant); e.vx = (q.x - r.x) / dt + dir * 80; e.vy = 0; e.corde = -1; e.lache = 0.5; e.ailes = 1; if (e.tampon > 0) e.coyote = P.coyote;
      entree = { ...entree, bas: false };
    }
    if (e.tampon > 0 && e.sonne <= 0) {
      if (e.nage && N.nageDouce && !surface) {
        e.auSol = false; e.tampon = 0; e.battu = 0; dire('brasse');
      } else if (e.nage && e.elan > 0 && !N.nageDouce) {
        e.vy = -(P.bondMin + (P.bondMax - P.bondMin) * Math.min(1, e.fond / (P.fondBond * T)));
        e.bond = P.dureeBond; e.elan = 0; e.auSol = false; e.coyote = 0; e.tampon = 0; e.battu = 0; dire('bond');
      } else if (e.nage && !surface) {
        e.vy = Math.min(e.vy, -P.brasse); e.auSol = false; e.tampon = 0; e.battu = 0; dire('brasse');
      } else if (e.coyote > 0) {
        if (e.nage) e.bond = 0.12;
        e.vy = -P.saut; e.auSol = false; e.coyote = 0; e.tampon = 0; e.libre = false; dire('saut');
      } else if (e.vol) {
        e.pique = false; e.vy = Math.min(e.vy, -P.battementVol); e.tampon = 0; e.battu = 0; dire('battement');
      } else if (e.ailes > 0) {
        e.ailes--; e.pique = false; e.vy = Math.min(e.vy, -P.battement); e.tampon = 0; e.libre = false; e.battu = 0; dire('battement');
      }
    }

    if (e.nage && entree.bas && e.lecon >= 4 && e.sonne <= 0) {
      if (e.elan <= 0) e.fond = 0;
      e.vy = Math.max(e.vy, P.plongeon); e.elan = e.lecon >= 7 ? P.dureeElan : 0; // le bond s'apprend à la leçon 7
      e.bond = 0; dire('plongeon');
    }
    if (entree.bas && !e.nage && e.bulle < 0 && !e.auSol && !e.pique && e.lecon >= 4 && e.sonne <= 0) { e.pique = true; dire('pique'); }

    // --- Air ---
    const cx = e.x / T, ch = (-e.y + 19) / T;
    e.dansVent = N.vents.some((v) => cx > v[0] && cx < v[1] && ch > v[2] && ch < v[3] && ventActif(v, e.t));
    const [da, db, dbas, dhaut] = N.ventDoux;
    const porte = e.vol && cx > da && cx < db && ch > dbas && ch < dhaut;
    if (porte) e.pique = false;
    e.planeur = !e.nage && !e.auSol && !e.pique && e.lecon >= 2 && entree.saut && e.sonne <= 0 && (e.vy >= 0 || e.dansVent || !!grand);
    const portait = e.porte; e.porte = e.planeur && grand ? grand : null;
    if (e.porte && !portait) dire('emporte');
    if (e.nage) {
      const bas = entree.basTenu && e.lecon >= 4;
      if (e.elan > 0 && e.vy > 0) { e.fond += e.vy * dt; if (bas && !e.auSol) e.elan = P.dureeElan; }
      if (e.bond <= 0) {
        const [cible, k] = bas ? [P.nageBas, 5] : entree.saut ? (N.nageDouce ? [-P.monteeDouce, 5] : [-P.nageHaut, 3.5]) : [P.coule, 2.5];
        e.vy += (cible - e.vy) * Math.min(1, k * dt);
      }
    } else if (porte) {
      e.vy += (-P.montee - e.vy) * Math.min(1, 4 * dt);
    } else if (e.pique) {
      e.vy = P.pique;
    } else if (e.porte) { // le vent ne rend pas de battement d'ailes : sinon on volerait contre lui
      const milieu = -(grand.m ?? grand.z[2] + Math.min(2, (grand.z[3] - grand.z[2]) / 2)) * T + 19; // à l'horizontale, il garde Plumo au milieu
      const cible = fy ? -fy * vFlux : Math.max(-200, Math.min(200, (milieu - e.y) * 3));
      e.vy += (cible - e.vy) * Math.min(1, 7 * dt);
    } else if (e.planeur) {
      const cible = e.dansVent ? -P.montee : P.chutePlanee;
      if (e.vy < cible) e.vy = Math.min(cible, e.vy + P.gravite * 0.6 * dt);
      else e.vy += (cible - e.vy) * Math.min(1, (e.dansVent ? 6 : 12) * dt);
    } else {
      let g = e.vol ? P.graviteVol : P.gravite;
      if (e.vy < 0 && !entree.saut && !e.libre && !e.vol) g *= 2.2; // saut court si on relâche
      const m = poids(e.x, e.y - 19);
      e.vy = Math.min(P.chuteMax * (m < 1 ? 0.6 : 1), e.vy + g * m * dt);
    }
    if (e.bulle >= 0) {
      const b = bulle(e.bulle, e.t), k = Math.min(1 / dt, 14);
      e.vx = (b.x - e.x) * k; e.vy = (b.y + 19 - e.y) * k; e.planeur = false;
    }

    if (e.corde >= 0) { const q = noeud(e.corde, e.t), k = Math.min(1 / dt, 40); e.vx = (q.x - e.x) * k; e.vy = (q.y + 34 - e.y) * k; e.planeur = false; e.libre = true; }

    // --- Déplacement et collisions ---
    const dl = P.largeur / 2;
    if (jet) { // le geyser emporte Plumo ; Saut accélère, bas freine
      const cible = -330 - (entree.saut ? 70 : 0) + (entree.basTenu ? 110 : 0);
      e.vy += (cible - e.vy) * Math.min(1, 5 * dt); e.bond = 0; e.elan = 0; e.auSol = false;
      e.x = Math.max(N.baleine.jet[0] * T + 18, Math.min(N.baleine.jet[1] * T - 18, e.x));
    }
    if (e.phase === 4) e.x = Math.max(N.baleine.envol * T, e.x);
    e.x = Math.max(N.limites.x0 * T, Math.min(N.limites.x1 * T, e.x + e.vx * dt));
    for (const s of murs) {
      if (e.x + dl > s.x && e.x - dl < s.x + s.w && e.y > s.y + 0.01 && e.y - P.hauteur < s.y + s.h) {
        e.x = e.x < s.x + s.w / 2 ? s.x - dl : s.x + s.w + dl;
        if (e.sonne <= 0) e.vx = 0;
      }
    }
    const yAvant = e.y, etaitAuSol = e.auSol, etaitPique = e.pique, vChute = e.vy;
    e.y += e.vy * dt;
    if (e.vy < 0) for (const s of sols) { // plafonds
      const dessous = s.y + s.h + P.hauteur;
      if (!s.epais && e.x + dl > s.x && e.x - dl < s.x + s.w && yAvant >= dessous - 0.5 && e.y < dessous) { e.y = dessous; e.vy = 0; }
    }
    if (e.y < -N.limites.plafond * T) { e.y = -N.limites.plafond * T; e.vy = Math.max(0, e.vy); }
    e.auSol = false; e.support = null;
    if (e.vy >= 0) {
      let mieux = null;
      const essayer = (s) => {
        if (e.x + dl > s.x && e.x - dl < s.x + s.w && yAvant <= s.y + 0.5 && e.y >= s.y && (!mieux || s.y < mieux.y)) mieux = s;
      };
      sols.forEach(essayer); branches.forEach(essayer);
      if (e.pique) pourris.forEach((s) => {
        if (e.perces[s.i] || e.x + dl <= s.x || e.x - dl >= s.x + s.w || yAvant > s.y + 0.5 || e.y < s.y) return;
        e.perces[s.i] = true; e.pique = false; e.vy = 420; dire('perce', { i: s.i });
      });
      pourris.forEach((s) => e.perces[s.i] || essayer(s));
      fragiles.forEach((s) => fragileActive(e, s.i) && essayer(s));
      cristaux.forEach((s) => e.cristaux[s.i] > 0 && essayer(s));
      if (!e.pique) trappes.forEach((s) => e.lanterne >= s.lanterne && essayer(s));
      N.mobiles.forEach((_, i) => essayer(mobile(i, e.t)));
      if (mieux) {
        e.y = mieux.y; e.vy = 0; e.auSol = true; e.support = { genre: mieux.genre, i: mieux.i, aspect: mieux.aspect };
        e.libre = false;
        if (e.pique) { dire('impact'); e.pique = false; }
        if (!etaitAuSol && vChute > 150) dire('pose', { force: vChute });
        if (mieux.genre === 'fragile' && e.casse[mieux.i] === 0) { e.casse[mieux.i] = dt; dire('craque', { i: mieux.i }); }
        if (mieux.genre === 'sol' && e.invincible <= 0) {
          // Dernier endroit sûr : on y revient après une chute, un peu en retrait du bord
          const x = Math.max(mieux.x + 40, Math.min(mieux.x + mieux.w - 40, e.x));
          const surRonce = N.ronces.some(([a, b, h]) => -h * T === mieux.y && x > a * T - 50 && x < b * T + 50);
          if (!surRonce) { e.surX = x; e.surY = mieux.y; }
        }
      }
    }

    // --- Rencontres ---
    if (e.bulle >= 0 && e.auSol) creverBulle(e, dire);
    else if (e.bulle < 0 && !e.nage && !e.auSol && e.sonne <= 0) for (let i = 0; i < bulles.length; i++) {
      const b = bulle(i, e.t);
      if (!b.vive || b.k > 0.94 || e.crevees[i] === b.tour || Math.hypot(b.x - e.x, b.y - e.y + 19) > RAYON_BULLE + 10) continue;
      e.bulle = i; e.pique = false; e.coyote = 0; dire('bulle', { x: b.x, y: b.y }); break;
    }
    const gauche = e.x - dl, droite = e.x + dl, haut = e.y - P.hauteur;
    for (const c of N.champignons) {
      if (e.vy >= 0 && !(etaitAuSol && e.vy > 0) && Math.abs(e.x - c.x * T) < 40 && e.y > -c.h * T - 26 && yAvant <= -c.h * T + 1) {
        e.y = Math.min(e.y, -c.h * T - 26); e.vy = etaitPique ? -P.champignonPique : -P.champignon; e.pique = false; e.auSol = false; e.support = null; e.coyote = 0; e.libre = true;
        e.ailes = e.lecon >= 1 ? 1 : 0;
        dire('champignon', { x: c.x * T, y: -c.h * T });
      }
    }
    for (let i = 0; i < N.ennemis.length; i++) {
      if (e.morts[i] || e.fuite[i] > 0) continue;
      const m = place(e, i);
      if (droite < m.x - m.w / 2 || gauche > m.x + m.w / 2 || e.y < m.y - m.h || haut > m.y) continue;
      if (!PIQUANTS.includes(m.type) && e.vy > 0 && yAvant <= m.y - m.h * 0.35) {
        e.morts[i] = true; e.pique = false; e.vy = -P.rebond; e.auSol = false; e.coyote = 0; e.libre = true;
        e.ailes = e.lecon >= 1 ? 1 : 0;
        dire('ecrase', { x: m.x, y: m.y, type: m.type });
      } else blesser(e, m.x, dire);
    }
    for (const [a, b, h] of N.ronces) {
      if (droite > a * T + 8 && gauche < b * T - 8 && e.y > -h * T - 20 && haut < -h * T && e.invincible <= 0) { chuter(e, dire); return; }
    }

    for (let i = 0; i < N.eclairs.length; i++) {
      const f = eclair(i, e.t);
      if (f.frappe && Math.abs(e.x - f.x) < 34 && e.y <= f.y + 1) blesser(e, f.x, dire);
    }
    for (let i = 0; i < e.stal.length; i++) {
      const s = stalactite(i, e.stal[i]);
      if (s.tombe && Math.abs(e.x - s.x) < 26 && s.pointe > haut && s.pointe - 58 < e.y) blesser(e, s.x, dire);
    }
    if (N.tonneaux.length || N.canons.length || N.cordes.length) majBateau(e, yAvant, dt, dire);
    if (e.boss && N.boss.qui === 'perroquet') majPerroquet(e, yAvant, dt, dire);
    else if (e.boss) { majBoss(e, dt, dire); contactBoss(e, yAvant, etaitPique, dire); }
    if (N.baleine) majBaleine(e, dt, hic, etaitPique, dire);
    if (N.cloche) {
      const cy = -N.cloche.h * T;
      if (e.vy > 0 && yAvant <= cy + 1 && e.y >= cy && Math.abs(e.x - N.cloche.x * T) < 58) {
        const fort = etaitPique;
        e.y = cy; e.vy = -P.rebond; e.auSol = false; e.pique = false; e.libre = true; e.ailes = 1;
        if (fort && !e.cloche) { e.cloche = true; e.vol = true; dire('cloche'); } else dire('ding');
      }
    }
    if (N.mirette && !e.trouvee && e.auSol && e.y <= -N.mirette.h * T && Math.abs(e.x - N.mirette.x * T) < 11 * T) { e.trouvee = true; dire('mirette'); }

    const my = e.y - 20;
    for (let i = 0; i < N.lucioles.length; i++) {
      if (e.prises[i]) continue;
      const l = N.lucioles[i], dx = l.x * T - e.x, dy = -l.h * T - my;
      if (dx * dx + dy * dy < 36 * 36) { e.prises[i] = 1; e.nbLucioles++; dire('luciole', { x: l.x * T, y: -l.h * T }); }
    }
    N.plumes.forEach((q, i) => {
      if (!e.plumes[i] && Math.hypot(q.x * T - e.x, -q.h * T - my) < 42) { e.plumes[i] = true; dire('plume', { x: q.x * T, y: -q.h * T }); }
    });
    N.lanternes.forEach((l, i) => {
      if (i > e.lanterne && Math.abs(l.x * T - e.x) < 34 && Math.abs(-l.h * T - e.y) < 130) {
        e.lanterne = i; e.coeurs = P.coeurs; dire('lanterne', { x: l.x * T, y: -l.h * T - 62 });
      }
    });
    for (const g of N.pages) {
      // Condition sur x seulement : impossible de rater une leçon en sautant par-dessus.
      if (e.lecon < g.lecon && e.x > g.x * T - 30 && e.y < -(g.h - 2) * T) { e.lecon = g.lecon; dire('lecon', { lecon: g.lecon, x: g.x * T, y: -g.h * T }); }
    }
    if (N.rencontreX && !e.vol && e.x > N.rencontreX * T) { e.vol = true; dire('rencontre'); }
    // Le nez se prend depuis n'importe quel endroit du nid
    if (N.nez && !e.nez && e.x > N.nez.x0 * T && e.x < N.nez.x1 * T && Math.abs(e.y + (N.nez.h + 1) * T) < 1.6 * T) { e.nez = true; dire('nez', { x: N.nez.x * T, y: -N.nez.h * T - 20 }); }
    if (N.duel) { if (!e.duel && e.auSol && e.x > N.duel.x * T) { const oubli = !!N.nez && !e.nez; e.duel = e.nez = true; dire('duel', { oubli }); } } // oublié malgré tout ? Mirette l'a sur elle : jamais de blocage
    else if (N.finBoss) { if (e.vaincu && e.auSol && (e.repos += dt) > 1.8) { e.fini = true; dire('fin'); return; } }
    else if ((e.vol || N.finSansVol) && (e.auSol || N.finEnNage) && e.x > N.finX * T) { e.fini = true; dire('fin'); return; }
    if (e.y > -hauteurVide(e.x / T) * T) chuter(e, dire);
  }

  globalThis.MOTEUR = {
    charger, quandCharge: globalThis.REGLES.quandCharge,
    get N() { return N; }, get sols() { return sols; }, get branches() { return branches; }, get fragiles() { return fragiles; }, get pourris() { return pourris; }, get cristaux() { return cristaux; }, get trappes() { return trappes; }, get herse() { return herse; },
    sensFlux, cap, rafale, abrite, tonneauxDe, canon, noeud, penche, PERRO, ventActif, dansEau, hoquet, maree, bulle, pousse, place, dansJet, RAYON_BULLE, get portes() { return portes; },
    get bulles() { return bulles; }, stalactite, combat, BOSS,
    eclair, P, T, mobile, ennemi, hauteurVide, creer, avancer, fragileActive, DUREE_CASSE, DUREE_RETOUR,
  };
})();
