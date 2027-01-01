// Boucle, commandes, caméra et interface.
(function () {
  const J = globalThis.POURSUITE, JV = globalThis.POURSUITE_VUE; // niveau 10 : poursuite en vol
  const DV = globalThis.DUEL_VUE, EP = globalThis.EPILOGUE; // niveau 12 : duel musical, puis retour à la maison
  const NIVEAUX = globalThis.NIVEAUX, M = globalThis.MOTEUR, T = M.T, S = globalThis.SON;
  const $ = (id) => document.getElementById(id);
  const toile = $('scene'), c = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H = 560; // hauteur visible, en pixels du monde
  let L = 960, echelle = 1, qualite = 1;

  // Volumes : numéros des niveaux dans NIVEAUX
  const NOM = 'Les Nuits de Plumo';
  const VOLUMES = [
    { nom: 'Le Premier Envol', niveaux: [0, 1, 2, 3], resume: 'Plumo est un jeune hibou qui ne sait pas voler. Cette nuit, le vent a emporté son professeur, Maître Grand‑Duc. Une leçon après l’autre, il va falloir apprendre à se servir de ses ailes.' },
    { nom: 'L’Océan d’étoiles', niveaux: [4, 5, 6, 7], resume: 'Plumo sait voler, mais cette nuit la lune a disparu et la mer est montée jusqu’aux étoiles. Là-dessous, les ailes ne servent plus à rien : il va falloir apprendre à nager. Et qui peut bien avoir le hoquet, tout au fond ?' },
    { nom: 'Le Vent des pirates', niveaux: [8, 9, 10, 11], resume: 'Mirette est partie voir un perroquet pirate, et elle n’est pas rentrée. Dehors il fait très sombre, et le vent souffle dans tous les sens. Plumo va devoir apprendre à s’en servir.' },
  ];
  // Progression gardée par le navigateur, par niveau : terminé, plumes dorées trouvées, record de lucioles
  const CLE = 'hibou.progression';
  let progression = {};
  try { const lu = JSON.parse(localStorage.getItem(CLE)); if (lu && typeof lu === 'object') progression = lu; } catch {}
  const acquis = (n) => {
    const a = progression[n + 1] || {};
    return { fini: a.fini === true, plumes: Array.isArray(a.plumes) ? a.plumes : [], lucioles: Number(a.lucioles) || 0, duel: a.duel === true };
  };
  function retenir(fini) {
    if (N.essai) return;
    const a = acquis(numero);
    progression[numero + 1] = { fini: a.fini || fini, plumes: N.plumes.map((_, i) => i).filter((i) => e.plumes[i] || a.plumes.includes(i)), lucioles: Math.max(a.lucioles, e.nbLucioles), ...(a.duel || e.duel ? { duel: true } : {}) };
    try { localStorage.setItem(CLE, JSON.stringify(progression)); } catch {} // navigation privée : on joue sans sauvegarde
  }

  let N, numero = 0, e, vue, cam, etat = 'titre', temps = 0, regard = null, carteDepuis = 0, suite = null, suites = [];
  const tenu = { gauche: false, droite: false, saut: false, bas: false };
  let appui = false, bas = false, hou = false;

  function taille() {
    // Au plus ~2,3 millions de pixels ; `qualite` baisse si la machine peine
    const r = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (innerWidth * innerHeight))) * qualite;
    toile.width = innerWidth * r; toile.height = innerHeight * r;
    echelle = Math.max(toile.height / H, toile.width / 1300);
    // En portrait, on dézoome pour garder de la visibilité devant soi
    if (toile.width / echelle < 520) echelle = toile.width / 520;
    L = toile.width / echelle;
  }
  const hautVue = () => toile.height / echelle;
  addEventListener('resize', taille); taille();

  function nouvelle(n = numero) {
    numero = n; N = M.charger(NIVEAUX[n]); DV.fermer(); EP.fermer(); document.body.classList.remove('duel');
    if (N.poursuite) { J.charger(N); JV.charger(); e = J.creer(); } else { globalThis.DESSIN.charger(); e = M.creer(); }
    document.body.classList.toggle('poursuite', !!N.poursuite); document.body.classList.remove('accueil');
    vue = { ouvert: 0, marche: 0, ecrase: 0, champignon: 0, salut: 0, secousse: 0, particules: [], cloche: 0, eclaircie: 0, eclat: 0, foudre: [], rafales: [], lune: N.baleine && { x: N.baleine.lune.x * T, y: -N.baleine.lune.h * T }, mirette: N.mirette && { x: N.mirette.x * T, y: -N.mirette.h * T, vx: 0, dir: -1, auSol: true } };
    if (N.compagne) vue.mirette = { x: e.x - 62, y: e.y, vx: 0, dir: 1, auSol: true };
    document.title = N.nom;
    regard = null; coeursVus = -1;
    cam = { x: e.x - L * 0.42, y: e.y - hautVue() * 0.62 };
    hud(); majTactile();
  }

  // ---------- Interface ----------
  // Les cœurs suivent l'état du jeu à chaque image : aucun événement à attendre
  let coeursVus = -1;
  function majCoeurs() {
    const n = temps < vue.evanoui ? 0 : e.coeurs; if (n === coeursVus) return; // évanoui : tous vides un instant, puis ils reviennent
    $('coeurs').innerHTML = Array.from({ length: M.P.coeurs }, (_, i) => `<i class="${i < n ? '' : i < coeursVus ? 'vide perdu' : 'vide'}"></i>`).join(''); coeursVus = n;
  }
  function hud() {
    $('nb-lucioles').textContent = `${e.nbLucioles} / ${N.lucioles.length}`;
    $('nb-plumes').textContent = `${e.plumes.filter(Boolean).length} / ${N.plumes.length}`;
  }
  const majSon = () => { $('btn-son').textContent = S.coupe ? 'Son coupé' : 'Son activé'; };
  // Espaces insécables de la ponctuation française
  const typo = (s) => s.replace(/« /g, '«\u00a0').replace(/ ([»?!:])/g, '\u00a0$1').replace('{bas}', auDoigt ? 'Piqué' : 'la flèche du bas (ou S)').replace('{hou}', auDoigt ? 'Hou' : 'E').replace('{chasse}', auDoigt ? 'Les flèches pour voler dans tous les sens, Hou pour hululer.' : 'Flèches pour voler dans tous les sens (Espace monte aussi), E pour hululer.');
  const auDoigt = matchMedia('(pointer: coarse)').matches;
  function carte({ titre, html, bouton, classe = '', puis, choix = [], depart }) {
    if (depart) vue.part = true; // le bateau s'en va quand cette carte s'affiche
    etat = 'carte'; suite = puis; suites = choix.map((q) => q[1]);
    $('carte-autres').replaceChildren(...choix.map(([texte, action], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.disabled = !action; b.dataset.choix = i; b.textContent = typo(texte); b.addEventListener('click', () => valider(i)); return b;
    })); carteDepuis = performance.now();
    $('carte-titre').textContent = typo(titre); $('carte-texte').innerHTML = typo(html); $('carte-ok').textContent = typo(bouton);
    $('voile').className = classe; $('voile').hidden = false; $('panneau').hidden = true;
    $('carte-ok').focus({ preventScroll: true });
  }
  function valider(choix) {
    // Petit délai : on ne ferme pas une carte avec le saut qu'on était en train de faire
    if (etat !== 'carte' || performance.now() - carteDepuis < 450) return;
    S.demarrer();
    $('voile').hidden = true; etat = 'jeu'; appui = bas = hou = false; regard = null;
    document.activeElement?.blur();
    const f = choix >= 0 ? suites[choix] : suite; suite = null; suites = []; f?.();
  }
  const dialogue = (pages, fin) => { const [p, ...r] = pages; carte({ ...p, puis: r.length ? () => dialogue(r, fin) : fin }); };

  // Dialogue pendant lequel la caméra reste sur quelqu'un (fermer une carte remet `regard` à zéro)
  const regarder = ([p, ...r], qui, fin) => { carte({ ...p, puis: r.length ? () => regarder(r, qui, fin) : fin }); regard = qui; };

  // À l'accueil et dans les listes de niveaux, il ne reste du bandeau que le bouton du son
  function accueil() { $('hud').hidden = false; document.body.classList.add('accueil'); document.title = NOM; }
  function titre() {
    if (NIVEAUX[0].essai) { commencer(0); return; } // zone d'essai : pas d'accueil
    const toutFini = acquis(NIVEAUX.length - 1).fini, complet = NIVEAUX.every((_, n) => acquis(n).fini), // histoire terminée ; tous les niveaux faits
      repris = NIVEAUX.some((_, n) => acquis(n).fini || acquis(n).plumes.length);
    // On reprend après le niveau terminé le plus avancé ; s'il n'y a rien après, au premier niveau manquant
    const apres = NIVEAUX.findLastIndex((_, n) => acquis(n).fini) + 1;
    const prochain = apres < NIVEAUX.length ? apres : Math.max(0, NIVEAUX.findIndex((_, n) => !acquis(n).fini));
    // Titre, résumé et décor du volume où on en est
    const decor = toutFini ? VOLUMES.at(-1).niveaux[0] : prochain, iv = VOLUMES.findIndex((v) => v.niveaux.includes(decor)), v = VOLUMES[iv];
    nouvelle(decor); accueil();
    carte({
      classe: 'titre', titre: NOM,
      html: `<p class="sous-titre">${toutFini ? 'Tout le monde est rentré' : `Vol ${iv + 1} : ${v.nom}`}</p><p>${toutFini ? 'Maître Grand-Duc est à l’école, la lune est dans le ciel, Mirette est à la maison et le capitaine a retrouvé son nez. Il reste peut-être des plumes dorées à dénicher…' : v.resume}</p>
        <p class="touches">${auDoigt ? 'Les flèches pour marcher, Saut pour sauter.' : 'Flèches ou Q / D pour marcher, Espace pour sauter.<br>Échap pour la pause, M pour le son.'}</p>`,
      bouton: complet ? 'Rejouer le début' : repris ? `Continuer : niveau ${prochain + 1}` : 'Partir à sa recherche', puis: () => commencer(prochain),
      choix: VOLUMES.map((v, i) => [`Vol ${i + 1} : ${v.nom}${v.niveaux.length ? '' : ' (bientôt)'}`, v.niveaux.length ? () => volume(i) : null])
        .concat(globalThis.INSTALLATION.mode ? [['Installer l’application', installer]] : []),
    });
  }
  // Les niveaux d'un volume, avec ce qu'on y a déjà trouvé
  function volume(i) {
    const v = VOLUMES[i];
    nouvelle(v.niveaux[0]); accueil();
    carte({
      classe: 'titre volume', titre: `Vol ${i + 1}`, html: `<p class="sous-titre">${v.nom}</p><p>${v.resume}</p>`, bouton: 'Retour', puis: titre,
      choix: v.niveaux.map((n) => {
        const q = NIVEAUX[n], a = acquis(n);
        return [`${n + 1}. ${q.nom}${a.fini ? ' ✓' : ''}\nPlumes ${a.plumes.length} / ${q.plumes.length}, lucioles ${Math.min(a.lucioles, q.lucioles.length)} / ${q.lucioles.length}`, () => commencer(n)];
      }),
    });
  }
  function installer() {
    if (globalThis.INSTALLATION.mode === 'direct') { globalThis.INSTALLATION.lancer(); titre(); return; }
    carte({ titre: 'Installer Plumo', html: '<p>Touche le bouton Partager de Safari, puis « Sur l’écran d’accueil ».</p>', bouton: 'Compris', puis: titre });
  }
  // L'installation devient possible (ou est faite) : on met à jour l'accueil s'il est affiché
  addEventListener('installation-change', () => { if (etat === 'carte' && $('voile').className === 'titre') titre(); });
  function commencer(n) {
    nouvelle(n); $('hud').hidden = false;
    if (N.duel && acquis(n).duel) { // on a déjà atteint le capitaine : pas besoin de refaire tout le bateau
      carte({ titre: N.nom, html: '<p>Tu connais déjà le chemin jusqu’au capitaine.</p>', bouton: 'Aller droit au duel', puis: ouvrirDuel, choix: [['Partir du début', () => dialogue(N.textes.debut)], ['Menu', titre]] }); return;
    }
    if (N.textes.debut) dialogue(N.textes.debut);
  }
  function ouvrirDuel() {
    vue.message = null; document.body.classList.add('duel'); majTactile();
    DV.ouvrir({ carte, menu: titre, message: (texte) => message(texte, 2.4), gagne: () => dialogue(N.textes.gagne, epilogue) });
  }
  function epilogue() { DV.fermer(); document.body.classList.remove('duel'); $('hud').hidden = true; $('tactile').hidden = true; vue.message = null; e.fini = true; EP.ouvrir(fin); }
  function pause() {
    if (etat !== 'jeu' || EP.actif) return;
    if (DV.actif) { DV.pause(); return; }
    carte({ titre: 'Pause', html: '<p>Plumo se lisse les plumes.</p>', bouton: 'Reprendre', choix: [['Recommencer le niveau', () => commencer(numero)], ['Menu', titre]] });
  }
  // Le bouton Piqué n'apparaît qu'une fois la leçon apprise
  const majTactile = () => { $('tactile').hidden = !auDoigt; document.querySelector('[data-t=bas]').hidden = e.lecon < 4; document.querySelector('[data-t=hou]').hidden = e.lecon < 5;
    for (const [a, texte, nom] of N.poursuite ? [['saut', '▲', 'Monter'], ['bas', '▼', 'Descendre']] : [['saut', 'Saut', 'Saut'], ['bas', 'Piqué', 'Piqué']]) { const b = document.querySelector(`[data-t=${a}]`); b.textContent = texte; b.setAttribute('aria-label', nom); }
  };
  const duree = (s) => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;

  // ---------- Événements du moteur ----------
  function eclat(x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (o.v || 120) * (0.3 + Math.random() * 0.7), d = (o.duree || 0.6) * (0.6 + Math.random() * 0.4);
      vue.particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.haut || 0), g: o.g ?? 200, vie: d, duree: d, r: (o.r || 4) * (0.6 + Math.random() * 0.6), couleur: o.couleur, lumiere: o.lumiere, plume: o.plume });
    }
  }
  const bulles = (x, y, n) => eclat(x, y, n, { couleur: '#d8f6ff', r: 4, v: 60, g: -160, duree: 0.8 });
  function dire(nom, d = {}) {
    S.jouer(nom, d);
    switch (nom) {
      case 'saut': vue.ecrase = -0.2; break;
      case 'battement': vue.ecrase = -0.15; eclat(e.x, e.y - 10, 4, { couleur: '#f0dcb4', plume: true, r: 5, v: 90, g: 120 }); break;
      case 'hic':
        vue.secousse = 0.22;
        if (!vue.hic && N.textes.hic) message(N.textes.hic, 4);
        vue.hic = true; break;
      case 'bulle': vue.ecrase = 0.2; break;
      case 'pop': eclat(d.x, d.y, 14, { couleur: '#d8f6ff', r: 4, v: 210, g: 120, duree: 0.45 }); break;
      case 'brasse': vue.ecrase = -0.12; bulles(e.x, e.y, 3); break;
      case 'plongeon': vue.ecrase = -0.2; bulles(e.x, e.y - 30, 5); break;
      case 'bond': vue.ecrase = -0.35; bulles(e.x, e.y, 12); break;
      case 'plouf': eclat(d.x, d.y, Math.min(22, d.force / 40), { couleur: '#bdeeff', r: 5, v: 60 + d.force * 0.22, haut: 90, g: 700, duree: 0.7 }); break;
      case 'pose': vue.ecrase = Math.min(0.28, d.force / 2200); eclat(e.x, e.y, 4, { couleur: '#cfd8c0', r: 3.5, v: 60, g: -10, duree: 0.4 }); break;
      case 'luciole': eclat(d.x, d.y, 4, { lumiere: true, r: 4, v: 70, g: 0, duree: 0.45 }); hud(); break;
      case 'plume': eclat(d.x, d.y, 16, { lumiere: true, r: 6, v: 170, g: 60, duree: 0.9 }); hud(); retenir(false); break;
      case 'lanterne': eclat(d.x, d.y, 12, { lumiere: true, r: 5, v: 110, g: -40, duree: 0.8 }); hud(); if (M.trappes.some((s) => s.lanterne === e.lanterne)) { vue.secousse = 0.15; message('Une trappe se referme : plus de risque de retomber !', 3.5, true); } break;
      case 'ecrase': eclat(d.x, d.y - 10, 9, { couleur: d.type === 'scarabee' ? '#3aa5a0' : d.type === 'crabe' ? '#e8654a' : '#544a63', r: 4.5, v: 170 }); break;
      case 'champignon': vue.champignon = 0.5; vue.ecrase = -0.3; break;
      case 'casse': { const b = M.fragiles[d.i]; eclat(b.x + b.w / 2, b.y + 8, 9, { couleur: '#a3917a', r: 4, v: 120, g: 500 }); break; }
      case 'blesse': vue.secousse = 0.3; eclat(e.x, e.y - 20, 8, { couleur: '#8f6440', plume: true, r: 6, v: 150, g: 100, duree: 0.9 }); hud(); break;
      case 'chute': vue.secousse = 0.2; hud(); break;
      case 'evanoui': vue.evanoui = temps + 0.7; break;
      case 'lecon': eclat(d.x, d.y, 18, { lumiere: true, r: 6, v: 180, g: 0, duree: 1 }); carte(N.textes.lecons[d.lecon]); majTactile(); break;
      case 'pique': vue.ecrase = -0.3; break;
      case 'impact': vue.secousse = 0.12; vue.ecrase = 0.35; eclat(e.x, e.y, 9, { couleur: '#cfc3a8', r: 5, v: 150, g: 200, duree: 0.45 }); break;
      case 'perce': { const b = M.pourris[d.i]; vue.secousse = 0.25; eclat(b.x + b.w / 2, b.y + 8, 20, { couleur: '#a08a68', r: 6, v: 230, g: 700, duree: 0.9 }); break; }
      case 'ding': vue.cloche = Math.max(vue.cloche, 0.25); vue.ecrase = 0.2; break;
      case 'mirette': regarder(N.textes.mirette, N.mirette); break;
      case 'hou': vue.ecrase = 0.18; if (N.noir) vue.echos = [...(vue.echos || []).slice(-3), { x: e.x, y: e.y - 20, t: temps }]; break;
      case 'eclatFendu': vue.secousse = 0.15; eclat(d.x, d.y - 40, 12, { couleur: '#fff0c2', r: 5, v: 220, g: 500 }); break;
      case 'eclat': vue.secousse = 0.3; eclat(d.x, d.y - 40, 26, { lumiere: true, r: 7, v: 300, g: 0, duree: 1.2 }); break;
      case 'avalee': dialogue(N.textes.avalee); cam.x = N.baleine.entree.x * T - L * 0.42; cam.y = -N.baleine.entree.h * T - hautVue() * 0.62; hud(); break;
      case 'lune': eclat(N.baleine.lune.x * T, -N.baleine.lune.h * T, 26, { lumiere: true, r: 8, v: 300, g: 0, duree: 1.4 }); dialogue(N.textes.lune); break;
      case 'echo': eclat(d.x, d.y, 14, { lumiere: true, r: 6, v: 200, g: 0, duree: 0.9 }); if (d.n < 3) message(`${d.n} écho${d.n > 1 ? 's' : ''} sur 3`, 2.5); break;
      case 'peur': vue.secousse = 0.7; vue.peur = temps; vue.message = null; setTimeout(() => etat === 'jeu' && dialogue(N.textes.peur), 1000); break;
      case 'girouette': vue.secousse = 0.08; eclat(d.x, d.y, 14, { lumiere: true, r: 5, v: 170, g: 0, duree: 0.7 }); break;
      case 'emporte': vue.ecrase = -0.2; eclat(e.x, e.y - 16, 5, { couleur: '#dfe9ee', plume: true, r: 5, v: 110, g: 40 }); break;
      case 'porte': vue.secousse = 0.1; bulles(d.x, d.y, 8); break;
      case 'brise': eclat(d.x, d.y - 6, 10, { couleur: '#c2ecf6', r: 5, v: 190, g: 600, duree: 0.6 }); break;
      case 'boss': regarder(N.textes.boss, N.boss.vue || { x: 128, h: N.boss.h }); break;
      case 'ordre': message(N.textes.ordres[d.n], 2.2); break;
      case 'vise': if (!vue.vise || d.n > 0 && vue.vise < 4) message(N.textes.vise, 2.6); vue.vise = (vue.vise || 0) + 1; break;
      case 'etourdi': vue.secousse = 0.15; eclat(d.x, d.y - 30, 12, { couleur: '#d8432f', plume: true, r: 6, v: 190, g: 160 }); message(N.textes.etourdi, 2.4); break;
      case 'tonneauRebond': vue.ecrase = -0.3; eclat(d.x, d.y, 5, { couleur: '#c08a52', r: 4, v: 110, g: 400 }); break;
      case 'tir': eclat(d.x, d.y, 9, { couleur: '#d8d3cc', r: 7, v: 130, g: -30, duree: 0.6 }); break;
      case 'corde': vue.ecrase = -0.15; break;
      case 'ombre': message(N.textes.ombre, 5); break;
      case 'bouclier': message('Son ombre te repousse. Hulule d’abord ({hou}) !', 3); break;
      case 'dissipe': eclat(d.x, d.y, 22, { couleur: '#3a2f55', r: 9, v: 260, g: 0, duree: 0.8 }); break;
      case 'frein': vue.secousse = 0.15; eclat(d.x, d.y - 20, 8, { couleur: '#2a3245', plume: true, r: 6, v: 160 }); break;
      case 'choc': vue.secousse = 0.4; eclat(d.x, d.y - 40, 16, { couleur: '#8b8478', r: 6, v: 240, g: 500, duree: 0.8 }); if (!e.boss.ombre) message(auDoigt ? 'Il est assommé : Piqué !' : 'Il est assommé : saute et pique !', 2.5); break;
      case 'bossTouche': vue.secousse = 0.35; eclat(d.x, d.y, 26, { couleur: N.boss.qui ? '#d8432f' : '#2a3245', plume: true, r: 8, v: 300, g: 160, duree: 1.2 }); vue.message = null; break;
      case 'vaincu': vue.secousse = 0.5; vue.message = null; eclat(d.x, d.y, 40, { lumiere: true, r: 8, v: 360, g: 0, duree: 1.6 }); if (N.finBoss) break; setTimeout(() => { if (etat !== 'jeu') return; if (e.boss) regarder(N.textes.vaincu, { x: e.boss.x / T, h: N.boss.h }); else dialogue(N.textes.vaincu); }, 1100); break;
      case 'cloche': vue.cloche = 1; vue.secousse = 0.5; eclat(N.cloche.x * T, -N.cloche.h * T + 60, 30, { lumiere: true, r: 8, v: 320, g: 0, duree: 1.4 }); setTimeout(() => etat === 'jeu' && regarder(N.textes.cloche, N.cloche), 900); break;
      case 'rencontre': regarder(N.textes.rencontre, N.maitres[0]); break;
      case 'nez': vue.secousse = 0.1; eclat(d.x, d.y, 24, { lumiere: true, r: 7, v: 220, g: 0, duree: 1 }); carte(N.textes.nez); break;
      case 'coincee': vue.secousse = 0.05; message(N.textes.coincee, 3); break;
      case 'duel': retenir(false); regarder(d.oubli ? [...N.textes.sansNez, ...N.textes.duel] : N.textes.duel, N.maitres[0], ouvrirDuel); break;
      case 'fin': fin(); break;
    }
  }
  function direPoursuite(nom, d) {
    JV.evenement(e, nom, d);
    switch (nom) {
      case 'luciole': case 'blesse': hud(); break;
      case 'plume': hud(); retenir(false); break;
      case 'section': hud(); message(N.poursuite.sections[d].texte, 3.2); break;
      case 'replique': message(d, 3.4); break;
      case 'perdu': hud(); message('Aïe ! Retour à la dernière lanterne…', 2.6); vue.reprise = 1.3; break;
      case 'fini': vue.message = null; fin(); break;
    }
  }
  function fin() {
    etat = 'fin'; e.vx = 0; e.dir = 1;
    retenir(true);
    const dernier = N.essai || VOLUMES.some((v) => v.niveaux.at(-1) === numero);
    const pl = e.plumes.filter(Boolean).length;
    const bilan = { titre: N.textes.bilan, html: `<p>${N.textes.morale}</p>
        <dl><dt>Lucioles</dt><dd>${e.nbLucioles} / ${N.lucioles.length}</dd><dt>Plumes dorées</dt><dd>${pl} / ${N.plumes.length}</dd><dt>Chutes</dt><dd>${e.chutes}</dd><dt>Temps</dt><dd>${duree(e.chrono)}</dd></dl>
        ${pl < N.plumes.length ? '<p class="touches">Des plumes dorées t’attendent encore, ' + (N.poursuite ? 'dans les creux entre les branches' : 'souvent en revenant sur tes pas') + '.</p>' : ''}`, bouton: dernier ? 'Retour au menu' : 'Niveau suivant', choix: [['Rejouer', () => commencer(numero)]], puis: () => (dernier ? titre() : commencer(numero + 1)) };
    if (EP.actif) { // le bateau repart, « Fin » s'affiche, puis le bilan de toute l'histoire
      const plumes = NIVEAUX.reduce((s, q, n) => s + acquis(n).plumes.length, 0), total = NIVEAUX.reduce((s, q) => s + q.plumes.length, 0);
      bilan.html += `<p>Dans toute l’histoire : ${plumes} plumes dorées sur ${total}. ${plumes === total ? 'Toutes ! Bravo !' : ''} Merci d’avoir volé avec Plumo.</p>`;
      dialogue(N.textes.fin, () => { etat = 'fin'; const ici = e; setTimeout(() => e === ici && carte(bilan), 5200); });
    } else setTimeout(() => dialogue([...N.textes.fin, bilan], bilan.puis), 1600);
  }

  // ---------- Commandes ----------
  const TOUCHES = { ArrowLeft: 'gauche', KeyA: 'gauche', ArrowRight: 'droite', KeyD: 'droite', Space: 'saut', ArrowUp: 'saut', KeyW: 'saut', ArrowDown: 'bas', KeyS: 'bas', KeyE: 'hou' };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) etat === 'jeu' ? pause() : valider(); return; }
    if (ev.key.toLowerCase() === 'm') { if (!ev.repeat) { S.basculer(); majSon(); } return; }
    if (DV.actif && etat === 'jeu') { const q = DV.TOUCHES[ev.code]; if (q) { ev.preventDefault(); if (!ev.repeat) DV.toucher(q, ev.timeStamp); } return; } // instant exact de l'appui
    const a = TOUCHES[ev.code];
    if (etat === 'carte') {
      if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); if (!ev.repeat) valider(Number(document.activeElement?.dataset.choix ?? -1)); }
      if (a) tenu[a] = true;
      return;
    }
    if (!a) return;
    ev.preventDefault();
    if (a === 'saut' && !ev.repeat) appui = true;
    if (a === 'bas' && !ev.repeat) bas = true;
    if (a === 'hou' && !ev.repeat) hou = true;
    tenu[a] = true;
  });
  addEventListener('keyup', (ev) => {
    const a = TOUCHES[ev.code]; if (!a) return;
    if (ev.code === 'Space') ev.preventDefault(); // sinon le bouton de la carte se déclenche aussi
    tenu[a] = false;
  });
  // Le navigateur n'autorise le son qu'après un premier geste : n'importe lequel convient
  for (const n of ['pointerdown', 'pointerup', 'keydown']) addEventListener(n, () => S.demarrer(), true);
  addEventListener('blur', () => { tenu.gauche = tenu.droite = tenu.saut = tenu.bas = false; pause(); });
  $('carte-ok').addEventListener('click', () => valider());
  $('btn-pause').addEventListener('click', pause);
  $('btn-son').addEventListener('click', () => { S.demarrer(); S.basculer(); majSon(); $('btn-son').blur(); });
  if (auDoigt) { $('tactile').hidden = false; document.body.classList.add('au-doigt'); }
  document.querySelectorAll('#tactile button').forEach((b) => {
    const a = b.dataset.t;
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (DV.actif) { b.classList.add('actif'); if (etat === 'jeu') DV.toucher({ gauche: 'g', droite: 'd', hou: 'h' }[a], ev.timeStamp); return; } tenu[a] = true; if (a === 'saut') appui = true; if (a === 'bas') bas = true; if (a === 'hou') hou = true; b.classList.add('actif'); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { tenu[a] = false; b.classList.remove('actif'); });
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
  });

  // ---------- Boucle ----------
  const DT = 1 / 120;
  function simuler() {
    if (N.poursuite) {
      if (e.perdu) { if ((vue.reprise -= DT) <= 0) { e = J.reprendre(e); JV.charger(); hud(); } } else J.avancer(e, { dir: (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0), haut: tenu.saut, bas: tenu.bas, hou }, DT, direPoursuite);
      appui = bas = hou = false; return;
    }
    M.avancer(e, { dir: (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0), saut: tenu.saut, appui, bas, basTenu: tenu.bas, hou }, DT, dire);
    appui = bas = hou = false;
    N.eclairs.forEach((_, i) => {
      const f = M.eclair(i, e.t);
      if (f.frappe && !vue.foudre[i] && !e.cloche && Math.abs(f.x - e.x) < L * 0.8) { S.jouer('tonnerre'); vue.eclat = calme ? 0 : 0.16; }
      vue.foudre[i] = f.frappe;
    });
    N.rafales.forEach((q, i) => {
      const r = M.rafale(i, e.t), v = vue.rafales[i] || {}, dedans = e.x > (q[0] - 4) * T && e.x < (q[1] + 2) * T && e.y < -q[2] * T + 60;
      if (dedans && r.alerte > 0 && !v.alerte) S.jouer('rafaleAlerte');
      if (dedans && r.souffle && !v.souffle) { S.jouer('rafale'); vue.secousse = Math.max(vue.secousse, 0.12); }
      vue.rafales[i] = { alerte: r.alerte > 0, souffle: r.souffle };
    });
  }
  function animer(dt) {
    temps += dt;
    if (N.poursuite) { if (e.fini) J.pendre(e, dt); JV.animer(dt, tenu.bas && !e.fini); return; }
    vue.penche = (vue.penche || 0) + (M.penche(e) - (vue.penche || 0)) * Math.min(1, 3 * dt);
    vue.trappes = M.trappes.map((s, i) => { const but = e.lanterne >= s.lanterne ? 1 : 0; return Math.min(but, (vue.trappes?.[i] ?? but) + dt * 3.2); });
    // Les girouettes tournent vers leur nouveau cap
    vue.caps = N.girouettes.map((_, i) => { const but = M.cap(i, e.girouettes), a = vue.caps?.[i] ?? but; return a + Math.atan2(Math.sin(but - a), Math.cos(but - a)) * Math.min(1, 7 * dt); });
    if (!e.fini) vue.part = false;
    vue.depart = vue.part ? (vue.depart || 0) + dt : 0;
    vue.ouvert += ((!e.auSol && (e.planeur || e.porte || e.vol || e.nage || e.battu < 0.35) ? 1 : 0) - vue.ouvert) * Math.min(1, 16 * dt);
    if (etat === 'jeu') vue.marche += Math.abs(e.vx) * dt * 0.075;
    if (e.nage && etat === 'jeu' && Math.random() < dt * (e.bond > 0 ? 40 : 3)) bulles(e.x, e.y - 24, 1);
    vue.ecrase *= Math.exp(-11 * dt);
    vue.champignon = Math.max(0, vue.champignon - dt); vue.secousse = Math.max(0, vue.secousse - dt);
    vue.cloche *= Math.exp(-0.9 * dt); vue.eclat = Math.max(0, vue.eclat - dt * 0.7);
    if (e.cloche || e.vaincu) vue.eclaircie = Math.min(1, vue.eclaircie + dt * 0.45);
    if ((e.cloche || N.compagne) && vue.mirette && etat !== 'carte') { // Mirette suit Plumo
      const m = vue.mirette, bx = e.x - (e.fini ? 1 : e.dir) * 62, by = e.y - (e.auSol ? 0 : 14), k = Math.min(1, 3.2 * dt);
      m.vx = (bx - m.x) * 3.2; m.x += (bx - m.x) * k; m.y += (by - m.y) * k; m.auSol = e.auSol && Math.abs(by - m.y) < 6; if (m.auSol) m.y = by; if (Math.abs(m.vx) > 12) m.dir = m.vx > 0 ? 1 : -1; else m.dir = e.dir;
    }
    vue.salut += ((regard || e.fini ? 0.75 + Math.sin(temps * 9) * 0.25 : 0) - vue.salut) * Math.min(1, 8 * dt);
    for (const q of vue.particules) { q.vie -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    vue.particules = vue.particules.filter((q) => q.vie > 0);
    if (e.fini) { // il se pose au bord et rejoint son maître du regard
      if (N.finEnNage) {
        const k = Math.min(1, 1.6 * dt); e.auSol = false; e.nage = true; e.vx = e.vy = 0;
        e.x += (N.finEnNage.x * T - e.x) * k; e.y += (-N.finEnNage.h * T + Math.sin(temps * 2) * 8 - e.y) * k;
      } else { e.auSol = true; e.vy = 0; }
    }
    const Hv = hautVue();
    const accueil = etat === 'carte' && !$('voile').hidden && $('voile').classList.contains('titre');
    const vise = regard || (e.fini ? (N.finBoss && !vue.part ? { x: N.cage.x - 1, h: N.boss.h, vue: N.boss.h + 2 } : N.maitres[N.maitres.length - 1]) : null);
    const bx = vise ? vise.x * T - L * 0.6 : e.x - L * (accueil ? (L > 800 ? 0.8 : 0.5) : 0.42) + e.vx * 0.32;
    if (e.phase === 3 && vue.lune) vue.lune.y += (e.y - 190 - vue.lune.y) * Math.min(1, 1.6 * dt), vue.lune.x += (156 * T - vue.lune.x) * Math.min(1, 1.2 * dt);
    if (e.phase === 4 && vue.lune) vue.lune.y -= 420 * dt;
    const by = (vise ? -(vise.vue ?? vise.h) * T - Hv * 0.46 : e.y - Hv * (N.baleine && e.phase === 0 && e.y < 0 && e.x > N.baleine.dos[0] * T && e.x < N.baleine.dos[1] * T ? 0.48 : e.auSol ? 0.64 : 0.56) + Math.max(0, e.vy) * 0.12);
    const k = vise ? 2.2 : 5, face = !vise && M.combat(e);
    // Pendant le combat, on cadre l'arène : Plumo et le Roi Corbeau à la fois
    const cx = face ? Math.max(e.x - L + 90, Math.min(e.x - 90, e.x * 0.6 + e.boss.x * 0.4 - L / 2)) : bx, cy = face ? Math.min(-N.boss.h * T - Hv * (N.boss.qui ? 0.76 : 0.8), e.y - Hv * 0.3) : by;
    cam.x += (cx - cam.x) * Math.min(1, k * dt); cam.y += (cy - cam.y) * Math.min(1, k * dt);
    // À l'accueil d'un écran large, on recule dans le mur de gauche : le texte s'y lit mieux que sur le décor
    cam.x = Math.max((accueil && L > 800 ? -18 : N.limites.x0 - 2.4) * T, Math.min(N.limites.x1 * T - L, cam.x));
  }
  // `discret` : un simple commentaire, qui s'efface devant le texte d'un panneau
  const message = (texte, duree, discret = false) => { vue.message = typo(texte); vue.messageFin = temps + duree; vue.discret = discret; };
  function panneau() {
    const b = e.boss, lutte = !!b && M.combat(e), soin = !!N.baleine && e.phase < 4;
    $('boss').hidden = !DV.actif && (!(lutte || soin) || etat !== 'jeu');
    if (soin && $('boss-pv').dataset.pv !== 'b' + e.phase) { $('boss-pv').dataset.pv = 'b' + e.phase; $('boss-pv').innerHTML = [0, 1, 2].map((i) => `<b class="${i < e.phase ? '' : 'vide'}">★</b>`).join(''); }
    if (lutte || soin) $('boss-nom').textContent = soin ? 'La baleine' : N.boss.nom || 'Roi Corbeau';
    if (lutte && $('boss-pv').childElementCount + '/' + $('boss-pv').dataset.pv !== b.total + '/' + b.pv) { $('boss-pv').dataset.pv = b.pv; $('boss-pv').innerHTML = Array.from({ length: b.total }, (_, i) => `<i class="${i < b.pv ? '' : 'vide'}"></i>`).join(''); }
    for (const [i, q] of (etat === 'jeu' && !DV.actif && N.repliques || []).entries()) if (!(vue.dites ||= [])[i] && Math.abs(q.x * T - e.x) < 70 && Math.abs(-q.h * T - e.y) < 90) { vue.dites[i] = true; message(q.texte, 5); }
    const s = etat === 'jeu' && !DV.actif && !EP.actif && N.panneaux.find((q) => Math.abs(q.x * T - e.x) < 95 && Math.abs(-q.h * T - e.y) < 150);
    const el = $('panneau'), msg = etat === 'jeu' && vue.message && temps < vue.messageFin && !(vue.discret && s);
    if (msg) { if (el.textContent !== vue.message) el.textContent = vue.message; }
    else if (s) {
      const texte = typo(auDoigt ? s.texte.replace('en piqué', 'avec Piqué').replace('Flèches ou Q / D', 'Les flèches').replace('Espace', 'Saut') : s.texte);
      if (el.textContent !== texte) el.textContent = texte;
    }
    el.hidden = !s && !msg;
  }
  function dessiner() {
    if (N.poursuite) { JV.rendre(c, toile, e, temps); return; }
    c.setTransform(echelle, 0, 0, echelle, 0, 0);
    const f = calme ? 0 : vue.secousse * 22;
    globalThis.DESSIN.rendre(c, L, hautVue(), { x: cam.x + (Math.random() - 0.5) * f, y: cam.y + (Math.random() - 0.5) * f }, e, vue, temps);
  }
  let avant = 0, reste = 0, lentes = 0, vues = 0;
  function surveiller(ms) {
    if (ms > 200 || etat !== 'jeu') { lentes = vues = 0; return; } // onglet en veille : ne rien conclure
    vues++; if (ms > 21) lentes++;
    if (vues < 90) return;
    if (lentes > 45 && qualite > 0.5) { qualite -= 0.17; taille(); }
    lentes = vues = 0;
  }
  function image(ms) {
    surveiller(ms - avant);
    const dt = Math.min(0.05, (ms - avant) / 1000); avant = ms;
    if (DV.actif || EP.actif) { // le duel tient sa propre mesure
      temps += dt; panneau();
      if (DV.actif) DV.image(ms, etat === 'jeu'); else { S.jouerMusique(true, false, false); EP.rendre(c, toile, dt, vue.part && etat !== 'carte'); }
      requestAnimationFrame(image); return;
    }
    if (etat === 'jeu') { reste += dt; while (reste >= DT && etat === 'jeu') { reste -= DT; simuler(); } S.jouerMusique(e.vol, !!N.poursuite || M.combat(e), N.ocean); }
    else reste = 0;
    if (etat === 'carte' && document.body.classList.contains('accueil')) S.jouerMusique(false, false, false, true);
    animer(dt); panneau(); majCoeurs(); dessiner();
    requestAnimationFrame(image);
  }
  majSon(); titre(); S.demarrer();
  requestAnimationFrame((ms) => { avant = ms; image(ms); });

  // Pour les essais dans la console : JEU.aller(x, h, leçon)
  globalThis.JEU = {
    get e() { return e; },
    niveau: (n) => { $('voile').hidden = true; $('hud').hidden = false; etat = 'jeu'; nouvelle(n - 1); },
    // Poursuite : JEU.instant(82) saute à la 82e seconde
    instant(q) { let i = N.poursuite.sections.findLastIndex((s) => s.t <= q); e = J.creer(i); while (e.t < q) { e.coeurs = 3; e.invincible = 1; J.avancer(e, { dir: 0, haut: e.y < 3.4 }, DT); } hud(); },
    aller(x, h, lecon = e.lecon) { Object.assign(e, { x: x * T, y: -h * T, vx: 0, vy: 0, lecon, invincible: 1, bulle: -1, corde: -1 }); majTactile(); cam.x = e.x - L * 0.42; cam.y = e.y - hautVue() * 0.62; },
  };
})();
