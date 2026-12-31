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

- `js/niveaux/niveau01.js` à `js/niveaux/niveau12.js` : les niveaux, en cases, avec leurs couleurs et leurs textes. C'est ici qu'on déplace plateformes, ennemis et lucioles.
- `js/regles/moteur.js` : règles et physique (réglages dans `P`, boss dans `BOSS` et `majBoss`, baleine dans `majBaleine`), sans dépendance à la page.
- `js/dessin/dessin.js`, `js/son/son.js`, `js/page/jeu.js` : rendu, sons, commandes et interface.
- `js/regles/poursuite.js`, `js/dessin/poursuite-vue.js` : règles et dessin du niveau 10.
- `js/regles/duel.js`, `js/son/duel-son.js`, `js/dessin/duel-vue.js` : règles, musique et affichage du duel du niveau 12 ; `js/dessin/epilogue.js` : le retour du bateau.
- `js/dessin/pirates.js` : dessin du bateau, de l'équipage, du perroquet et de Nelson.
- `js/page/installation.js`, `sw.js`, `manifest.webmanifest`, `icons/` : installation et mode hors ligne.
- `tests/essai-nage.html`, `tests/nage.js` : zone d'essai de la nage, sans décor (absente du menu).
- `tests/parcours.mjs` : vérifie que les niveaux sont franchissables (`node tests/parcours.mjs`, ou une partie seule : `node tests/parcours.mjs n2-tour`).
- `tests/poursuite.mjs` : un pilote automatique joue le niveau 10 (`node tests/poursuite.mjs 2` pour une seule partie).
- `tests/duel.mjs` : des joueurs plus ou moins précis jouent le duel (`node tests/duel.mjs`).
- `tests/poursuite-humain.mjs` : mesure sa difficulté avec un pilote lent et maladroit (`node tests/poursuite-humain.mjs 3`).

Dans la console, `JEU.aller(x, h, leçon)` téléporte Plumo et `JEU.niveau(2)` change de niveau, pour essayer un passage.

## Licence

MIT, © 2026 Laurent Thuaudet : voir [LICENSE](LICENSE).
