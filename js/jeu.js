// Boucle, commandes, caméra et interface.
(function () {
  const NIVEAUX = globalThis.NIVEAUX, M = globalThis.MOTEUR, T = M.T, S = globalThis.SON;
  const $ = (id) => document.getElementById(id);
  const toile = $('scene'), c = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H = 560; // hauteur visible, en pixels du monde
  let L = 960, echelle = 1, qualite = 1;

  let N, numero = 0, e, vue, cam, etat = 'titre', temps = 0, regard = null, carteDepuis = 0, suite = null, suites = [];
  const tenu = { gauche: false, droite: false, saut: false };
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
    numero = n; N = M.charger(NIVEAUX[n]); globalThis.DESSIN.charger();
    e = M.creer();
    vue = { ouvert: 0, marche: 0, ecrase: 0, champignon: 0, salut: 0, secousse: 0, particules: [], cloche: 0, eclaircie: 0, eclat: 0, foudre: [], mirette: N.mirette && { x: N.mirette.x * T, y: -N.mirette.h * T, vx: 0, dir: -1, auSol: true } };
    document.title = N.nom;
    regard = null;
    cam = { x: e.x - L * 0.42, y: e.y - hautVue() * 0.62 };
    hud(); majTactile();
  }

  // ---------- Interface ----------
  function hud() {
    $('coeurs').innerHTML = Array.from({ length: M.P.coeurs }, (_, i) => `<i class="${i < e.coeurs ? '' : 'vide'}"></i>`).join('');
    $('nb-lucioles').textContent = `${e.nbLucioles} / ${N.lucioles.length}`;
    $('nb-plumes').textContent = `${e.plumes.filter(Boolean).length} / ${N.plumes.length}`;
  }
  const majSon = () => { $('btn-son').textContent = S.coupe ? 'Son coupé' : 'Son activé'; };
  // Espaces insécables de la ponctuation française
  const typo = (s) => s.replace(/« /g, '«\u00a0').replace(/ ([»?!:])/g, '\u00a0$1').replace('{bas}', auDoigt ? 'Piqué' : 'la flèche du bas (ou S)').replace('{hou}', auDoigt ? 'Hou' : 'E');
  const auDoigt = matchMedia('(pointer: coarse)').matches;
  function carte({ titre, html, bouton, classe = '', puis, choix = [] }) {
    etat = 'carte'; suite = puis; suites = choix.map((q) => q[1]);
    $('carte-autres').replaceChildren(...choix.map(([texte], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.choix = i; b.textContent = typo(texte); b.addEventListener('click', () => valider(i)); return b;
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
  const regarder = ([p, ...r], qui) => { carte({ ...p, puis: r.length ? () => regarder(r, qui) : undefined }); regard = qui; };

  function titre() {
    nouvelle(0); $('hud').hidden = true;
    carte({
      classe: 'titre', titre: 'Le Premier Envol',
      html: `<p>Plumo est un jeune hibou qui ne sait pas voler. Cette nuit, le vent a emporté son professeur, Maître Grand‑Duc, et semé les pages de son carnet dans la forêt.</p>
        <p class="touches">${auDoigt ? 'Les flèches pour marcher, Saut pour sauter.' : 'Flèches ou Q / D pour marcher, Espace pour sauter.<br>Échap pour la pause, M pour le son.'}</p>`,
      bouton: 'Partir à sa recherche', puis: () => { $('hud').hidden = false; },
      choix: ['Niveau 2 : le clocher', 'Niveau 3 : les grottes', 'Niveau 4 : le boss'].map((q, i) => [q, () => { $('hud').hidden = false; commencer(i + 1); }]).concat(globalThis.INSTALLATION.mode ? [['Installer l’application', installer]] : []),
    });
  }
  function installer() {
    if (globalThis.INSTALLATION.mode === 'direct') { globalThis.INSTALLATION.lancer(); titre(); return; }
    carte({ titre: 'Installer Plumo', html: '<p>Touche le bouton Partager de Safari, puis « Sur l’écran d’accueil ».</p>', bouton: 'Compris', puis: titre });
  }
  // L'installation devient possible (ou est faite) : on met à jour l'accueil s'il est affiché
  addEventListener('installation-change', () => { if (etat === 'carte' && $('voile').className === 'titre') titre(); });
  function commencer(n) {
    nouvelle(n);
    if (N.textes.debut) dialogue(N.textes.debut);
  }
  function pause() {
    if (etat !== 'jeu') return;
    carte({ titre: 'Pause', html: '<p>Plumo se lisse les plumes.</p>', bouton: 'Reprendre', choix: [['Recommencer le niveau', () => commencer(numero)], ['Menu', titre]] });
  }
  // Le bouton Piqué n'apparaît qu'une fois la leçon apprise
  const majTactile = () => { document.querySelector('[data-t=bas]').hidden = e.lecon < 4; document.querySelector('[data-t=hou]').hidden = e.lecon < 5; };
  const duree = (s) => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;

  // ---------- Événements du moteur ----------
  function eclat(x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (o.v || 120) * (0.3 + Math.random() * 0.7), d = (o.duree || 0.6) * (0.6 + Math.random() * 0.4);
      vue.particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.haut || 0), g: o.g ?? 200, vie: d, duree: d, r: (o.r || 4) * (0.6 + Math.random() * 0.6), couleur: o.couleur, lumiere: o.lumiere, plume: o.plume });
    }
  }
  function dire(nom, d = {}) {
    S.jouer(nom);
    switch (nom) {
      case 'saut': vue.ecrase = -0.2; break;
      case 'battement': vue.ecrase = -0.15; eclat(e.x, e.y - 10, 4, { couleur: '#f0dcb4', plume: true, r: 5, v: 90, g: 120 }); break;
      case 'pose': vue.ecrase = Math.min(0.28, d.force / 2200); eclat(e.x, e.y, 4, { couleur: '#cfd8c0', r: 3.5, v: 60, g: -10, duree: 0.4 }); break;
      case 'luciole': eclat(d.x, d.y, 4, { lumiere: true, r: 4, v: 70, g: 0, duree: 0.45 }); hud(); break;
      case 'plume': eclat(d.x, d.y, 16, { lumiere: true, r: 6, v: 170, g: 60, duree: 0.9 }); hud(); break;
      case 'lanterne': eclat(d.x, d.y, 12, { lumiere: true, r: 5, v: 110, g: -40, duree: 0.8 }); hud(); break;
      case 'ecrase': eclat(d.x, d.y - 10, 9, { couleur: d.type === 'scarabee' ? '#3aa5a0' : '#544a63', r: 4.5, v: 170 }); break;
      case 'champignon': vue.champignon = 0.5; vue.ecrase = -0.3; break;
      case 'casse': { const b = M.fragiles[d.i]; eclat(b.x + b.w / 2, b.y + 8, 9, { couleur: '#a3917a', r: 4, v: 120, g: 500 }); break; }
      case 'blesse': vue.secousse = 0.3; eclat(e.x, e.y - 20, 8, { couleur: '#8f6440', plume: true, r: 6, v: 150, g: 100, duree: 0.9 }); hud(); break;
      case 'chute': vue.secousse = 0.2; hud(); break;
      case 'evanoui': hud(); break;
      case 'lecon': eclat(d.x, d.y, 18, { lumiere: true, r: 6, v: 180, g: 0, duree: 1 }); carte(N.textes.lecons[d.lecon]); majTactile(); break;
      case 'pique': vue.ecrase = -0.3; break;
      case 'impact': vue.secousse = 0.12; vue.ecrase = 0.35; eclat(e.x, e.y, 9, { couleur: '#cfc3a8', r: 5, v: 150, g: 200, duree: 0.45 }); break;
      case 'perce': { const b = M.pourris[d.i]; vue.secousse = 0.25; eclat(b.x + b.w / 2, b.y + 8, 20, { couleur: '#a08a68', r: 6, v: 230, g: 700, duree: 0.9 }); break; }
      case 'ding': vue.cloche = Math.max(vue.cloche, 0.25); vue.ecrase = 0.2; break;
      case 'mirette': regarder(N.textes.mirette, N.mirette); break;
      case 'hou': vue.ecrase = 0.18; break;
      case 'brise': eclat(d.x, d.y - 6, 10, { couleur: '#c2ecf6', r: 5, v: 190, g: 600, duree: 0.6 }); break;
      case 'boss': regarder(N.textes.boss, { x: 128, h: N.boss.h }); break;
      case 'ombre': message(N.textes.ombre, 5); break;
      case 'bouclier': message('Son ombre te repousse. Hulule d’abord ({hou}) !', 3); break;
      case 'dissipe': eclat(d.x, d.y, 22, { couleur: '#3a2f55', r: 9, v: 260, g: 0, duree: 0.8 }); break;
      case 'frein': vue.secousse = 0.15; eclat(d.x, d.y - 20, 8, { couleur: '#2a3245', plume: true, r: 6, v: 160 }); break;
      case 'choc': vue.secousse = 0.4; eclat(d.x, d.y - 40, 16, { couleur: '#8b8478', r: 6, v: 240, g: 500, duree: 0.8 }); if (!e.boss.ombre) message(auDoigt ? 'Il est assommé : Piqué !' : 'Il est assommé : saute et pique !', 2.5); break;
      case 'bossTouche': vue.secousse = 0.35; eclat(d.x, d.y, 26, { couleur: '#2a3245', plume: true, r: 8, v: 300, g: 160, duree: 1.2 }); vue.message = null; break;
      case 'vaincu': vue.secousse = 0.5; vue.message = null; eclat(d.x, d.y, 40, { lumiere: true, r: 8, v: 360, g: 0, duree: 1.6 }); setTimeout(() => etat === 'jeu' && regarder(N.textes.vaincu, { x: e.boss.x / T, h: N.boss.h }), 1100); break;
      case 'cloche': vue.cloche = 1; vue.secousse = 0.5; eclat(N.cloche.x * T, -N.cloche.h * T + 60, 30, { lumiere: true, r: 8, v: 320, g: 0, duree: 1.4 }); setTimeout(() => etat === 'jeu' && regarder(N.textes.cloche, N.cloche), 900); break;
      case 'rencontre': regarder(N.textes.rencontre, N.maitres[0]); break;
      case 'fin': fin(); break;
    }
  }
  function fin() {
    etat = 'fin'; e.vx = 0; e.dir = 1;
    const dernier = numero === NIVEAUX.length - 1;
    const pl = e.plumes.filter(Boolean).length;
    setTimeout(() => dialogue([
      ...N.textes.fin,
      { titre: N.textes.bilan, html: `<p>${N.textes.morale}</p>
        <dl><dt>Lucioles</dt><dd>${e.nbLucioles} / ${N.lucioles.length}</dd><dt>Plumes dorées</dt><dd>${pl} / ${N.plumes.length}</dd><dt>Chutes</dt><dd>${e.chutes}</dd><dt>Temps</dt><dd>${duree(e.chrono)}</dd></dl>
        ${pl < N.plumes.length ? '<p class="touches">Des plumes dorées t’attendent encore, souvent en revenant sur tes pas.</p>' : ''}`, bouton: dernier ? 'Retour au menu' : 'Niveau suivant', choix: [['Rejouer', () => commencer(numero)]] },
    ], () => (dernier ? titre() : commencer(numero + 1))), 1600);
  }

  // ---------- Commandes ----------
  const TOUCHES = { ArrowLeft: 'gauche', KeyA: 'gauche', ArrowRight: 'droite', KeyD: 'droite', Space: 'saut', ArrowUp: 'saut', KeyW: 'saut', ArrowDown: 'bas', KeyS: 'bas', KeyE: 'hou' };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) etat === 'jeu' ? pause() : valider(); return; }
    if (ev.key.toLowerCase() === 'm') { if (!ev.repeat) { S.basculer(); majSon(); } return; }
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
  addEventListener('blur', () => { tenu.gauche = tenu.droite = tenu.saut = false; pause(); });
  $('carte-ok').addEventListener('click', () => valider());
  $('btn-pause').addEventListener('click', pause);
  $('btn-son').addEventListener('click', () => { S.demarrer(); S.basculer(); majSon(); $('btn-son').blur(); });
  if (auDoigt) { $('tactile').hidden = false; document.body.classList.add('au-doigt'); }
  document.querySelectorAll('#tactile button').forEach((b) => {
    const a = b.dataset.t;
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); tenu[a] = true; if (a === 'saut') appui = true; if (a === 'bas') bas = true; if (a === 'hou') hou = true; b.classList.add('actif'); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { tenu[a] = false; b.classList.remove('actif'); });
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
  });

  // ---------- Boucle ----------
  const DT = 1 / 120;
  function simuler() {
    M.avancer(e, { dir: (tenu.droite ? 1 : 0) - (tenu.gauche ? 1 : 0), saut: tenu.saut, appui, bas, hou }, DT, dire);
    appui = bas = hou = false;
    N.eclairs.forEach((_, i) => {
      const f = M.eclair(i, e.t);
      if (f.frappe && !vue.foudre[i] && !e.cloche && Math.abs(f.x - e.x) < L * 0.8) { S.jouer('tonnerre'); vue.eclat = calme ? 0 : 0.16; }
      vue.foudre[i] = f.frappe;
    });
  }
  function animer(dt) {
    temps += dt;
    vue.ouvert += ((!e.auSol && (e.planeur || e.vol || e.battu < 0.35) ? 1 : 0) - vue.ouvert) * Math.min(1, 16 * dt);
    if (etat === 'jeu') vue.marche += Math.abs(e.vx) * dt * 0.075;
    vue.ecrase *= Math.exp(-11 * dt);
    vue.champignon = Math.max(0, vue.champignon - dt); vue.secousse = Math.max(0, vue.secousse - dt);
    vue.cloche *= Math.exp(-0.9 * dt); vue.eclat = Math.max(0, vue.eclat - dt * 0.7);
    if (e.cloche || e.vaincu) vue.eclaircie = Math.min(1, vue.eclaircie + dt * 0.45);
    if (e.cloche && vue.mirette && etat !== 'carte') { // Mirette suit Plumo
      const m = vue.mirette, bx = e.x - (e.fini ? 1 : e.dir) * 62, by = e.y - (e.auSol ? 0 : 14), k = Math.min(1, 3.2 * dt);
      m.vx = (bx - m.x) * 3.2; m.x += (bx - m.x) * k; m.y += (by - m.y) * k; m.auSol = e.auSol && Math.abs(by - m.y) < 6; if (m.auSol) m.y = by; if (Math.abs(m.vx) > 12) m.dir = m.vx > 0 ? 1 : -1; else m.dir = e.dir;
    }
    vue.salut += ((regard || e.fini ? 0.75 + Math.sin(temps * 9) * 0.25 : 0) - vue.salut) * Math.min(1, 8 * dt);
    for (const q of vue.particules) { q.vie -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    vue.particules = vue.particules.filter((q) => q.vie > 0);
    if (e.fini) { // il se pose au bord et rejoint son maître du regard
      e.auSol = true; e.vy = 0;
    }
    const Hv = hautVue();
    const vise = regard || (e.fini ? N.maitres[N.maitres.length - 1] : null);
    const bx = vise ? vise.x * T - L * 0.6 : e.x - L * (etat === 'carte' && !$('voile').hidden && $('voile').className === 'titre' ? (L > 800 ? 0.72 : 0.5) : 0.42) + e.vx * 0.32;
    const by = (vise ? -vise.h * T - Hv * 0.46 : e.y - Hv * (e.auSol ? 0.64 : 0.56) + Math.max(0, e.vy) * 0.12);
    const k = vise ? 2.2 : 5, face = !vise && M.combat(e);
    // Pendant le combat, on cadre l'arène : Plumo et le Roi Corbeau à la fois
    const cx = face ? Math.max(e.x - L + 90, Math.min(e.x - 90, e.x * 0.6 + e.boss.x * 0.4 - L / 2)) : bx, cy = face ? Math.min(-N.boss.h * T - Hv * 0.8, e.y - Hv * 0.3) : by;
    cam.x += (cx - cam.x) * Math.min(1, k * dt); cam.y += (cy - cam.y) * Math.min(1, k * dt);
    cam.x = Math.max((N.limites.x0 - 2.4) * T, Math.min(N.limites.x1 * T - L, cam.x));
  }
  const message = (texte, duree) => { vue.message = typo(texte); vue.messageFin = temps + duree; };
  function panneau() {
    const b = e.boss, lutte = !!b && M.combat(e);
    $('boss').hidden = !lutte || etat !== 'jeu';
    if (lutte && $('boss-pv').childElementCount + '/' + $('boss-pv').dataset.pv !== '3/' + b.pv) { $('boss-pv').dataset.pv = b.pv; $('boss-pv').innerHTML = [0, 1, 2].map((i) => `<i class="${i < b.pv ? '' : 'vide'}"></i>`).join(''); }
    const s = etat === 'jeu' && N.panneaux.find((q) => Math.abs(q.x * T - e.x) < 95 && Math.abs(-q.h * T - e.y) < 150);
    const el = $('panneau'), msg = etat === 'jeu' && vue.message && temps < vue.messageFin;
    if (msg) { if (el.textContent !== vue.message) el.textContent = vue.message; }
    else if (s) {
      const texte = typo(auDoigt ? s.texte.replace('en piqué', 'avec Piqué').replace('Flèches ou Q / D', 'Les flèches').replace('Espace', 'Saut') : s.texte);
      if (el.textContent !== texte) el.textContent = texte;
    }
    el.hidden = !s && !msg;
  }
  function dessiner() {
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
    if (etat === 'jeu') { reste += dt; while (reste >= DT && etat === 'jeu') { reste -= DT; simuler(); } S.jouerMusique(e.vol, M.combat(e)); }
    else reste = 0;
    animer(dt); panneau(); dessiner();
    requestAnimationFrame(image);
  }
  majSon(); titre();
  requestAnimationFrame((ms) => { avant = ms; image(ms); });

  // Pour les essais dans la console : JEU.aller(x, h, leçon)
  globalThis.JEU = {
    get e() { return e; },
    niveau: (n) => { $('voile').hidden = true; $('hud').hidden = false; etat = 'jeu'; nouvelle(n - 1); },
    aller(x, h, lecon = e.lecon) { Object.assign(e, { x: x * T, y: -h * T, vx: 0, vy: 0, lecon, invincible: 1 }); majTactile(); cam.x = e.x - L * 0.42; cam.y = e.y - hautVue() * 0.62; },
  };
})();
