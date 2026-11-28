# Toutes les demandes de Yoni, à vérifier une par une sur le site

Cette liste regroupe toutes les demandes écrites et orales de Yoni depuis le 23/11 : ses notes WhatsApp, ses vidéos, ses vocaux et les appels Fathom du 23, du 25 et du 28/11.

Yoni (appel du 28/11) : « il y a beaucoup de notes qui ne sont pas reprises ». Chaque ligne doit donc être vérifiée à l'écran, sur ordinateur (1440) et sur iPhone, et marquée :
- **OK** : c'est fait ;
- **CORRIGÉ** : c'était manquant, c'est maintenant fait ;
- **ATTEND YONI** : un fichier ou un texte manque, en précisant lequel.

Les textes en anglais de Yoni sont dans les prompts déjà envoyés. Ils sont recopiés mot pour mot dans `src/data/yoni2711.ts` et dans les fichiers de données des pièces. On compare au mot près.

## Règles générales
- [x] « Le luxe ne crie pas » : minimaliste, 2 polices, la pièce parle d'elle-même. → **OK** — 2 polices (Cormorant Garamond, Manrope), une seule échelle de tailles, boutons fins ; contrôle `npm run audit:coherence`.
- [x] Écriture un cran plus épaisse partout. Le texte à côté des pièces est lisible, pas petit. → **OK** — corps 500, texte à côté des pièces en 17 px (`.piece-text`).
- [x] Chaque univers garde sa typographie propre pour le titre de la pièce. → **OK** — vu sur les 43 pages (Genki Dama pinceau, VfB gothique, Inter en lettres or…).
- [x] Le nom du client n'est dans le titre que si la pièce est très personnelle. Sinon, « Created Exclusively for … » en bas de page. → **OK** — « Created exclusively for … » en bas de page ; nom du client dans le titre seulement pour les pièces très personnelles.
- [x] Le premier film de chaque page est la pièce finie, sous le titre « THE VISION BEHIND THE CREATION » (jamais « Behind the Creation » seul). L'image d'attente est claire et montre la pièce. → **OK** — titre « The Vision Behind the Creation » partout ; images d'attente vérifiées sur toutes les pages (aucune sous 15 % de luminosité, test `appel2811` n° 6).
- [x] Ordre de chaque page de pièce : Hero Universe → The Vision Behind the Creation → Every Angle → la suite. → **OK** — `PAGE_ORDER` / `DEFAULT_ORDER`, test sur toutes les pages publiées.
- [x] Every Angle : 4 photos égales, la 1re est la pièce entière de face, puis SEE MORE. Jamais deux fois la même photo sur une page. → **OK** — test `retours2811` (4 photos de même taille) et aucune photo deux fois sur une page.
- [x] **Univers : la pièce est ENTIÈRE, bélière et chaîne comprises, jamais coupée par le haut de l'écran ni par le menu, jamais « suspendue » depuis le haut.** On la descend d'abord, puis on la réduit un peu si nécessaire. Yoni l'a redit le 28/11 : « montrer l'entièreté de la pièce ». Ça vaut aussi pour les chaînes et pour Dragon Ball. → **CORRIGÉ** (28/11) — plus aucune pièce tirée du haut de l'écran, chaînes comprises : chaque pièce entière dans son cadre, plus bas, sa chaîne qui se fond dans l'univers au-dessus de la bélière ; vérifié sur les 43 pages à 1280, 1440, 1920 et sur iPhone (test `appel2811` n° 3). Les chaînes n'ont pas de photo posée entière : le haut de la chaîne (autour du cou du buste) se fond dans le décor — **ATTEND YONI** pour une photo de chaque chaîne posée entière.
- [x] Les décors tombent pareil sur téléphone, petit ordinateur et grand écran. → **OK** — chaque fond calé sous la pièce (`anchor`), planches 390 → 2560 px.
- [x] Loupe HD dans le cadre de la photo seulement, avec plus et moins. → **OK** — loupe ronde dans la photo seulement, + et −, molette ; iPhone appui long.
- [x] Aucune image IA présentée comme une vraie pièce. Les photos de clients qui portent leur pièce vont dans les pages. → **OK** — les nouveaux décors IA (salle du musée, atelier aux 4 artisans) sont des décors ; tous les bijoux sont de vraies photos (bustes : photos de Yoni).
- [x] Vidéos : jamais de son automatique, une image d'attente nette, un bouton lecture. → **OK** — muettes, image d'attente nette, bouton lecture ; boucles de l'accueil muettes.
- [x] Boutons gauche / droite pour passer d'un univers de pièce au suivant sans en sortir. → **OK** — flèches fines sur les côtés, deux boutons en bas sur iPhone.
- [x] **Étapes de création dans chaque page de pièce** (croquis, 3D, fabrication, sertissage, finition), tout en bas, avant le lien « Watch the making of » vers l'Atelier. Yoni, le 28/11 : « dans chaque pièce, on avait les étapes, et ça, on l'a perdu ». → **CORRIGÉ** (28/11) — en bas de chaque page qui en a : la frise (croquis de la main de Yoni, métal brut, sertissage, finition, remise…), chaque photo s'ouvre avec la loupe, puis « Discover the making of in The Atelier » avec l'artisan de l'atelier en vignette (test `appel2811` n° 4). L'étape « 3D » n'existe pour aucune pièce : **ATTEND YONI** (ses rendus 3D étape par étape).

