// Règles et physique du jeu. Aucun accès à la page : ce fichier tourne aussi dans Node (voir tests/).
(function () {
  const T = 48;
  const P = {
    largeur: 30, hauteur: 38,
    vitesse: 270, vitesseVol: 340, accSol: 2400, accAir: 1700,
    gravite: 1900, saut: 645, battement: 560, chuteMax: 720,
    chutePlanee: 90, montee: 310, champignon: 1010, rebond: 540, pique: 950, champignonPique: 1400,
    graviteVol: 1000, battementVol: 430,
    accGlace: 520, rayonHou: 8.5, dureeCristal: 5, dureeFuite: 4.5, poseHou: 0.7,
    coyote: 0.1, memoire: 0.12, coeurs: 3,
  };

  let N, sols, branches, fragiles, pourris, cristaux, herse;
  const VIDE = { souffles: [], pourris: [], eclairs: [], ronces: [], vents: [], champignons: [], mobiles: [], fragiles: [], pages: [],
    cristaux: [], stalactites: [], ventDoux: [0, 0, 0, 0], maitres: [] };
  function charger(niveau) {
    N = { ...VIDE, ...niveau };
    // Rectangles en pixels (y vers le bas)
    const planche = (genre) => ([x, h, w], i) => ({ x: x * T, w: w * T, y: -h * T, genre, i });
    sols = N.sols.map(([a, b, h, dessous, aspect]) => ({ x: a * T, w: (b - a) * T, y: -h * T, h: (dessous === undefined ? 60 : h - dessous) * T, genre: 'sol', aspect, epais: dessous === undefined }));
    branches = N.branches.map(planche('branche'));
    fragiles = N.fragiles.map(planche('fragile'));
    pourris = N.pourris.map(planche('pourri'));
    cristaux = N.cristaux.map(planche('cristal'));
    // La porte de l'arène, fermée pendant le combat
    herse = N.boss && { x: (N.boss.x0 - 1) * T, w: T, y: -(N.boss.h + 28) * T, h: 28 * T, genre: 'sol', aspect: 'pierre' };
    return N;
  }

  const triangle = (u) => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
  const lisse = (u) => u * u * (3 - 2 * u);

  function mobile(i, t) {
    const [a, b, h, w, periode] = N.mobiles[i];
    return { x: (a + (b - a) * lisse(triangle((2 * t) / periode))) * T, y: -h * T, w: w * T, genre: 'mobile', i };
  }
  // Les ennemis suivent une ronde qui ne dépend que du temps.
  function ennemi(i, t) {
    const m = N.ennemis[i];
    if (m.type === 'chauvesouris' || m.type === 'corneille') {
      const a = t * m.v;
      return { type: m.type, x: (m.x + Math.sin(a) * m.ax) * T, y: -(m.h + Math.sin(2 * a) * m.ah) * T, dir: Math.cos(a) > 0 ? 1 : -1, w: 34, h: 24 };
    }
    const d = m.x1 - m.x0, u = (t * m.v) / d;
    return { type: m.type, x: (m.x0 + d * triangle(u)) * T, y: -m.h * T, dir: u % 2 < 1 ? 1 : -1, w: 34, h: m.type === 'herisson' ? 26 : 22 };
  }
  // Foudre : le sol brille (alerte 0 à 1), puis l'éclair frappe un court instant.
  function eclair(i, t) {
    const [x, h, periode, decalage] = N.eclairs[i], u = (t + decalage) % periode, a = periode - 1.2;
    return { x: x * T, y: -h * T, alerte: u > a && u < a + 0.95 ? (u - a) / 0.95 : 0, frappe: u >= a + 0.95 };
  }
  const ventActif = (v, t) => !v[4] || (t + v[5]) % v[4] < v[4] * 0.66;
  // Stalactite : elle tremble, tombe, puis repousse. `depuis` = temps depuis le déclenchement (0 = au repos).
  const TREMBLE = 0.55, REPOUSSE = 3.6;
  function stalactite(i, depuis) {
    const [x, haut, bas] = N.stalactites[i], libre = Math.max(0, depuis - TREMBLE);
    const pointe = -haut * T + 58 + 0.5 * 1700 * libre * libre, sol = -bas * T;
    return { x: x * T, haut: -haut * T, sol, pointe: Math.min(pointe, sol), tremble: depuis > 0 && libre === 0, tombe: libre > 0 && pointe < sol, brisee: pointe >= sol };
  }

  // ---------- Le Roi Corbeau ----------
  // perche -> (plumes) -> annonce -> charge (une à trois fois) -> assommé -> on recommence
  const BOSS = { pv: 3, largeur: 38, hauteur: 62, assomme: 4.2 };
  const phaseDe = (b) => BOSS.pv - b.pv; // 0, 1 ou 2
  const combat = (e) => !!e.boss && e.boss.etat !== 'attente' && e.boss.etat !== 'vaincu';
  function passer(b, etat) { b.etat = etat; b.t = 0; }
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

  function hauteurVide(xc) {
    const v = N.vide;
    if (xc <= v[0][0]) return v[0][1];
    for (let i = 1; i < v.length; i++) if (xc <= v[i][0]) {
      const k = (xc - v[i - 1][0]) / (v[i][0] - v[i - 1][0]);
      return v[i - 1][1] + k * (v[i][1] - v[i - 1][1]);
    }
    return v[v.length - 1][1];
  }

  function creer() {
    const x = N.depart.x * T, y = -N.depart.h * T;
    return {
      t: 0, chrono: 0,
      x, y, vx: 0, vy: 0, dir: 1,
      auSol: true, support: null, coyote: 0, tampon: 0, ailes: 0, planeur: false, dansVent: false, libre: false, battu: 9,
      lecon: N.leconDepart, vol: false, pique: false, trouvee: false, cloche: false,
      perces: N.pourris.map(() => false),
      hulule: 9, cristaux: N.cristaux.map(() => 0), fuite: N.ennemis.map(() => 0), stal: N.stalactites.map(() => 0),
      vaincu: false,
      boss: N.boss ? { pv: BOSS.pv, etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, cote: 1, ombre: false, plumes: [], charges: 0, lancees: 0, enchaine: false } : null,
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

  function reapparaitre(e, x, y) {
    Object.assign(e, { x, y, vx: 0, vy: 0, auSol: true, support: null, planeur: false, pique: false, invincible: 1.6, sonne: 0.25, tampon: 0, libre: false });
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
    if (combat(e)) Object.assign(e.boss, { etat: 'attente', t: 0, x: (N.boss.x1 - 5) * T, y: -N.boss.h * T, dir: -1, plumes: [], ombre: false });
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
    dire('blesse');
    if (perdreCoeur(e, dire)) return;
    e.pique = false; e.invincible = 1.6; e.sonne = 0.28; e.auSol = false; e.libre = true;
    e.vx = (e.x < depuisX ? -1 : 1) * 260; e.vy = -360;
  }

  // Avance d'un pas. entree = { dir: -1|0|1, saut: tenu, appui: vient d'être pressé, bas: piqué demandé, hou: hululement demandé }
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
      N.ennemis.forEach((m, i) => { if ((m.type === 'chauvesouris' || m.type === 'corneille') && !e.morts[i]) { const q = ennemi(i, e.t); if (pres(q.x, q.y)) e.fuite[i] = P.dureeFuite; } });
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
    const murs = combat(e) ? [...sols, herse] : sols;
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

    // --- Commandes ---
    const dir = e.sonne > 0 ? 0 : entree.dir;
    if (dir) e.dir = dir;
    const centre = -e.y / T + 0.4;
    // Les bourrasques poussent les ailes ouvertes
    const souffle = e.planeur ? N.souffles.reduce((s, [a, b, bas, haut, f]) => s + (e.x > a * T && e.x < b * T && centre > bas && centre < haut ? f : 0), 0) : 0;
    const but = dir * (e.vol && !e.auSol ? P.vitesseVol : P.vitesse) * (e.pique ? 0.5 : 1) + souffle;
    if (e.sonne <= 0) {
      const a = (e.auSol ? (e.support && e.support.aspect === 'glace' ? P.accGlace : P.accSol) : P.accAir) * dt;
      e.vx += Math.max(-a, Math.min(a, but - e.vx));
    }
    e.tampon = entree.appui ? P.memoire : Math.max(0, e.tampon - dt);
    if (e.auSol) { e.coyote = P.coyote; e.ailes = e.lecon >= 1 ? 1 : 0; } else e.coyote = Math.max(0, e.coyote - dt);

    if (e.tampon > 0 && e.sonne <= 0) {
      if (e.coyote > 0) {
        e.vy = -P.saut; e.auSol = false; e.coyote = 0; e.tampon = 0; e.libre = false; dire('saut');
      } else if (e.vol) {
        e.pique = false; e.vy = Math.min(e.vy, -P.battementVol); e.tampon = 0; e.battu = 0; dire('battement');
      } else if (e.ailes > 0) {
        e.ailes--; e.pique = false; e.vy = Math.min(e.vy, -P.battement); e.tampon = 0; e.libre = false; e.battu = 0; dire('battement');
      }
    }

    if (entree.bas && !e.auSol && !e.pique && e.lecon >= 4 && e.sonne <= 0) { e.pique = true; dire('pique'); }

    // --- Air ---
    const cx = e.x / T, ch = (-e.y + 19) / T;
    e.dansVent = N.vents.some((v) => cx > v[0] && cx < v[1] && ch > v[2] && ch < v[3] && ventActif(v, e.t));
    const [da, db, dbas, dhaut] = N.ventDoux;
    const porte = e.vol && cx > da && cx < db && ch > dbas && ch < dhaut;
    if (porte) e.pique = false;
    e.planeur = !e.auSol && !e.pique && e.lecon >= 2 && entree.saut && e.sonne <= 0 && (e.vy >= 0 || e.dansVent);
    if (porte) {
      e.vy += (-P.montee - e.vy) * Math.min(1, 4 * dt);
    } else if (e.pique) {
      e.vy = P.pique;
    } else if (e.planeur) {
      const cible = e.dansVent ? -P.montee : P.chutePlanee;
      if (e.vy < cible) e.vy = Math.min(cible, e.vy + P.gravite * 0.6 * dt);
      else e.vy += (cible - e.vy) * Math.min(1, (e.dansVent ? 6 : 12) * dt);
    } else {
      let g = e.vol ? P.graviteVol : P.gravite;
      if (e.vy < 0 && !entree.saut && !e.libre && !e.vol) g *= 2.2; // saut court si on relâche
      e.vy = Math.min(P.chuteMax, e.vy + g * dt);
    }

    // --- Déplacement et collisions ---
    const dl = P.largeur / 2;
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
      const m = ennemi(i, e.t);
      if (droite < m.x - m.w / 2 || gauche > m.x + m.w / 2 || e.y < m.y - m.h || haut > m.y) continue;
      if (m.type !== 'herisson' && e.vy > 0 && yAvant <= m.y - m.h * 0.35) {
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
    if (e.boss) { majBoss(e, dt, dire); contactBoss(e, yAvant, etaitPique, dire); }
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
    if ((e.vol || N.finSansVol) && e.auSol && e.x > N.finX * T) { e.fini = true; dire('fin'); return; }
    if (e.y > -hauteurVide(e.x / T) * T) chuter(e, dire);
  }

  globalThis.MOTEUR = {
    charger,
    get N() { return N; }, get sols() { return sols; }, get branches() { return branches; }, get fragiles() { return fragiles; }, get pourris() { return pourris; }, get cristaux() { return cristaux; }, get herse() { return herse; },
    ventActif, stalactite, combat, BOSS,
    eclair, P, T, mobile, ennemi, hauteurVide, creer, avancer, fragileActive, DUREE_CASSE, DUREE_RETOUR,
  };
})();
