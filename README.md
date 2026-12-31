# Les Nuits de Plumo

Jeu de plateforme pour navigateur. Trois volumes de quatre niveaux.

Vol 1, Le Premier Envol :

1. **Le Premier Envol** : Plumo, un jeune hibou qui ne sait pas voler, cherche son maître d'école de vol.
2. **Le Clocher sous l'orage** : Plumo apprend le piqué et part secourir Mirette.
3. **Les Grottes de givre** : Plumo apprend à hululer et suit le voleur de la Grande Lanterne.
4. **Le Nid du Roi Corbeau** : l'ascension de la tour et le combat final.

Vol 2, L'Océan d'étoiles :

5. **La Marée d'étoiles** : la lune a disparu ; Plumo apprend à nager et à bondir hors de l'eau.
6. **Les Récifs flottants** : gravité faible, courants que le hoquet renverse et bulles qui transportent.
7. **Les Abysses** : dans le noir, le hululement sert de sonar ; poissons-lanternes et coquilles géantes, jusqu'à la baleine.
8. **La Baleine-Lune** : le final en trois phases, sur son dos, dans son ventre, puis dans le geyser.

Vol 3, Le Vent des pirates :

9. **Les Bourrasques** : grands vents qui emportent les ailes ouvertes, rafales, et girouettes que le hululement fait tourner.
10. **La Poursuite** : le bateau pirate grimpe le long des arbres géants ; l'écran monte tout seul, entre branches, tonneaux, canons, abeilles et rafales.
11. **Le Pont du bateau** : tonneaux, canons, cordes et pont qui penche, puis le perroquet imitateur en trois phases.
12. **Le Capitaine Nelson** : cordes, vents et vol plané avec Mirette, le nez en or à retrouver, un duel musical en trois phases, puis le retour à la maison.

La progression (niveaux terminés, plumes dorées, record de lucioles) est gardée par le navigateur.

Jouer en ligne : https://laurentthuaudet.github.io/hibou/

En local, ouvrir `index.html` dans un navigateur suffit (aucune installation).

- Flèches ou Q / D : marcher
- Espace (ou flèche haut, Z) : sauter, puis battre des ailes, planer et voler au fil des leçons
- Flèche bas ou S : piquer (à partir du niveau 2)
- E : hululer (à partir du niveau 3)
- Échap ou P : pause ; M : son

## Installer

En ligne, le jeu s'installe comme une application et se joue ensuite sans Internet :
bouton « Installer l'application » de l'accueil ou, sur iPhone, Partager puis « Sur l'écran d'accueil ».
Un nouveau fichier du jeu doit être ajouté à la liste de `sw.js` (vérifié par `node --test tests/hors-ligne.mjs`).

## Fichiers

```
js/
  niveaux/   niveau01.js à niveau12.js
  regles/    base, objets, ocean, combat, corbeau, baleine, bateau, perroquet, moteur ; poursuite ; duel
  dessin/    outils, personnages, ciel, decor, ocean, dessin ; pirates ; poursuite-vue ; duel-vue ; epilogue
  son/       son, duel-son
  page/      jeu, installation
```

- `js/niveaux/` : les niveaux, en cases, avec leurs couleurs et leurs textes. C'est ici qu'on déplace plateformes, ennemis et lucioles.
- `js/regles/` : règles et physique, sans aucun accès à la page. Les réglages sont dans `P` (`base.js`), l'avancée du jeu dans `moteur.js`, et chaque grand combat a son fichier. `poursuite.js` contient les règles du niveau 10, `duel.js` celles du duel du niveau 12.
- `js/dessin/` : tout le rendu. `dessin.js` assemble l'image avec les fonctions des autres fichiers. `pirates.js` dessine le bateau, son équipage, le perroquet et Nelson. `poursuite-vue.js`, `duel-vue.js` et `epilogue.js` affichent leur propre scène.
- `js/son/` : sons et musique, synthétisés.
- `js/page/` : `jeu.js` (boucle, commandes, caméra, interface, sauvegarde) et `installation.js`.
- `sw.js`, `manifest.webmanifest`, `icons/` : installation et mode hors ligne.

Les fichiers se chargent dans l'ordre donné par `index.html`. Ceux de `regles/` partagent leurs fonctions par `REGLES`, ceux de `dessin/` par `PINCEAUX` : un fichier ne peut utiliser que ce qui est chargé avant lui.

- `tests/essai-nage.html`, `tests/nage.js` : zone d'essai de la nage, sans décor (absente du menu).
- `tests/parcours.mjs` : vérifie que les niveaux sont franchissables (`node tests/parcours.mjs`, ou une partie seule : `node tests/parcours.mjs n2-tour`).
- `tests/poursuite.mjs` : un pilote automatique joue le niveau 10 (`node tests/poursuite.mjs 2` pour une seule partie).
- `tests/duel.mjs` : des joueurs plus ou moins précis jouent le duel (`node tests/duel.mjs`).
- `tests/poursuite-humain.mjs` : mesure sa difficulté avec un pilote lent et maladroit (`node tests/poursuite-humain.mjs 3`).

Dans la console, `JEU.aller(x, h, leçon)` téléporte Plumo et `JEU.niveau(2)` change de niveau, pour essayer un passage.

## Licence

MIT, © 2026 Laurent Thuaudet : voir [LICENSE](LICENSE).
