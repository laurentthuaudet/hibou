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
  const melodie = (ns, ecart, opt) => ns.forEach((n, i) => ton(n, n, 0.35, { ...opt, quand: ctx.currentTime + i * ecart }));
  let serie = 0, derniere = 0;
  const sons = {
    saut: () => ton(300, 520, 0.14, { type: 'triangle', vol: 0.16 }),
    battement: aile,
    grondement: () => ton(48, 74, 0.95, { type: 'triangle', vol: 0.3 }),
    hic: () => { ton(150, 430, 0.13, { vol: 0.3 }); ton(92, 60, 0.7, { vol: 0.32, quand: ctx.currentTime + 0.12 }); souffle(240, 0.8, 0.5); },
    eclatFendu: () => { ton(1400, 900, 0.12, { vol: 0.14 }); ton(140, 70, 0.15, { vol: 0.3 }); },
    eclat: () => melodie([659, 988, 1319], 0.07, { vol: 0.16 }),
    avalee: () => { souffle(1400, 1, 1); ton(300, 60, 0.9, { vol: 0.25 }); },
    lune: () => melodie([330, 494, 659, 988], 0.16, { vol: 0.16 }),
    echo: () => { ton(523, 523, 1.2, { vol: 0.16 }); ton(784, 784, 1.2, { vol: 0.1, quand: ctx.currentTime + 0.1 }); },
    peur: () => { for (const [f, v] of [[210, 0.3], [315, 0.2], [420, 0.16]]) ton(f, f * 0.7, 1.8, { vol: v }); souffle(300, 1, 1); },
    baudroie: () => { ton(140, 95, 0.35, { type: 'sawtooth', vol: 0.12 }); ton(1200, 700, 0.12, { vol: 0.08 }); },
    girouette: () => { ton(620, 880, 0.09, { type: 'triangle', vol: 0.12 }); ton(700, 520, 0.16, { type: 'triangle', vol: 0.1, quand: ctx.currentTime + 0.1 }); souffle(900, 0.4, 0.5); },
    coincee: () => { ton(240, 225, 0.09, { type: 'triangle', vol: 0.16 }); ton(230, 210, 0.12, { type: 'triangle', vol: 0.14, quand: ctx.currentTime + 0.12 }); },
    emporte: () => souffle(620, 0.5, 0.5),
    rafaleAlerte: () => souffle(380, 0.9, 0.35),
    rafale: () => { souffle(1100, 1, 0.9); souffle(420, 1, 0.8); },
    nez: () => melodie([784, 988, 1175, 1568, 1976], 0.08, { vol: 0.15, type: 'triangle' }),
    corde: () => { souffle(1500, 0.12, 0.35); ton(260, 340, 0.12, { type: 'triangle', vol: 0.12 }); },
    tonneau: () => ton(95, 60, 0.35, { type: 'triangle', vol: 0.2 }),
    tonneauRebond: () => ton(170, 420, 0.2, { type: 'triangle', vol: 0.2 }),
    meche: () => souffle(3200, 0.7, 0.16),
    tir: () => { ton(120, 42, 0.3, { vol: 0.32 }); souffle(420, 0.25, 0.6); },
    ordre: () => { ton(180, 150, 0.22, { type: 'triangle', vol: 0.24 }); ton(210, 130, 0.45, { type: 'triangle', vol: 0.24, quand: ctx.currentTime + 0.26 }); },
    vise: () => ton(700, 980, 0.3, { type: 'triangle', vol: 0.1 }),
    etourdi: () => { ton(900, 240, 0.5, { type: 'triangle', vol: 0.16 }); ton(110, 60, 0.2, { vol: 0.3, quand: ctx.currentTime + 0.45 }); },
    porte: () => { ton(90, 150, 0.5, { type: 'triangle', vol: 0.28 }); souffle(320, 0.5, 0.5); },
    bulle: () => ton(260, 520, 0.22, { vol: 0.2 }),
    bulleAlerte: () => ton(980, 1040, 0.08, { type: 'triangle', vol: 0.16 }),
    pop: () => { ton(620, 1300, 0.07, { vol: 0.2 }); souffle(2600, 0.07, 0.3); },
    brasse: () => { souffle(500, 0.22, 0.35); ton(240, 360, 0.16, { vol: 0.1 }); },
    plongeon: () => { souffle(420, 0.3, 0.45); ton(360, 150, 0.25, { vol: 0.12 }); },
    bond: () => { souffle(700, 0.35, 0.6); ton(180, 760, 0.35, { type: 'triangle', vol: 0.2 }); },
    plouf: () => { souffle(1100, 0.3, 0.6); ton(220, 90, 0.18, { vol: 0.16 }); },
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
    tremble: () => souffle(2600, 0.3, 0.35),
    brise: () => { souffle(3800, 0.22, 0.6); ton(1900, 900, 0.12, { vol: 0.08 }); },
    croa: () => { ton(330, 190, 0.26, { type: 'sawtooth', vol: 0.12 }); souffle(900, 0.25, 0.5); },
    boss: () => { ton(300, 150, 0.5, { type: 'sawtooth', vol: 0.14 }); souffle(700, 0.5, 0.5); },
    ombre: () => ton(170, 70, 0.9, { type: 'triangle', vol: 0.26 }),
    dissipe: () => melodie([523, 784, 1175], 0.07, { vol: 0.14 }),
    plumeNoire: () => souffle(1300, 0.16, 0.35),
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
  function jouerMusique(vole, combat, ocean) {
    if (!ctx || coupe || ctx.state !== 'running') return;
    if (prochaine < ctx.currentTime - 0.5) prochaine = ctx.currentTime + 0.05;
    while (prochaine < ctx.currentTime + 0.15) {
      const g = combat ? COMBAT : vole ? JOUR : ocean ? OCEAN : NUIT;
      if (combat && pas % 2 === 0) ton(g[[0, 0, 3, 1][(pas >> 3) % 4]], g[0], 0.16, { vol: 0.5, type: 'triangle', quand: prochaine, vers: musique });
      if (pas % 8 === 0) ton(g[[0, 3, 1, 4][(pas / 8) % 4]], g[[0, 3, 1, 4][(pas / 8) % 4]], 3, { vol: 0.4, type: 'triangle', quand: prochaine, vers: musique });
      if (pas % 2 === 0 ? Math.random() < 0.8 : Math.random() < (vole ? 0.55 : 0.2)) {
        note = Math.max(3, Math.min(10, note + Math.round(Math.random() * 4 - 2)));
        ton(g[note] * 2, g[note] * 2, 0.9, { vol: 0.22, quand: prochaine, vers: musique });
      }
      pas++; prochaine += combat ? 0.17 : vole ? 0.21 : ocean ? 0.37 : 0.31;
    }
  }
  globalThis.SON = {
    demarrer, jouerMusique,
    jouer: (n) => { if (ctx && !coupe && sons[n]) sons[n](); },
    essai: (f) => { if (ctx) f(ctx, maitre, bruit); }, // sons propres aux pages d'essai
    get coupe() { return coupe; },
    basculer() {
      coupe = !coupe;
      if (maitre) maitre.gain.value = coupe ? 0 : 0.5;
      try { localStorage.setItem('hibou.muet', coupe ? '1' : '0'); } catch {}
    },
  };
})();