## Accueil
- [x] Écran de chargement : le monogramme BRT. → **OK** — le monogramme qui se dessine, retiré dès que la page est prête.
- [x] Ouverture : la mise en scène musée (voir le prompt du 28/11, partie 1). → **CORRIGÉ** (28/11) — l'écrin Sirius (vraie photo) sur le socle bas au centre, 6 bustes réels en V (Genki Dama, MT — Nexus Cross, Baguette Cuban, Loïs Openda, Safi Link, Butterfly), spots du dessus, ombres sur les socles ; bulle au survol, page au clic ; iPhone : écrin au centre, glissement pour les autres. Choix des pièces dans l'admin (« Textes de l'accueil »). **ATTEND YONI** : valider les 6 pièces.
- [x] Les blocs avec une pièce : la pièce d'un côté et son texte de l'autre, en alternant. Chaque texte se modifie dans l'admin. → **OK** — pièce d'un côté, texte de l'autre, en alternance ; textes modifiables dans l'admin.
- [x] Ordre : la Maison → Dragon Ball (le mécanisme, la boule qui tourne) → les grandes commandes (Inter, Stuttgart) → une sélection équilibrée (pas que du foot) → Press → The House → Beyond the Creation. → **OK** — The House (Butterfly) → Dragon Ball et les mécanismes → Inter, Stuttgart → sélection → Press → The House → Beyond the Creation.
- [x] Le petit rond du mécanisme : le film recadré dans le rond, la sphère au milieu. → **OK** — le film recadré dans le rond, la sphère au milieu.
- [x] Phrase d'accroche : « We don't begin with what has been done. We begin with what could be. » → **OK** — mot pour mot.

## Atelier
- [x] Plus de défilement plein écran image par image (« des fois tu es entre deux images »). Plus de rupture noir et blanc avec le reste du site. → **CORRIGÉ** (28/11) — les 4 chapitres en mise en page magazine (photo d'un côté, texte de l'autre, en alternance), photos fixes en couleurs, défilement normal ; plus de sépia.
- [x] L'atelier avec 4 artisans (fond IA), le clic sur un artisan ouvre la fabrication « à travers ses yeux », et 4 pièces différentes à chaque visite (prompt du 28/11, partie 2). → **CORRIGÉ** (28/11) — survol : lumière et nom de la pièce ; clic : on s'approche de l'établi puis la fabrication s'ouvre ; 4 pièces différentes à chaque visite, jamais deux fois les mêmes de suite ; arrivée depuis une pièce : sa fabrication s'ouvre seule. iPhone : 2 artisans à l'écran, glissement. Emplacement prêt pour de futures boucles vidéo des artisans.
- [x] Le fond de la fenêtre de fabrication est l'atelier (demandé avant le 28/11 et pas fait). → **CORRIGÉ** (28/11) — le décor de l'atelier, flouté et assombri.
- [x] À suivre façon YouTube. En fin de film : « Enter the World » ou le film suivant. → **OK** — « Up next » à droite ; en fin de film « Enter the World » ou le film suivant.
- [x] Engineering the Extraordinary : la boule Dragon Ball, la croix MT qui tourne, les bagues qui s'ouvrent. → **OK** — inchangé.
- [x] The Art of Setting : les techniques de sertissage. **ATTEND YONI** (il envoie la liste des techniques). → **ATTEND YONI** — section prête (`src/data/artOfSetting.ts`), cachée tant que la liste des techniques n'est pas là.
- [x] Tout reste dans l'Atelier, pas de nouvelle entrée de menu. → **OK** — aucune entrée de menu ajoutée.

## Signature Trunks
- [x] Même socle de marbre noir, même lumière dorée du dessus, même taille et même place pour tous les écrins. → **OK** — 9 écrins sur le même socle et la même lumière ; Dragon Ball et The Hand gardent leur caméra basse : **ATTEND YONI** (les passer sur la même mise en scène ?).
- [x] Stuttgart : détourage net, la bonne face, la bonne ouverture. The Hand Cube ne commence pas sur une boîte noire. Tulips stable. → **OK** — DFB-Pokal Display remis en scène le 27/11 ; The Hand Cube et Tulips vérifiés à l'écran.
- [x] La boîte reste ouverte pendant la galerie. « Enter the world » discret, seulement si la page de la pièce existe. → **OK**.

## Pages de pièces (textes déjà envoyés, mot pour mot)
- [x] **Genki Dama (Dragon Ball)** : → **CORRIGÉ** (28/11) — titre sur 3 lignes, univers bleu gardé ; la pièce entière et plus basse, la sphère entière sous le menu qui respire au-dessus d'elle (son fond refait depuis la version téléphone où la sphère est entière) ; Vision, Composition, The Art of Detail ; image d'attente = le pendentif net (plus de noir).
  - titre sur 3 lignes (PENDANTS / GENKI DAMA / The Energy of All / « A one-of-one creation for Kevin Schade ») ;
  - univers bleu ;
  - **la pièce entière et plus basse, la sphère visible qui « respire » (28/11)** ;
  - Vision, Composition, Matériaux ;
  - image d'attente du film non noire.
- [x] **VfB Stuttgart** : → **OK** — Vision, Art of Detail, Composition ; Every Angle commence par la bague entière de face ; iPhone : le stade de nuit ; image d'attente = la bague (le film démarre à 6,55 s, après l'écrin et le joueur).
  - Vision, Art of Detail (3), Composition ;
  - la 1re photo d'Every Angle est la bague entière de face ;
  - fond iPhone : le stade ;
  - **image d'attente du film = la bague, pas l'écrin avec le joueur**.
