// Affichage et commandes du duel musical (prototype du Vol 3). Page : essai-duel.html
(function () {
  const D = globalThis.DUEL, S = globalThis.SON, Z = globalThis.DUEL_SON, { hibou, lueur, ovale, etoile, MIRETTE } = globalThis.DESSIN.outils;
  const $ = (id) => document.getElementById(id), toile = $('scene'), c = toile.getContext('2d'), TAU = Math.PI * 2;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auDoigt = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  const hasard = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const TEINTES = { h: '#ffc94d', g: '#6fc3ff', d: '#ff8f73', M: '#d8c6b4' };
  let L, H, ech, etat = 'carte', e = D.creer(), t = 0, suite = null, frappes = [], eclats = [], message = 0;
  // Temps écoulé depuis chaque geste, pour les animations
  let vue; const neuve = () => { vue = { pas: 9, geste: 'h', hou: 9, houSens: 0, mirette: 9, faux: 9, trebuche: 9, avis: 9, texte: '', teinte: '#fff', nez: false, notes: {}, decompte: true }; }; neuve();

  function taille() { const d = Math.min(devicePixelRatio || 1, 2); L = innerWidth; H = innerHeight; toile.width = L * d; toile.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); ech = Math.min(L / 560, H / 620); }
  addEventListener('resize', taille); taille();

  // ---------- Cartes ----------
  function carte(o) {
    etat = 'carte'; $('voile').className = o.classe || ''; $('voile').hidden = false; $('panneau').hidden = true;
    $('carte-titre').textContent = o.titre; $('carte-texte').innerHTML = o.html; $('carte-ok').textContent = o.bouton; suite = o.puis;
    $('carte-autres').replaceChildren(...(o.choix || []).map(([nom, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = nom; b.onclick = () => { S.demarrer(); fermer(); f(); }; return b; }));
    $('carte-ok').focus({ preventScroll: true });
  }
  const fermer = () => { $('voile').hidden = true; etat = 'jeu'; frappes = []; };
  const valider = () => { if (etat !== 'carte') return; S.demarrer(); const f = suite; fermer(); f && f(); };
  $('carte-ok').onclick = valider;
  function partir(i) { e = D.creer(i, e.retard); Z.recaler(); neuve(); etat = 'jeu'; majHud(); }
  const choix = () => D.PHASES.map((p, i) => [`Phase ${i + 1} : ${p.nom}`, () => presenter(i)]);
  const pause = () => etat === 'jeu' && carte({ titre: 'Pause', html: '<p>Nelson en profite pour s’éclaircir la voix.</p>', bouton: 'Reprendre la phrase', puis: reprendre, choix: choix() });
  function reprendre() { e.t = -2 * D.noire(e) - 0.3; Z.recaler(); e.jugees = {}; e.fausses = 0; vue.notes = {}; vue.decompte = true; } // une mesure de décompte
  const touches = auDoigt ? 'Hou, ◀ et ▶' : '← &nbsp;→ et E (ou Espace)';
  const TEXTES = [
    { titre: 'Le pas de bois', html: `<p>« Personne ne quitte mon bateau sans me battre en musique ! »</p><p>Écoute la jambe de bois, puis <b>rends-lui le même rythme</b> avec ${auDoigt ? 'Hou' : 'E ou Espace'}, quand la lumière passe sur chaque note.</p>`, bouton: 'Écouter' },
    { titre: 'Le roulis', html: `<p>« Pas mal, l’oisillon. Et si ça tangue ? »</p><p>Il y a maintenant trois notes : ${touches}. La forme et la couleur disent laquelle.</p>`, bouton: 'Tenir bon' },
    { titre: 'À deux voix', html: '<p>« Laisse-moi chanter avec toi ! » dit Mirette.</p><p>Les notes claires sont les siennes : <b>laisse-les-lui</b>, et chante les tiennes. Les phrases sont plus longues : Nelson commence à manquer d’air.</p>', bouton: 'Chanter' },
  ];
  function presenter(i) { e = D.creer(i, e.retard); neuve(); majHud(); carte({ classe: 'haut', ...TEXTES[i], puis: () => partir(i) }); }
  function dire(texte) { $('panneau').textContent = texte; $('panneau').hidden = false; message = 2; }
  let vu = '';
  function majHud() {
    const n = D.PHASES[e.phase].phrases.length, reste = e.fini ? 0 : n - e.phrase, k = `${e.coeurs}|${reste}|${n}`; if (k === vu) return; vu = k;
    $('coeurs').innerHTML = [0, 1, 2].map((i) => `<i class="${i < e.coeurs ? '' : 'vide'}"></i>`).join('');
    $('boss-pv').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < reste ? '' : 'vide'}"></i>`).join('');
  }
  const majSon = () => { $('btn-son').textContent = S.coupe ? 'Son coupé' : 'Son'; };
  $('btn-son').onclick = () => { S.demarrer(); S.basculer(); majSon(); }; $('btn-pause').onclick = pause; majSon();
  $('hud').hidden = false; $('boss').hidden = false; $('tactile').hidden = !auDoigt; document.body.classList.toggle('au-doigt', auDoigt);

  // ---------- Commandes : l'instant exact de l'appui est gardé, il est jugé à l'image suivante ----------
  const TOUCHES = { ArrowLeft: 'g', KeyA: 'g', ArrowRight: 'd', KeyD: 'd', KeyE: 'h', Space: 'h', ArrowUp: 'h', KeyW: 'h' };
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) etat === 'jeu' ? pause() : valider(); return; }
    if (ev.key.toLowerCase() === 'm') { if (!ev.repeat) { S.basculer(); majSon(); } return; }
    if (etat === 'carte') { if (['Space', 'Enter'].includes(ev.code) && [$('carte-ok'), document.body].includes(document.activeElement)) { ev.preventDefault(); if (!ev.repeat) valider(); } return; }
    const a = TOUCHES[ev.code]; if (!a) return;
    ev.preventDefault(); if (!ev.repeat) frappes.push({ a, ms: ev.timeStamp });
  });
  document.querySelectorAll('#tactile button').forEach((b) => {
    const a = { gauche: 'g', droite: 'd', hou: 'h' }[b.dataset.t];
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (etat === 'jeu') frappes.push({ a, ms: ev.timeStamp }); b.classList.add('actif'); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => b.classList.remove('actif'));
    b.addEventListener('contextmenu', (ev) => ev.preventDefault());
  });
  addEventListener('blur', pause); document.addEventListener('visibilitychange', () => document.hidden && pause());

  // ---------- Événements ----------
  const avis = (texte, teinte) => { vue.texte = texte; vue.teinte = teinte; vue.avis = 0; };
  function evenement(nom, d) {
    if (nom === 'temps') { vue.battue = 0; if (vue.decompte && d.b < D.SOUFFLE) avis(String(D.SOUFFLE - d.b), '#ffb9a6'); if (d.b === D.SOUFFLE) vue.decompte = false; const r = Math.round(-d.rang); if (r === 1 || r === 2) avis(String(r), '#ffc94d'); }
    if (nom === 'appel') { if (d.i === 0) vue.notes = {}; vue.notes[d.i] = t; if (d.touche === 'M') { vue.mirette = 0; } else { vue.pas = 0; vue.geste = d.touche; } }
    if (nom === 'mirette') vue.mirette = 0;
    if (nom === 'touche') { Z.plumo(d.m); avis(d.note === 'parfait' ? 'Parfait !' : 'Juste', d.note === 'parfait' ? '#fff3b0' : '#c9f6ff'); const q = place(d.i); for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 130; eclats.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.5, teinte: TEINTES[d.touche] }); } }
    if (nom === 'rate') avis('Manqué', '#ff9d8a');
    if (nom === 'fausse') { vue.faux = 0; Z.etouffe(); }
    if (nom === 'reussi') { vue.trebuche = 0; vue.notes = {}; Z.boucler(d.longueur); Z.reussi(D.noire(e)); if (!e.fini) avis('Nelson trébuche !', '#ffe58a'); }
    if (nom === 'manque') { vue.notes = {}; Z.boucler(d.longueur); Z.manque(D.noire(e)); if (e.coeurs > 0) dire('Presque ! Écoute bien, la même phrase revient.'); }
    if (nom === 'phase') { setTimeout(() => presenter(d + 1), 1300); }
    if (nom === 'perdu') setTimeout(() => carte({ titre: 'Nelson a gagné cette manche', html: '<p>« Ha ! Reviens quand tu auras de l’oreille ! »</p>', bouton: 'Reprendre cette phase', puis: () => partir(e.phase), choix: choix() }), 900);
    if (nom === 'victoire') {
      setTimeout(() => { vue.nez = true; vue.pas = 0; Z.finale(); for (const [i, q] of ['g', 'h', 'd', 'h', 'g', 'd', 'h'].entries()) setTimeout(() => { vue.pas = vue.hou = vue.mirette = 0; vue.houSens = 0; vue.geste = q; }, i * 270); }, 1300);
      setTimeout(() => carte({ classe: 'haut', titre: 'Mon nez !', html: '<p>Plumo lui tend le nez que le perroquet avait caché. Nelson l’enfile, se racle la gorge… et chante juste, pour la première fois.</p><p>« Moussaillons, demi-tour ! On ramène ces deux-là chez eux. »</p>', bouton: 'Recommencer', puis: () => presenter(0), choix: choix() }), 4300);
    }
  }

  // ---------- La portée : une corde où Nelson accroche ses notes ----------
  const corde = () => { const l = Math.min(L - 36, 760), bas = H < 480 ? 92 : 178; return { x: (L - l) / 2, l, y: bas, rangs: L < 620 && D.phrase(e).length > 8 ? 2 : 1 }; }; // écran étroit : les longues phrases vont à la ligne
  // Chaque ligne commence par un élan de quatre demi-temps sans note : la lumière y entre avant la première
  const MARGE = 4, RANG = 70, parRang = () => D.phrase(e).length / corde().rangs;
  const pointe = (rang, pas) => { const q = corde(), v = borne((pas + MARGE + 0.3) / (parRang() + MARGE), 0, 1); return { x: q.x + q.l * v, y: q.y + rang * RANG + Math.sin(v * Math.PI) * 12 }; };
  const place = (i) => { const p = parRang(), rang = Math.floor(i / p); return pointe(rang, i - rang * p); };
  function signe(touche, x, y, r) {
    c.beginPath();
    if (touche === 'h' || touche === 'M') { c.arc(x, y, r * 0.42, 0, TAU); c.fill(); return; }
    const s = touche === 'g' ? -1 : 1; c.moveTo(x + s * r * 0.55, y); c.lineTo(x - s * r * 0.35, y - r * 0.52); c.lineTo(x - s * r * 0.35, y + r * 0.52); c.closePath(); c.fill();
  }
  function portee() {
    const q = corde(), n = D.phrase(e).length, par = parRang(), r = Math.min(23, q.l / (par + MARGE) * 0.45), bas = (q.rangs - 1) * RANG, N = D.noire(e), R = D.debutReponse(e), repond = e.t >= R - D.ELAN * N;
    c.fillStyle = 'rgba(11,20,38,.62)'; c.beginPath(); c.roundRect(q.x - 10, q.y - 38, q.l + 20, 84 + bas, 14); c.fill();
    if (repond) { c.strokeStyle = '#ffc94d'; c.lineWidth = 3; c.stroke(); }
    c.strokeStyle = '#c9a56a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let y = q.y; y <= q.y + bas; y += RANG) { c.moveTo(q.x, y); c.quadraticCurveTo(q.x + q.l / 2, y + 24, q.x + q.l, y); } c.stroke();
    c.fillStyle = '#c9a56a'; for (let g = 0; g < q.rangs; g++) for (let i = -MARGE; i < par; i += 2) { const m = pointe(g, i); if (i < 0) { c.globalAlpha = 0.5; ovale(c, m.x, m.y, 4, 4); } else { c.globalAlpha = i ? 0.45 : 0.9; c.fillRect(m.x - 1, m.y - 9, 2, 18); } } c.globalAlpha = 1;
    for (const { touche, i } of D.notes(e)) {
      if (vue.notes[i] === undefined) continue;
      const p = place(i), j = e.jugees[i], bon = j === 'juste' || j === 'parfait' || j === 'mirette', nee = borne((t - vue.notes[i]) / 0.14, 0, 1), dt = D.tNote(e, i) + e.retard - e.t;
      const rr = r * (0.6 + 0.4 * nee) * (touche === 'M' ? 0.78 : 1);
      if (!j && touche !== 'M' && repond && dt > 0 && dt < 0.8) { c.strokeStyle = TEINTES[touche]; c.lineWidth = 3; c.globalAlpha = 1 - dt / 0.8; c.beginPath(); c.arc(p.x, p.y, rr + dt * 42, 0, TAU); c.stroke(); c.globalAlpha = 1; } // un anneau se referme : c'est l'instant de chanter
      if (bon) lueur(c, p.x, p.y, rr * 2.3, 0.9);
      c.globalAlpha = j === 'rate' ? 0.3 : 1; c.fillStyle = bon ? '#fffbe0' : TEINTES[touche]; ovale(c, p.x, p.y, rr, rr); c.fillStyle = bon ? '#c98a1e' : '#1b2347'; signe(touche, p.x, p.y, rr); c.globalAlpha = 1;
    }
    // la lumière : à Nelson pendant l'appel, à Plumo ensuite
    if (!e.fini) {
      const pas = ((repond ? e.t - e.retard - R : e.t - D.debutAppel(e)) / N) * 2;
      for (let g = 0; g < q.rangs; g++) { // la ligne suivante s'allume avant que la première soit finie
        const l = pas - g * par; if (l < -MARGE || l > par - 0.4) continue;
        const { x, y } = pointe(g, l); c.globalAlpha = l < 0 ? 0.55 : 1; c.strokeStyle = repond ? '#fff3b0' : '#ff8f73'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 33); c.lineTo(x, y + 33); c.stroke(); lueur(c, x, y - 33, 20, repond ? 1 : 0.5); c.globalAlpha = 1;
      }
    }
    c.font = '600 17px Georgia, serif'; c.textAlign = 'left'; c.fillStyle = repond ? '#ffc94d' : '#ffb9a6'; c.fillText(vue.decompte ? 'Prêt ?' : repond ? 'À toi !' : 'Nelson joue…', q.x, H < 480 ? q.y + 66 : q.y - 46);
    if (vue.avis < 0.7) { c.textAlign = 'center'; c.globalAlpha = 1 - vue.avis / 0.7; c.fillStyle = vue.teinte; c.font = '600 26px Georgia, serif'; c.fillText(vue.texte, L / 2, q.y + bas + 80 - vue.avis * 14); c.globalAlpha = 1; }
  }

  // ---------- La scène ----------
  function nelson(x, y) { // une jambe de bois, et pas de nez
    const pas = vue.pas < 0.22 ? Math.sin((vue.pas / 0.22) * Math.PI) : 0, tombe = vue.trebuche < 0.9 ? Math.sin((vue.trebuche / 0.9) * Math.PI) : 0, sens = vue.geste === 'g' ? -1 : vue.geste === 'd' ? 1 : 0;
    c.save(); c.translate(x, y); c.rotate(tombe * 0.3 + pas * sens * 0.1); c.lineCap = 'round';
    c.fillStyle = '#23212e'; c.fillRect(8, -44, 17, 36); c.beginPath(); c.roundRect(-2, -12, 29, 12, 5); c.fill(); // botte
    c.save(); c.translate(-16, -46); c.rotate(pas * 0.35); c.translate(0, -pas * 9); c.fillStyle = '#c48a52'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(5, 46); c.lineTo(-5, 46); c.fill(); c.fillStyle = '#4a4653'; c.fillRect(-10, -4, 20, 8); c.restore(); // jambe de bois
    c.fillStyle = '#8f2f38'; c.beginPath(); c.moveTo(-32, -118); c.quadraticCurveTo(0, -130, 32, -118); c.lineTo(40, -36); c.quadraticCurveTo(0, -26, -40, -36); c.fill();
    c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(-10, -120); c.lineTo(10, -120); c.lineTo(6, -52); c.lineTo(-6, -52); c.fill(); c.fillStyle = '#2a1c1a'; c.fillRect(-38, -62, 76, 10); c.fillStyle = '#f0b93a'; c.fillRect(-8, -65, 16, 16); for (const b of [-104, -88, -74]) { ovale(c, -17, b, 3, 3); ovale(c, 17, b, 3, 3); }
    c.strokeStyle = '#8f2f38'; c.lineWidth = 15; for (const s of [-1, 1]) { const leve = pas * (sens === 0 || sens === s ? 1 : 0.1); c.beginPath(); c.moveTo(s * 30, -108); c.quadraticCurveTo(s * 54, -96, s * (52 + 6 * leve), -76 - 58 * leve); c.stroke(); c.fillStyle = '#e9b48f'; ovale(c, s * (52 + 6 * leve), -72 - 64 * leve, 8, 8); }
    c.translate(0, -pas * 3); c.fillStyle = '#4c3227'; ovale(c, 0, -130, 27, 24); c.fillStyle = '#e9b48f'; ovale(c, 0, -146, 27, 25); c.fillStyle = '#4c3227'; c.beginPath(); c.moveTo(-27, -142); c.quadraticCurveTo(0, -128, 27, -142); c.quadraticCurveTo(24, -108, 0, -104); c.quadraticCurveTo(-24, -108, -27, -142); c.fill();
    c.fillStyle = '#6d1f28'; ovale(c, 0, -125, 9 + pas * 2, 3 + pas * 8 + tombe * 6);
    for (const s of [-1, 1]) { c.fillStyle = '#fff'; ovale(c, s * 10, -151, 6.5, 7.5); c.fillStyle = '#1d1a1a'; ovale(c, s * 10 - 1.5, -150 + tombe * 3, 3, 3.6); }
    if (vue.nez) { c.fillStyle = '#dc8f6e'; ovale(c, 0, -141, 7, 9); lueur(c, 0, -141, 26, 0.4 + 0.2 * Math.sin(t * 6)); } else { c.strokeStyle = '#c98f6c'; c.lineWidth = 3; c.beginPath(); c.moveTo(-5, -145); c.lineTo(5, -139); c.moveTo(5, -145); c.lineTo(-5, -139); c.stroke(); } // un sparadrap en croix à la place du nez
    c.fillStyle = '#23212e'; c.beginPath(); c.moveTo(-48, -160); c.quadraticCurveTo(0, -214, 48, -160); c.quadraticCurveTo(0, -176, -48, -160); c.fill(); c.strokeStyle = '#f0b93a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-46, -161); c.quadraticCurveTo(0, -178, 46, -161); c.stroke(); c.fillStyle = '#efe6d2'; ovale(c, 0, -181, 6, 5.5); c.restore();
  }
  function ondes(x, y, age, teinte) { if (age > 0.45) return; c.strokeStyle = teinte; for (const d of [0, 0.1]) { const k = (age - d) / 0.35; if (k > 0 && k < 1) { c.globalAlpha = 1 - k; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 20 + k * 42, 0, TAU); c.stroke(); } } c.globalAlpha = 1; }
  function scene() {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1230'); g.addColorStop(0.7, '#3a3566'); g.addColorStop(1, '#5c4672'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,246,220,${0.25 + 0.4 * hasard(i + 5)})`; ovale(c, hasard(i) * L, hasard(i + 90) * H * 0.7, 1.4, 1.4); }
    const battue = calme ? 0 : Math.max(0, 1 - (vue.battue ?? 9) * 4), n = D.noire(e);
    const roulis = calme ? 0 : e.phase === 1 ? Math.sin((e.t / n) * Math.PI / 2) * 0.05 : Math.sin(t * 0.9) * 0.012;
    const sol = auDoigt && H > L ? H - 190 * Math.min(1, ech + 0.35) : H - 74 * ech;
    c.save(); c.translate(L / 2, sol); c.rotate(roulis); c.scale(ech, ech);
    c.fillStyle = '#5a3a26'; c.fillRect(-13, -620, 26, 560); c.fillStyle = '#3a3450'; c.beginPath(); c.moveTo(-210, -560); c.lineTo(210, -560); c.quadraticCurveTo(170, -400, 200, -262); c.quadraticCurveTo(0, -300 + Math.sin(t * 1.4) * 8, -200, -262); c.quadraticCurveTo(-170, -400, -210, -560); c.fill(); // mât et voile
    c.fillStyle = '#6f452a'; c.fillRect(-2200, -78, 4400, 14); for (let x = -1200; x <= 1200; x += 80) c.fillRect(x - 5, -78, 10, 80); // bastingage
    c.fillStyle = '#8a5a37'; c.fillRect(-2200, 0, 4400, 1200); c.strokeStyle = '#6b4227'; c.lineWidth = 3; c.beginPath(); for (let y = 24, k = 0; y < 400; y += 30, k++) { c.moveTo(-2200, y); c.lineTo(2200, y); for (let x = -1200 + (k % 2) * 90; x < 1200; x += 180) { c.moveTo(x, y); c.lineTo(x, y - 30); } } c.stroke();
    for (const x of [-245, 245]) { c.fillStyle = '#4a3222'; c.fillRect(x - 4, -200, 8, 200); lueur(c, x, -205, 62 + battue * 26, 0.75); c.fillStyle = '#ffdf7e'; c.beginPath(); c.roundRect(x - 11, -222, 22, 32, 6); c.fill(); } // lanternes : elles battent la mesure
    // le perroquet, vaincu, boude dans un seau
    c.fillStyle = '#d8432f'; ovale(c, 196, -52, 12, 11); c.fillStyle = '#efe0b8'; c.beginPath(); c.moveTo(186, -56); c.quadraticCurveTo(175, -52, 184, -43); c.fill(); c.fillStyle = '#fff'; ovale(c, 192, -54, 4, 2.5); c.fillStyle = '#1d1a1a'; ovale(c, 191, -53, 1.8, 1.8); c.fillStyle = '#8a8693'; c.beginPath(); c.moveTo(178, -44); c.lineTo(214, -44); c.lineTo(208, 0); c.lineTo(184, 0); c.fill();
    const duo = e.phase === 2, saute = (age) => (age < 0.25 ? -Math.sin((age / 0.25) * Math.PI) * 15 : 0);
    const mx = duo ? -196 : -30, mv = vue.mirette;
    hibou(c, mx, (duo ? 0 : -2) + saute(mv) - battue * 2, { dir: 1, vx: 0, vy: 0, auSol: true, ouvert: mv < 0.3 ? 0.8 : 0, battu: 9, marche: 0, clin: t % 4.1 < 0.12, ecrase: battue * 0.03 }, t, MIRETTE, 1.2); ondes(mx + 18, -40, mv, '#fff4e2');
    const px = -120, h = vue.hou, touche = vue.faux < 0.35 ? Math.sin(vue.faux * 60) * 3 : 0;
    c.fillStyle = '#a86d3b'; c.beginPath(); c.moveTo(px - 28, -42); c.lineTo(px + 28, -42); c.quadraticCurveTo(px + 38, -21, px + 28, 0); c.lineTo(px - 28, 0); c.quadraticCurveTo(px - 38, -21, px - 28, -42); c.fill(); c.fillStyle = '#4a4653'; c.fillRect(px - 33, -34, 66, 5); c.fillRect(px - 33, -13, 66, 5); // son tonneau
    hibou(c, px + touche + vue.houSens * (h < 0.25 ? 10 : 0), -42 + saute(h) - battue * 2, { dir: vue.houSens || 1, vx: 0, vy: 0, auSol: true, ouvert: h < 0.3 ? 0.9 : 0, battu: 9, marche: 0, clin: t % 3.4 < 0.12, ecrase: battue * 0.03, inquiet: vue.faux < 0.5 || e.coeurs === 1 }, t, undefined, 1.55); ondes(px + 24, -95, h, '#c9f6ff');
    nelson(108, 0);
    c.restore();
  }

  function image(ms) {
    const d = Math.min(0.25, Math.max(0, (ms - (image.ms ?? ms)) / 1000)); image.ms = ms; t += d;
    for (const k of ['pas', 'hou', 'mirette', 'faux', 'trebuche', 'avis', 'battue']) vue[k] = (vue[k] ?? 9) + d;
    if (etat === 'jeu') {
      if (d >= 0.25 && !e.fini && !e.perdu) reprendre(); // image perdue trop longtemps : on reprend la phrase au lieu de compter des fautes
      else {
        const files = frappes; frappes = [];
        const n = Math.max(1, Math.ceil(d * 240));
        // les appuis passent avant que le temps n'avance au-delà d'eux
        for (let i = 1; i <= n; i++) {
          D.avancer(e, d / n, evenement);
          const restant = d * (1 - i / n);
          while (files.length && (ms - files[0].ms) / 1000 >= restant) { const f = files.shift(); vue.hou = 0; vue.houSens = f.a === 'g' ? -1 : f.a === 'd' ? 1 : 0; if (D.frapper(e, f.a, Math.max(0, (ms - f.ms) / 1000 - restant), evenement) === null) Z.plumo({ g: 62, h: 65, d: 69 }[f.a]); }
        }
        frappes.unshift(...files); Z.suivre(e, ms);
      }
      if (message > 0 && (message -= d) <= 0) $('panneau').hidden = true;
    }
    eclats = eclats.filter((q) => { q.vie -= d; q.x += q.vx * d; q.y += q.vy * d; q.vy += 200 * d; return q.vie > 0; });
    majHud(); scene(); portee();
    for (const q of eclats) { c.globalAlpha = q.vie * 2; c.fillStyle = q.teinte; etoile(c, q.x, q.y, 7); } c.globalAlpha = 1;
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
  presenter(0);
  // Console : ESSAI.voir(phase, phrase, temps) fige la scène ; ESSAI.frapper(touche) joue une note
  globalThis.ESSAI = { get e() { return e; }, partir, presenter, frapper: (a) => frappes.push({ a, ms: performance.now() }), get vue() { return vue; },
    voir(p, ph, q) { fermer(); partir(p); e.phrase = ph; e.t = 0; for (const n of D.notes(e)) if (q >= D.tAppel(e, n.i)) vue.notes[n.i] = -9; while (e.t < q) { D.avancer(e, 1 / 240); for (const n of D.notes(e)) if (n.touche !== 'M' && !e.jugees[n.i] && Math.abs(e.t - D.tNote(e, n.i)) < 0.004) { D.frapper(e, n.touche); vue.hou = 0.08; } } etat = 'fige'; } };
})();
