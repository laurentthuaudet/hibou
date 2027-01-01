// Tous les sons sont synthétisés : aucun fichier à charger.
(function () {
  let ctx, maitre, musique, bruit, coupe = false, prochaine = 0, pas = 0, note = 4;
  try { coupe = localStorage.getItem('hibou.muet') === '1'; } catch {}

  function demarrer() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ctx = new C();
    maitre = ctx.createGain(); maitre.gain.value = coupe ? 0 : 0.5; maitre.connect(ctx.destination);
    musique = ctx.createGain(); musique.gain.value = 0.3; musique.connect(maitre);
    const echo = ctx.createDelay(1), retour = ctx.createGain();
    echo.delayTime.value = 0.42; retour.gain.value = 0.35;
    musique.connect(echo); echo.connect(retour); retour.connect(echo); retour.connect(maitre);
    bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function ton(f0, f1, duree, { type = 'sine', vol = 0.2, quand = 0, vers = maitre } = {}) {
    const t = Math.max(ctx.currentTime, quand || ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g); g.connect(vers); o.start(t); o.stop(t + duree + 0.02);
  }
  function souffle(f, duree, vol) {
    const t = ctx.currentTime, s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f * 0.4, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    s.connect(q); q.connect(g); g.connect(maitre); s.start(t, Math.random() * 0.5, duree);
  }
  // Coup d'aile : un souffle grave et feutré, qui enfle puis retombe. Répété, il se fait plus discret.
  let coupAile = -9;
  function aile() {
    const t = ctx.currentTime, vol = 0.34 * Math.min(1, 0.55 + (t - coupAile) * 0.6), k = 0.9 + Math.random() * 0.2; coupAile = t;
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit; q.type = 'lowpass'; q.Q.value = 0.4; q.frequency.setValueAtTime(240 * k, t); q.frequency.linearRampToValueAtTime(620 * k, t + 0.07); q.frequency.exponentialRampToValueAtTime(150, t + 0.26);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.06); g.gain.setTargetAtTime(0, t + 0.08, 0.055);
    s.connect(q); q.connect(g); g.connect(maitre); s.start(t, Math.random() * 0.5, 0.42);
  }
  // Souffle feutré : il passe par les fréquences `fs`, monte doucement et s'éteint sans claquer
  function feutre(fs, duree, vol, { type = 'bandpass', q = 0.7, quand = 0 } = {}) {
    const t = quand || ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit; s.loop = true; f.type = type; f.Q.value = q; fs.forEach((v, i) => (i ? f.frequency.exponentialRampToValueAtTime(v, t + duree * i / (fs.length - 1)) : f.frequency.setValueAtTime(v, t)));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + duree * 0.3); g.gain.linearRampToValueAtTime(0, t + duree);
    s.connect(f); f.connect(g); g.connect(maitre); s.start(t, Math.random() * 0.4, duree);
  }
  // Gouttes ou bulles : de petites notes qui montent, au hasard, autour de la fréquence f
  const gouttes = (n, f, apres) => { for (let i = 0; i < n; i++) { const k = f * (0.8 + Math.random() * 0.6); ton(k, k * 1.5, 0.08, { vol: 0.045, quand: ctx.currentTime + apres + i * 0.07 + Math.random() * 0.05 }); } };
  // Glace : de petits tintements qui ne tombent jamais deux fois pareil. `notes` : [fréquence, instant, durée, force]
  const glace = (notes) => { for (const [f, d, duree, vol] of notes) { const k = 0.97 + Math.random() * 0.06, quand = ctx.currentTime + d; ton(f * k, f * k, duree, { vol, quand }); ton(f * k * 2.76, f * k * 2.76, duree * 0.45, { vol: vol * 0.3, quand }); } };
  const melodie = (ns, ecart, opt) => ns.forEach((n, i) => ton(n, n, 0.35, { ...opt, quand: ctx.currentTime + i * ecart }));
  let serie = 0, derniere = 0, entreVent = -9;
  const sons = {
    saut: () => ton(300, 520, 0.14, { type: 'triangle', vol: 0.16 }),
    battement: aile,
    grondement: () => feutre([110, 170, 210], 1, 0.16, { type: 'lowpass' }), // la mer se gonfle, à peine audible
    traverse: () => ton(48, 74, 0.95, { type: 'triangle', vol: 0.3 }),
    hic: () => { ton(180, 270, 0.14, { vol: 0.07 }); feutre([150, 300, 140], 1.6, 0.2, { type: 'lowpass' }); }, // un petit « bloup », puis la marée qui monte
    eclatFendu: () => { ton(1400, 900, 0.12, { vol: 0.14 }); ton(140, 70, 0.15, { vol: 0.3 }); },
    eclat: () => melodie([659, 988, 1319], 0.07, { vol: 0.16 }),
    avalee: () => { souffle(1400, 1, 1); ton(300, 60, 0.9, { vol: 0.25 }); },
    lune: () => melodie([330, 494, 659, 988], 0.16, { vol: 0.16 }),
    echo: () => { ton(523, 523, 1.2, { vol: 0.16 }); ton(784, 784, 1.2, { vol: 0.1, quand: ctx.currentTime + 0.1 }); },
    peur: () => { for (const [f, v] of [[210, 0.3], [315, 0.2], [420, 0.16]]) ton(f, f * 0.7, 1.8, { vol: v }); souffle(300, 1, 1); },
    baudroie: () => { ton(140, 95, 0.35, { type: 'sawtooth', vol: 0.12 }); ton(1200, 700, 0.12, { vol: 0.08 }); },
    girouette: () => { feutre([160, 320, 180], 0.8, 0.13, { type: 'lowpass', q: 0.3 }); ton(294, 294, 0.35, { vol: 0.03 }); ton(440, 440, 0.5, { vol: 0.026, quand: ctx.currentTime + 0.13 }); },
    coincee: () => { ton(240, 225, 0.09, { type: 'triangle', vol: 0.16 }); ton(230, 210, 0.12, { type: 'triangle', vol: 0.14, quand: ctx.currentTime + 0.12 }); },
    emporte: () => { const t = ctx.currentTime; if (t - entreVent < 1.5) return; entreVent = t; feutre([150, 290, 170], 1.4, 0.15, { type: 'lowpass', q: 0.3 }); }, // on glisse dans le vent ; au bord du courant, il ne se répète pas
    rafaleAlerte: () => feutre([140, 230, 260], 1.1, 0.12, { type: 'lowpass', q: 0.3 }),
    rafale: () => feutre([180, 400, 170], 1.7, 0.24, { type: 'lowpass', q: 0.3 }),
    nez: () => melodie([784, 988, 1175, 1568, 1976], 0.08, { vol: 0.15, type: 'triangle' }),
    corde: () => { feutre([520, 240], 0.16, 0.24, { type: 'lowpass' }); ton(175, 220, 0.16, { vol: 0.15 }); },
    tonneau: () => ton(95, 60, 0.35, { type: 'triangle', vol: 0.2 }),
    tonneauRebond: () => ton(170, 420, 0.2, { type: 'triangle', vol: 0.2 }),
    meche: () => [294, 330, 392].forEach((f, i) => ton(f, f * 0.97, 0.1, { vol: 0.1 + i * 0.025, quand: ctx.currentTime + i * 0.2 })), // trois petits « toc » avant le tir
    tir: () => { ton(120, 42, 0.3, { vol: 0.32 }); souffle(420, 0.25, 0.6); },
    ordre: () => { ton(180, 150, 0.22, { type: 'triangle', vol: 0.24 }); ton(210, 130, 0.45, { type: 'triangle', vol: 0.24, quand: ctx.currentTime + 0.26 }); },
    vise: () => ton(700, 980, 0.3, { type: 'triangle', vol: 0.1 }),
    etourdi: () => { ton(900, 240, 0.5, { type: 'triangle', vol: 0.16 }); ton(110, 60, 0.2, { vol: 0.3, quand: ctx.currentTime + 0.45 }); },
    porte: () => { ton(90, 150, 0.5, { type: 'triangle', vol: 0.28 }); souffle(320, 0.5, 0.5); },
    bulle: () => ton(260, 520, 0.22, { vol: 0.2 }),
    bulleAlerte: () => ton(980, 1040, 0.08, { type: 'triangle', vol: 0.16 }),
    pop: () => { ton(620, 1300, 0.07, { vol: 0.2 }); souffle(2600, 0.07, 0.3); },
    brasse: () => feutre([200, 520, 180], 0.36, 0.34, { type: 'lowpass' }),
    plongeon: () => { feutre([520, 320, 160], 0.5, 0.36, { type: 'lowpass' }); gouttes(3, 240, 0.12); },
    bond: () => { feutre([220, 640, 300], 0.5, 0.44, { type: 'lowpass' }); gouttes(3, 420, 0.14); },
    plouf: (d) => { const v = Math.min(1, 0.45 + (d?.force || 300) / 900); if (d?.sort) { feutre([420, 760, 380], 0.36, 0.28 * v, { type: 'lowpass' }); gouttes(4, 620, 0.1); } else { feutre([300, 680, 170], 0.55, 0.42 * v, { type: 'lowpass' }); gouttes(4, 300, 0.16); } }, // on entre : grave, avec des bulles ; on sort : quelques gouttes
    pose: () => souffle(300, 0.09, 0.3),
    luciole: () => {
      serie = ctx.currentTime - derniere < 0.8 ? Math.min(serie + 1, 9) : 0; derniere = ctx.currentTime;
      const f = 660 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][serie] / 12);
      ton(f, f, 0.22, { vol: 0.12 });
    },
    plume: () => melodie([784, 988, 1175, 1568], 0.08, { vol: 0.15, type: 'triangle' }),
    lanterne: () => melodie([392, 523, 659], 0.1, { vol: 0.16 }),
    lecon: () => melodie([523, 659, 784, 1047], 0.13, { vol: 0.17, type: 'triangle' }),
    ecrase: () => { ton(260, 90, 0.16, { type: 'square', vol: 0.09 }); souffle(600, 0.1, 0.3); },
    champignon: () => ton(150, 640, 0.3, { vol: 0.28 }),
    craque: () => souffle(1800, 0.12, 0.5),
    casse: () => { souffle(700, 0.3, 0.6); ton(130, 60, 0.2, { type: 'triangle', vol: 0.2 }); },
    blesse: () => ton(520, 180, 0.28, { type: 'triangle', vol: 0.22 }),
    chute: () => ton(620, 110, 0.5, { vol: 0.18 }),
    evanoui: () => melodie([392, 330, 262], 0.16, { vol: 0.15 }),
    rencontre: () => { ton(250, 235, 0.35, { vol: 0.3 }); ton(250, 215, 0.8, { vol: 0.3, quand: ctx.currentTime + 0.5 }); },
    pique: () => ton(900, 260, 0.22, { type: 'triangle', vol: 0.14 }),
    impact: () => { ton(120, 45, 0.18, { vol: 0.35 }); souffle(260, 0.16, 0.6); },
    perce: () => { souffle(900, 0.35, 0.9); ton(160, 50, 0.3, { type: 'triangle', vol: 0.3 }); },
    tonnerre: () => { souffle(1500, 0.18, 0.5); souffle(190, 0.9, 1); },
    ding: () => ton(392, 388, 0.4, { vol: 0.12 }),
    cloche: () => { for (const [f, v, d] of [[196, 0.3, 3.5], [392, 0.16, 2.6], [466, 0.12, 2.2], [588, 0.09, 1.6], [784, 0.07, 1.2]]) ton(f, f * 0.995, d, { vol: v }); },
    mirette: () => melodie([880, 1175, 988], 0.12, { vol: 0.12 }),
    hou: () => { ton(420, 400, 0.13, { vol: 0.22 }); ton(430, 330, 0.5, { vol: 0.28, quand: ctx.currentTime + 0.15 }); },
    tremble: () => glace([[1180, 0, 0.06, 0.07], [1420, 0.09, 0.05, 0.06], [1060, 0.21, 0.06, 0.08], [1560, 0.28, 0.05, 0.06], [1250, 0.4, 0.07, 0.09]]), // la glace craquelle
    brise: () => { ton(170, 70, 0.14, { vol: 0.22 }); feutre([1500, 500], 0.16, 0.3, { type: 'lowpass' }); glace([[1568, 0, 0.3, 0.1], [1175, 0.04, 0.34, 0.09], [1976, 0.09, 0.22, 0.06], [1319, 0.15, 0.28, 0.06], [1760, 0.23, 0.2, 0.04]]); }, // elle éclate en morceaux
    croa: () => { ton(330, 190, 0.26, { type: 'sawtooth', vol: 0.12 }); souffle(900, 0.25, 0.5); },
    boss: () => { ton(300, 150, 0.5, { type: 'sawtooth', vol: 0.14 }); souffle(700, 0.5, 0.5); },
    ombre: () => ton(170, 70, 0.9, { type: 'triangle', vol: 0.26 }),
    dissipe: () => melodie([523, 784, 1175], 0.07, { vol: 0.14 }),
    plumeNoire: () => { const k = 0.9 + Math.random() * 0.2; feutre([420 * k, 1050 * k, 300 * k], 0.34, 0.42, { q: 1.1 }); ton(300 * k, 165 * k, 0.26, { vol: 0.07 }); }, // elle fend l'air en tombant
    frein: () => souffle(420, 0.2, 0.7),
    choc: () => { ton(110, 38, 0.4, { vol: 0.42 }); souffle(300, 0.3, 0.9); },
    bouclier: () => ton(240, 230, 0.25, { type: 'square', vol: 0.08 }),
    bossTouche: () => { ton(520, 130, 0.35, { type: 'sawtooth', vol: 0.15 }); ton(100, 45, 0.25, { vol: 0.35 }); },
    vaincu: () => melodie([392, 523, 659, 784, 1047, 1319], 0.12, { vol: 0.18, type: 'triangle' }),
    fin: () => melodie([523, 659, 784, 1047, 784, 1047, 1319], 0.16, { vol: 0.18, type: 'triangle' }),
  };
  // Petite mélodie pentatonique improvisée ; elle s'éclaircit quand Plumo vole.
  const NUIT = [110, 130.8, 146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440];
  const JOUR = [130.8, 146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3];
  const COMBAT = [73.4, 87.3, 98, 110, 116.5, 146.8, 174.6, 196, 220, 233, 293.7];
  const OCEAN = [87.3, 110, 130.8, 164.8, 196, 220, 246.9, 261.6, 329.6, 392, 493.9];
  // `menu` : la même musique que dans les niveaux, plus lente, avec moins de notes et qui durent davantage
  function jouerMusique(vole, combat, ocean, menu) {
    if (!ctx || coupe || ctx.state !== 'running') return;
    if (prochaine < ctx.currentTime - 0.5) prochaine = ctx.currentTime + 0.05;
    while (prochaine < ctx.currentTime + 0.15) {
      const g = combat ? COMBAT : vole ? JOUR : ocean ? OCEAN : NUIT;
      if (combat && pas % 2 === 0) ton(g[[0, 0, 3, 1][(pas >> 3) % 4]], g[0], 0.16, { vol: 0.5, type: 'triangle', quand: prochaine, vers: musique });
      if (pas % 8 === 0) ton(g[[0, 3, 1, 4][(pas / 8) % 4]], g[[0, 3, 1, 4][(pas / 8) % 4]], menu ? 4 : 3, { vol: 0.4, type: 'triangle', quand: prochaine, vers: musique });
      if (pas % 2 === 0 ? Math.random() < (menu ? 0.6 : 0.8) : Math.random() < (vole ? 0.55 : menu ? 0.06 : 0.2)) {
        note = Math.max(3, Math.min(10, note + Math.round(Math.random() * 4 - 2)));
        ton(g[note] * 2, g[note] * 2, menu ? 1.5 : 0.9, { vol: menu ? 0.18 : 0.22, quand: prochaine, vers: musique });
      }
      pas++; prochaine += combat ? 0.17 : vole ? 0.21 : ocean ? 0.37 : menu ? 0.42 : 0.31;
    }
  }
  globalThis.SON = {
    demarrer, jouerMusique,
    jouer: (n, d) => { if (ctx && !coupe && sons[n]) sons[n](d); },
    essai: (f) => { if (ctx) f(ctx, maitre, bruit); }, // sons propres aux pages d'essai
    get coupe() { return coupe; },
    basculer() {
      coupe = !coupe;
      if (maitre) maitre.gain.value = coupe ? 0 : 0.5;
      try { localStorage.setItem('hibou.muet', coupe ? '1' : '0'); } catch {}
    },
  };
})();