- [x] **Inter Milan** : → **CORRIGÉ** (28/11) — la photo de Yoni avec Marcus Thuram et Marko Arnautović montrée entière dans ses propres proportions (têtes, pieds, écrin), plus aucun visage coupé ; le reste OK (premier or, ordre des sections, Art of Detail 01 à 06). **ATTEND YONI / MALIK** : la version envoyée sur WhatsApp le 28/11 (`.local/yoni-2811/inter/histoire-milan.jpeg`, pas encore enregistrée : la photo actuelle est recadrée) et la « photo 2 » sans filigrane (`.local/yoni-2711/inter/photo-2-v2.jpeg` absente, accord du photographe).
  - le premier or ;
  - Vision, Composition, Art of Detail (01 à 06, sans « Six Months ») ;
  - Story Behind the Ring → In the Hands of the Champions (film + 4 photos + View All) → Art of Presentation (3 ou 4 photos + lien Signature Trunks) → Behind the Creation → Press ;
  - **photo de l'histoire recadrée correctement (aujourd'hui coupée) ou remplacée par la photo envoyée par Yoni le 28/11** ;
  - « photo 2 » sans filigrane.
- [x] **Kenan Yildiz** : texte Vision ; la pièce au moins 30 % plus grande dans l'univers ; le fond moins exposé. → **OK** — texte Vision mot pour mot ; pièce en grand (« large », +30 % demandé le 23/11), stade assombri.
- [x] **OKA Nameplate** : Vision, Composition, Art of Detail 01 à 05, Discover the Cuban Chain. → **OK** — Vision, Composition, Art of Detail 01 à 05, Discover the Cuban Chain.
- [x] **Jersey (OKA 4)** : Trophy Room, Vision, Composition, Art of Detail (8), The Moment of Reveal (film de Dubaï + 2 photos), film de la pièce finie avec une image d'attente claire. → **OK** — Trophy Room, Vision, Composition, Art of Detail, The Moment of Reveal (film de Dubaï + 2 photos), image d'attente claire (le film démarre à 5 s). **ATTEND YONI** : l'original HD du film de Dubaï (copie WhatsApp 720p).
- [x] **Octagon** : Octagon Gallery, Vision, Composition, Art of Detail 01 à 04, chaînes, Berete Circle. → **OK** — Octagon Gallery, Vision, Composition, Art of Detail 01 à 04, chaînes, Berete Circle.
- [x] **T9 Pendant** : nom partout, Vision, Composition, Art of Detail 01 à 05, The Evolution of a Signature. → **OK** — nom partout, Vision, Composition, Art of Detail, The Evolution of a Signature. **ATTEND YONI** : les photos des étapes 1 à 4 du T.
- [x] **AngeL Pendant** : nom exact, sans contour noir, film iCloud, Vision, Composition, Art of Detail 01 à 05, photo portée. → **OK** — « AngeL » exact, sans halo noir, film iCloud, textes mot pour mot, photo portée.
- [x] **AS Pendant** : univers « The Signature », Vision, Composition, Art of Detail, tennis chain, lien vers la bague de Stuttgart. → **OK** — univers « The Signature », textes, tennis chain, lien vers la bague de Stuttgart.
- [x] **JL Pendant** : photo portée « JL + 14 mm Cuban ». → **OK** — « JL + 14 mm Cuban » en tête des photos portées.
- [x] **Samuel Ballet — Jesus Piece** et **MT — NEXUS CROSS** : textes du 28/11, la bélière entière. → **OK** — textes du 28/11 mot pour mot, la bélière entière (MT : ouverture sur la croix seule). **ATTEND YONI** : les originaux HD des photos de Ballet (tirées de son film 4K).
- [x] **Baguette Cross** : entière. **N14** : constellations à gauche. **FAM** : les 12 photos HD, sans texte de story. → **OK** — Baguette Cross entière, N14 avec ses deux constellations à gauche, FAM avec les 12 photos de Yoni et sans la story « You won bro ».
- [x] **Montres** : **ATTEND YONI** (garder les photos de poignet ou des photos studio ; la Skeleton Watch est-elle une image IA ?). → **ATTEND YONI** — photos des montres de Tajon et de Radja seules (aujourd'hui une vraie photo au poignet dans un cadre fin) ; la Skeleton Watch de Thuram vient d'une vraie story (pas une image IA).

## Autres pages
- [x] Bespoke Journey : compris en 5 secondes, en images ; comment commander et combien de temps (environ 10 semaines) ; The Private Atelier. → **OK** — six étapes en images, « How is the price set? », environ dix semaines, The Private Atelier.
- [x] The House : photo par chapitre. **ATTEND YONI** (bio raccourcie et photos ; il la fait en dernier). → **ATTEND YONI** — bio raccourcie et photos par chapitre (un chapitre sans photo n'affiche rien).
- [x] Press : BILD en premier, puis goal.com et les autres. → **ATTEND YONI** — BILD garde la 1re place mais reste caché tant que son lien manque ; goal.com, Stuttgarter Nachrichten et Daily Mail en ligne.
- [x] Créations : grille 3 par 3, menu déroulant (Pendentifs > Jesus Pieces…). → **OK** — menu déroulant (Pendentifs > Celebration, Cross, Name, Letter, Jesus Pieces…) ; 4 pièces par ligne sur ordinateur depuis l'appel du 23-24/11 (demande de Yoni, après la grille 3 par 3), 2 sur iPhone.
- [x] Menu complet à la taille du MacBook de Yoni (pas les 3 traits). → **OK** — menu complet dès 1 024 px (vu à 1280 et 1440).
