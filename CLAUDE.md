# Berete Jewellers — contexte du projet (à lire avant toute tâche)

Ce fichier garde tout le contexte du projet, pour Claude Code et pour Claude (chat). Le détail technique est dans
`README.md` ; ici : le client, les décisions, ce qui reste à faire. Mettre à jour la section « État » à chaque grosse étape.

## Le client et le projet
- **Berete Jewellers** (Instagram @beretejewellers) : haute joaillerie sur mesure, **la maison est basée à Dubaï**.
  Fondateur : **Yoni Berete** (Fondateur & Directeur artistique). Clients : footballeurs, clubs (Inter Milan, VfB
  Stuttgart), personnalités. La Belgique, Bruxelles et Anvers apparaissent **uniquement dans son histoire** (page La
  Maison, sa biographie à lui, voulue ainsi) ; ailleurs, la maison reste à Dubaï.
- Site fait par **Malik** (développeur, Marseille). Démarré sur ODORO (son générateur de sites), puis exporté ici et
  poursuivi avec Claude Code. Repo : github.com/MalikosDM/Berete.
- Réunion de validation avec Yoni le **9 novembre 2026** : site **approuvé** (stories façon Instagram, pages pièces,
  6 langues). Résumé et transcription chez Malik (Fathom).

## Façon de travailler avec Malik
- Il ne code pas : réponses **en français, simples, sans jargon**, courtes. Pas de compte rendu technique (SHA, CI…).
- Il veut voir le projet avancer et en ligne ; ne le solliciter que pour une vraie décision.
- Un seul prompt / une seule passe qui couvre tout, plutôt que des petites étapes.
- Toujours vérifier soi-même (Playwright, ordinateur 1440 px + iPhone 390 px) avant de dire que c'est fini.
- Les captures des tests et de l'audit (`verification/`) restent sur le Mac seulement : hors de Git depuis le 25/11/2026
  (les anciennes restent dans l'historique de Git). Le Mac et le disque externe sont presque pleins : supprimer les
  fichiers de travail après usage, et garder sur le disque seulement les planches utiles (`_verif/`).
- **Depuis le 23/12/2026, tout le projet est rangé dans `~/Site Yoni/`** (plan : `00 - LISEZ-MOI (plan du dossier).md` ; où était
  chaque fichier avant : `99 - Où étaient les fichiers avant.txt`). Le dépôt : `~/Site Yoni/01 Code du site/berete-jewellers-git`
  (ouvrir Claude Code dans ce dossier). **Captures d'une vérification : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/AAAA-MM-JJ - sujet/`**
  (jamais dans Téléchargements ; les tests : `capturesDir("sujet")` de `tests/support/captures.ts`, `BERETE_CAPTURES` pour un autre
  dossier). Maquettes : `~/Site Yoni/04 Maquettes et visuels/03 Espace client/AAAA-MM-JJ - sujet/`. Prompts de Malik :
  `~/Site Yoni/03 Prompts Claude Code/` (« AAAA-MM-JJ - sujet.md »). Les chemins ont des espaces et des accents : toujours entre
  guillemets dans le shell, des arguments séparés pour les outils (`execFileSync`, `spawn`), jamais `URL.pathname` pour un fichier
  (`fileURLToPath`).
- Vérifications toujours **sans le son** (demande de Malik, 20/11) : les tests importent `test` de `tests/fixtures.ts`
  (iPhone/WebKit : volume réel des vidéos à 0) et Chromium tourne avec `--mute-audio`. Tout nouveau test ou script garde ça.
- Vérifier en local : `SITE_URL=http://localhost:3001 npm run build`, `npm run build:server`, `npm start`, puis
  `npm run verify` (sans `SITE_URL`, les aperçus de liens n'ont pas d'image et leur test échoue).
- **Depuis le 07/12/2026 (Malik), une vérification ne compte que faite EN LIGNE** (beretejewellers.com avec le pass de test) ; le build
  local ne sert qu'à essayer. Images et vidéos cassées : `tests/broken-media.spec.ts` en ligne (toutes les pages, EN et FR, ordinateur
  et iPhone, jusqu'en bas de chaque page).

## Règles non négociables
- Couleurs : noir #0A0A0A, blanc #FFFFFF / #F4F2EF, accent unique **or rose métallique** (#9C5B4F → #E8B4A0 → #B76E79)
  pour les boutons, liens et traits. **Aucun bleu** dans l'interface (le bleu des photos Inter est normal).
  Exception voulue par Yoni : chaque pièce a son **univers** (`src/data/themes.ts`, modifiable dans l'admin) : fond
  plein écran (fond IA, sinon composition), police du titre, entrée cinématique (une seule fois par visite), effets au
  scroll, filigrane. Ses couleurs vivent seulement dans le fond, le titre et les effets, toujours sombres derrière les
  textes (contraste AA) ; boutons et liens restent en or rose. L'univers Inter a un **fond bleu nuit** (stade de nuit).
  **Depuis le 10/12/2026 (Yoni)** : tout bouton d'action est **plein** (dégradé or rose, mots foncés : `btn-primary` ; `btn-secondary` en
  or rose profond, mots blancs ; « Enter the World » des cartes : `.card-enter`). **Depuis le 11/12/2026 (Yoni), plus aucun vert** :
  WhatsApp en contour or rose (mot et icône or rose, fond transparent, même hauteur que le bouton plein à côté) partout (boutons,
  icône ronde du haut `data-wa-header`, barre du téléphone `data-wa-button` ; règle `a[href^="https://wa.me/"]` de `src/index.css`).
  **Depuis le 16/12/2026 (Yoni), l'or rose de l'interface est champagne** : `--champagne` #D9B89C de `src/index.css` (une seule ligne à
  changer ; ses teintes claire et profonde en découlent) pour les boutons pleins (mots foncés, contraste AA), les traits, les filtres
  choisis, WhatsApp en contour ; jamais de mots clairs (`text-white`, `text-bone`, `text-rose-light`…) sur un bouton plein (contrôle
  `tests/logo1612.spec.ts`). **Logo** : le monogramme BRT seul en haut à gauche (`mark.<v>.svg`, `npm run brand`), le nom de la maison
  au centre de la barre.
- Lisibilité mobile : texte ≥ 16 px, contrastes AA, boutons ≥ 48 px.
- **Jamais de tiret long — ni – dans un texte visible ; écrire comme une vraie maison de joaillerie, sans tics d'IA.** (Yoni, 10/12/2026.)
  Le nom d'une pièce s'écrit « Personne · Pièce » sur une ligne (cartes, menus, onglet, partage) ; dans un grand titre, la personne
  en petit au-dessus (`TitleLines` de `src/lib/pieceName.tsx`) ; un intertitre numéroté s'écrit « 01 · TITRE » (`Numbered` : le
  numéro sur sa petite ligne). Contrôle en ligne : `tests/tirets1012.spec.ts` (toutes les pages, 6 langues, onglet et partage).
- Vidéos de l'accueil et de /process pilotées par le scroll (jamais d'autoplay ni de boucle).
- Ne jamais inventer de chiffres (carats, poids, prix, heures) : textes des pièces = brouillons à faire valider par Yoni.
- Ne jamais utiliser le dossier « 99 - NE PAS ENVOYER (a valider) ». Visuels Dragon Ball / Goku : **droits à confirmer
  par Yoni** avant la mise en ligne publique.
- Numéro WhatsApp, email, Instagram : uniquement dans `src/lib/site.ts`.
- Textes du site : le fichier de Yoni « 01 Wording du site (EN-FR) » fait foi (anglais et français exacts) ; les 4 autres
  langues traduisent l'anglais. Signatures à garder : « Made by us. Inspired by you. » / « Créé par nous. Inspiré par
  vous. », « Your story, in diamonds. » / « Votre histoire, en diamants. ». Bouton de chaque pièce : « Enter the World » /
  « Entrer dans l'univers ». Catégories Pendants/Chains/Rings/Watches inchangées.
- Une pièce retirée n'est jamais supprimée : elle passe en « non publiée » (case dans l'admin), son adresse redirige
  (301) vers son joueur, sinon /creations (`npm run redirects` pour Vercel).
- Mise en ligne : un envoi sur GitHub (main) met à jour le site sur le VPS tout seul (2 à 5 min) : https://beretejewellers.com
  (adresse de secours https://85-190-121-137.sslip.io, jamais indexée). La copie Vercel (berete-nxsp.vercel.app) redirige
  chaque adresse (301) vers le domaine (`MOVED_TO` de `scripts/vercel-redirects.ts`, `npm run redirects`).
- **Site en construction** tant que Yoni ne l'ouvre pas : le public ne voit que « Coming soon » ; le vrai site seulement avec
  le mot de passe d'accès privé (voir « Passe site en construction »). Ne jamais l'ouvrir sans son accord.

## Où sont les fichiers (Mac de Malik)
- Sur le Mac, `~/Site Yoni/` (rangé le 23/12/2026) : `01 Code du site` (le dépôt), `02 Échanges avec Yoni` (ses 34 textes, ses
  WhatsApp, ses retours, appels, photos de référence), `03 Prompts Claude Code`, `04 Maquettes et visuels`, `05 Vérifications du site`,
  `06 Devis et suivi`. Les photos WhatsApp de Yoni du 22-23/11 et ses 3 fichiers Rhino (lus par `scripts/cutouts.mjs`,
  `scripts/extra-media.mjs`, `scripts/atelier-1112-media.mjs` : « wa:<fichier> ») : `~/Site Yoni/02 Échanges avec Yoni/02 WhatsApp
  du 22-23 novembre (photos, captures, fichiers 3D Rhino)/`, noms des fichiers inchangés (`BERETE_WA_DIR` pour un autre dossier).
  Une seule photo citée y manque, et manquait déjà avant le rangement : « WhatsApp Image 2026-11-23 at 09.43.30.jpeg » (le dessus de
  la bague Inter en pendentif sur noir) ; sa version du site reste ; tant qu'elle manque, `extra-media` sans `--only` s'arrête sans rien changer.
- **Depuis le 19/11/2026, tous les fichiers du projet sont sur le disque externe** `/Volumes/Disque externe/` (plus rien
  sur le Bureau) : `Berete - Dossiers icloud`, `Berete - Stories`, `Berete - Croquis`, `Berete - La Maison`,
  `Berete - 3D`, `Berete - Envoi ODORO`, `Berete - Boutique Bijoutier (export ODORO)`, `Berete - Telechargements`
  (photos WhatsApp de Yoni, photos joueurs SnapInsta, ancienne archive du repo). Le logo est dans
  `Berete - Stories/berete_jewellers-cropped.svg`. Les scripts (`import-media`, `universes`, `verify:3d`) lisent ces
  dossiers par défaut (`BERETE_DISK` pour un autre disque) : **brancher le disque avant de les lancer** ; sans lui,
  `npm run import-media` s'arrête sans rien modifier.
- Photos et vidéos HD envoyées par Yoni (19/11/2026) : disque externe `/Volumes/Disque externe/Berete - Dossiers
  icloud/` (35 dossiers « NN Nom », noms donnés d'après les photos, pas par Yoni ; `00 Contexte Yoni` = ses textes :
  wording, biographie, citations, pièces à retirer). Choix des photos : `scripts/hd-media.mjs`, puis
  `npm run import-media -- --only=hd`. Ne jamais modifier ces fichiers.
- Photos des joueurs en maillot : `00 Contexte Yoni/Photos joueurs en maillot/` (un dossier par joueur, cadrages dans
  `scripts/player-media.mjs`, puis `npm run import-media -- --only=players`). Fonds IA des univers :
  `00 Contexte Yoni/Univers IA (propositions)/` → `npm run universes` (agrandis à 2560 px par Swin2SR, originaux
  agrandis dans `.local/universes`, jamais dans Git ; polices libres copiées dans `public/fonts/universe`).
- Photos personnelles de Yoni pour La Maison : `Berete - La Maison/` (voir LISEZ-MOI), ou l'admin.
- Médias des stories (Instagram, triés) : `Berete - Stories/` (30 dossiers « NN Nom », couvertures dans
  `00 Couvertures`). Relancer `npm run import-media` après ajout.
- Photos et vidéos du site : `Berete - Envoi ODORO/`. Photos de la boutique : `Berete - Boutique Bijoutier (export ODORO)/`.
  Croquis : **`Berete - Croquis/Croquis main de Yoni (site)/`** (depuis le 20/11/2026 : la main de Yoni qui dessine
  chaque pièce, un `<slug>.jpg` en 3:4 par pièce, 28 pièces ; `BERETE_SKETCHES_DIR`, puis
  `npm run import-media -- --only=sketches`). Les anciens croquis à la racine de `Berete - Croquis/` ne servent plus qu'aux
  pièces absentes de ce dossier (les 9 pièces retirées). Dragon Ball garde son premier dessin (stories).
- Fichiers 3D de Yoni : `Berete - 3D/fichiers de test/ZN1242-bj001.glb` (bracelet iJewel3D). Les 4 STL (ZN1059 collier,
  zp1864 pendentif, 0542, ZR0982 bague) ne sont plus sur le Mac ni sur le disque : les remettre dans `Berete - 3D/`
  (`npm run verify:3d` les y cherche ; une copie de chacun reste dans `storage/models/*/original.stl`, importée dans l'admin). Ses fichiers sortent de
  **Rhino** : demander les **.3dm** (gardent métal et pierres séparés ; depuis le 26/11 le site maille lui-même les surfaces
  enregistrées sans maillage de rendu).

## Passe « identité Berete » (fichiers de Yoni du 19/11/2026) — état au 19/11/2026
- [x] **Wording** de Yoni sur tout le site (menu, accueil, Créations, pièces, The Berete Circle, Championship rings,
      The Atelier, Signature Trunks, The Bespoke Journey, The House, Private Enquiries, phrases d'introduction, titres
      Google et aperçus de liens), anglais et français exacts, espagnol, allemand, néerlandais et arabe traduits (à faire
      relire par des natifs, surtout l'arabe). Adresses inchangées (/players, /boxes, /process, /about, /contact).
- [x] **10 pièces retirées** (Jack ; Thuram Infinity, Snowflake, Jesus Piece, Signet, T-Monster ; Jeff Chabot JC ;
      Nianzou NZ pendentif et bague ; Eweka 999) : non publiées, invisibles partout, adresses redirigées (301).
      Jeff Chabot et Sidney Eweka sortent du Cercle (page redirigée vers /players).
- [x] **La Maison** : biographie de Yoni en 12 chapitres (texte français tel quel), 3 citations (01 L'Identité,
      02 La Philosophie, 03 Le Parcours), emplacement photo par chapitre (invisible tant que vide).
- [x] **Photos HD** : 15 pièces du site passées en HD (photos fond noir en premier), 15 brouillons non publiés créés
      pour les dossiers sans pièce (titre = nom du dossier, « Made for » à valider), écrin Signature Trunk (dossier 35)
      en tête de Signature Trunks, vidéo d'ouverture de l'Atelier remplacée par un vrai plan horizontal (dossier 24).
- [x] **Un univers par pièce** (29 pièces publiées) : thème modifiable dans l'admin (« Univers de la page »).
- [ ] Yoni : envoyer ses photos personnelles pour La Maison, relire les textes (dont les traductions), confirmer les
      droits Dragon Ball. (Les 15 brouillons sont publiés depuis le 20/11 : voir « Passe toutes les photos ».)

## Passe « détourages et vitrine » — état au 20/11/2026
- [x] **Détourages** refaits depuis les photos HD d'origine (disque) : détourage de macOS (Vision, sur le Mac, sans rien
      télécharger ; le modèle BiRefNet exige du code téléchargé, refusé), puis bords redessinés au pixel près, couleurs
      des bords nettoyées, chaîne qui sort de la photo en fondu, marge transparente. `npm run cutouts`
      (`scripts/cutouts.mjs` : choix des vues ; `scripts/cutouts.py` ; `scripts/cutout-mask.swift`), WebP transparents
      480/960/1600 px dans `public/media/cutouts`, liste dans `src/data/cutouts.generated.json`. 56 vues, 22 pièces.
- [x] **Vitrine multi-vues** à l'ouverture (`src/components/Showcase.tsx`) : ordinateur, vue principale au centre, les
      autres autour en profondeur (flottement, relief à la souris, clic = échange) ; iPhone, glissement + points. Par
      défaut sur les 5 univers prioritaires et partout où il y a 3 vues propres ; sinon une seule vue détourée.
      Admin : « Vitrine de l'ouverture » par pièce (auto / une vue / multi-vues, choix et ordre des vues) et onglet
      **Détourages** (damier + noir, Exclure/Rétablir). Aucun bijou coupé (test automatique sur les 29 pièces, 1440 et 390 px).
- [ ] Photo actuelle gardée (pas de photo propre du bijou seul) : JL (photo coupée en bas), Loïs Openda, Flâneur (retiré
      le 21/11), chaîne torsadée de Kevin Schade, les 3 montres. Demander à Yoni des photos sur fond noir de ces pièces.

## Passe « making-of : Entrer dans l'atelier » — état au 19/11/2026
- [x] **Vidéos web** : `npm run import-media -- --only=films` (choix par pièce dans `scripts/film-media.mjs`, faits à
      l'œil). Depuis le 21/11, chaque film part de son original de « Videos HD/ » (même numéro que la copie de « Videos/ ») :
      voir « Passe films en HD ». Le choix d'après le nom du fichier est supprimé (il prenait d'autres films que ceux choisis).
      Le dossier 08 « Fabrication atelier (divers) » contient les making-of de VfB (HD), T-Serpent et Samuel Ballet.
      Ordinateur : H.264 1080p ; mobile : copie légère (720p, 540p depuis une petite vidéo) ; 6 images d'aperçu ; `public/media/films`.
- [x] **Page pièce** : passage « Enter the Atelier » / « Entrer dans l'atelier » après les photos, atelier plein écran
      (`src/components/AtelierRoom.tsx`) : fabrication puis « The Final Reveal », son coupé au départ, lecture après le
      clic seulement, sortie bouton / Échap / geste retour. Sans vidéo de fabrication : pas de passage.
- [x] **Page The Atelier** : section « Every Piece, Its Making-of » (vignettes des pièces publiées, même atelier, lien
      « Enter the World »). Admin : « L'atelier de la pièce » (vidéos ou aucune, image d'aperçu).
- Making-of en ligne (11) : Dragon Ball (HD), VfB (HD), croix Tillman (HD), Inter, OKA, octogone Okafor, Ruby T,
  T-Serpent, Samuel Ballet, Tulips (vidéo téléphone à l'établi), AS (vidéo téléphone, polissage). Sans fabrication : Kenan
  Yildiz, The Hand, Butterfly, maillot d'Okafor (pièce finie seule, prête), Safi Link et les autres (aucune vidéo).
- [ ] Yoni : envoyer les originaux des 4 films restés en 720p (voir « Passe films en HD ») et les making-of manquants
      (Butterfly, maillot d'Okafor, Kenan, The Hand, Safi Link…) ; confirmer que 08/v21 est bien le Jesus piece de Samuel Ballet.

## Passe « portraits et univers immersifs » — état au 19/11/2026
- [x] **Portraits** : 17 joueurs avec une photo HD en maillot (Eljero Elia sans maillot, avec son trèfle), cadrée sur
      le visage et le maillot (4:5), étalonnage de série léger, champ « Photo de profil » de l'admin rempli ; photos en plus
      dans « En images » sur leur page. Gardés : Angelo Stiller (initiales : photo trop petite, de dos), Sambi Lokonga et
      Tanguy Nianzou (captures de stories). Keita Losene (MMA) dans « Athlètes », sans club.
- [x] **Univers immersifs** sur les 29 pièces publiées : 5 fonds IA (Dragon Ball, Butterfly, Inter, VfB, tunnel
      d'Okafor pour ses 3 pièces) ; 13 polices de titre libres ; entrées (flash d'énergie, fumée qui se dissipe, vingt
      étoiles, envol de papillons, lumières du tunnel, projecteur, éclat, pétales, pluie, rouages) ; effets au scroll
      (braises, éclairs, lignes de vitesse, papillons, confettis, pétales, étoiles, brume) ; impact à l'ouverture d'une
      photo (Dragon Ball) ; filigranes (力, OKA, T, AS, JL, L, TM, FAM). Admin « Univers de la page » : univers, fond (IA,
      image envoyée ou composition), police, entrée, effets, filigrane, couleurs, texture, lumière, « Rejouer l'entrée ».
- [x] **Aimant** sur le film de « The Bespoke Journey » (/process) : à chaque arrêt, la page glisse au centre du texte
      le plus proche (`magnet="strong"` de `src/components/ScrollVideo.tsx`) ; libre au début et à la fin du film, annulé
      par le moindre geste. L'accueil garde son aimant doux.
- [ ] Yoni : valider les fonds IA et l'ambiance de chaque univers ; droits des photos des joueurs (photos d'agences et
      de clubs) ; photo HD d'Angelo Stiller ; fonds IA des 22 autres pièces à générer (idées dans le rapport du 19/11).

## Passe « capsules » (pages des pièces) — état au 20/11/2026
- [x] **Logo officiel de l'Inter** dans « Created exclusively for » (le fichier du club, logo 2021, FC Internazionale Milano
      / Bureau Borsche, pris sur Wikimedia Commons, jamais retouché : `src/assets/clubs/inter-milan.svg`, servi tel quel).
      Ajouter le logo d'un autre club = déposer `src/assets/clubs/<adresse du club>.svg` (`src/lib/clubs.ts`).
- [ ] **Yoni doit valider l'utilisation des logos de club** (marques déposées), Inter compris.
- [x] **« The Art of Detail » en 3D** (`src/viewer/DetailViewer.tsx`) : quand la pièce a un modèle 3D, il tourne lentement au-dessus
      de la liste des détails, fils fins et étiquettes accrochés à la pièce (titre sur ordinateur, numéro sur téléphone),
      une étiquette dont le point passe derrière s'efface puis revient. Admin : « Les détails sur le modèle 3D » (Placer,
      puis un clic sur la pièce). Points gardés avec la pièce (`detailPoints`, liés au modèle). Seule l'Inter a des détails
      écrits : la 3D annotée attend son fichier 3D. Testé seulement en local (ZN1242 posé sur l'Inter puis retiré).
- [x] **Genkidama** pour la pièce Dragon Ball (page et story) : fond noir, sphère de lumière qui respire, particules qui
      montent vers elle (`npm run universes -- --only=genkidama`, effet « genkidama »). Rien d'officiel Dragon Ball. La chaîne
      de Kevin Schade n'était pas dans l'univers Énergie (univers de la Maison, soie) : inchangée.
- [x] **La vidéo du produit fini en premier** (depuis le 23/11 : plus à l'entrée, dans sa section « La pièce achevée ») en entrant dans une capsule (`src/components/PieceFilm.tsx`), une fois par visite,
      avec le son (sinon muette avec un bouton son en vue), dans un cadre aux couleurs de l'univers ; « Voir la pièce »,
      Échap ou la fin de la vidéo la ferment ; « Voir le film » la relance. 13 pièces : Inter, VfB, OKA, octogone et maillot
      d'Okafor, croix Tillman, AS, Ruby T, T-Serpent, Tulips, Kenan, The Hand, Butterfly (vidéos regardées image par image ;
      maillot : le petit edit 32/v03 plutôt que le film de livraison). Dragon Ball depuis le 21/11 (son montage 13/v01).
      Sans vidéo : Samuel Ballet, Safi Link et les pièces tirées des stories. Mobile en 720p.
- [x] **Vidéos HD** : arrivées le 21/11 (94 originaux), voir « Passe films en HD ».
- [ ] Yoni : fichiers 3D des pièces (.3dm de préférence), d'abord la bague Inter (ses 9 détails attendent leurs points) ;
      vidéos du produit fini des pièces qui n'en ont pas ; la vidéo de The Hand montre un personnage d'anime gravé sur
      l'écrin (droits, comme Dragon Ball).

## Passe « l'espace client : deux directions sur deux liens publics pour Yoni » (prompt de Malik du 20/12) — état au 21/12/2026
- Malik a refusé la direction B en ligne ; deux nouvelles directions faites à partir des vraies layers GetLayers :
      `~/Site Yoni/04 Maquettes et visuels/03 Espace client/2026-12-20 - 2 directions GetLayers/` (`direction-1/` « le musée » : Spectra Salon, Laocoön, Era Dial ;
      `direction-2/` « l'horizon » : Mirror Hall Salon, Lumen ; `getlayers-preuve.md`, planches). Registre : PAT-69 à PAT-72.
      **L'espace client en ligne (direction B) n'est pas touché tant que Malik n'a pas choisi.**
- [x] **Deux aperçus**, un par direction, chacun sur une adresse secrète (jeton de 16 caractères tirés au hasard) qui passe la porte « Coming soon » :
      les liens complets sont seulement dans `.local/apercu-espace-client.txt` (jamais dans Git : le dépôt est public). `server/apercu.ts`
      (`previewOf` : l'adresse, sans « .. », et l'empreinte SHA-256 du jeton comparée en temps constant ; `apercu(dist)` sert la page et
      ses fichiers, `noindex, nofollow`) ; dans `gate()` de `server/access.ts`, seulement GET / HEAD d'un lien valide. Le dossier
      `/apercu-espace-client/` lui-même, un mauvais jeton, le jeton d'une direction sur l'autre, `…/index.html` : refusés. Rien au
      plan du site. Changer un jeton = sa nouvelle empreinte dans `TOKENS`.
- [x] **Contenu** (`public/apercu-espace-client/`, 33 Mo, refait par `~/Site Yoni/04 Maquettes et visuels/03 Espace client/2026-12-20 - 2 directions GetLayers/_travail/build_apercu.py`,
      sources `_travail/apercu/` : `shell.html`, `apercu.js`, `ring.js`, `bundle.mjs`) : une page par direction qui enchaîne Salon,
      commande, messagerie dans des cadres (`#salon`, `#commande`, `#messages`) ; en-tête sur ordinateur, barre du bas sur iPhone ;
      la bague tourne sous le doigt (72 vues), « 6 / 10 » ouvre les dix étapes, les bulles bougent ; « Pay », « Account » et l'envoi
      d'un message montrent « Aperçu » et n'envoient rien ; « Aperçu, direction N » en bas. Données de la démo seulement : aucun appel
      à l'API, aucune adresse extérieure (three.js 0.143 et 0.184, lenis, polices : tout servi par le site ; le script refuse `file://`,
      `/Users/`, `_travail`, `storage.getlayers.ai`, `unpkg`, Google Fonts ; avant de le relancer, retélécharger three.js 0.143.0 et 0.184.0
      par `npm pack` dans `three/v<version>/package` du dossier de travail que lit `apercu/bundle.mjs`). Aperçu WhatsApp : « Berete Jewellers · Private Atelier »
      et une image 1200 × 630 de la commande de la direction.
- Vérifié en ligne (commit 47b4261c), sans aucun cookie du site : les deux liens sur Chrome ordinateur, Safari ordinateur et iPhone
      (`node .local/scripts/apercu-2012.mjs <lien> <dossier> <chrome|webkit> <ordinateur|iphone> [4g]`) : aucune erreur, aucun appel à
      l'API, la bague tourne, les étapes s'ouvrent, les bulles bougent ; 4G simulée : premier écran en 2,2 à 3,0 s ; l'accueil, /fr,
      /creations, un mauvais jeton montrent toujours « Coming soon » ; `espace-client1512-online` réussi (Chrome, Safari, iPhone).
      Captures et planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-20 - apercu espace client/` (`accueil-sans-pass-*` : la porte du site).
- [x] **La bague entière, nette, à sa place** (capture de Malik du 20/12 au soir : coupée de côté, trop grande, floue ; PAT-72) : 72 vues
      refaites par notre moteur 3D (`node .local/scripts/ring-2012b.mjs <dossier> <taille> <élévation> "az;az;…"`, le laboratoire `/labtp`
      lancé par `npx vite --port 5199`) dans un même carré : la sphère qui entoure la bague, au centre, 8 % de marge (vue de face, de
      côté, jamais coupée). `_travail/vues.py` refuse une vue qui touche son bord et écrit trois séries (`_travail/media/vues/` : 2 000 et
      1 600 px en AVIF, 1 200 px en WebP) et `vues.json` (le contour de toutes les vues, `wide` = la plus large). `apercu/ring.js` prend
      la plus petite série qui donne au moins 2 pixels d'image par point d'écran (WebP si pas d'AVIF), plus aucun recadrage, fondu juste
      entre deux vues, retour de face 1,6 s après qu'on la lâche ; les vues arrivent dans l'ordre (vue d'arrivée, face, petit tour,
      voisines), trois à la fois. Placement (`placeRing()` de `build_apercu.py`) : direction 2, la vue la plus large à 70 % du diamètre
      de l'anneau de Lumen, le contour de toutes les vues à 0,9 rayon au plus au-dessus de l'horizon, reflet sous la bague ; direction 1,
      dans l'Era Dial (`BereteRing.fit`). Dossier des vues nommé par son empreinte (`vues-<empreinte>`, gardé un an par le navigateur).
      Vérifié en ligne (commits ebd36694, dedd0ae3), sans cookie, Chrome et Safari ordinateur, Safari iPhone, de face, des deux côtés et
      pendant le geste (`node .local/scripts/bague-2012b.mjs <lien> <dossier> <chrome|webkit> <ordinateur|iphone>`) : aucun pixel sur le
      bord des 216 vues servies, bague entière à l'écran, 2,1 à 4,1 pixels par point, 0,83 du rayon de l'anneau et 0,94 du cadran au plus ;
      400 Ko/s : bague dessinée en 2 à 3 s (`.local/scripts/premier-2012b.mjs <lien> <Ko/s>`). Captures et planche
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-20 - apercu espace client (2)/planche-bague.jpg`.
- **Piège** : sur une connexion lente, 72 images demandées d'un coup partent ensemble et la première attend les autres (Chrome : 7 s,
      la bague invisible) : une file de trois, la vue utile d'abord.
- Échecs anciens, sans lien (déjà là avant, ils vérifient une mise en page d'avant) : `home` 79 (ordre des écrins), `home` 196 (axe),
      `site` 32 (petit texte de l'accueil sur iPhone), `site` 143 et 355.
- [ ] Malik / Yoni : choisir une direction (ou des morceaux de chacune) ; ensuite seulement, refaire l'espace client en ligne et retirer
      les deux aperçus (`server/apercu.ts`, `public/apercu-espace-client/`).

## Passe « The Private Atelier : direction B, dernières finitions » (prompt de Malik du 19/12 au soir) — état au 19/12/2026
- Registre : PAT-65 à PAT-68. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-19 - espace client (2)/en-ligne/` (vues par un vrai client), planche des bords
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-19 - espace client (2)/bords-bague-200.jpg` (200 %, au repos et 2 s après un geste, 1024 et iPhone, avant / après).
- [x] **Bords de la bague** : deux causes. 1) Moins de pixels que l'écran au repos (1024 sans carte graphique 0,75 ; iPhone 1,5 pour 3) :
      `QualityGovernor` (`src/viewer/tp/quality.ts`) n'allège plus qu'en mouvement (`motion()`), au repos les pixels de l'écran
      (`restScale` de `TpStage.tsx` : jusqu'à 3 par point, 3,2 millions de pixels au plus) ; la toile dit `data-motion="moving|still"` ;
      l'élan invisible de la souris (des secondes sous 0,2 pixel) coupé net, l'image se refait dès l'arrêt. 2) **Sur une toile
      transparente, le bord était coupé en tout ou rien** : en RGBM, l'alpha porte le multiplicateur de la couleur, le bord venait de la
      profondeur de la dernière image seule (`ScreenPass.glsl` de threepipe) ; les images accumulées ne lissaient jamais le contour.
      `engine.ts` : `rgbm: !o.transparent` (demi-flottants, l'alpha accumulé avec la couleur), `maxHDRIntensity: 16` (le plafond du RGBM :
      couleurs inchangées, écart moyen 0,3 à 1,3 sur 255). Mesuré en ligne sur le contour de l'anneau à 1024 : 11 % → 59 % des colonnes
      adoucies sans carte graphique, 62 % avec.
- [x] **Tablette** : le panneau des messages (`[data-chat-panel]`) posé en bas de l'écran, à la hauteur de sa conversation (`space-1912.css`).
- [x] **iPhone, « Customise »** : la ligne des pierres tient dans l'écran (`[data-configurator]` en `grid-cols-[minmax(0,1fr)]`,
      `JewelViewer.tsx`), au début (« STONES » entier), fondu à droite (`data-more`) ; `useScrollRow` la cale au début quand le choix y
      est visible ; la bague sous la pastille « Customise » (`reserveTop` de `JewelViewer`, mesuré par `Design.tsx`).
- [x] **Ordinateur** : la conversation de la hauteur de la colonne de gauche jusqu'au bas de « We need from you » (`--dock-h`, mesuré par
      `ClientProject.tsx`), collante (`.commission-chat-column`, `align-self: stretch`) à côté du design, du devis, du journal, des
      documents et de l'historique, maintenant dans la colonne de gauche dès 1 200 px.
- Tests : `espace-client1912` vérifie les quatre points (au repos la toile aux pixels de l'écran, aussi 2 s après un geste ; la ligne des
      pierres ; la conversation à la hauteur de la colonne et visible en bas de page ; le panneau de la tablette) ; `espace-client1512`
      reprend une navigation interrompue dans Safari. En local : `espace-client1912`, `1812`, `1612`, `1512`, `private-atelier`,
      `moteur3d1612`, `cadrage1712`, `client3d`, `logo1612` réussis (Chrome, Safari, iPhone). En ligne (commits 0ef2039d, 1c8a4570 ; pass de
      test, sans session admin) : `espace-client1512-online` et `logo1612` réussis sur Chrome, Safari et iPhone, et sondes en ligne comme un
      vrai client (bords, conversation collante à 1440 et 1280, panneau de la tablette, ligne des pierres).
- **Pièges** : une capture pleine page montre un élément collant à sa place du haut seulement (ce n'est pas un défaut). Un élément de
      grille qui doit rester collé tout du long a besoin de `align-self: stretch` quand la grille est en `align-items: start`. Playwright n'a
      ici que le Chromium sans écran (sans carte graphique) : pour la carte graphique du Mac, `channel: "chrome"` et `headless: false`.
- [ ] Les tests en ligne qui ont besoin d'une session admin (`espace-client1912`, `1812`, `1612`, `1512`, `private-atelier-online`) :
      à repasser en ligne avec l'accord de Malik (`bash .local/scripts/adminpass.sh 90`).

## Passe « The Private Atelier : direction B » (choix de Malik parmi les 3 maquettes GetLayers du 19/12) — état au 19/12/2026
- Maquettes : `~/Site Yoni/04 Maquettes et visuels/03 Espace client/2026-12-19 - 3 directions (A, B, C)/direction-B/` (1 commande ordinateur, 2 commande iPhone, 3 messagerie iPhone,
      4 Salon ordinateur, 5 Salon iPhone). Registre : PAT-59 à PAT-64. Styles : `src/styles/space-1912.css` (verre « Altitude » de
      GetLayers : `--b-glass`, panneau `.piece-panel`, segments `.seg`, capsule `.need-capsule`, `.where-line`, conversation
      `.commission-chat-dock`, Salon `.salon-*`, History `.history-*`).
- [x] **Commande** (`ClientProject.tsx`, `Where.tsx`, `Design.tsx`) : la pièce en grand (`fill`/`share` = `STAGE_SHARE`, mesurée 70 % de sa
      zone), réglages derrière « Customise » (`data-customise-open`, `choicesOpen` de `JewelViewer`, `data-customise` sur la racine),
      étapes, « 6 / 10 Step » (`data-step-count`), nom de l'étape (`data-step-name`), un seul montant restant (`data-remaining`,
      `remaining` de `src/lib/commission.ts`), « We need from you » (`data-commission-need`, un bouton), liens (`data-commission-links`),
      History (`History.tsx`, `data-history-event`) ; la carte du devis « Amount after the design fee » (`data-quote-after-fee`).
      La note de l'étape suivante seulement quand Berete l'a écrite (`data-next-step`).
- [x] **Conversation** (`Messages.tsx`) : plus aucune ligne d'événement (elles sont dans History) ; sur ordinateur, courte, posée en bas
      (le panneau à sa hauteur, `max-height` à l'écran), longue, elle défile dedans ; iPhone : le champ de la page (`data-chat-inline-field`)
      ouvre la messagerie plein écran, l'étape rappelée en haut (`data-chat-reminder`) ; envoi champagne sur iPhone et tablette, discret
      sur ordinateur quand la page a déjà son bouton plein (`data-send`).
- [x] **Salon** (`Salon.tsx`) : « Welcome back », le dernier message, ses réponses et son champ à côté de la carte de la commande.
- [x] **En-tête d'un vrai client** (sans le pass du site : `PrivateApp` de `src/App.tsx`) : le monogramme seul à gauche, le nom au centre dès
      768 px (il avait gardé l'ancien logo : les tests avec le pass ne le voyaient pas).
- [x] **3D** : un cadre avec sa propre part (`share` de `TpStage.tsx`) laisse ses boutons du bas jusqu'à 55 % de sa hauteur (30 % sinon) :
      sur iPhone, « Customise » ouvert, la bague reste au-dessus de ses choix ; « Drag to turn » ne compte plus dans le cadrage.
- Tests : `tests/espace-client1912.spec.ts` (la pièce ≥ 60 %, Customise, un seul montant, History, aucun événement dans la conversation,
      l'en-tête vu par le client ; conversation courte sans vide, longue qui défile, champ de l'iPhone ; Salon) ; `1812`, `1612`, `1512`,
      `private-atelier` mis à jour. En ligne (commits 7ee28b50, 3a01b751, 69236252 ; session admin avec l'accord de Malik, supprimée après) :
      tous réussis sur Chrome, Safari et iPhone ; démo recréée. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-19 - espace client/en-ligne/`
      (`.local/scripts/shots-1912-espace.mjs`, sans `ACCESS_TEST_TOKEN` = l'écran d'un vrai client), planche
      `planche-maquette-vs-site.jpg` (`.local/scripts/planche-1912-espace.py`).
- **Pièges** : un client sans le pass voit l'en-tête de `PrivateApp`, pas celui de `Navbar.tsx` : un test qui veut l'écran du client
      ouvre l'espace sans le pass (`clientContext`). Dans l'aperçu réduit de l'admin, Safari montre la photo de chargement de la 3D sur un
      rectangle noir (le fondu ne passe pas dans le cadre réduit) ; un vrai client ne le voit pas (vérifié image par image en ligne).
      Les barres de l'admin restent en haut, sur deux lignes dans Safari à 1 280 px : un test qui clique dans l'aperçu amène sa cible
      au milieu de l'écran (`clickSeen`).

## Passe « The Private Atelier : refonte de l'expérience » (prompt de Malik du 18/12) et « logo et boutons » (Yoni, 16/12) — état au 18/12/2026
- Registre : LOG-01, BTN-05, PAT-48 à PAT-58 (fin de `docs/demandes-yoni.md`). Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-18 - espace client/`
      (`.local/scripts/shots-1812-espace.mjs`, local ou en ligne) et `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-18 - retours Yoni 16-12/{avant,apres}/`
      (`.local/scripts/shots-1612-logo.mjs`).
- [x] **Une commande = une page** (`src/pages/atelier/ClientProject.tsx`, `src/components/atelier/commission/Where.tsx`,
      `src/lib/commission.ts` : `stateOf`, `statusOf`, `columnsOf`, tout calculé depuis la commande ; `src/styles/space-1812.css`) : la 3D
      sans cadre (`data-stage`, bords fondus), la phrase (`data-commission-status`), les 10 étapes (`data-commission-steps`), trois
      colonnes `data-column` = done / next / needed (l'action `data-needed-action`, un seul bouton plein). Ordinateur dès 1 200 px :
      la conversation à droite (`data-chat-dock`) ; tablette : panneau (`data-chat-panel`, bouton `data-conversation-open`) ; iPhone :
      barre `data-tabs="bar"` (`data-bar` piece / progress / messages / more), conversation plein écran (`data-chat-screen`, à la hauteur
      de `visualViewport` : le champ au-dessus du clavier). Dessous : Design (`DesignSection`), devis et paiement (`Money.tsx`), journal
      (`Moments.tsx`), documents (`Documents.tsx`). Les anciennes adresses `/vip/project/<id>/<onglet>` mènent à leur partie (`PLACE`).
      Plus de bulle WhatsApp sur une commande (`footBar` de `Shell.tsx`) : WhatsApp dans l'en-tête de la conversation.
- [x] **3D du client** : sur tablette et ordinateur, Face / Profil / Dessus, pierres et métal sur une seule rangée en bas du cadre
      (`chipsOver` de `JewelViewer`, `data-viewer-foot-row`) ; une seule 3D par page ; en 4G la phrase et les étapes avant elle.
- [x] **Salon** (`Salon.tsx`), **From the Atelier** (`SpaceAtelier.tsx`), **Inspiration** (`SpaceInspiration.tsx` : six vraies pièces
      quand il est vide, `data-board-suggestion`), **The Art of Setting** (`SpaceSettings.tsx`) refaits ; la technique nommée dans une
      commande liée à sa fiche (`techniquesOf`, `data-commission-setting`). Admin → fabrication : une note par étape (`StepNote`,
      `PUT /api/admin/atelier/projects/:id/steps/:step/note`), sinon la phrase de la maison (`commission.stepDefaults`).
- [x] **Logo et boutons** (Yoni, 16/12) : voir les règles de couleur ci-dessus. L'espace client aussi : le monogramme seul en haut à
      gauche, à la taille du site, le nom au centre dès 768 px (`data-space-header` de `Navbar.tsx`) ; barre du bas de l'iPhone pleine
      (`data-phone-bar`, sans flou : Safari laissait lire la page au travers).
- Tests : `tests/espace-client1812.spec.ts` (phrase = `statusOf` de la commande, les trois colonnes, un regard à 1440 × 900, aucun cadre
      de 1 px, une seule 3D, la 3D après la phrase en 4G, la conversation sur ordinateur, tablette et iPhone avec le clavier, Salon vide,
      Inspiration vide, note d'une étape et sa technique), `tests/logo1612.spec.ts` ; `espace-client1512`, `espace-client1612`,
      `private-atelier` mis à jour (une page au lieu des onglets). En local : tous réussis (Chrome, Safari, iPhone, iPhone Chrome). En
      ligne (commits 0b8baaa8, ecc9494b, 2d2a5196 ; pass de test, session admin de 90 min avec l'accord de Malik) : `espace-client1812`
      3 + 3 + 3, `logo1612` 2 + 2 + 2, `espace-client1612` 4 + 4 + 3, `espace-client1512` 7 + 7 + 7, `espace-client1512-online` et
      `private-atelier-online` réussis (Chrome, Safari, iPhone) ; démo recréée ensuite. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-18 - espace client/en-ligne/`
      et planche `planche-avant-apres.jpg` (`.local/scripts/planche-1812-espace.py`) ; logo `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-18 - retours Yoni 16-12/{avant,apres}/`
      et sa planche. Échecs anciens, sans lien (déjà là avant) : `site` 143 (« Watch the making-of ») et 355 (frise de /process).
- **Pièges** : en local, le serveur de test doit connaître sa propre adresse (`SITE_URL=http://localhost:3002`) et le faux Stripe la
      sienne (`SITE=http://localhost:3002`), sinon le retour de paiement et la confirmation partent vers le port 3001. `__berete3d`
      (tests, `?debug3d`) existe aussi avec le nouveau moteur : il prend la 3D sous le point visé. Un bouton plein ne garde jamais une
      classe de couleur de mots (elle bat la règle du bouton). Les tests de `espace-client1812` partagent le client de démonstration
      de l'admin : ils passent l'un après l'autre (`mode: "default"`) ; en ligne, chaque passage le supprime (`demo-create.mjs` après).
      Sur iPhone en ligne, la 3D comparée ne tourne sous le doigt qu'une fois chargée (`data-viewer-loading='ready'`, pas la toile seule).

## Passe « nouveau moteur 3D : finitions pour être identique à iJewel partout » (prompt de Malik du 17/12) — état au 18/12/2026
- Registre : M3D-10 à M3D-14 (fin de `docs/demandes-yoni.md`) ; détail dans `docs/3d-reglages-ijewel.md` (« Finitions du 17/12/2026 »).
- [x] **Cadrage** (`frameSphere` de `src/viewer/tp/TpStage.tsx`) : à l'ouverture, après Face / Profil / Dessus et au double appui, la
      sphère de tous les points du bijou tient dans 80 % du cadre (angle réel, hauteur et largeur) : au moins 10 % libre partout ; le
      bijou se cadre entre les boutons du haut et du bas (`insets`, mesurés par `JewelViewer.tsx` : `data-viewer-top`,
      `data-viewer-foot`) ; recadré si le cadre change de taille avant le premier geste ; rectangle du bijou écrit sur la toile
      (`data-jewel-rect`). « Drag to turn » en bas du cadre, au-dessus des boutons, parti au premier geste ou après 3 s, une fois par
      visite (`sessionStorage` « bj-drag-to-turn »).
- [x] **Onglet Design sur iPhone** (`src/components/atelier/project/Design.tsx`, prop `client` de `JewelViewer`) : les choix dans une
      bande sous la 3D (`data-viewer-choices`) ; 3D, choix, phrase d'aide et « Save this view » (`data-client-3d-foot`) au-dessus de la
      barre du bas.
- [x] **Pierres** (`src/viewer/gems/DiamondPlugin.ts`) : chaque pierre par la carte de sa taille (`fast`), cartes à la taille de la
      pierre (`mapSizeBySize` de `cube.ts`), une carte par calque pour les pierres enregistrées une par une ; plusieurs pierres soudées
      dans un maillage (VfB) : 1,55 fois plus de lumière (`BLOCK_GAIN`, `stonesIn`). Mémoire des cartes de la VfB 4,7 Go → 152 Mo.
      **Métal** : le sol hors de la taille de la scène (`keepGroundOutOfSize` de `engine.ts`).
- Mesuré (nos éclairages, 6 pièces × 3 vues ; `.local/scripts/tp-measure.py`, planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-17 - 3D comme iJewel, finitions/planche-*.jpg`
      par `.local/scripts/tp-sheets-1712.py`, `mesures.txt` avec la raison de chaque vue sous l'objectif) : SSIM 0,663 → 0,689 (vues à 0,8
      ou plus 4 → 6 sur 18 ; VfB 0,79 à 0,83) ; or rose ΔE < 3 sur 14 vues sur 15 (octogone de biais 10,7 → 0,3 ; reste l'OKA de biais
      8,8 : leurs creux noirs) ; or blanc 5 sur 6 (bracelet de biais 3,5).
- Tests : `tests/cadrage1712.spec.ts` (6 bijoux par des liens 3D faits puis supprimés, 1440 × 900, 820 × 1180, 390 × 700 et l'iPhone,
      Face / Profil / Dessus ; le rectangle du bijou et les bords de l'image, boutons cachés ; « Drag to turn » sous le bijou, parti
      après 3 s, une fois) ; `espace-client1612` vérifie aussi l'onglet Design sur iPhone. En local tout réussi (cadrage, moteur3d1612,
      client3d, editor3d, editor3d-confort, gems-cuts, tryon, rhino-*, film-frame, espace-client1612). En ligne (commit fb8912a5) :
      `cadrage1712` Chrome, Safari, iPhone ; `moteur3d1612` et `client3d` 16 réussis ; page d'une pièce (`.local/scripts/piece-probe.mjs` :
      chaque bijou posé tour à tour sur « Oval Eternity » puis retiré) 15 à 36 % libre ; démonstration (`.local/scripts/online-3d-1712.mjs`).
      L'octogone et l'OKA envoyés dans l'admin en ligne pour le test (`.local/scripts/upload-models.mjs`) puis supprimés.
- **Pièges** : une capture d'élément Playwright à une position de fraction de point prend une ligne de la page au bord (1 à 3 pixels
      selon l'écran) : l'ignorer. Pile au-dessus du bijou (vue de dessus), le « haut » de l'écran se calcule par l'angle de la caméra,
      jamais par le haut du monde (nul à la verticale). La session admin de test ne se révoque pas : elle expire seule ; supprimer
      `.local/scripts/.adminpass` après usage.
- [ ] Pierres à 0,8 sur chaque vue (poires du « N » de l'octogone, camouflage de l'OKA, émeraude vue de dessus) ; ombre des creux de
      l'OKA de biais.

## Passe « le moteur 3D de Berete = le moteur d'iJewel, refait par nous » (prompt de Malik du 16/12) — état au 16/12/2026
- Le but : la 3D rend comme iJewel3D, refaite d'après ce qu'ils publient et ce qu'on mesure ; rien de leur code compilé ni de leurs
      fichiers d'éclairage sur le site ni dans Git (leurs HDR publics mesurés sur le Mac seulement). Registre : M3D-01 à M3D-08.
- [x] **Moteur** (`src/viewer/tp/` : `engine.ts`, `scene.ts`, `layers.ts`, `TpStage.tsx`, `quality.ts`, `prefetch.ts`, `choose.ts`) :
      threepipe 0.8 et @threepipe/webgi-plugins 0.9 tels que publiés (Apache 2.0, `THIRD_PARTY_LICENSES.md`) ; « three » = three-modded
      (`package.json` : `npm:three-modded@…`, `.npmrc` : `legacy-peer-deps`), `src/viewer/postFix.ts` répare un conflit de postprocessing. Toutes les valeurs de leur
      scène par défaut (`scene.ts`, une par une dans `docs/3d-reglages-ijewel.md`) ; seul le fond change. Éclairages à nous
      (`src/viewer/hdri/ijewel.ts`, `npm run hdri` : « studio-ref » métal, « gem-salon » pierres, mesures `ij-metal.json`, `ij-gem.json`).
- [x] **Diamants** (`src/viewer/gems/`, notre extension) ; GLB exporté avec `WEBGI_materials_diamond` à côté de `BERETE_gem`
      (`webgiDiamond` de `src/data/ijewel.ts`). **Interrupteur** admin → Modèles 3D « Moteur 3D : nouveau / ancien »
      (`server/models/engine.ts`, `GET` / `PUT /api/admin/engine3d`) ; `?moteur=ancien|nouveau` pour comparer ; le client a le métal,
      la couleur des pierres et le fond, le reste sous « Avancé » (`data-viewer-advanced`). Laboratoire `/labtp` (Mac seulement).
- [x] **Vitesse** : une pièce trop lente s'allège seule (`QualityGovernor` : 4 rebonds, puis moins de pixels ; `data-quality-step`
      sur la toile) ; le fichier du bijou part avec le code du moteur (`warmUp`, `warmUpCode` de `prefetch.ts`) et voyage compressé
      (`storage.compressed` de `server/models/storage.ts` : `<fichier>.glb.gz` fait à la première demande, `X-File-Size` pour le pourcentage).
- Mesuré (planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - 3D comme iJewel/planche-*.jpg`, `mesures.txt` ; `.local/scripts/tp-sheets-final.py`) : métal ΔE 2000
      11,6 → **2,6** ; pierres SSIM 0,20 → **0,66** (objectif 0,9 pas atteint). iPhone simulé en 4G (9 Mbit/s, 150 ms ;
      `THROTTLE=1 PHONE=1 node .local/scripts/tp-site.mjs <modèle>`) : 3,1 à 3,2 s pour 4 pièces, bracelet 4,2 s, bague VfB 4,7 s
      (fichiers téléphone 1,8 et 2,0 Mo compressés ; avant 5,3 s). Ordinateur : 60 images/s, bague VfB 2,5 → ~30 images/s.
- [x] **iPhone** : le choix des pierres (et de chaque partie) de la 3D tient sur une ligne qui défile (`ScrollRow` dans `JewelViewer.tsx`,
      cadre de moins de 480 px) : sur trois lignes il cachait la moitié du bijou dans l'espace client.
- Tests : `tests/moteur3d1612.spec.ts` (Chrome, Safari, iPhone : `canvas[data-berete-engine="new"]`, image non vide, rien d'un autre
      site, « Avancé », l'interrupteur), `client3d` (en ligne aussi avec `ADMIN_TOKEN`), `editor3d`, `editor3d-confort`, `rhino-*`,
      `tryon`, `gems-cuts` (serveur de dév). En ligne (commits bf14199f, 7cfc7a1e ; pass de test et session admin de 90 min avec
      l'accord de Malik) : `moteur3d1612` 4 réussis, `client3d` 12, les 5 modèles en ligne sur Chrome, Safari, iPhone
      (`ADMIN_TOKEN=… ACCESS_TEST_TOKEN=… BASE=https://beretejewellers.com [ENGINE=webkit] [PHONE=1] node .local/scripts/tp-site.mjs <modèle>`),
      l'espace client de démonstration (`node .local/scripts/online-3d-1612.mjs`, se connecte avec ses identifiants du fichier, jamais
      affichés). Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - 3D comme iJewel/en-ligne/`.
- **Pièges** : three.js réécrit `data-engine` de sa toile (« three.js r177 ») : notre marque est `data-berete-engine`. Jamais moins de
      4 rebonds (2 ou 3 noircissent beaucoup de brillants). Le nouveau moteur a un angle de vue de 25° (l'ancien 30°) et met le bijou
      au rayon 2 : les distances de l'admin sont converties. Depuis le 16/12 les onglets de l'admin restent en haut : un test qui
      tire sur la 3D la centre d'abord (`scrollIntoView`), sinon il tire sur les onglets.
- **Piège** : le pass de test dure 10 h : une page « Coming soon » (ou un fichier qui revient en `text/html`) veut dire qu'il a
      expiré, pas que la mise à jour a échoué (`grep 'En ligne :' /var/log/berete-deploy.log` sur le VPS dit la version en ligne).
- [ ] Retirer l'ancien moteur après la transition ; pierres plus proches d'iJewel (SSIM) ; fichiers téléphone du bracelet et de la
      bague VfB plus légers pour passer sous 4 s en 4G.

## Passe « The Private Atelier : finitions après les captures du 15/12 » (prompt de Malik du 16/12) — état au 16/12/2026
- Le but : se lire et se manipuler au premier coup d'œil, comme une appli de maison de luxe ; tout le 15/12 gardé. Registre : PAT-39 à
      PAT-47 (fin de `docs/demandes-yoni.md`).
- [x] **La bulle WhatsApp ne cache plus rien sur iPhone** (16/12 après-midi, PAT-47) : dans une commande, plus de bulle, WhatsApp au bout
      de la ligne du fil d'Ariane (`data-crumb-whatsapp` dans `data-crumb-row`, `ClientProject.tsx`) ; ailleurs, la bulle se pose dans une
      bande noire en bas de l'écran (`data-wa-dock` de `SpaceFrame`, `Shell.tsx`, 80 px, pleine dès 15 % de sa hauteur) et la page garde
      cette place à sa fin ; ordinateur inchangé. Contrôle `underBubble` de `tests/espace-client1612.spec.ts` (chaque écran lu de haut en
      bas, une halte par demi-écran : aucun texte, bouton, champ, image ni 3D vu sous la bulle) ; projet `iphone-chrome` (iPhone dessiné
      par Chromium). En ligne (commit f593cb04) : `espace-client1612` 14 réussis (iPhone Safari 3, iPhone Chrome 3, Chrome 4, Safari 4),
      `espace-client1512` 21, `private-atelier-online` 4, `espace-client1512-online` 9 ; captures et planches
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - espace client (2)/` (`.local/scripts/shots-1612b-espace.mjs`, `.local/scripts/planche-1612b-espace.py`).
- [x] **Porte** (`SpaceDoor` de `src/components/atelier/space/Shell.tsx`, porte du serveur `server/door.ts` en mode `vip`) : monogramme
      petit au-dessus du titre (`data-door-mark`, `.mono`), l'animation d'arrivée jamais sur /vip (`index.html`) ; SIGN IN or rose plein,
      grisé tant qu'un champ est vide (`data-empty`, `src/styles/space-1612.css`) ; « I have an access code » = petit lien
      (`data-legacy-open`) ; sur iPhone les champs dans le premier tiers.
- [x] **Une ligne en haut** (`Navbar.tsx` en mode espace, `PrivateApp` de `src/App.tsx` : `data-site-header="space"`, les boutons de
      l'espace y sont portés dans `[data-space-actions]`) ; plus de pied de page du site dans l'espace (`Layout.tsx`) ; les 4 pièces sur
      une ligne qui défile avec un fondu (`useScrollRow` de `src/lib/scrollRow.ts`, `ScrollRow.tsx` : `data-scroll-row`, `data-more`) ;
      fil d'Ariane d'une commande (`data-breadcrumb`), DEMO en pastille (`data-demo-badge`), titres « · » insécables (`keepDot`).
- [x] **Salon** compact (carte entière en 1440 × 900 et 1280 × 800, dans le premier tiers sur iPhone) ; **3D du client** : prop `client`
      de `JewelViewer` (métaux, pierres, Front / Side / Top, Save this view, View in your space ; ni fond ni lumière) ; **boutons** :
      un seul `btn-primary` par écran, le reste en `btn-quiet` (capitales et flèche) ou `btn-line` (contour fin), `src/index.css` ;
      **filtres** de From the Atelier à la ligne sur ordinateur, en rangées qui défilent sur iPhone, « Clear filters »
      (`data-filter-clear`) ; **macro** d'une technique entière dans son cadre (`data-setting-macro`, loupe `data-setting-zoom`).
- [x] **Admin** : onglets et parties d'une commande à la ligne ou qui défilent (`data-admin-tabs`, `data-project-jumps`) ; « Aperçu
      client » = le vrai espace dans un cadre réduit (`src/pages/admin/atelier/Preview.tsx`, ordinateur ou iPhone) : jeton de 30 min
      (`previewToken` de `server/atelier/auth.ts`, `POST /api/admin/atelier/projects/:id/preview`), porté par le nom du cadre
      (`bj-preview:<jeton>`, `src/lib/preview.ts`) et l'en-tête `X-Atelier-Preview` ; lecture seule partout : le site bloque les gestes
      qui écrivent (`PreviewGuard.tsx`, « Aperçu en lecture seule… »), le serveur refuse tout ce qui n'est pas une lecture (403).
- Vérifié : en local `tests/espace-client1612.spec.ts` (Chrome 1440 et 1280 × 800, Safari 1280 × 800, iPhone : rien derrière un champ,
      aucune barre sur deux lignes sur iPhone, aucun débordement de 360 à 2560, un seul bouton plein par écran, contenu utile dans le
      premier tiers sur iPhone, ni fond ni lumière dans la 3D, aperçu en lecture seule), `espace-client1512` et `private-atelier`
      (24 réussis) ; en ligne (commits e3d27481 et d038e8ec, session admin de 90 min avec l'accord de Malik, supprimée après) :
      `espace-client1612` 11 réussis (Chrome 4, Safari 4, iPhone 3), `espace-client1512` 21 réussis (Chrome, Safari, iPhone, un
      appareil à la fois), `private-atelier-online` 4, `espace-client1512-online` 9 ; démo recréée ensuite (`demo-create.mjs`). Captures et planches avant / après : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - espace client/{client,admin,planches,tests}/`
      (`.local/scripts/shots-1612-espace.mjs`, `.local/scripts/planche-1612-espace.py`).
- **Pièges** : dans un cadre réduit par `transform: scale` (l'aperçu de l'admin), le clic de Playwright (`locator.click()`) tombe à côté :
      cliquer avec `page.mouse.click` au milieu de la boîte vue (`clickSeen` du test). Le contrôle « un seul bouton plein » compte toute la
      page, pas seulement l'écran : le pied de page du site (Begin Your Creation) le faisait échouer. Au démarrage, React Router note sa
      place dans l'historique (`replaceState`) : sur iPhone en ligne, un `page.goto` lancé à ce moment est « interrupted by another
      navigation » (ce n'est pas un rechargement) ; le test le reprend (`go`). Une page privée ouverte seule (`PRIVATE_ONLY`) ne demande
      plus `/api/catalogue` (403 sans le pass, `src/lib/catalogue.tsx`). Le jeton d'aperçu n'ouvre que l'API, jamais une page
      (`server/access.ts`). Limite des connexions de l'espace : une connexion réussie remet le compteur de l'adresse à zéro (`clear`
      de `server/security.ts`) : seuls les échecs comptent ; les invitations acceptées et les codes, eux, comptent toujours.

## Passe « The Private Atelier : l'espace client complet » (prompt de Malik du 15/12) — état au 15/12/2026
- Référence : « Y copie 23 » de Yoni et PAT-01 à PAT-26. Audit demande par demande et nouveaux libellés : `docs/audit-espace-client-1512.md`.
      Registre : PAT-27 à PAT-38. Univers non touchés.
- [x] **Une seule porte** (CLIENT ACCESS, `/vip`) : e-mail et mot de passe ou lien de connexion, 2e facteur proposé. Les anciens espaces
      `/vip/<lien>` (et leurs codes) passent une fois dans une commande (`server/atelier/legacy.ts` : étape 3 → 2, 4 → 7, 5 → 8, 6 et plus → 9,
      la date, les nouvelles en journal, la 3D en version 1, titre « Your commission » que Berete renomme) ; l'ancien lien mène à la création
      de l'accès. Migration essayée sur une copie de la base (`pg_dump`, 6 sortes d'espaces) : relancée deux fois, rien en double.
- [x] **Espace** (`src/pages/Vip.tsx`, `src/pages/atelier/`, `src/components/atelier/space/`, `src/components/atelier/project/`,
      `src/styles/space-1512.css`, migration `20261215100000_client_space`, `server/routes/atelier-space.ts`) : le Salon (`Salon.tsx`), chaque
      commande en onglets (`ClientProject.tsx` : `/vip/project/<id>/<onglet>`, barre du bas de l'iPhone rendue dans `body`), The Art of
      Setting (`SpaceSettings.tsx`), From the Atelier (`SpaceAtelier.tsx`), Inspiration Board (`SpaceInspiration.tsx`), cloche (`Shell.tsx`).
      Mots : bloc `space` de `src/i18n/atelier/<langue>.ts` (157, six langues). Chaque partie derrière son interrupteur (admin → Réglages).
- [x] **Admin** (`src/pages/admin/atelier/`) : tableau de bord, aperçu vu par le client onglet par onglet, journal rapide, documents,
      Inspiration Boards, matières autorisées, client de démonstration (Réglages → Client de démonstration : DEMO partout, aucun paiement ni
      e-mail, supprimé en un clic ; le mot de passe s'affiche une seule fois).
- Vérifié : en local (site construit, Stripe de test simulé) `tests/espace-client1512.spec.ts` 21 réussis (Chrome, Safari, iPhone :
      onglets, cloche, points, brouillon, 3D et matières, point sur la 3D vu par la maison, comparer, inspiration, migration, isolement d'un
      2e client, démo, e-mails) et `tests/private-atelier.spec.ts` (parcours complet avec paiement) ; en ligne (commit 27e0a385)
      `tests/espace-client1512-online.spec.ts` 9 réussis (porte des clients sur chaque adresse, rien à lire sans session, API fermée, section
      du site). Captures et planches : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-15 - espace client/{client,admin,planches}/` (`.local/scripts/shots-1512-espace.mjs`,
      `.local/scripts/planche-1512-espace.py`).
- **Vérifié en ligne avec un compte** (15/12, commits be361565 et suivant) : `espace-client1512` 21 réussis et `private-atelier-online`
      4 réussis (Chrome, Safari, iPhone). Le mot de passe admin en ligne n'est pas celui du `.env` du Mac : `bash .local/scripts/adminpass.sh 90`
      (à autoriser par Malik : il entre dans le serveur) fabrique une session admin de 2 h au plus dans `.local/scripts/.adminpass`, jamais
      affichée ; les tests la prennent dans `ADMIN_TOKEN` (`ATELIER_E2E=1 ADMIN_TOKEN="$(cat .local/scripts/.adminpass)"
      ACCESS_TEST_TOKEN="$(cat .local/scripts/.testpass)" BASE_URL=https://beretejewellers.com`). Démo en ligne : `node .local/scripts/demo-create.mjs`
      (identifiants dans `.local/demo-espace-client.txt`, lisible seulement par Malik sur le Mac). En ligne, un appareil sans le pass voit la
      porte du serveur (`#signin`), pas celle du site (`[data-atelier-signin]`) : les tests prennent l'une ou l'autre.
- **Pièges** : une animation CSS en `fill-mode: both` garde sa transformation et un enfant `position: fixed` se place alors dans la page,
      pas dans l'écran (`backwards`, ou un portail vers `body`). Un élément de grille qui contient une rangée qui défile a besoin de
      `minmax(0,1fr)` et `min-w-0`, sinon il pousse la page (2 044 px sur iPhone). Un visualiseur 3D où l'on tire pour tourner : prop `alone`
      (rien par-dessus le bijou), sinon le doigt tombe sur une pastille. En ligne, les limites d'essais comptent par adresse IP
      (`limiter` de `server/security.ts` : 20 invitations acceptées par 15 min, 8 connexions…) et le Mac n'en est exempté qu'en local :
      lancer les tests en ligne un appareil à la fois, 15 min d'écart, sinon « wait ». La porte du serveur (`server/access.ts`) ne
      s'applique pas au Mac en local : une page de l'espace se vérifie aussi en ligne (un client connecté sur la commande d'un autre
      voyait la porte de connexion : corrigé le 15/12, commit be361565).
- [ ] Malik : clés Stripe et webhook (`https://beretejewellers.com/api/stripe/webhook`), boîte e-mail. Yoni :
      conditions commerciales, échéancier, calcul de l'acompte, relire les nouveaux libellés.

## Passe « Bosnie : le drapeau revient » (correction de Malik du 14/12) — état au 14/12/2026
- Le prompt du matin se trompait : Yoni voulait garder le drapeau (sa direction `.local/yoni-1312-soir/17.13.39.jpeg`), l'univers seulement
      plus sombre. Sources : `.local/yoni-1412/final/fond-bosnie-drapeau-16x9|9x16.png`, prises telles quelles. Registre : BOS-03, EFF-03.
- [x] **Décor** (`bosnie` de `scripts/universe-media.mjs`, `node scripts/universe-media.mjs --only=bosnie`) : son Mostar plus sombre avec
      le drapeau ; podium remesuré (`stage` : `d` [0,583, 0,79, 0,52], `m` [0,511, 0,66, 0,36]) ; régions `flag` et `water`, lumières de la
      ville (`lights.min` : 110, le décor est plus sombre, seuil 150 par défaut). L'ancien décor sans drapeau n'est plus servi (404).
      Preset `bosnie` (`src/data/themes.ts`) : effets `flag`, `water`, `city`, `jewel-sheen`.
- [x] **Ondulation** (`src/components/universe/flag.ts`) : 1,2 à 2,4 px, plus lente, ombre plus légère. Corrigé : elle dessinait d'après
      `naturalWidth` de l'image (avec un `srcset`, la largeur de `sizes`, pas celle du fichier) : le drapeau sortait grossi ; elle lit
      maintenant le fichier montré (`currentSrc`) dans une image à part.
- Vérifié en ligne (commit 30d901b9, pass de test) : `tests/bosnie1412.spec.ts` (Chrome, Safari, iPhone ; 1280 × 800, 1440, 1920, iPad
      debout et couché : ancien décor en 404, étoiles dessinées à l'écran, bleu et or, bague à son point et à sa taille d'avant, la plus
      lumineuse, rien devant elle, l'ondulation discrète, rien avec « réduire les animations »), `soir1312`, `broken-media`
      (`ONLY_PAGES`). Mesures : bague 416 / 468 / 562 / 562 / 421 / 312 px (identiques à avant), luminance 0,25 (drapeau 0,03 à 0,13, reste
      0,02 à 0,04), 2 à 5 étoiles à l'écran. Captures et planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-14 - bosnie/{avant,apres,planches}/`
      (`.local/scripts/shots-1412-bosnie.mjs`, `.local/scripts/planche-1412-bosnie.py` ; `rendu-yoni-et-site.jpg` : son rendu à côté du site).
- Ancien test passé en `skip` : `yoni1412` 4 (Bosnie sans drapeau, remplacé par `bosnie1412`) ; `soir1312` attend de nouveau le drapeau.
- **Pièges** : pour vérifier qu'aucun effet ne passe devant une pièce, ne pas cacher ni vider les toiles (Chromium redessine alors la pièce
      un peu autrement, écart 3,5 / 255 sans rien devant) : poser à leur place des panneaux magenta et compter le magenta sur la pièce.
      Une toile qui redessine une image (`drawImage`) lit les pixels du fichier, jamais `naturalWidth` d'une image à `srcset`.

## Passe « finitions téléphone après les retours de Yoni du 14/12 » (prompt de Malik du 14/12) — état au 14/12/2026
- [x] **Accueil sur téléphone** (360 à 430 px) : les trois socles et les trois bustes entiers. Le sol de sa salle 9:16 est prolongé vers
      le bas jusqu'au rapport 0,44 (`scripts/salle-floor.py`, appelé par `node scripts/salle-media.mjs` quand le format a `floor` : sa
      dernière bande de sol continuée, son grain et ses marbrures, raccord en miroir ; ses pixels jamais touchés, vérifié par le script) ;
      la salle se montre donc à la largeur de l'écran. Les mesures restent en part de son image d'origine : `base` (sa hauteur d'origine)
      dans `salle.generated.json`, `TOP` / `FLOOR` / `UNDER_LAMP` multipliés par `base / height` (`MuseumHero.tsx`). `EDGE` = 12 px.
      Mesuré en ligne : bustes à 14 à 17 px du bord, 4,0 à 5,0 % sous leur lampe, The Safi Link au centre et le plus grand. Ordinateur et
      iPad inchangés (mêmes couleurs, mêmes écarts).
- [x] **The Creations sur téléphone** (`.archive-filters` de `src/styles/creations-1412.css`, `Creations.tsx`) : plus de défilement de
      côté, les filtres passent à la ligne, centrés (3 lignes, 2 sur 430 px), mots 16 px, boutons 48 px, marge intérieure réduite sous
      640 px ; 6 langues à 360 px sur 3 lignes.
- Vérifié en ligne (commit 27d687e9, pass de test) : `tests/tel1412.spec.ts` (iPhone SE 375, iPhone 15 393, 15 Pro Max 430, Android 360 ;
      Chrome et Safari), `yoni1412` (22 réussis : Chrome, Safari, iPhone), `broken-media` (`ONLY_PAGES="/,/creations"`). Captures
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-14 - tel/{avant,apres,planches}/` (`.local/scripts/shots-1412-tel.mjs`, `.local/scripts/planche-1412-tel.py` ;
      « avant » = les captures du passage précédent, iPhone 13).
- **Pièges** : un flou en 8 bits (PIL) tronque les valeurs et laisse un trait au raccord : `scipy.ndimage.gaussian_filter` en nombres
      à virgule. Une constante donnée en part de l'image (écart sous la lampe…) doit être multipliée par `base / height` quand l'image est
      prolongée, sinon les bustes rapetissent. Le pass de test dure 10 h au plus : une page « Coming soon » dans une capture veut dire
      qu'il a expiré (`bash .local/scripts/testpass.sh 600`).

## Passe « retours de Yoni du 13/12 tard le soir : salle chocolat plein écran, page The Safi Link, Genki Dama, Bosnie plus sombre, galerie The Creations » — état au 14/12/2026
- Sources : `.local/yoni-1412/` (sa vidéo de l'accueil `23.22.36.mp4`, ses messages `msg-safi-2319.png`, `msg-genki-2331.png`,
      `msg-bosnie-2333.png`, son rendu des Créations `23.03.37.jpeg`, `brief-the-creations.txt`, ses décors `final/` : `fond-musee-16x9|4x3|9x16`,
      `fond-bosnie-16x9|9x16`, `fond-genki-16x9|9x16`, pris tels quels). Registre : ACC-37, BUS-10, SAF-24, GKD-25, BOS-02, CRE-04, EFF-02.
- [x] **Salle chocolat plein écran** (`MuseumHero.tsx`, bloc musée de `src/index.css`) : ses nouveaux décors (`node scripts/salle-media.mjs`,
      `MUSEUM_SRC` = `final/` de `.local/yoni-1412/` ; `salle-measure.py` mesure aussi la largeur du disque de chaque lampe : `lampW`) ; la salle
      couvre tout le cadre (`--w: max(100cqw, 100cqh*ia)`), plus aucun masque, fondu ni voile, une ombre douce sous les mots seulement.
      iPad debout = la salle 9:16 (`MUSEE_PHONE` de `src/data/musee.ts` : `(max-aspect-ratio: 4/5)`). Bustes : au moins 4 % de l'écran sous
      chaque lampe (`UNDER_LAMP`), `fitBusts` les rapetisse (jamais sous 0,72) plutôt que de toucher la lampe ou de sortir de l'écran ; un buste
      de côté sur téléphone peut avoir l'épaule coupée, il est caché seulement si son bijou le serait (`JEWEL`, `data-out`). Respiration des
      lampes recalée sur ses lampes, poussière dorée gardée.
- [x] **Page The Safi Link** (`stage` de `safi-salon` dans `scripts/universe-media.mjs` : `d` 0,62 = 62 % de l'écran sur ordinateur) : buste
      +41 % en 1280 × 800 (353 → 496 px), +29 % en 1440, +22 % en 1920 (62 % de l'écran, comme son rendu), +16 % iPad debout et
      +15 % iPhone (limités par la largeur), iPad couché inchangé (déjà 62 %) ; mots et boutons de gauche à 60 % (`zoom: 0.6` et `width: 60%` de `src/styles/stage-1312.css` : mêmes retours à la ligne,
      plus petits ; Chrome et Safari identiques). Accueil, section The Safi Link (`BUST` de `SafiSalon.tsx`) : buste agrandi, jamais plus haut
      que la section (`height: min(…)` de `.safi-bust`, `--rt` de `.safi-world`, `--br` ses proportions), ses mots gardés.
- [x] **Genki Dama** (`genki-yoni`, décor plus sombre) : pendentif +27 % en 1280, +29 % en 1440, +32 % en 1920, +35 % iPad debout, +12 % iPhone (82 % de la largeur) ; `low` d'un `stage` (`Universe.tsx` : la salle grandit pour poser le
      pied à `low` de la hauteur de l'écran, la pièce garde sa taille d'avant l'agrandissement, `gap` 3,5 % sous le menu) ; effets `quiet`
      (`fx.ts` : moins de particules, éclairs, eau et lumières plus discrets) ; la pièce reste ce qu'il y a de plus clair (mesuré).
- [x] **Bosnie** (`bosnie`) : décor plus sombre, eau et lumières plus discrètes, bague au centre du plateau. **Corrigé le 14/12** : le drapeau
      retiré ce jour-là par erreur est revenu (voir « Passe « Bosnie : le drapeau revient »).
- [x] **Galerie The Creations** (`src/pages/Creations.tsx`, `src/components/ArchiveGrid.tsx`, `src/styles/creations-1412.css`) : en-tête
      centré (`creations.tagline`, `creations.intro` des 6 langues), filtres avec leurs nombres calculés (`data-filter-count`), 4 / 2 / 1
      colonnes (2 dès 480 px), cartes à nos photos (`PieceThumb plain` : sans le décor de l'univers), nom insécable au trait d'union (`whole`), une ligne tirée
      de nos données (type · pour qui ou signature), « ENTER THE WORLD › » en petit, toute la carte est le lien. 16 pièces sans « pour qui »
      (type seul) : The Hand, Tulips on Tour, Sirius, D&E, Jesus Cross, Baguette Cross, les deux Jesus Pieces, N°14, les chaînes Baguette Cuban,
      Rose 14 et 20 mm, White Iced, Infinity Link, Oval Eternity, bague Bosnie.
- Vérifié en ligne (commit a289c134, pass de test) : `tests/yoni1412.spec.ts` (Chrome, Safari, iPhone ; 1280 × 800, 1440, 1920, iPad debout et
      couché), anciens tests mis à jour (`musee1312` 2, `soir1312` 2 à 4, `yoni1012` 1 et 2, `yoni2211` tablette, `audit2411`), `broken-media`
      (`ONLY_PAGES`). Mesures : salle à l'écran 40,9 / 23,8 / 17,5 en 1280 (son fichier 40,6 / 23,5 / 17,2), à 1 près partout (iPad
      debout 49,1 / 28,6 / 21,4 : le milieu plus clair de son 9:16) ; écart lampe / buste 4,5 à 9,7 % ; contraste du titre de The Safi Link 8,3. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-14 - vérification/{avant,apres,planches}/` (`.local/scripts/shots-1412.mjs`,
      `.local/scripts/planche-1412.py`, `.local/scripts/sizes-1412.mjs`, `.local/scripts/contrast-1412.mjs`).
- Anciens tests passés en `skip` : `soir1312` 1 (remplacé par `yoni1412` 1).
- **Pièges** : `node scripts/universe-media.mjs --meta` ignore `--only`, ne réécrit pas `stage` et change les régions d'autres univers :
      ne jamais l'utiliser ; refaire `git checkout HEAD -- src/data/universes.generated.json` puis la commande complète `--only=…`. Avec CSS
      `zoom`, une boîte en largeur auto garde la largeur de sa colonne (les mots ne passent plus à la ligne au même endroit) : lui donner
      la même part en largeur (`width: 60%`). Une capture WebKit en ligne peut se bloquer une fois (iPad 810) : `SKIP_DONE=1` reprend.
- Échecs anciens, déjà là avant ce passage (vérifiés sur la version d'avant) : `piecenav2711` (flèche précédente retirée le 11/12), `site` 143
      (« Watch the making-of » devenu un bouton), `identity` 228 (maillot d'Okafor 2,61, octogone 4,40, montre de Radja 4,33 : mêmes valeurs
      en ligne avant), `making` 50, `retours2711b`, `yoni2311`, `yoni2411`, `languages` 72 (anglais restant sur /boxes), `coherence2411` 106 et 122.
- [ ] Yoni : relire la traduction des deux phrases de l'en-tête des Créations ; dire s'il veut une ligne « pour qui » sur les 16 pièces qui
      n'en ont pas (nous n'avons rien inventé).

## Passe « retours de Yoni du 13/12 au soir : couleurs exactes, lampes plus hautes, buste Safi coupé, 3 univers » — état au 13/12/2026
- Sources : `.local/yoni-1312-soir/final/` (ses décors définitifs, pris tels quels : `fond-musee|safi-16x9|4x3|9x16.png`,
      `fond-bosnie|vfb|genki-16x9|9x16.png`) ; rendus pour comparer seulement (`18.24.48`, `17.13.39`, `17.39.05`, `17.55.32`, `19.19.05.mp4`).
      Registre : COL-02, BUS-09, SAF-22, SAF-23, BOS-01, VFB-08, GKD-24, EFF-01 (fin de `docs/demandes-yoni.md`).
- [x] **Salle espresso** (`node scripts/salle-media.mjs`, lit `final/` ; `scripts/salle-measure.py` mesure aussi la lampe de chaque socle :
      `lamp` = son bas, `lampX`) : aucun voile ni teinte sur la salle (légende sans fond). Bustes centrés sous leur lampe sans sortir du
      haut de leur socle (`x` de `MuseumHero.tsx`). Effets : `.musee-lamp-glow` (la lentille de chaque lampe du décor respire, CSS) et
      poussière dorée sous les lampes (`beam-dust` de `fx.ts`, preset `musee`, régions `beam-<taille>-<n>`), endormis hors de l'écran.
- [x] **Buste Safi coupé** : copie du détourage coupée à 1,45 fois la hauteur de la chaîne sous le collier (`cutBust`, `CUT_K` de
      `salle-media.mjs` → `public/media/pages/safi/bust-cut-*`, `safiBust` de `src/data/salle.generated.json`), l'original jamais touché ;
      `SafiSalon.tsx` (reflet or rose `JewelFx` « jewel-sheen ») et la page de la pièce.
- [x] **Univers « salle de Yoni »** (`stage` d'un fond, `scripts/universe-media.mjs` : `safi-salon`, `bosnie`, `vfb-pokal`, `genki-yoni`,
      presets du même nom dans `src/data/themes.ts`) : le décor couvre l'écran ; notre détourage en calque (`src/components/universe/
      StagePiece.tsx`, `src/styles/stage-1312.css`) posé sur le point mesuré du décor (`d` / `t` / `m` : [x du pied, y du pied, hauteur
      visible]), placé par `placeStage()` de `Universe.tsx` (le décor glisse puis la pièce rapetisse, jamais sous 0,6, pour rester entière
      et loin des mots dessinés : `wordsEdge`). Formats (`src/lib/rooms.ts`) : 9:16 sur téléphone, 4:3 du salon seulement sur une tablette
      debout (`STAGE_TABLET`), 16:9 sinon. Effets nouveaux : `fireworks`, `water`, `city`, `flag` (`src/components/universe/flag.ts`,
      redessine le drapeau du décor en ondulant). Changement forcé une fois en ligne : `THEME_MOVES` de `server/catalogue.ts`
      (`theme-move:1312soir:*`).
- Vérifié en ligne (commit 1cd7ad7d, pass de test) : `tests/soir1312.spec.ts` (Chrome 4, Safari 4, iPhone 4 : couleur à l'écran = celle du
      fichier à 5 près et 41, 24, 18 à 6 près, bustes, buste coupé, pièces à leur point, effets), `broken-media` (`ONLY_PAGES=…` : seulement
      ces pages) sur les 5 pages, anciens tests mis à jour. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-13 - soir/{apres,planches}/`
      (`.local/scripts/shots-1312-soir.mjs`, `.local/scripts/planche-1312-soir.py`).
- Anciens tests passés en `skip` : `musee1312` 1 et 3, `yoni1112-videos` 1, `corrections2811` 2 (remplacés par `soir1312`).
- Les effets marquent leur toile `data-running`, `data-paused` (hors de l'écran) et `data-resting` (en bas de page) pour les tests.
- [ ] Yoni : une phrase sous le titre de la bague Bosnie et de la bague VfB (aucune aujourd'hui, rien inventé) ; la ligne nette sous le
      drapeau de la version téléphone de son décor VfB (dans son fichier).

## Passe « nouvelle direction de Yoni : sa salle or rose et le salon de The Safi Link » (prompt de Malik du 13/12) — état au 13/12/2026
- Sources : `.local/yoni-1312/` (rendus `da-16.37.20.jpeg` accueil, `da-16.51.21.jpeg` The Safi Link, palette `da-16.54.58.jpeg`, fonds
      `fond-musee-16x9|4x3|9x16.png` et `fond-safi-16x9|4x3|9x16.png`, maquettes de Malik ; `_essais/` jamais utilisé). Registre : ACC-36,
      BUS-07, BUS-08, SAF-20, SAF-21, COL-01, ADM-01 (fin de `docs/demandes-yoni.md`). Remplace la salle des versions A et B (ACC-20 retiré).
- [x] **Ouverture de l'accueil = sa salle** (`MuseumHero.tsx`, bloc musée de `src/index.css`) : 16:9 sur ordinateur, 4:3 sur iPad, 9:16 sur
      téléphone (`SALLE_PHONE`, `SALLE_TABLET` de `src/data/musee.ts`), fichiers jusqu'à la pleine largeur (5 504 px). `node scripts/salle-media.mjs`
      (mesure par `scripts/salle-measure.py` : haut de chaque socle, sa lampe, le podium ; écrit `src/data/salle.generated.json` et
      `public/media/pages/salle/`, `public/media/pages/safi/`). Bustes de gauche à droite (`MUSEE_DEFAULT`, `MUSEE_CENTRE`, réglage admin
      `home.musee.1312`) : Genki Dama, croix Tillman, Baguette Cuban, The Safi Link (le plus grand), Loïs Openda, AS, The Butterfly Effect ;
      chacun posé au centre du haut de son socle, jamais plus large, ombre de contact, sous sa lampe ; téléphone : Genki Dama, The Safi Link,
      Butterfly (`FOOT_FILL_PHONE_SIDE`). Lampes, faisceaux, traits et voile dessinés par le site retirés ; aucun effet à la souris. Ancienne
      salle retirée (`ROOM_RETIRED` de `scripts/scene-media.mjs`, fichiers `decor-*` supprimés).
- [x] **Section The Safi Link de l'accueil** (`src/components/SafiSalon.tsx`, `src/styles/safi-1312.css`, remplace `SafeLinkFeature`) : son
      salon plein écran, le buste sur le podium (`BUST` : deux tiers de la hauteur sur ordinateur), mots à gauche sur un dégradé sombre, bouton
      plein ; écran plus haut que large : buste au-dessus, mots dessous (au-dessus de la barre du téléphone).
- [x] **Page The Safi Link** : univers `safi-salon` (preset de `src/data/themes.ts`, fond de `scripts/universe-media.mjs` avec une 3e taille
      **tablette** `-t-` : `tabletSrc`, `tabletWidths`, `tabletAnchor`, lue par `Universe.tsx` sous `(max-aspect-ratio: 29/20)`). La fiche de la
      pièce avait été modifiée dans l'admin : `THEME_MOVES` de `server/catalogue.ts` lui passe l'univers une seule fois. La BRT Flowers garde
      `safe-link`.
- [x] **Couleurs** : #B87E6D est sur le dégradé or rose du site (presque égal à son point aux deux cinquièmes) : rien changé.
- Vérifié en ligne (commit 41cd4be5, pass de test) : `tests/musee1312.spec.ts` réussi (Chrome 3/3 : 1280 à 3840, iPad, Windows 1920 à 125 % ;
      Safari 3/3 : 1280, 1440, 1512, 1728 ; iPhone 3/3). Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-13 - musee/{avant,apres,planches}/`
      (`.local/scripts/shots-1312-musee.mjs`, `.local/scripts/planche-1312-musee.py`), planches à côté des rendus de Yoni.
- Anciens tests passés en `skip` (l'ancienne salle) : `appel2811` 1, `atelier0812` 1, `bustes0812`, `taille0812`, `accueil0912` 1 et décor,
      `yoni0212` 1 et 6, `yoni1112-videos` 6, `finitions1112` 1 ; `grands-ecrans0912`, `yoni1012`, `finitions1112` 2 mis à jour.
- **Piège** : WebKit garde le fichier du `srcset` choisi au premier affichage quand la fenêtre change de taille : un test qui mesure la
      netteté recharge la page à chaque taille.
- Remarques : iPad debout, la salle 4:3 occupe le bas de l'écran (noir fondu au-dessus) ; accueil : Butterfly, The Safi Link et Genki Dama
      sont trois sections pleines de suite.

## Passe « messages vidéo de Yoni du 11/12 au matin » (prompt de Malik du 12/12) — état au 13/12/2026
- Sources : `.local/yoni-1112/` (`transcription.txt`, captures `09.15.15_0047.jpg` à `09.25.42_0062.jpg`, `photo-atelier-macbook.jpeg`).
      Ses vidéos datent d'avant les passes du 11/12 et du 12/12 : chaque point revérifié d'abord en ligne. Registre : GKD-23, BTN-04, CRE-03,
      ACC-35, TRK-09, TRK-10, BUS-05, BUS-06, VID-01, ATE-29 (section « Messages vidéo de Yoni du 11/12 » de `docs/demandes-yoni.md`).
- [x] **Genki Dama** (remplace « la sphère entière » du 11/12, une erreur de Malik) : seulement le bas de la sphère, son haut hors de
      l'écran au-dessus du menu, le pendentif bien plus grand, du bas de la sphère au pied de l'écran, entier, un peu d'air dessous.
      `sphereTop` de `genkidama-origine` (`scripts/universe-media.mjs`, `universes.generated.json` : `[0.32, -0.192, 0.08, 0.02]`) ; iPad debout
      et iPhone : `mobileSphereTop` (`[0.4, 0.1]`), branche `data-anchored="tall"` de `Universe.tsx`, `data-sphere-tall` de `PiecePage.tsx`,
      cadre de 76svh (`src/index.css`).
- [x] **WhatsApp sans vert** (règle de couleur ci-dessus) : `a[href^="https://wa.me/"]:is(.btn-primary,.btn-secondary,[data-wa-button])` de
      `src/index.css` (`btn-whatsapp` supprimé) ; icône ronde du menu (`Navbar.tsx`) et barre du téléphone (`Layout.tsx`) en or rose.
- [x] **Créations** : l'escalier était déjà corrigé le 12/12 (mesuré en ligne avant : Safari 1280 et 1440, Chrome 1920 à 100, 125 et 150 %).
      Le trait or rose qui grandissait au survol d'une carte retiré partout (`PieceCard.tsx`, `PieceGrid.tsx`, `CollectionTiles.tsx`).
- [x] **Décors de l'accueil toujours dessinés** (Butterfly, Genki Dama, Keita, les deux bagues, la photo de The Safi Link) : le décor ne
      bouge plus au défilement (Safari ne le redessinait pas toujours) ; `useLoadNear` (`src/lib/loadNear.ts`) charge ses images un écran et
      demi avant la section, et toutes en arrière-plan une fois la page chargée et le navigateur libre (après l'ouverture).
- [x] **Écrin Signature** : sa première ouverture (21/11, commit df9c0e3c) reprise de Git (`FIRST` et `SETS.v1` de `scripts/trunk-media.mjs`,
      fichiers dans `.local/trunks-v1`, jamais dans Git ; fermeture = l'ouverture à l'envers), sur la page des écrins (`PAGE_SETS` de
      `src/data/trunks.ts`). Sa pièce n'est nulle part dans l'historique (`pieceSlug: null`) : sur aucune page de pièce. La page de
      l'octogone d'Okafor retrouve sa section The Trunk (malle d'Okafor ; `"trunk"` dans `PAGE_ORDER` de `src/data/yoni2711.ts`).
- [x] **Musée** (`MuseumHero.tsx`, `.musee-*` de `src/index.css`) : bustes descendus (`SINK`, part de l'écart entre le haut du socle et le
      rond de lumière du sol de sa profondeur, `ROOM`), The Safi Link au centre plus bas ; les lampes du plafond (cachées derrière les bustes
      agrandis) redessinées au-dessus de chaque buste (`data-musee-lamp`), un faisceau de la lampe à chaque buste à sa taille (`beamOf`,
      `data-musee-spot`, `.musee-beam`) et un trait de lumière à son pied (`.musee-edge`).
- [x] **Trait clair sur les films** : l'image d'attente posée en fond derrière la vidéo dépassait d'un pixel quand l'écran n'a pas un nombre
      entier de pixels par point ; `hidePosterOncePlaying()` (`src/lib/videoEdge.ts`, appelé dans `src/main.tsx`) marque `data-played`, et
      `video[data-played]` n'a plus de fond (`align-1212.css`). Tous les films, tous les navigateurs.
- [x] **Atelier sur MacBook 13"** : déjà bon (corrigé le 12/12), revérifié en ligne dans Safari 1280 × 800 et 1440 × 900.
- Vérifié en ligne (commits d0191732, 4429191b, pass de test) : `tests/yoni1112-videos.spec.ts` (Chrome 10 réussis, Safari et iPhone 17) ;
      `yoni1012`, `finitions1112` repassés (Chrome 15, Safari et iPhone 28). Le test 4 fait défiler l'accueil comme un visiteur (visite neuve,
      cache vide) et mesure que chaque décor est **dessiné** (caché, l'écran change : 14 à 52 % de sa section, 0 quand il est noir).
      Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-11 - videos/{avant,apres,planches}/` (`.local/scripts/shots-1112-videos.mjs`,
      `.local/scripts/planche-1112-videos.py`, `.local/scripts/home-worlds-probe.mjs`, `.local/scripts/film-edge-probe.mjs`).
- Ancien test à mettre à jour : `taille0812` (« posé sur le socle à 1 px » : les bustes sont maintenant descendus). Le test 4 a échoué une
      fois juste après la mise à jour du serveur (encore occupé) : repasser après 5 min.
- **Pièges** : quand le disque est plein, macOS vide `~/Library/Caches/ms-playwright` (navigateurs des tests absents) :
      `npx playwright install --only-shell chromium` et `npx playwright install webkit`. Le projet `safari` des tests est un écran Retina
      (`Desktop Safari`, 2 pixels par point). Avec un `srcset` en largeurs, `naturalWidth` donne la largeur de `sizes`, pas celle du fichier.
- [ ] Yoni : à quelle pièce appartient l'Écrin Signature (il pourra alors aller sur sa page).

## Passe « tout aligné, tout au carré » (suite des retours de Yoni du 11/12, prompt de Malik du 12/12) — état au 12/12/2026
- [x] **Atelier sur le MacBook Pro 13" de Yoni (Safari)** : le défaut ne se reproduit pas en ligne (Safari / WebKit 1280 × 800,
      1280 × 690, 1440 × 900, 1440 × 790, 1512 × 982 : les 5 portes entières, 45 px de marge de chaque côté) : sa photo est prise de
      biais, le bord gauche de l'écran sort du cadre de la photo (« EYOND THE XPECTED »), et la porte 02 paraît plus haute parce que son
      image claire remplit son cadre. Rendu sûr quand même (`.atelier-doors` de `src/styles/atelier-1112.css`) : 5 cartes identiques
      (même largeur, même hauteur, photos, numéros, noms et flèches sur les mêmes lignes) ; 5 de front dès 1 024 px, **3 puis 2 centrées**
      de 640 à 1 023 px (avant : la 1re porte large en 21:9 puis 2 + 2, hauteurs différentes), une par ligne sur téléphone ; un nom trop long
      passe à la ligne, jamais coupé.
- [x] **Une seule grille** (`wrap` = `wrap-wide` = le cadre du menu et du pied de page, `--container-frame` : 1 600 px, 1 760 px dès
      1 920 px ; marges 20 px téléphone, 32 px tablette, 3rem dès 1 024 px ; `src/index.css`) : logo, titres, textes, photos, boutons et pied
      de page partent du même bord (45 px à 1 440 ; avant : 80 px pour les pages en `wrap`, 45 px pour le menu). Menu : mêmes marges
      (`Navbar.tsx`). Étapes de fabrication en bas des pièces : au bord du cadre, sous leur titre (`MakingSteps.tsx`).
- [x] **Cartes** (`src/styles/align-1212.css`, `data-card-row` sur la rangée, `data-card` sur la carte) : même hauteur, photos de même
      hauteur, titres sur une ligne, bouton collé en bas (avant : la marge de `.card-enter`, hors des couches, battait `mt-auto` : le bouton
      suivait le nom). Créations, accueil, « Your Vision. Your Universe. », pages du Cercle, écrins (`STILL_FRAME` 3:4 des écrins qui ne
      s'ouvrent pas, `Boxes.tsx`), The Art of Setting. Accueil, les deux bagues : leurs mots de même hauteur (`--champ-words` mesuré,
      `Champions` de `Home.tsx`), petites photos d'une même hauteur (`rowHeight` de `Thumbs`). Atelier : chapitres de l'artisanat en
      sous-grille dès 1 440 px (numéro, titre, texte sur les mêmes lignes, texte centré sur la photo : le choix du site pour un texte à
      côté d'une photo) ; les deux bagues qui se soulèvent : photos d'une hauteur, boutons en bas (`Mechanisms.tsx`).
- [x] **Boutons** : btn-secondary à la taille de btn-primary sur ordinateur (43 px, mots 12 px ; avant 41 px) ; sur téléphone il garde sa
      marge intérieure (« DIE ENTSTEHUNG ANSEHEN » sur une ligne à côté de sa photo). Plus grands par choix : l'ouverture d'une pièce
      (`data-piece-intro`, 11/12), « EXPLORE THE CREATIONS » du musée (`data-opening-ctas`, 10/12), la barre du bas du téléphone (52 px).
- [x] **Test en ligne** `tests/alignment1212.spec.ts` (projets `desktop` = Chrome et `safari` = WebKit) avec `tests/support/alignment-audit.js`
      (mesures dans la page : défilement de côté, rien de coupé, deux boutons côte à côte au pixel, boutons d'un type d'une hauteur, rangées
      de cartes, bords d'une section) : toutes les pages (accueil, Créations, les 43 pièces, l'Atelier et ses chapitres, écrins, The Bespoke
      Journey, Cercle, The House, Press) en anglais à 1280 × 800, 1440 × 900, 1728 × 1117, 1920 × 1080 et iPhone ; français, allemand,
      néerlandais, arabe sur une page de chaque sorte (1280, 1440, iPhone) ; les 5 portes de 390 à 2 560 px (anglais, français, arabe).
      Sonde rapide : `.local/scripts/alignment-probe.mjs` (`SIZES`, `ENGINES`, `LANGS`, `ONLY`, `BASE_URL`).
- [x] **Photos nettes dans le cadre élargi** : les `sizes` écrits pour l'ancien cadre (18rem, 74rem : 1 184 px) donnaient sur MacBook
      Retina et en 4K un fichier un peu trop petit (640 px pour 682). `frameSizes(part, gaps)` de `src/lib/responsive.ts` (l'écran moins ses
      marges jusqu'au cadre, puis 1 600 / 1 760 px) : `ratioRows` sans largeur, Every Angle, écrins, Cercle, The Art of Setting, étapes de
      fabrication (`MakingSteps`), The Evolution of a Signature. Portes de l'Atelier : leur image remplit un cadre haut de 44svh, donc
      `sizes` en vh (`doorSizes` de `AtelierHero.tsx` ; avant : le fichier de 480 px pour 700 dessinés, déjà depuis le 10/12). Sonde :
      `.local/scripts/sharp-probe.mjs` (`SIZES=1440x900@1,1512x982@2,3840x2160@1`) : 76 vues fautives → 0 (un écart de 3 px restant).
- [x] Deux étapes de fabrication côte à côte en bas d'une pièce (`data-making-pair`) : texte centré sur sa photo, les deux titres sur une
      ligne (rangées partagées en sous-grille, `align-1212.css`).
- Vérifié en ligne (commits c8dd058b, f9ca5c99, 0dfaadfd, pass de test) : audit avant (Chrome et Safari, 1280, 1440, iPhone, 336 vues) :
      290 vues fautives (cartes 700, paires de boutons 416, boutons d'un type 116, bords 32 ; ni défilement de côté ni coupure) ; après :
      `alignment1212` 36 réussis (18 Chrome, 18 Safari), netteté de `grands-ecrans0912` réussie. Captures
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-12 - alignement/{avant,apres,planches}/` (16 vues : l'Atelier en Safari 1280 × 800, 1440 × 900, 1512 × 982,
      Chrome 1728, iPad, iPhone ; cartes ; sections ; planches `atelier-portes.jpg`, `cartes.jpg`, `sections.jpg`). Registre : ATE-28, ALI-01 à 05.
- Anciens tests à mettre à jour (ils vérifient une mise en page d'avant le 10/12, échecs déjà là) : `grands-ecrans0912` « rooms » (l'Atelier
      est en portes) et « proportion » (largeur des mots de l'ouverture, agrandis le 11/12) ; `finitions0612` n° 3 (`[data-timeline] .wrap`).
- **Piège** : une règle de `src/styles/align-1212.css` ou de `src/styles/*-1112.css` (hors des couches) bat toujours une classe Tailwind du
      même élément ; une marge écrite là ne se corrige pas par une classe. Une grille du cadre a ses photos en `frameSizes`, jamais en rem.

## Passe « finitions des retours de Yoni du 10/12 » (prompt de Malik du 11/12) — état au 11/12/2026
- [x] **The Safi Link sur l'accueil** (`SafeLinkFeature` de `Home.tsx`, `.home-signature` de `src/styles/home-1112.css`) : p07 entière, à sa
      forme, plus petite que l'écran, cadre fin, de l'air tout autour (avant : bord à bord sur ordinateur, plus haute que l'écran sur iPad
      et iPhone, la chaîne coupée en bas).
- [x] **Accueil : l'univers de Losene Keita** (`WORLDS.keita`, `#home-keita`) : son ouverture de face dans le KO de son univers (une
      séquence prend sa 1re image : `HomeWorld.tsx`), son nom, sa phrase, « Created exclusively for Losene Keita » (la ligne de sa page,
      `t.common.madeFor`), texte modifiable dans l'admin (bloc `world-losene-keita-black-panther`). **Tulips on Tour prêt mais pas montré**
      (`SHOW_TULIPS`) : déjà dans la rangée des créations, et une 4e page d'univers casserait l'alternance. Ordre : musée, la maison,
      Butterfly, The Safi Link, Genki Dama, créations, Keita, Press, les deux bagues, Beyond the Creation (au logo, allumé en ligne), The House.
- [x] **Pages des pièces, les mots de l'ouverture ~40 % plus grands dès 1 200 px** (`src/styles/piece-1112.css`, `src/lib/fitIntro.ts`) :
      nom +40 % (suit l'ouverture, `--ox`, comme avant), phrase 28 → 39 px, « Created exclusively for » 17 → 24 px, boutons 43 → 61 px (en
      rem : jamais deux fois plus grands sur un MacBook 2 056) ; texte sur 5 colonnes, pièce sur 7 (`PiecePage.tsx`). `useFitIntro` rapetisse
      seulement si besoin : le nom seul quand un mot est plus large que sa colonne (`--title-fit`, plus de coupure à trait d'union :
      `hyphens: manual`), tout le bloc quand il dépasse la hauteur de l'écran (`--fit`). iPhone et iPad identiques (mesurés en ligne avant /
      après : `.local/scripts/intro-sizes.mjs`). `.local/scripts/intro-check.mjs` : les 43 pièces, rien sur la pièce (gauche à droite et
      arabe), rien sous l'écran, aucun mot du nom coupé (en ligne : anglais, français, allemand, arabe ; 1280 à 2056, Safari 1512 et 1728).
- [x] **Dragon Ball** (`genkidama-origine`, nouvelle version) : le ciel du décor prolongé vers le haut (`scripts/universe-mirror-top.py`,
      `mirrorTop` de `scripts/universe-media.mjs`, puis `npm run universes:depth -- --only=genkidama-origine`) ; placement `sphereTop`
      (`Universe.tsx`, `[data-sphere-top]` de `src/index.css`) : la sphère entière sous le menu, le pendentif juste dessous, de l'air en bas,
      à toutes les tailles ; éclairs plus épais qui partent du bord de la sphère (`fx.ts`) ; titre néon gardé. Téléphone inchangé.
- [x] **VfB** : la bague p13 sur toute la hauteur sous le menu (`FULL_HEIGHT_OPENING` de `PiecePage.tsx`, `full` de `Showcase.tsx` :
      `MAIN_FULL`, `AROUND_FULL` ; `[data-cover-full]` de `src/index.css`), 6 px sous le menu, à toutes les tailles.
- [x] **The Bespoke Journey** (`.journey-strip`, `src/styles/journey-1112.css`) : les 6 images sur une ligne, même hauteur, chacune entière à
      sa forme, titres alignés ; téléphone et iPad debout : une ligne qui glisse de côté. **Écrins** : « Open » et « Refermer » pleins.
- Vérifié en ligne (pass de test) : `tests/finitions1112.spec.ts` et `tests/yoni1012.spec.ts` réussis sur ordinateur (1440, et 1280, 1512,
      1728, 1920, 2056, 2560, iPad 810 × 1080 et 1080 × 810 dans le test), Safari (WebKit 1280, 1512, 1728) et iPhone. Captures
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-11 - finitions/{avant,apres,planches,mesures}/` (`.local/scripts/shots-1112-finitions.mjs`,
      `.local/scripts/planche-1112-finitions.py`). Registre : ACC-33, ACC-34, GEN-29, GKD-22, VFB-07, JOU-03, TRK-08.
- [ ] Malik / Yoni : dire si Tulips on Tour doit aussi avoir sa page d'univers sur l'accueil (passer `SHOW_TULIPS` à `true`, entre les deux
      bagues et Beyond the Creation ; l'alternance pleine / logo ne tiendrait plus à cet endroit).

## Passe « retours de Yoni du 10/12 (deux appels) et brief Keita « Y copie 29 » » — état au 11/12/2026
- [x] **Accueil en magazine** (`src/pages/Home.tsx`, `src/components/HomeFeature.tsx`, `HomeWorld.tsx` `layout="side"`,
      `src/styles/home-1112.css`) : musée → la maison (« We don't begin… », le Butterfly en 3 temps) → Butterfly dans son univers (plein,
      `#home-butterfly`) → The Safi Link (logo, photo p07 de face, `SAFE_LINK_HOME_FILE`) → Genki Dama dans son univers (plein, `#home-genki`)
      → créations (une rangée de 6, `wrap-wide`) → les deux bagues (plein, inchangées) → Press → The House (plein). The Mechanism retiré
      (`src/components/HouseMechanism.tsx`, montré dans l'Atelier). **Bustes** : la base à la largeur du haut de leur pilier
      (`node scripts/scene-media.mjs --only=seats` écrit `seat` / `seatB` de chaque socle, A et B), le centre 12 % plus grand (`CENTRE_K`).
- [x] **Boutons pleins et WhatsApp vert** (voir les règles de couleur) ; menu : The Berete Circle entre The Bespoke Journey et The House.
- [x] **Atelier** (`AtelierHero.tsx`, `src/styles/atelier-1112.css`) : 5 portes (image + titre, `data-atelier-door`), chapitre plein écran,
      « Back to the Atelier » (`data-atelier-back`). Engineering (`Mechanisms.tsx`) : 01 la sphère qui tourne (titre néon, `data-u-neon`),
      02 le dessus qui se soulève (VfB p13, Inter p05), puis The Mechanism (`data-atelier-mechanism`). Making-of : le film du maillot
      d'Okafor (`YONI_MEDIA.okaforMakingOf`, aussi sur sa page : `OWN_MAKING_OF` de `PiecePage.tsx`).
- [x] **Pages des pièces** (`PiecePage.tsx`, `src/styles/piece-1112.css`, `RatioRows.tsx`) : texte au milieu à gauche, plus grand
      (`data-piece-intro`) ; « Back to All Creations » en haut et en bas (`common.backToCreations`, 6 langues) ; seulement la flèche suivante
      (`PieceNav`) ; « Watch the Making-of » seulement en bas, le film joue sur la page et se ferme sur la pièce ; chaque photo dans un cadre
      à sa forme (`.ratio-frame`, jamais recadrée, plus de bandes noires) ; Composition compacte vers la fin (`data-composition-band`,
      sauf Keita : 4e, « Y copie 29 »). Noms « Personne · Pièce » insécables avant le point (`keepDot`).
- [x] **MacBook** (cause trouvée) : `html` était à 93,75 % de la taille du navigateur (Chrome « Grand » ou Safari agrandissaient tout) et le
      site grandissait dès 1 920 px (MacBook 16 pouces « Plus d'espace » = 2 056 px). Maintenant 15 px fixes sur ordinateur, agrandissement
      seulement au-delà de 2 056 px (`src/index.css`, `@layer base`).
- [x] **Univers et pièces** : Dragon Ball revient à son univers du 20/11 (`genkidama-origine`, sphère bleue sous le menu, titre néon,
      pendentif +39 %, `src/styles/universe-1112.css`) ; Tulips (`p22`, `tulips-face-detoure.png`) et Keita (`p10`, `keita-face-detoure.png`)
      de face ; VfB `p13` refait depuis la photo HD de Press ; Inter sans p64, p65, p66, p69 (`INTER_WHITE_GLOVES`) ; Michy p48 et p41
      seulement (`CIRCLE_MORE`, profil) ; Keita : film de la remise (`YONI_MEDIA.keitaHandover`, au clic, avec le son).
- [x] **Écrins** (`src/pages/Boxes.tsx`, sorti d'`Atelier.tsx`) : malle Dragon Ball refaite entière (`trunk-media.mjs`), Tulips en rectangle
      propre, puis les écrins qui ne s'ouvrent pas (`data-still-trunks` : Signature, Photo Case, Trophy, Campione, Keita, Tillman, et une
      malle au portrait `portrait-trunk` des photos WhatsApp du 23/11, **montrée sans nom** : `UNNAMED`). `scripts/atelier-1112-media.mjs`.
- [x] **The Bespoke Journey** (`src/pages/Process.tsx`) : grand titre ; zone du film d'une langue (`data-journey-zone="film"`), sinon les 6
      étapes ; les textes mot pour mot dans une FAQ dépliable (`data-journey-faq`) ; Begin plein. **Déposer un film** :
      `.local/journey-films/<en|fr|es|de|nl|ar>.mp4`, puis `npm run journey-film` (`src/data/journey-films.generated.json`).
- Vérifié en ligne (pass de test) : `tests/yoni1012.spec.ts` réussi sur ordinateur (1440, et 1280, 1512, 1728, 2056, 1920, 2560 dans le
      test), Safari (WebKit 1280, 1512, 1728) et iPhone. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-11 - yoni/{avant,apres,planches}/` (18 pages, 8 tailles ;
      `.local/scripts/shots-1112-yoni.mjs`, `.local/scripts/planche-1112-yoni.py`). Registre : ACC-28 à 32, NAV-03, ATE-23 à 27, BTN-01 à 03,
      GEN-22 à 28, GKD-21, TUL-01, VFB-06, INT-17, SKP-06, KEI-08 à 10, TRK-05 à 07, JOU-01, JOU-02.
- Anciens tests à mettre à jour (ils vérifient l'ancienne mise en page) : `accueil0912`, `taille0812`, `accueil2811`, `atelier0812`, ceux qui
      attendent `data-crown` ou Tulips p21, le VfB de `cutouts2711`.
- [ ] Yoni : le nom et la pièce de la malle au portrait ; noms, textes et films des écrins qui ne s'ouvrent pas ; les films de The Bespoke
      Journey (un par langue) ; confirmer les moments de l'Inter ; droits Dragon Ball ; plus tard sa photo de profil et celle de Thuram.

## Passe « des textes qui sonnent humain, plus un seul tiret long » (Yoni, 10/12) — état au 10/12/2026
- [x] **Zéro tiret long** « — » / « – » visible (6 langues, base en ligne comprise) : nom d'une pièce « Personne · Pièce » (`NAME_SEP`,
      `nameParts` de `src/lib/pieceName.tsx`), grand titre sur deux lignes (`TitleLines` : `data-title-lead` au-dessus, `data-title-main`),
      intertitre numéroté « 01 · TITRE » rendu par `Numbered` (`data-title-number`, le numéro sur sa ligne) ; titre d'onglet
      « … | Berete Jewellers » (`titleTemplate` de `seo.json`). Dans les tests, le texte d'un titre sur deux lignes se lit « Personne Pièce »
      (« 01 TITRE » pour un intertitre). **Piège** : la traduction d'un texte du catalogue a pour clé le texte anglais exact
      (`src/i18n/content/<langue>.ts`) : changer l'anglais = changer la clé dans les 5 langues (`.local/scripts/appliquer-1012.py` le fait
      pour une liste ancien → nouveau, dans le code, les fichiers générés, les scripts et les tests).
- [x] **147 de nos textes réécrits** (ton d'une maison de joaillerie, rien d'inventé) et retraduits : `docs/textes-reecrits-1012.md`.
      Textes de Yoni : seuls les tirets retirés ; 135 propositions pour ses phrases qui sonnent « IA », rien changé sur le site :
      `docs/propositions-textes-yoni-1012.md`.
- Vérifié en ligne (pass de test) : `tests/tirets1012.spec.ts` (sitemap + /vip, 630 pages, ordinateur et iPhone, la porte) : avant 11 576
      tirets, après 0 ; compte par page `docs/tirets-1012-compte.md` (`.local/scripts/compte-tirets-1012.py`). Captures
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-10 - textes/{avant,apres}/` (`.local/scripts/shots-1012-textes.mjs`). Registre : TXT-01 à TXT-04.
- [ ] Yoni : choisir parmi les propositions pour ses phrases ; dire s'il veut garder « like a parcel you track » (The Bespoke Journey,
      retiré : absent de ses textes écrits).

## Passe « accueil : l'ouverture plus sombre et nette, une section sur deux en plein écran » (demande de Malik, 09/12) — état au 09/12/2026
- [x] **Ouverture (le musée) plus sombre** : la salle assombrie dans le décor lui-même (`darken()` de `scripts/musee-compose.py`, courbe de
      luminosité `DARK_K`, `DARK_LO`, `DARK_HI`, versions A et B, l'écrin de B posé après), plus le dégradé `.musee-dim` sous les socles ;
      bustes et bijoux inchangés. `node scripts/scene-media.mjs --only=room` refait seulement la salle (les mesures des bustes gardées ;
      `--measure` pour les refaire).
- [x] **Décor net partout** : `DECOR_WIDTHS` (1 280 à 6 400 px, plus la pleine largeur 7 602), AVIF 4:4:4 et WebP ; `roomSizes()` de
      `MuseumHero.tsx` donne au navigateur la largeur dessinée ; téléphone limité à 5 000 px (`PHONE_MAX`, `<source media="(max-width: 767px)">`).
      Les anciens fichiers `big-` de la salle retirés (ceux de l'Atelier, `BIG`, gardés).
- [x] **Une section sur deux en plein écran** (`src/pages/Home.tsx`, bloc « The home page: one full section, one section on the monogram »
      en fin de `src/index.css`) : pleines (`.home-full`, `data-home-full`, fond opaque, environ un écran de haut, profondeur au défilement
      `home-depth` seulement avec `animation-timeline: view()` et sans « réduire les animations ») : le musée, The Safi Link (`.home-safi`),
      les deux bagues (`Champions`, `src/components/HomeWorld.tsx` : le décor de l'univers placé comme sur la page de la pièce, même calcul
      que `Universe.tsx` ; Inter à gauche, VfB à droite, l'une sous l'autre sur téléphone), The House (`.home-portrait` : portrait de Yoni sur
      toute la hauteur, mots dessus). Au logo (sans fond, le monogramme de la page passe derrière) : « We begin… », The Mechanism, The
      Creations et Press, The Private Atelier et la fin. Textes, liens, réglages de l'admin inchangés.
- [x] The Bespoke Journey : `picture()` de `src/pages/Process.tsx` déclare la largeur du fichier montré (une copie `.w1080` inexistante
      demandée par Safari, 404).
- Vérifié en ligne (commit 48c614eb, pass de test) : `tests/accueil0912.spec.ts` (ordinateur, Retina 1920, iPhone : salle plus sombre,
      bustes éclairés, mots lisibles, décor aussi net que l'écran, ordre des sections, monogramme vu derrière les sections au logo et jamais
      derrière les pleines, bagues dans leur univers, textes et liens en anglais et en français, photos nettes), `grands-ecrans0912` (décors),
      images cassées de l'accueil et de /process. Décor chargé : Retina 1920 7 602 px (avant 3 200), 2560 5 000, iPhone 5 000 (avant 3 200) ;
      salle en 1440 : A 21,3 → 15,9, B 16,2 → 14,4. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-09 - accueil/{avant,apres,planches}/`
      (`.local/scripts/shots-0912-accueil.mjs`, `.local/scripts/planche-0912-accueil.py`). Registre : ACC-23 à ACC-27, GEN-21.
- **Piège** : dans le test du monogramme, les photos d'une section pleine sont masquées (`mask`) : d'une visite à l'autre le téléphone
      peut prendre une autre taille de la même photo (quelques grains de différence, rien à voir avec le monogramme).

## Passe « les grands écrans (2560 et 4K) : le site grandit avec l'écran » (demande de Malik, 09/12) — état au 09/12/2026
- [x] **Au-delà de 1 920 px, tout le site grandit en proportion** (`src/index.css`, `@layer base`) : la taille du texte reste 15 px jusqu'à
      1 920, puis 22,5 px en 2 560 (1,5 fois l'ordinateur de 1 440) et 30 px en 3 840 (2 fois), jamais plus d'un soixantième de la hauteur
      de la fenêtre (2 560 × 1 080 : 18 px, comme un 1 440 × 900). Tout ce qui est en rem suit : textes, marges, boutons, menu, blocs de mots
      des ouvertures, grilles (mêmes colonnes qu'en 1 440, cartes et photos plus grandes). Une largeur en pixels s'écrit `calc(N * var(--px))`
      (`--px` = 1 px jusqu'à 1 920, puis grandit pareil) : `wrap`, `wrap-wide`, `max-w-frame` (1 600 : menu, pied de page, sections larges),
      `max-w-page` (1 280). Sous 1 920 px et sur téléphone ou tablette, rien ne change. La bulle des bustes suit (`MuseumHero.tsx`).
- [x] **Photos nettes** : `bigSizes()` de `src/lib/responsive.ts` (dans `Img` et dans les images écrites à la main) redonne au navigateur,
      au-delà de 1 920 px, la taille en rem ou en px qui grandit comme le site. **Piège** : dans `sizes`, un rem vaut toujours 16 px (jamais
      la taille de la page) : une nouvelle image dont le `sizes` est en rem ou en px passe par `Img` ou `bigSizes()`.
- [x] **Le médaillon d'Eljero Elia en 4K** (et toutes les pièces) : la carte graphique manquait de mémoire et laissait des carrés entiers
      non dessinés, le bijou compris. Les deux calques animés de l'univers (profondeur, effets) n'ont jamais plus de pixels que sur un écran
      Retina de 1 920 (`src/lib/canvasScale.ts`) ; au-delà de 1 920, la lumière derrière la pièce respire sans changer de taille. Mesuré
      avec Chrome (`--force-gpu-mem-available-mb`) : 4K propre jusqu'à 320 Mo de mémoire graphique (avant : des manques dès 448 Mo).
- [x] **Décors de l'accueil et de l'Atelier sans bandes en 4K** : au-delà de 1 920 px ils viennent de grands fichiers plus fins (`BIG` de
      `scripts/scene-media.mjs` : salle 4 800 et 6 400 px, atelier 4 800 ; `node scripts/scene-media.mjs --only=big` les refait seuls et
      refuse si la salle recomposée n'est pas celle du site : bustes intouchés), par un `<source media="(min-width: 1921px)">` : téléphone,
      tablette et ordinateur jusqu'à 1 920 prennent les mêmes fichiers qu'avant.
- Vérifié en ligne (commit 701a275, pass de test) : `tests/grands-ecrans0912.spec.ts` réussi (ordinateur, iPhone) : taille du texte de 1 440
      à 3 840 et en 2 560 × 1 080 ; mêmes colonnes et proportions qu'en 1 440 (±8 %) en 2 560 et 3 840 ; rien plus large que l'écran ; grands
      décors seulement au-delà de 1 920 ; photos nettes en 3 840 et en 2 560 à 150 % ; **les 43 pièces dessinées dans leur ouverture en
      3 840** (image de l'écran comparée au fichier du bijou : 0,62 à 0,98, un bijou caché donne 0,12 à 0,20) ; iPhone inchangé (16 px, deux
      colonnes, mêmes fichiers). `piece-scale` et `taille0812` repassés en ligne. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-09 - grands ecrans/{avant,apres}/`
      (accueil, Atelier, un chapitre, Créations, The House, The Bespoke Journey, 5 pièces ; 1440, 1920, 2560, 3840, iPhone ; haut, milieu,
      bas), planches `planches/<page>-<endroit>.jpg` (`.local/scripts/shots-0912-grands-ecrans.mjs`, `.local/scripts/planche-0912.py`).
      Registre : ECR-01 à ECR-04.
- Deux anciens tests échouent sans lien avec ce passage (données des pièces, déjà là avant) : `cutouts2711` (liseré de la vue de face IA
      d'Eljero Elia sur gris moyen, 24,7 %) et `yoni2211` (la galerie du pendentif Butterfly contient p59).

## Passe « le texte de l'accueil plus visible, l'Atelier en vraie visite » (demande de Malik, 08/12) — état au 09/12/2026
- [x] **Accueil, bas de l'ouverture** (`MuseumHero.tsx`, `.musee-dim` de `src/index.css`, versions A et B) : la salle s'assombrit en
      dégradé sous les socles (`data-musee-dim`), les bustes et leurs bijoux restent éclairés ; « THE ART OF INDIVIDUALITY » en
      Cormorant plus grand et un cran plus épais (27 px au lieu de 14 en 1440), la phrase dessous en blanc cassé (20 px au lieu de 15),
      « EXPLORE THE CREATIONS » = bouton à fin contour (`btn-primary`). Textes inchangés. Sur iPhone, rien ne recouvre un buste.
- [x] **Atelier en visite** (validée par Malik le 08/12) : entrée = l'atelier sombre plein écran avec « THE ATELIER » et sa phrase
      (`AtelierHero.tsx`, `data-atelier-entry-room`), 5 points cuivrés sur des objets (vitrine, deux artisans, loupe, plateau de
      diamants, pied de caméra ; places dans `src/data/atelier-stations.json`, logique dans `src/data/atelierTour.ts`) ; nom au survol
      et les 5 noms en bas ; clic = zoom vers l'objet (0,76 s), puis le chapitre plein écran, ses textes et images mot pour mot. Adresses :
      `/atelier/beyond-the-expected`, `/craftsmanship`, `/engineering`, `/art-of-setting` (ses 12 pages inchangées), `/making-of`
      (route `atelier/:chapter` de `src/App.tsx`, titres Google dans `src/extensions/seo/extras.ts`). Dans un chapitre : flèches
      avant / après, « Retour à l'atelier » toujours visible, qui refait le zoom à l'envers. iPhone et iPad (et tout écran sans souris
      fine) : l'image en haut, puis 5 grandes lignes (nom + petite image), glissement = chapitre voisin. Images des postes :
      `node scripts/scene-media.mjs --only=stations` (recadrées dans le décor, puis `npm run media:sizes`).
- [x] **Anciens liens** : « WATCH / DISCOVER THE MAKING OF » et « Enter the Atelier » des pièces → `/atelier/making-of?piece=<pièce>`
      (le Making-of s'ouvre sur ses étapes) ; `/atelier?piece=` → 301 vers `/atelier/making-of?piece=` (`server/index.ts`, 6 langues) ;
      anciennes ancres `/atelier#…` → leur chapitre ; liens de serti inchangés ; un seul « THE ATELIER » au menu.
- **Pièges** : la requête d'un test (`request`) n'a pas le pass de test : utiliser `page.request`. WebKit de Playwright n'a pas
      `new Touch()` : un glissement se simule avec `new Event("touchstart")` et `touches` posés par `Object.defineProperty`. Ne jamais
      lancer deux séries de tests avec navigateur en même temps (le Mac s'est rempli le 08/12).
- Vérifié en ligne (commit e7f90027) : `tests/atelier0812.spec.ts` réussi (1280 à 2560, iPad, iPhone ; A et B) ; les anciens tests mis à
      jour pour les nouvelles adresses : 134 réussis (les 3 lents de l'iPhone repassés seuls ; la boucle Dragon Ball de `yoni2411`
      arrive après le délai du test, vérifiée à part : elle se charge et tourne en 1 s). Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-08 - atelier/`
      (`avant/`, `apres/`, `planches/`), `.local/scripts/shots-0812-atelier.mjs`. Registre : ACC-22, ATE-19 à ATE-22.

## Passe « des bustes plus petits, à la taille de leur socle » (demande de Malik, 08/12) — état au 08/12/2026
- [x] **Accueil** : chaque buste fait 1,17 fois la largeur du haut de son socle **tel qu'on le voit dans le décor** (avant : The Safi Link
      2,2 fois, les autres 1,44 à 1,65 fois). `plinthTops` de `scripts/scene-media.mjs` mesure chaque socle dans le plus grand fichier du
      décor A et du décor B (le trait éclairé du haut, d'un bord à l'autre ; en B la salle est noire, le côté d'un socle peut s'y perdre),
      `node scripts/scene-media.mjs --only=busts` écrit `top`, `topB`, `bust`, `bustB` de chaque socle (`scenes.generated.json`) ; les deux
      socles à la même profondeur sur la moyenne de leurs deux mesures ; The Safi Link 8 % de plus (`BUST_K`, `CENTRE_K`). `MuseumHero.tsx`
      prend `bustB` en version B. Plus de taille d'après la lampe (`LAMP`, `LARGER` retirés). Fichiers des bustes inchangés.
- Vérifié en ligne (commit 5bd1385) : `tests/taille0812.spec.ts` réussi (1280, 1440, 1920, 2560, iPad debout et couché, iPhone ; A et B :
      rapport buste / socle 1,1 à 1,25, jamais plus de 1,3, The Safi Link au plus 10 % de plus, posé sur le socle à 1 px, les deux bustes
      d'une même profondeur égaux, fichiers assez grands), et `bustes0812`, le musée de `yoni0212` et `appel2811`. Mesuré sur les captures
      (largeur des socles lue dans l'image elle-même) : avant 1,43 à 1,79 (The Safi Link 2,17) ; après 1,10 à 1,25 (The Safi Link 1,26).
      Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-08 - taille/{avant,apres}/`, planches `planches/{a,b}-{1440,2560,ipad,iphone}.jpg`
      (`.local/scripts/planche-taille-0812.py`). Registre : BUS-04.

## Passe « les bustes ne bougent plus avec la souris » (demande de Malik, 08/12) — état au 08/12/2026
- [x] **Accueil** (`MuseumHero.tsx`, `.musee-world` / `.musee-bust` de `src/index.css`) : plus aucun effet de profondeur à la souris (les
      bustes glissaient sur leurs socles) ; la salle et les bustes sont immobiles, versions A et B, ordinateur, iPad, iPhone ; bulle,
      liens et deux touchers inchangés. Vérifié en ligne (commit 57c56d4) : `tests/bustes0812.spec.ts` (ordinateur 1440, 2560, iPad ;
      iPhone) et le musée de `yoni0212`, `appel2811` ; captures et planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-08 - vérification/` (`.local/scripts/planche-0812.py`).
      Registre : BUS-03.

## Passe « ajout du 07/12 au soir » (maillot dans son stade, Eljero de face, The Safi Link en trois photos, images cassées) — état au 07/12/2026
- [x] **Images cassées en ligne** : la pièce invisible de Tulips (capture de Malik, 17 h 32) ne se reproduit pas (fichiers intacts, pas de
      mise à jour à cette heure). Protections : `deploy/update.sh` garde les photos de la version en ligne pendant la construction
      (liens durs dans `media-keep`, nettoyés après la bascule) ; `src/lib/imageRetry.ts` redemande deux fois une photo de `/media/` qui
      n'arrive pas. Trouvé et corrigé : 3 copies 1080 manquantes (ceinture de la Black Panther, lettres et marquises de FAM 1 :
      `messages-yoni-media.mjs` appelle maintenant `makeSizes()`). **Piège** : tout script qui crée des photos doit refaire leurs copies
      `.w160/.w640/.w1080` (`npm run media:sizes`), sinon 404 en ligne. Passage complet : `tests/broken-media.spec.ts`.
- [x] **Maillot d'Okafor, univers `okafor-stade`** (Y copie 19 ; image de Malik `.local/corrections-0712-soir/noah-okafor-jersey-univers-stade-21x9.jpg`) :
      rehaussée par le haut (`tall: 1.6`, `scripts/universe-tall.py` : ciel de nuit prolongé par colonne, jamais de projecteur recopié),
      version iPhone = recadrage sur le rond (`mobileRect`), profondeur (`npm run universes:depth -- --only=okafor-stade`) ; voile de
      gauche plus léger pour cet univers seul (`index.css`) : le vert du Nigeria se voit, l'ombre reste derrière le titre. The Trophy Room
      reste dans l'admin. « WATCH THE MAKING OF » en bas de sa page vers ses étapes dans l'Atelier (`MAKING_LINK_ONLY` de `PiecePage.tsx` ;
      l'Atelier défile jusqu'à `[data-atelier-piece]`) : aucun film de sa fabrication. Son buste revient dans les choix de l'admin
      (`MUSEE_BUSTS`, 9 bustes), pas dans le choix par défaut.
- [x] **Eljero Elia** : vue de face refaite en IA à partir des vraies photos, validée par Malik (`.local/corrections-0712-soir/`) : détourage
      `front` (`cut:` de `cutouts.mjs`), couverture, carte et aperçu de lien (`extra-media.mjs` « front ») ; vraies photos dans Every Angle.
- [x] **The Safi Link, séquence de 3 photos** (`SAFI_SEQUENCE`, `sequence` d'un détail dans `src/data/magazine.ts`, rendu dans
      `MagazineGallery.tsx`) : le lien seul (extra `clasp` = hd p02 sur le noir du site), la chaîne accrochée (maillot p06), le collier
      porté (hd p01) ; détail « THE SAFI LINK » du maillot et « 03 — The Interchangeable Connection » de sa page. Every Angle du maillot :
      p18 remplace p06.
- Vérifié en ligne (commits e0efd24, 74bf3ee) : `soir0712` 12 réussis (ordinateur, iPhone), `piece-scale` (43 pièces, 1280 à 3840),
      `broken-media`. Captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-07 - soir/{avant,apres,planches}` (`.local/scripts/shots-0712-soir.mjs`,
      `.local/scripts/planche-0712-soir.py`). Registre : IMG-01, IMG-02, JER-09, JER-10, ELI-01, SAF-18, SAF-19 ; JER-06 et BUS-02 faits.
- [ ] Yoni : un film de la fabrication du maillot ; le film du fermoir de The Safi Link (il passera en tête de la séquence).

## Passe « accueil (les bustes), Atelier sur ordinateur, chaînes qui montent » (demande de Malik, 07/12 au soir) — état au 07/12/2026
- [x] **Bustes de l'accueil refaits en IA à partir des photos de Yoni, validés par Malik le 07/12** (`.local/hero-bustes-0712/` : 8
      détourages 1529 × 2048 et leurs versions 4K sur fond blanc, jamais dans Git). `scripts/musee-busts.py` (appelé par
      `node scripts/scene-media.mjs --only=busts`, ou `--only=musee` qui refait aussi la salle) : bord recalculé contre la version sur
      blanc (plus de liseré), le velours seul éclairé du dessus et assombri vers le bas (le bijou jamais touché), pied du buste en bas du
      fichier, 320 à 1 280 px. Taille de chaque buste d'après la lampe au-dessus de son socle (`LAMP`, `BUST_RATIO`), centre = 1,45 fois
      ceux de devant (`LARGER`) ; ombre de contact à la largeur du pied (`footW`, `.musee-shadow`) ; le rai de lumière CSS (`.musee-beam`,
      les rectangles clairs) retiré ; profondeur = luminosité seule. Maillot d'Okafor retiré des bustes puis **revenu le soir même**
      (son buste refait : 9 bustes au choix).
- [x] **Atelier sur ordinateur** (iPhone et iPad inchangés) : cadre large `wrap-wide` (`src/index.css` : `wrap` jusqu'à 1 279 px, 1 600 px
      dès 1 280, 1 760 dès 1 920) pour l'ouverture, Beyond the Expected, les chapitres, les mécanismes, The Art of Setting et les films.
      « The Art of Craftsmanship » (`AtelierChapters.tsx`) : deux rangées de deux, texte à côté de la photo dès 1 440 px. « Engineering
      the Extraordinary » (`Mechanisms.tsx`) : deux grands carrés (8 colonnes sur 12) + le texte ; la croix : son film en carré + la croix
      (`data-cross-piece`). Aucune vidéo du couvercle qui se lève (films Inter et VfB regardés image par image le 07/12) : photos fermée /
      ouverte gardées.
- [x] **Chaînes qui montent** (`Showcase.tsx`, `data-cut-top`, `data-exit`) : dans l'ouverture, une vue dont la chaîne sort de sa photo
      monte jusque sous le menu (10 px cachés dessous) : un pendentif qui remplit la hauteur de son cadre grandit depuis son pied (le maillot
      reste sur son socle), une chaîne seule grandit jusqu'à la largeur de l'ouverture puis monte ; plus de fondu ; mesuré à chaque taille.
      Pas sous une sphère (`[data-crown]`, `[data-below]` : le Genki Dama). Sur iPhone, le glissement des vues monte sous le menu
      (`-mt-24 pt-24`) pour ne pas couper la chaîne. `data-showcase-cut="top"` (posé seulement sur la vue qui monte) : les tests savent que
      la coupe est cachée sous le menu. La place de la photo est lue dans sa mise en page, jamais pendant son entrée animée.
- **Piège** : le `sizes` des bustes est en vw (`plinth.bust` × largeur de la salle × 100) ; écrit 100 fois trop petit, le navigateur prenait
      le plus petit fichier (flou) et WebKit ne marquait pas les bustes chargés.
- Vérifié en ligne (commit 0869b49, pass de test) : `appel2811`, `yoni0212` (le musée, les pièces entières), `corrections2811`, `atelier2711`,
      `audit2411`, `accueil2811` réussis (ordinateur, iPhone) ; mesures des 10 pièces dont la chaîne monte : le haut de la chaîne à 10 px sous
      le menu en 1440 et sur iPhone. Le film Dragon Ball (`yoni2311d`) ne démarre pas seul dans le navigateur de test iPhone (l'Inter non plus) :
      sans lien avec ce passage.
- Registre : BUS-01, BUS-02, ATE-16 à 18, JER-08 en fin de `docs/demandes-yoni.md`. Captures : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-07 - accueil atelier/`
      (`avant/`, `apres/`, `planches/` : accueil avant / après, Atelier avant / après, `chaines-1440.jpg`, `chaines-iphone.jpg` ;
      `.local/scripts/shots-accueil-atelier.mjs`, `shots-chaines.mjs`, `planche-accueil-atelier.py`).
- [ ] Yoni : une vidéo du couvercle d'une bague qui se lève (Inter ou VfB).

## Passe « les deux montres : image refaite en IA » (décision de Malik, 07/12 après-midi) — état au 07/12/2026
- [x] **Montres de Radja Nainggolan et de Tajon Buchanan** : Malik refuse la photo au poignet fondue dans le décor (bras tatoué, manche,
      poignet poilu) et **lève pour ces deux montres seulement la règle « pas d'image IA »**. Ses images, refaites en IA à partir des photos
      réelles et comparées par lui : `.local/montres-ia-0712/` (jamais dans Git ; détourées 1529 × 2048, et en 4K sur fond noir), prises
      telles quelles, la montre jamais retouchée. Ouverture = leur détourage dans l'univers des rouages comme toute pièce (`cut:` de
      `scripts/cutouts.mjs`, vue `alone`, ombre douce dans `src/index.css`) ; couverture, cartes, image de partage = la même image sur noir
      (`extra-media` « alone », palier loupe 3200 px) ; `same` d'une vue = la photo du site qui est la même image (jamais deux fois sur la
      page, `openingSources`). `WristOpeningView`, `scripts/wrist-openings.py` et leurs fichiers supprimés. Les photos de Tajon chez Berete
      et de la remise restent. `npx tsx scripts/thumbs.ts` remarche (il importait `isCutTop`, retiré le 28/11).
- Vérifié en ligne (commit e3b02d8, pass de test) : `montres0712` et la montre de `corrections2811` réussis (ordinateur, iPhone) ; captures
      regardées en 1280, 1440, 1920, 2560, 3840, iPad 820 et iPhone 390. `cutouts2711` : le liseré des deux montres mesuré sur leur univers
      seulement (`DARK_ONLY` : le pixel de bord garde le noir d'origine, invisible sur les rouages et sous l'ombre douce, regardé à 4 fois).
- Tests : `tests/montres0712.spec.ts` (ordinateur, iPhone ; 1280 à 3840 et iPad) ; `corrections0712`, `finitions0612`, `corrections2811`,
      `yoni2311b`, `yoni2311d` mis à jour. Captures en ligne : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-07 - montres/` (`avant/`, `apres/`, `planches/` avec la
      photo réelle à côté de la nouvelle image ; `.local/scripts/shots-montres.mjs`, `.local/scripts/planche-montres.py`).
- [ ] Yoni : une photo studio réelle de chaque montre seule (elle remplacera l'image IA : la mettre dans `cutouts.mjs` et `extra-media.mjs`).

## Passe « corrections du 07/12 au matin » (audit de Malik : 16 pages × 8 tailles, `~/Site Yoni/05 Vérifications du site/Audits de Claude/2026-12-07 - audit/`) — état au 07/12/2026
- [x] **FAM 1 en 2560 et 4K** : l'univers « fam-family » (`FamilyBond.tsx`, `family-bond.css`) dépassait la mémoire de la carte graphique (un
      SVG de 3416 px de côté dans un calque animé) et la pièce ne se dessinait plus : dessin resserré (cadres `LEGACY_VIEW` / `BOND_VIEW`), un
      seul plan pour le dessin et la brume. Les 43 pièces publiées contrôlées en 2560 et 3840 (`tests/corrections0712.spec.ts` : la pièce
      vue avec et sans son univers, mêmes pixels).
- [x] **Montres de Radja et de Tajon** : la photo au poignet fondue dans le décor, refusée par Malik l'après-midi même : voir « les deux
      montres : image refaite en IA ».
- [x] **T9** : l'évolution sans cadre vide (une étape sans photo est cachée ; « The T with a Rose-Gold Hand » = image de la story
      `marcus-thuram/06` à 8 s, `FRAMES` de `scripts/messages-yoni-media.mjs` ; « The Original T » attend Yoni) ; Every Angle p08, p17, p10, p09.
- [x] **N°14** : composition dans l'ordre de Yoni + la phrase VVS (6 langues), grille régulière (`EVEN_COMPOSITION` de `PiecePage.tsx`).
      **SKP** : « DISCOVER THE MAKING OF » sur sa page seulement (`discoverTheMakingOf`), p60 plus jamais deux fois (`WornWith avoid`).
      **The Art of Setting** : le sous-titre technique (`conventional`) sous le nom sur chaque carte. **Keita 05** : ceinture recadrée
      (`tribute`), une photo large garde ses proportions dans The Art of Detail (`wide` de `MagazineGallery.tsx`).
- Vérifié en ligne (commit f422c09) : `corrections0712` (ordinateur, iPhone) ; captures `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-07 - vérification/` (1440, 2560, iPhone, iPad,
      planches `planches/`, `.local/scripts/shots-0712.mjs`). Registre : COR-01 à COR-08 en fin de `docs/demandes-yoni.md`.
- [ ] Yoni : une photo de « The Original T » ; une photo studio de chaque montre seule.

## Passe « tous les messages écrits de Yoni (34 documents) » — état au 07/12/2026
- Sources : `.local/messages-yoni/` (`Y.rtf` à `Y copie 33.rtf`, réunis dans `TOUT-messages-yoni.txt`) et 5 points de Malik du 07/12.
      Registre : partie « Messages écrits de Yoni » en fin de `docs/demandes-yoni.md`. Captures en ligne :
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-07 - messages de Yoni/captures/` (`.local/scripts/shots-messages.mjs`, 1440, 2560, iPhone), planches par document.
- [x] **The Art of Setting** (Y copie 31, `src/data/artOfSetting.ts`, `src/pages/ArtOfSetting.tsx`) : 12 techniques dans l'Atelier (vraie
      macro, nom officiel, sa phrase), une page chacune `/atelier/art-of-setting/<technique>` (au plan du site), « CREATIONS FEATURING THIS
      SETTING », « EXPLORE THE CREATION ». Les noms écrits dans Composition et The Art of Detail deviennent des liens (`SettingText.tsx`,
      `settingMatches`) : **dans les traductions, les noms officiels restent en anglais** (« Phantom Setting »…), sinon pas de lien.
      Renommés partout : Invisible → Phantom, chevrons → Phantom Weave, Prong → Claw.
- [x] **SKP — The Butterfly Effect** (adresse `skp-the-butterfly-effect`), **N°14 — Astralis** (v07 supprimé partout), **Losene Keita —
      Black Panther** (`losene-keita-black-panther`, ancienne adresse en 301), **FAM 1** (univers « fam-family » fait en code, plus aucun
      univers de roses sur le site ; ni Atelier ni Cercle) : textes de Yoni mot pour mot (`YONI` de `src/data/yoni2711.ts`), ordre de ses
      pages, `HERO_LINES` (sous-titre, dédicace, ligne technique), photos qu'il nomme (`EXPLAIN`, `OVERVIEW` de `src/data/magazine.ts`,
      `inset` = petite 2e photo d'un détail), recadrages `scripts/messages-yoni-media.mjs`.
- [x] Dragon Ball : « Not power taken, but power entrusted. » en citation à la fin de la Vision (`VISION_QUOTE`). T9 : The Evolution
      of a Signature = les 5 T de Marcus en galerie (3 photos, la 4e liée à sa page) ; Every Angle face, trois-quarts, profil, gros plan.
- [x] Y copie 2 : accueil « THE ART OF INDIVIDUALITY » / « Where Diamond Heritage Meets Contemporary Culture » / « EXPLORE THE
      CREATIONS » au pied du musée, modifiables dans l'admin (3 blocs de « Textes de l'accueil », `OPENING_*` de `src/data/homeTexts.ts`) ;
      Atelier « BEYOND THE EXPECTED » + sa phrase signature ; The House : citations plus grandes et encadrées, chapitres plus aérés.
- [x] Relecture des 24 autres documents : « WATCH THE MAKING OF » en bas des pièces ; ordres finaux du maillot, de l'OKA et de
      l'octogone (sections en trop retirées) ; « Noah Okafor — NO Octagon Pendant » ; composition du maillot réduite à sa liste finale.
- [x] **La pièce de l'ouverture à la même taille sur tous les ordinateurs** (sur un grand écran elle rapetissait : le Genki Dama à un
      cinquième de la hauteur en 2560 × 1440) : l'ouverture fait la hauteur de l'écran et ses marges suivent sa hauteur (`--o` de
      `src/index.css`, un soixantième de l'écran, 16 px au moins) ; référence 1440 × 900. `tests/piece-scale.spec.ts` : toutes les pièces à
      1280, 1440, 1920, 2560 et 3840 px, même part de l'écran (±12 %), entière, jamais sous le menu ni sous les mots.
- Tests : `tests/messages-yoni.spec.ts`, `tests/fam-universe.spec.ts`, `tests/piece-scale.spec.ts` (ordinateur, iPhone) ; `contenus2711`,
      `accueil2811`, `capsules`, `coherence2411`, `corrections2711`, `retours2811` mis à jour.
- [ ] Yoni : vidéo de la remise à Keita ; photo de « The Original T » ; accord de Tanguy Nianzou
      (Cercle) ; vidéo du ballon de l'OKA qui tourne ; photo trois-quarts de l'AS ; la pièce de « Y copie 17 » ; le studio IA à 49 € (Y
      copie 3) ou non ; chiffres de la Safi Link confirmés ; relire les traductions.

## Passe « finitions du 06/12 » (relecture de Malik des 43 pages et de tout le site) — état au 06/12/2026
- [x] **The House, jamais deux fois la même photo** (`housePagePhotos` de `src/data/house.ts`) : portrait, puis chaque chapitre, puis sa
      citation ; une photo déjà montrée plus haut (même fichier ou même séance : `HOUSE_SITTINGS`) laisse sa place vide. Chapitres avec
      photo : 4, 5, 9, 10, 11 (8 et 12 n'en ont plus). L'accueil (bloc The House) garde seul le portrait.
- [x] **Montres de Tajon Buchanan et de Radja Nainggolan** : le détourage par macOS n'est pas propre (Radja : manche, tissu rouge, texte de
      la story ; Tajon : l'avant-bras en bloc) ; donc la photo au poignet fondue dans le décor (`scripts/wrist-openings.py` →
      `public/media/pieces/<pièce>/opening.<v>.webp`, `src/data/wrist-openings.generated.json`, `WristOpeningView` de `PiecePage.tsx`) :
      image tirée du film de la story, contour de la montre tracé à la main sur une grille fine (`watch`), la montre jamais retouchée (ses
      pixels ceux du film, vérifié par le script), le poignet doucement éclairé autour (spot ovale) puis qui disparaît, jamais un
      rectangle, jamais plus grande que son fichier. `FRAMED_OPENINGS` (le cadre fin du 28/11) retiré.
- [x] **The Bespoke Journey sur ordinateur** (`src/pages/Process.tsx`, classes `lg:`/`xl:` seulement, iPhone inchangé) : les 6 étapes en
      frise sur toute la largeur (6 de front dès 1 280 px, 3 × 2 dessous), « Follow your piece, live » sous 03 et 04, les 3 questions sur
      une ligne, The Private Atelier sur deux colonnes ; textes inchangés.
- Tests : `tests/finitions0612.spec.ts` (6 langues ; les deux montres ; la frise à 1024, 1280, 1440, 1920 ; iPhone) ; `maison`, `identity`,
      `yoni2311`, `yoni2311b`, `audit2411`, `corrections2811` mis à jour. Registre : les 3 points en fin de `docs/demandes-yoni.md`.
      Captures en ligne : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-06 - vérification/`.
- [ ] Yoni : une photo studio de chaque montre seule ; HOU-01 (sa bio raccourcie, ses photos par chapitre).

## Passe « retours de Yoni du 29/11 et brief « The Safe Link » (02/12) » — état au 02/12/2026
- Sources : `.local/yoni-0212/` (vocaux et messages du 29/11 transcrits, réponses de Malik, brief anglais de Yoni ; `sources/` =
      références seulement : les 2 vidéos 00.35.11 et 00.36.43 ne vont jamais sur le site ; `ia/` = 2 décors IA, jamais une pièce).
- [x] **Accueil, deux versions** (`src/data/musee.ts`, `MuseumHero.tsx`, `scripts/scene-media.mjs --only=musee` → `musee-compose.py`) :
      décor aux socles fins (`ia/musee-socles-fins-ia.jpg`), bustes affinés vers le bas. **A** (par défaut) : plus d'écrin, la Safi Link
      sur son buste sur le socle central de devant, la plus grande ; **B** : la salle toute noire, l'écrin Sirius détouré posé sur le sol
      juste devant les socles de devant, à la taille d'une vraie malle (`TRUNK_W`, `TRUNK_FLOOR` de `musee-compose.py` ; place dans
      `scenes.generated.json` → `musee.trunk`), spot, ombre de contact, reflet discret ; ni la phrase ni un buste recouverts (test). Les 6 autres socles : les bustes de l'admin. Choix : admin → Textes de l'accueil → « Musée : version A /
      version B » (`home.musee.version`) ; aperçu sans rien changer : `/?musee=a`, `/?musee=b` (le serveur écrit la version dans la page :
      `server/pages.ts`). Chaque buste, celui du centre compris, a sa bulle et mène à sa pièce.
- [x] **Atelier** (`AtelierHero.tsx`, `--only=atelier`) : en haut l'atelier sombre (`ia/atelier-sombre-ia.jpg`, deux artisans au fond),
      plus rien à cliquer (les 4 artisans, `bj-atelier-last`, retirés). Derrière chaque film qui joue (`AtelierRoom.tsx`, fenêtre de
      l'Atelier et making-of ouverts depuis une pièce) : ce décor flouté et assombri, iPhone compris. **Plus aucun film qui s'enchaîne** :
      à la fin du making-of le film s'arrête, la fenêtre propose « 02 The Finished Piece » (`data-atelier-end-reveal`), « à suivre » reste.
- [x] **« WATCH THE MAKING OF »** dans l'ouverture de chaque pièce qui a un making-of (`data-watch-making` de `PiecePage.tsx` : bouton
      encadré sur ordinateur, sous la pièce sur iPhone, au-dessus de la barre du bas), vu sans défiler, vers `/atelier?piece=<pièce>`.
- [x] **The Safi Link** (adresse `/pieces/the-safi-link` ; `/creations/the-safe-link`, `/pieces/the-safe-link` → 301) : textes du
      brief mot pour mot (`src/data/safeLink.ts`), traduits en 5 langues (`src/i18n/content/<langue>.ts`). **Nom définitif « The Safi
      Link »** (Malik, 02/12 ; plus de choix dans l'admin ni d'aperçu `?nom=`) : « “The Safi Link„ » (`SAFE_LINK_NAME`, ponctuation du
      brief) au grand titre de l'ouverture, au bloc de l'accueil et dans les textes de la Vision, de The Language of Links et de A Signature
      in Motion ; sans guillemets ailleurs (menus, grille, listes, bouton « ENQUIRE ABOUT THE SAFI LINK »). Sa page n'a pas de croquis
      (`stepPiece` de `PiecePage.tsx` : plus aucune étape, donc ni frise ni passage vers l'Atelier). Page dans l'ordre du brief : ouverture (« Chapter I » discret, sous-titre ; univers `safe-link` fait en code, `SafeLinkWorld.tsx` :
      arches en marquise, reflets or rose, sans roses ; la vraie chaîne détourée) → Vision (vraie photo à gauche, `VisionPhoto`) → Every
      Angle (4 + SEE MORE ; recadrages de vraies photos, `scripts/safe-link-media.mjs` → `public/media/pages/safe-link/`) → Composition
      (les 6 chiffres seuls, ordre du brief, une taille, grille 3 × 2 / 2 × 3 : `even` de `Composition` dans `PiecePage.tsx`) → The Art of Detail 01–04 (03 = le fermoir ; `SAFE_LINK_CLASP_FILM` attend le film de Yoni) → THE LANGUAGE OF
      LINKS (3 cartes ; Flower → `brt-flower-chain`, Butterfly → `butterfly-chain`, modifiables dans l'admin, `/api/safe-link` ; sa
      propre carte : la chaîne entière de trois quarts, `card` de `safe-link-media.mjs`, cadrée comme les deux autres ; Every Angle garde
      le trois quarts en gros plan, `depth`) → A SIGNATURE IN MOTION → « ENQUIRE ABOUT THE SAFI LINK » (formulaire habituel, nom déjà écrit, aucun prix). Porté avec le maillot
      d'Okafor gardé. **Accueil** : bloc juste après « la Maison » (`SafeLinkFeature` de `Home.tsx`) : sur ordinateur un gros plan
      16:9 sur toute la largeur (`wide-flower` ou `wide-clasp` de `safe-link-media.mjs` : vraie photo, son noir prolongé à gauche), les mots
      dessus à gauche ; iPhone : la photo en carré, les mots dessous ; fleur ou fermoir au choix dans l'admin (`homePhoto`).
- Relecture de Malik (02/12) : écrin B, composition, bloc de l'accueil corrigés ; tout envoyé et capturé en ligne.
- Relecture complète de Malik (02/12 au soir) : le nom (voir plus haut), la page sans croquis, la carte de la chaîne entière, et les
      **films** : l'image d'attente est posée par-dessus chaque film (`data-film-poster` de `FilmFrame`, `FeatureFilm.tsx`) tant qu'il n'a
      pas montré une image de son départ (`requestVideoFrameCallback`), et revient quand il s'arrête hors de l'écran ; départs revus
      image par image (`PLAY_FROM` : VfB 4 s, les bagues posées ; Genki Dama 3 s ; D&E 0,1 s ; panthère 4 s) ; `#t=` dans l'adresse du film.
      `tests/films0212.spec.ts` : capture pleine page de chaque page de pièce, films bloqués, aucun cadre noir ; le départ VfB / Genki Dama.
- Registre : 27 demandes ajoutées (ACC-16 à 21, ATE-12 à 14, GEN-20, SAF-01 à 17) : 206 demandes, 188 FAIT, 7 EN COURS, 11 ATTEND YONI
      (SAF-01 fait le 02/12 au soir ; VFB-05, GKD-08 refaits avec de nouvelles captures ; les points de Malik en fin de registre).
      Captures en ligne : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-02 - retours Yoni 02-12/en-ligne/` (`.local/scripts/shots-0212.mjs`), planches avec les mots de Yoni :
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-02 - retours Yoni 02-12/planche-*.jpg` (`.local/scripts/planches-0212.py`). Tests : `tests/yoni0212.spec.ts` (et `appel2811`,
      `atelier` mis à jour). Une fiche modifiée dans l'admin garde ses anciens textes : `pieceDrift` / `followSite` (voir plus bas).
- [ ] Yoni : version A ou B ; les pages de « The Flower Link » et « The Butterfly Link » ; la vidéo du fermoir
      amovible ; valider l'univers « safe-link » et relire les traductions.

## Passe « retours de Yoni à 100 % » (registre complet, écrins uniformes, détails) — état au 01/12/2026
- [x] **Registre** `docs/demandes-yoni.md` : chaque demande de Yoni depuis le 23/11 (vocaux transcrits `.local/yoni-vocaux-videos-26-28-11.txt`,
      prompts, appels), avec ses mots, la page, l'état (FAIT / EN COURS / ATTEND YONI) et sa capture **en ligne** (1440 et iPhone,
      `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-01 - retours Yoni à 100%/captures/`, planches `planche-<page>.jpg`). Sources relevées : `.local/registre-sources.md` ; captures :
      `.local/scripts/yoni100-shots.mjs` ; registre et planches : `.local/scripts/build-registre.py`.
- [x] **Écrins** : le Dragon Ball Trunk et The Hand Cube posés sur la mise en scène du Butterfly comme les autres (même socle, même spot,
      films compris ; `scripts/trunk-restage.py` / `.mjs`, à partir de leurs fichiers d'avant gardés dans `.local/trunks-prestaged/`).
      Sur les pages des pièces, la section de l'écrin montre d'abord l'écrin fermé puis ouvert dans cette mise en scène (`BoxSection`).
- [x] **Genki Dama** : la chaîne visible sous la sphère (`CROWN_OVERLAP` = -0,08). **N14** : traits des constellations nets et plus tôt.
      **VfB sur iPhone** : stade calmé, le rouge en touches (`vfb-calme`, `scripts/universe-calm.py`) ; bagues avec de l'air sur iPhone.
      **Accueil iPhone** : la salle recentrée sur l'écrin à chaque changement de taille, plus petite (l'écrin et deux bustes entiers).
      **VfB « Created exclusively for »** : la photo de groupe entière (deux places), le montage de la story retiré (vraie photo p05),
      une légende pour toutes. **Inter 04** : gros plan TIKUS + 9 tiré du film 4K (`--only=inter-tikus`). **AS** : légendes d'étapes
      distinctes. **Étapes** : 1 ou 2 étapes à côté de leur texte ; plus de bloc « The Atelier » sans lien.
- [x] **Admin** : « Modifiée dans l'admin — ne suit plus le site » sur une pièce dont les textes, l'univers, les étapes ou les photos
      diffèrent du code, et « Revenir à la version du site » (`/api/admin/pieces-drift`, `/api/admin/pieces/:slug/follow-site`,
      `pieceDrift` / `followSite` de `server/catalogue.ts`). Le 01/12, en ligne, aucune pièce ne divergeait (seul l'écrin retiré du FAM).
- [x] **Tests en ligne sans toucher au vrai mot de passe** : un pass de test court (`node dist-server/server/access-cli.js testpass 180`
      dans le conteneur, `.local/scripts/testpass.sh` → `.local/scripts/.testpass`, cookie `bj_test`, 4 h au plus ; `ACCESS_TEST_TOKEN`
      pour les tests). Ne plus utiliser `access-test-on.sh` / `access-test-off.sh`.
- Vérifié le 01/12 en ligne (commit b2e79868) avec le pass de test (vrai mot de passe jamais touché) : `trunks`, `corrections2811` 69 réussis
      (ordinateur, iPhone) ; 112 captures × 2 tailles regardées une par une. Registre : 179 demandes, 164 FAIT, 7 EN COURS (clés Stripe,
      boîte e-mail, clé OpenAI de Malik ; pierres limitées sur la 3D), 8 ATTEND YONI ; en fin de registre, les demandes que Yoni a changées
      lui-même et les points relevés par Malik (hors compte).
- [ ] Yoni : liste des techniques de sertissage ; photo 2 sans filigrane (et accord du photographe) ; étapes 1 à 4 du T ; bio et photos
      de The House ; lien BILD ; conditions commerciales et calcul de l'acompte ; valider les 6 mannequins, The Trophy Room, The Octagon
      Gallery, The Signature, le résumé de The House. Malik : `histoire-milan.jpeg`, clés Stripe, boîte e-mail, clé OpenAI.

## Passe « appel avec Yoni du 28/11 : accueil musée, nouvel Atelier, pièces entières, toutes ses notes » — état au 28/11/2026
- [x] **Accueil = salle de musée** (`src/components/MuseumHero.tsx`, `src/data/musee.ts`) : décor IA (`.local/yoni-2811/ia/musee-socles-ia.jpg`,
      un décor, jamais une pièce), noirs ramenés à #0a0a0a, bords et sol prolongés ; au centre la vraie photo de l'écrin Sirius détourée
      (macOS), plus petite qu'avant, sur le socle bas avec son ombre et une flaque de lumière ; sur les 6 socles en V, de **vrais bustes**
      des photos de Yoni (détourés : le bijou par macOS, le velours par sa lumière sur le noir du studio), chacun dans son calque : même
      lumière du dessus, ombre de contact, voile du spot, ceux du fond plus doux et plus sombres, profondeur légère à la souris
      (`scripts/scene-media.mjs --only=musee` → `scripts/musee-compose.py`, `src/data/scenes.generated.json`, `public/media/pages/musee/`).
      Bustes possibles (9, `MUSEE_BUSTS`) : Genki Dama p20, Butterfly p54, Safi Link p07, MT — Nexus Cross p06, Baguette Cuban p05,
      AS p03, octogone p01, Loïs Openda p03, maillot p02 (Sirius p27 essayé : contour du velours impossible, retiré). Choix par défaut
      (`MUSEE_DEFAULT`, de gauche à droite) : Genki Dama, MT — Nexus Cross, Baguette Cuban, Loïs Openda, Safi Link, Butterfly ; **admin →
      Textes de l'accueil → « Les mannequins de l'ouverture »** (ServerSetting `home.musee`, `/api/home-musee`). Survol : bulle (image de
      l'univers + nom) au-dessus ou à côté du buste ; clic : la pièce ; iPhone : la salle à la hauteur de l'écran, l'écrin au centre avec
      2 ou 3 bustes, glissement pour les autres, 1er toucher = bulle, 2e = page. Signature et Discover More sur le sol.
- [x] **Atelier** (`src/components/AtelierHero.tsx`, `src/pages/Atelier.tsx`) : en haut l'atelier aux 4 artisans (décor IA
      `atelier-4-artisans-ia.jpg`, `scripts/scene-media.mjs --only=atelier`) ; survol = lumière douce + nom de la pièce ; clic = zoom sur
      l'établi puis la fenêtre de fabrication de cette pièce ; 4 pièces différentes par visite (jamais les mêmes 4 de suite,
      `localStorage bj-atelier-last`) ; `/atelier?piece=<slug>` : la pièce sur un artisan, en lumière, sa fabrication s'ouvre seule ;
      iPhone : 2 artisans, glissement. Boucles vidéo des artisans plus tard : `scenes.atelier.video`. Les 4 chapitres en magazine (photos
      fixes en couleurs tirées des mêmes moments, `scripts/atelier-chapters.mjs`, plus de sépia ni de plein écran). The Art of Setting prête
      et cachée (`src/data/artOfSetting.ts`). Fenêtre de fabrication sur le décor de l'atelier flouté.
- [x] **Pièces entières** : plus aucun mode « coupé en haut » (`fadeTop` de `src/data/showcase.ts` remplace `isCutTop`/`CUT`/`LIFT`) :
      la pièce entière dans son cadre, sa chaîne qui se fond dans l'univers au-dessus de la bélière (vignettes et accueil aussi).
      **Genki Dama** : fond bleu refait depuis sa version téléphone où la sphère est entière (`scripts/universe-widen.py`,
      `wideFromMobile`), univers « couronné » (`crown` : la sphère entière sous le menu, qui respire, la pièce juste dessous ;
      `[data-crown]` de `src/index.css`, `CROWN_OVERLAP`/`CROWN_PHONE` de `Universe.tsx`).
- [x] **Étapes de création en bas de chaque pièce** (frise `MakingSteps compact`, loupe), puis « Discover the making of in The Atelier »
      avec l'artisan de l'atelier en vignette (`artisanOf`) ; une photo déjà montrée plus haut n'y revient pas (`photoKey`).
- [x] **Inter** : la photo de l'histoire entière dans ses proportions (recadrage `[0, 0.245, 1, 0.7]` de `scripts/yoni-2711-media.mjs`).
- [x] `docs/demandes-yoni.md` : chaque demande vérifiée et cochée (OK, CORRIGÉ, ATTEND YONI).
- Tests : `tests/appel2811.spec.ts` (musée aux 4 tailles + iPhone, bulles, liens ; Atelier ; 43 pièces entières à 1280, 1440, 1920 et
      iPhone ; étapes ; photo Inter ; images d'attente de toutes les pages). Captures avant / après : `_verif-appel-28-11/` (effacées du Mac)
      (`{point}/{avant,apres,apres-en-ligne}/`, `planche-1440.jpg` ; `.local/scripts/shots-appel2811.mjs`).
- Vérifié le 28/11 : en local, `appel2811` 12/12 (ordinateur, iPhone) et les anciens tests touchés mis à jour (l'ancienne photo d'ouverture,
      les chapitres en films, le lien « Watch the Making Of » retirés de leurs tests) : réussis ; en ligne (commit 2db4bac) : `appel2811`
      (ordinateur, iPhone), `accueil2811`, `yoni2411`, `atelier2711` réussis, sauf le test de la sphère de `yoni2411` (la boucle arrive après
      son délai en ligne : vérifiée à part, elle se charge et tourne) ; mot de passe réel remis à l'identique.
- [ ] Malik : enregistrer `.local/yoni-2811/inter/histoire-milan.jpeg` (la photo renvoyée par Yoni) puis
      `node scripts/yoni-2711-media.mjs --only=inter` (à agrandir fidèlement) ; `photo-2-v2.jpeg`. Yoni : valider les 6 mannequins, la liste
      des techniques de sertissage, ses rendus 3D par étape.

## Passe « accueil : photo d'ouverture plein écran, sections plus riches, The House » (Yoni et Malik, 28/11) — état au 28/11/2026
- [x] **Photo d'ouverture sans bord** : l'écrin Sirius garde sa taille et sa place au pixel près (la règle « contain » calculée sur la
      photo d'origine, `data-home-photo-original`) ; autour, son fond prolongé (`scripts/hero-extend.py`, appelé par
      `npm run page-media -- --only=home` : chaque ligne continue avec la couleur de son bord + le grain de la photo, le sol continue
      dessous, coutures fondues seulement sur le fond noir et le sol (jamais l'écrin : la poignée commence à 4,2 %), bord extérieur
      qui finit exactement en #0a0a0a). Aucune IA, l'écrin intact. L'image agrandie remplit la zone sous le menu (`overflow: hidden`) ;
      plus de masques sur les côtés : un fondu de 3 % sous le menu (4,2 % sur iPhone, jusqu'à la poignée) et un fondu en bas sous la
      signature. iPhone : le sol continue sous l'écrin dans la place de la signature et se fond dans le noir. Même poids qu'avant
      (85 Ko en AVIF à 1440). **Disque débranché le 28/11** : faite depuis la copie 3200 px du site
      (`HERO_SOURCE=.local/hero-2811/source-3200.webp`) ; à refaire depuis l'original 5504 px quand le disque est branché
      (`npm run page-media -- --only=home`, rien d'autre à changer).
- [x] **Sections plus riches** (`src/pages/Home.tsx`, chacune ≤ un écran sur ordinateur, 1280 × 800 compris) : petite rangée de vraies
      photos au cadre fin (`Thumbs`, plein écran au clic), une phrase de Yoni mot pour mot, un seul lien. **We begin with what could be** :
      le Butterfly en 3 temps (croquis de la main de Yoni, métal brut p77, sertissage des ailes ; titres des étapes du site) + « From a
      first sketch to the handover… », lien The Bespoke Journey (la photo mène à la pièce). **The Mechanism** : Dragon Ball et sa sphère,
      « We therefore engineered the Spirit Bomb to rotate… », puis 5 cartes rondes (`OtherMechanisms`) : VfB (HIDDEN MECHANISM, p14),
      Inter (MECHANISM, p05), OKA (SPECIAL MECHANISM, p03), MT — NEXUS CROSS (THE ROTATING MT SIGNATURE, boucle de Yoni `tillmanSpin`),
      trèfle d'Eljero Elia (« In the film, the centre turns under the finger. », boucle `clover-spin` de `page-media --only=loops`) ;
      boucles muettes, chargées seulement à l'écran, immobiles avec « réduire les animations » ; iPhone : défilement de côté.
      **Inter** : écrin ouvert p22, remise (photo du film de Yoni), dessus en pendentif p44 + « Born from a special project… ».
      **VfB** : les bagues au pied de la DFB-Pokal p08, son présentoir, une bague remise p05 + « Created to immortalise… ».
      The Creations inchangé. Jamais deux fois la même image sur la page (test).
- [x] **The House après Press** : portrait de Yoni, résumé fait uniquement de phrases des chapitres (`src/data/houseSummary.ts` : la
      recette chapitre/paragraphe, le prénom devient « il » dès la 2e phrase, le « Because » de la dernière phrase retiré ; le test
      refait chaque langue depuis `src/i18n/house/<langue>.ts`), « Discover the House » (6 langues). Modifiable dans l'admin
      (« Textes de l'accueil », bloc « house-summary », 1 200 caractères).
- Tests : `tests/accueil2811.spec.ts` (bords de l'ouverture : aucune marche > 4 entre deux lignes ou colonnes voisines, bords à ±3 de
      #0a0a0a ou continus, écrin à ±1 % de sa taille d'avant, image qui remplit la zone ; 1280, 1440, 1920, 2560 × 1440, 2560 × 1080,
      iPhone ; sections, phrases mot pour mot, doublons, The House, boucles). `npm run audit:coherence` accepte `ONLY=home`.
      Captures avant / après : `_verif-accueil-28-11/{avant,apres}/` (effacées du Mac ; ouverture et page entière, 5 tailles + iPhone),
      vitesse `vitesse/{avant,apres}-{fibre,4g}.json` (`.local/scripts/speed-home.sh`, `home-shots.mjs`), planches
      `planche-ouverture.jpg`, `planche-page-1440x900.jpg`, `planche-page-iphone.jpg` (`.local/scripts/sheets-accueil.py`).
- Vérifié le 28/11 : en local, `accueil2811` et les anciens tests de l'accueil 79 + 49 réussis (ordinateur, iPhone), audit de
      l'accueil (6 langues, 4 tailles) sans problème nouveau ; en ligne (commit a2cadfb2) : `accueil2811`, `home2711` (sans son test
      admin), `yoni2311`, `retours2411`, `coherence2411` réussis (ordinateur, iPhone ; les tests coupés par le Wi-Fi repassés seuls).
      Vitesse en ligne (première visite) : la photo à 0,81 s sur fibre (0,86 avant), 0,88 s en 4G (0,84) ; les vignettes après
      l'arrivée. Mot de passe réel remis à l'identique. Mac presque plein (moins de 1 Go) : tests avec 1 ou 2 navigateurs à la fois.
- [ ] Malik : brancher le disque et relancer `npm run page-media -- --only=home` (photo d'origine 5504 px). Yoni : valider le résumé de
      The House et la phrase du trèfle (« In the film… », texte de sa page) ; une photo du mécanisme OKA en mouvement (aujourd'hui le
      ballon en gros plan) ; une photo du dessus de la bague Inter ouvert sur le trophée sans le pendentif à côté, s'il en a une.

## Passe « corrections après la passe du 28/11 » (relecture de Malik, 28/11 au soir) — état au 28/11/2026
- [x] **MT — NEXUS CROSS** : ouverture sur la croix seule, sa bélière en losange entière sous le menu (vue `alone` tirée de p17, la
      chaîne retirée le long des deux bords hauts de la bélière, `scripts/cutouts.mjs`). Toutes les vues coupées (chaîne qui sort de
      la photo) un peu plus bas (`LIFT` de `Showcase.tsx`) : leur coupe reste cachée sous le menu, la bélière d'un pendentif sur sa
      chaîne passe dessous (`BAIL_TOP` de `src/data/showcase.ts`, mesuré sur les détourages : Genki Dama, maillot, FAM, Butterfly).
- [x] **VfB sur iPhone** : le stade de nuit (`vfb`, toit, projecteurs, tribunes), la pièce devant le toit (`mobileFromAnchor`), la
      fumée rouge basse derrière les textes ; l'ordinateur ne change pas.
- [x] **Films** : chaque premier film part d'une image où la pièce se voit (`PLAY_FROM` de `src/data/featureFilms.ts`, mesuré image
      par image : jamais sous 30/255 ; maillot depuis 5,0 s) ; images d'attente plus claires (Inter 19 s via `YONI_POSTER_AT` de
      `scripts/film-posters.mjs`, The Hand, AS, Kenan, D&E via `posterAt`).
- [x] **Montres** : Tajon et Radja ne sont filmées qu'au poignet (bracelet derrière) : pas de détourage possible ; photo plus petite,
      cadre fin du film. La Skeleton Watch de Thuram vient d'une vraie story (`marcus-thuram/01`, l'écrin de la maison), pas d'IA.
- [x] **Thorned T** : 4 vraies vues de plus tirées de ses stories (`thorned-t` de `scripts/yoni-2811-media.mjs`) ; plus aucune photo
      deux fois sur une page (test sur toutes les pages). **Chaînes** : aucune photo de chaîne entière ; le fermoir BRT est le premier
      gros plan de The Art of Detail (Baguette Cuban p10, White Iced p01). **Inter** : `photo-2-v2.jpeg` toujours absent.
- Tests : `tests/corrections2811.spec.ts` (1440, 1920, iPhone). Captures : `_verif-corrections-28-11/<point>/{avant,apres}/` (effacées du Mac).
      Vérifié en ligne (commit af2bb435) : `corrections2811`, `retours2811` (ordinateur, iPhone), `perf` 7/7 ; l'image de départ des
      films est mesurée avec Chromium (WebKit dessine en noir un film lu en ligne dans un canvas) ; mot de passe réel remis.
- [ ] Yoni : une photo des montres de Tajon et de Radja seules (sans poignet) ; les chaînes posées entières, fermoir visible ; Malik :
      `.local/yoni-2711/inter/photo-2-v2.jpeg` (la photo des champions sans filigrane).

## Passe « vitesse, retours de Yoni du 28/11, défauts de l'audit du 27/11 » — état au 28/11/2026
- [x] **A. Vitesse** (`docs/vitesse-28-11.md`, chiffres avant / après mesurés en ligne ; scripts `.local/scripts/speed-*.mjs`) :
      le serveur, la porte, le cache n'étaient pas en cause. Corrigé : le monogramme d'arrivée écrit dans la page (`index.html`,
      `scripts/intro-markup.mjs`) et retiré dès que la page est prête (1,2 s au plus) ; entrées des univers à 55 % ; molette directe
      (Lenis `smoothWheel: false`) ; la photo du téléphone plus téléchargée sur ordinateur (`<picture>` de `Showcase.tsx`) ; films des
      écrins et de l'Atelier chargés au moment de les voir ; photo d'une pièce préchargée au survol (`src/lib/prefetch.ts`). Arrivée
      3,4 → 1,7 s (fibre), 3,6 → 2,0 s (4G) ; `tests/perf.spec.ts` (local et en ligne). **Piège** : les images de l'ouverture sont dans un
      `<picture>` : une règle CSS `> img` ne les touche plus (corrigé le 28/11 : chaînes coupées recentrées, entrées des bijoux, reflet
      de JewelFx) ; écrire `img` en descendant ou `> picture > img`.
- [x] **B. Retours de Yoni** : Inter revenu au premier or (titre et titres des sections) ; VfB sur iPhone avec l'ancien stade vertical
      (`mobileFrom` d'un fond, `universe-media.mjs`) ; N14 : deux constellations à gauche (traits `link` des `spots`) ; **Samuel Ballet** et
      **MT — NEXUS CROSS** (adresse `malik-tillman-cross-pendant` gardée) : textes mot pour mot (`src/data/yoni2711.ts`,
      `tests/fixtures/yoni-2811.json`), ordre de Yoni, films des albums iCloud (originaux 4K dans `.local/yoni-2811/`, `balletFilm`,
      `tillmanFilm`, `jerseyFilm` de `scripts/yoni-2711-media.mjs`, `YONI_FILMS` de `src/data/yoniMedia.ts`), photos de Ballet tirées
      de son film 4K (`balletStills`, 12 vues, aucune répétée entre Every Angle et les détails), boucle muette de la croix qui tourne
      dans le coin du détail 02 (`tillmanSpin`, `loops` de `MagazineGallery`), « His first BERETE pendant » vers le TM
      (`CIRCLE_EARLIER`) ; maillot d'Okafor : nouveau film (joué depuis 4,75 s) ; FAM : 12 photos de Yoni (`.local/yoni-2811/fam/`,
      `scripts/yoni-2811-media.mjs`), détourage, Every Angle, détails, 2 photos portées, story « You won bro » retirée.
- [x] **C. Défauts** : AngeL (dessous et bord gauche éclaircis), trèfle sans halo vert, TM et Thorned T détourés (capture Instagram
      retirée), montre de Thuram détourée, **Tajon et Radja** : vraie photo nette dans un cadre fin (`FRAMED_OPENINGS` de `PiecePage`),
      Bosnie 4 vues différentes, Oval Eternity seule et Every Angle, **D&E et OKA** : pendentif seul détouré avec sa bélière (vue
      `alone`), Sirius sur sa plaque entière ; pages joueurs équilibrées (à côté du portrait : le nom, puis les noms de ses pièces) ;
      **Every Angle** partout 4 photos de même taille, moins de 4 = même taille, centrées ; films : jamais un écrin en premier (VfB joué
      depuis 6,55 s, Openda 3,6 s, affiche de Tulips refaite) ; tous les noms de pièces en capitales, le tiret long dans la police de la
      maison (`data-title-dash`) ; composition cachée tant qu'elle n'a ni poids d'or ni carats (sauf composition de Yoni) ; « Your vision.
      Your universe. » : pièces liées (même joueur, club, famille, voisines), jamais la pièce de la page (`similarPieces`) ; Kenan : son
      selfie en petit. `tests/retours2811.spec.ts` (toutes les pages : bijou entier à 1440, 1920 et iPhone ; Every Angle ; films ;
      textes mot pour mot…). Captures avant / après : `_verif-28-11/<point>/{avant,apres}/` (effacées du Mac ; planches `planche-1440.jpg`,
      `planche-iphone.jpg` par point ; `.local/scripts/shots-2811.mjs`, `sheets-2811.py`).
- Vérifié le 28/11 : en local, battue des pages touchées réussie (ordinateur, iPhone) ; en ligne (commit 2e1b2905) : `retours2811`,
      `retours2711b`, `home2711` (le rond de l'accueil), `contenus2711`, `corrections2711`, `film-frame`, `universes2711b` 100 réussis,
      `perf` 7/7 ; mot de passe réel remis à l'identique.
- [ ] **Chaînes** (Baguette Cuban, White Iced, Rose 14 et 20 mm, Infinity Link, Safi Link, BRT Flowers) : aucune vraie photo de la chaîne
      entière (toutes sur buste) : elles restent coupées net en haut, la coupe cachée au bord de l'écran / sous le menu. Yoni : une photo
      de chaque chaîne posée entière, fermoir visible. Aussi : les originaux HD des photos de Ballet (aujourd'hui tirées du film).

## Passe « The Private Atelier » (cahier des charges de Yoni du 27/11, partie B) — état au 27/11/2026
- **Serveur** (`server/atelier/`, `server/routes/atelier-client.ts`, `server/routes/atelier-admin.ts`, migration
  `20261127180000_private_atelier`) : invitation à usage unique qui expire (7 jours, réglable), accès créé par le client (mot de
  passe solide : 12 caractères, 2 sortes, jamais l'e-mail dedans), deuxième facteur (code par e-mail ou application TOTP, secret
  scellé avec le secret du serveur), lien de connexion par e-mail, sessions en base révocables (client, admin ; toutes à la coupure de
  l'accès), journal des connexions, limites d'essais. Projets : versions 3D (« Design v3 — 12 Dec 2026 », brouillon puis publiée,
  figée), demandes de modification (commentaire + point 3D), validation (date, compte, IP, appareil), devis figé en PDF + SHA-256
  à l'envoi (bloqué tant que les conditions commerciales de Yoni ne sont pas écrites dans l'admin ; un nouveau devis remplace
  l'ancien, « superseded », et demande une nouvelle acceptation), paiement Stripe hébergé (montants calculés par le serveur :
  acompte = 50 % du total moins les 1 000 € de design et ce qui est déjà payé ; « PAY 100% » = tout le reste ; solde ensuite),
  confirmé UNIQUEMENT par le webhook signé, traité une fois (`StripeEvent`), reçu PDF + e-mail, équipe prévenue ; fabrication
  autorisée seulement commande acceptée ET acompte reçu ; 10 étapes ; journal de l'atelier (les nouvelles du client, `projectId`,
  brouillon/publié) ; messages avec pièces jointes (photos, PDF, vérifiées par leurs premiers octets) ; décisions dans le fil ;
  notifications par e-mail sans rien de sensible (`OutboxEmail` : sans boîte e-mail, l'e-mail est gardé là, lisible dans l'admin) ;
  fichiers par adresses signées qui expirent, liées au client qui les lit ; journal de qui a fait quoi (`AuditLog`).
- **Porte du site en construction** : `/vip` sans session montre la connexion client (e-mail, mot de passe, code ; lien par e-mail ;
  ancien code d'accès), `/vip/invite/<jeton>` et `/vip/signin/<jeton>` s'ouvrent seuls quand le jeton est valide,
  `/vip/project/<id>` pour le client connecté ; `/api/stripe/webhook` ouvert (sa signature fait foi).
- **Stripe** : `npm run vps -- set STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET STRIPE_PUBLISHABLE_KEY` (valeurs tapées masquées) ;
  webhook à déclarer : `https://beretejewellers.com/api/stripe/webhook` (checkout.session.completed, .async_payment_succeeded,
  .async_payment_failed, .expired). Sans les trois clés : paiement caché, « Contact BERETE to confirm your commission ». Tests en
  local avec un faux Stripe (`tests/support/fake-stripe.mjs`, `STRIPE_API_HOST`, refusé avec une clé live).
- **Site** : section « THE PRIVATE ATELIER » de Yoni mot pour mot dans The Bespoke Journey (`/process#private-atelier`) + le parcours
  en 5 étapes (l'IA et le paiement seulement quand leur interrupteur est allumé et qu'ils marchent), « BEYOND THE CREATION » sur
  l'accueil, « Client Access » discret dans le menu et le pied de page ; interrupteurs dans l'admin (`/api/atelier/public`).
- **Espace du client** (`src/pages/Vip.tsx`, `src/pages/atelier/`, `src/components/atelier/`, `src/lib/atelier.ts`, mots dans
  `src/i18n/atelier/*.ts`, 6 langues) : connexion (e-mail, mot de passe, code ; lien par e-mail ; ancien code d'accès gardé), invitation
  (mot de passe + proposition du 2e facteur, QR de l'application), tableau des commandes, sécurité (`/vip?tab=security` : 2e facteur,
  mot de passe, appareils, connexions), page projet : Design (versions, 3D, métaux autorisés, comparer deux versions, demander une
  modification avec un point posé sur la 3D, APPROVE FINAL DESIGN), Quotation (ACCEPT QUOTATION, PDF et empreinte, devis remplacés),
  Payment (PAY 50% DEPOSIT / PAY 100% / solde, montants exacts, retour de Stripe), Making (10 étapes), Journal (loupe), Messages.
- **Admin** « Private Atelier » (`src/pages/admin/atelier/`, en français) : tableau de bord, clients (invitation, couper / rendre l'accès,
  appareils, connexions), projet (réglages, versions, devis, paiements, commande, fabrication, journal, messages, prévenir le client,
  aperçu vu par le client, journal des actions), réglages (conditions commerciales de Yoni, interrupteurs, moyens de paiement, durée
  des invitations, limites de l'AI Studio, clés et adresse du webhook, besoins de WhatsApp Business), e-mails envoyés.
- **AI Creation Studio** (phase 2, `/create`, `server/routes/studio.ts`, `server/atelier/ai.ts`, `src/components/studio/`, admin
  « AI Studio ») : l'idée, des photos d'inspiration, des concepts (autre interprétation, or jaune / blanc / rose, plus affirmé, plus fin,
  plus géométrique, plus organique), favoris, lien privé (copie ou e-mail), envoi à Berete → la demande arrive dans l'admin et devient
  un client et son projet en un clic. Message de Yoni affiché, chaque image marquée « AI concept · for inspiration ». Interrupteur éteint
  par défaut ; limites par visiteur et par jour ; coût estimé suivi. Tests : `tests/studio.spec.ts` (faux OpenAI `tests/support/fake-openai.mjs`).
- **Phase 3** : métaux autorisés par Berete sur la 3D du client faits ; les pierres ne peuvent pas encore être limitées par le visualiseur
  (à faire), variantes supplémentaires du design = de nouvelles versions publiées par Berete.
- Vérifié le 27/11 : en local sur le site construit, parcours complet réussi (ordinateur, iPhone), studio 8/8, 258 tests des pages
  touchées réussis (seul écart : un léger décalage de la page Contact quand une clé OpenAI est réglée, la vieille étape « Imaginez votre
  création » qui arrive après coup) ; anciens tests remis à jour (Genkidama v1, films, galeries, monogramme plus discret, polices des
  univers). En ligne (commit 059ca6d6, migration appliquée) : `private-atelier-online` 4 réussis (connexion par la porte avec le code,
  design validé, devis accepté, paiement caché, section du site), `retours2711b`, `home2711` ; mot de passe réel remis à l'identique.
- Tests : `.local/scripts/atelier-smoke.mjs` (43 contrôles par l'API), `tests/private-atelier.spec.ts` (parcours complet avec le faux
  Stripe, ordinateur et iPhone : réussi), `tests/private-atelier-online.spec.ts` (en ligne sans clés). Captures :
  `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-15 - Private Atelier/{client,admin,studio,parcours,en-ligne}/`.
- [ ] **Malik** : créer le compte Stripe de la société de Yoni ; me donner les clés de TEST (pk_test, sk_test) pour un essai avec une
  vraie carte de test ; puis les vraies clés avec `npm run vps -- set STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET STRIPE_PUBLISHABLE_KEY` et
  déclarer le webhook ; régler la boîte e-mail (`set SMTP_USER SMTP_PASS ALERT_TO`) : sans elle les e-mails restent dans l'admin.
- [ ] **Yoni** : ses conditions commerciales et son échéancier (admin → Private Atelier → Réglages) ; dire si l'acompte se calcule bien
  ainsi (50 % du prix total, les 1 000 € de design comptés dedans).


## Passe « retours de Yoni du 27/11 après-midi, partie A » (avant The Private Atelier) — état au 27/11/2026
- [x] **La Vision toujours en 2e** sur chaque page de pièce : ouverture → The Vision Behind the Creation → Every Angle → le reste
      (`PAGE_ORDER` / `DEFAULT_ORDER` de `src/data/yoni2711.ts` ; OKA, maillot, T9 changés). Test sur toutes les pages publiées.
- [x] **Genki Dama** (adresse `kevin-schade-dragon-ball-pendant` gardée) : nom de la pièce partout (6 langues), sous le titre « The
      Energy of All » en italique, un filet, « A one-of-one creation for Kevin Schade » (`HERO_LINES`) ; sphère remontée de 15 % de
      la hauteur de l'univers (`drop` de `genkidama-v1` : -0,05 / -0,10, `scripts/universe-media.mjs` et `universes.generated.json`).
- [x] **Inter** : son nom et tous les titres de ses sections en or jaune (dégradé, `index.css`, bloc de fin exclu). Photo 2 sans
      filigrane : **fichier `photo-2-v2.jpeg` pas encore là** (photo actuelle gardée) ; il faudra l'accord du photographe.
- [x] **AngeL Pendant** (Deniz Undav, adresse gardée) : « AngeL » garde son A et son L partout, même dans les titres en capitales
      (`KeepCase` de `src/lib/pieceName.tsx` : le nom du joueur en capitales, la suite telle quelle) ; plus de halo sombre derrière
      le L sur son ciel (`.piece-calm` coupé quand l'univers est « ciel ») ; film de l'album iCloud (`angelFilm`, original 1080p
      dans `.local/yoni-2711/angel-film/`, `node scripts/yoni-2711-media.mjs --only=angel-film,worn`) ; textes mot pour mot
      (`tests/fixtures/yoni-2711b.json`) ; Every Angle p10, p08, p05, p04 ; détails p03, p06, p07, p01, p09 ; « Created exclusively for
      Deniz Undav » dans The Berete Circle avec la photo où il le porte (`CIRCLE_MADE_FOR`, `YONI_MEDIA.worn.angelUndav`).
- [x] **AS Pendant** (Angelo Stiller) : univers fait en code « The Signature » (`as-signature`, `src/components/universe/AsSignature.tsx`,
      `tests/universes2711b.spec.ts`) ; textes mot pour mot ; composition en deux groupes (pendentif, chaîne : un libellé en
      capitales sans valeur = titre de groupe, `RichRows` de `PiecePage.tsx`) ; « The Accompanying Tennis Chain » (p03, p02, p04, jamais
      dans Every Angle : `CHAIN_PHOTOS`) ; « From a Shared Victory to a Personal Creation » + lien vers la bague de Stuttgart (`AS_VICTORY`).
- [x] **JL** : la photo portée avec la cubaine 14 mm en tête de ses photos portées, légende « JL + 14 mm Cuban » (6 langues).
- [x] **Accueil, le rond du mécanisme** : la pièce et le rond remis à leur place d'avant le 27/11 (cadre 4:5, rond sur le coin) ;
      dans le rond seulement, la vidéo remontée (1,25 fois depuis la sphère, 9,5 % plus haut : la boule au centre, plus de noir en haut).
- Vérifié en ligne (commit 76a49bd3) : 52 tests réussis (ordinateur, iPhone). Une capture en navigateur de test sans carte graphique
  montre des carreaux sombres sur le ciel de l'AngeL à 1920 px (rendu logiciel du WebGL) : avec la carte graphique, le ciel est net.
- Tests : `tests/retours2711b.spec.ts`, `tests/home2711.spec.ts` (rond), `tests/universes2711b.spec.ts`. Captures avant / après :
  `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-15 - Private Atelier/retours-a/{avant,apres}/` (accueil, Genki Dama, Inter, AngeL, AS, JL ; 1440, 1920, iPhone).
- [ ] Malik : `.local/yoni-2711/inter/photo-2-v2.jpeg` (la photo du joueur assis avec les trophées, version entière). Yoni : accord du
      photographe pour retirer le filigrane ; valider l'univers « The Signature » et les traductions des nouveaux textes.

## Passe « corrections après les contenus de Yoni » (prompt de corrections du 27/11 après-midi) — état au 27/11/2026
- [x] **Maillot d'Okafor — The Moment of Reveal** : le film de Dubaï entier (48,9 s, vertical, image d'attente tirée du film, bouton
      lecture, jamais de son seul), dessous le portrait et la photo de groupe (recadrée en haut seulement : les quatre entiers ;
      côte à côte sur ordinateur, à faire glisser sur iPhone), l'essayage seul dans « See More » ; plus aucune autre photo à leur place.
      Fichiers : `.local/yoni-2711/okafor-dubai/` (noms clairs), `node scripts/yoni-2711-media.mjs --only=okafor-dubai`.
- [x] **Images d'attente jamais noires** (`scripts/film-posters.mjs`, `posterAt` de `scripts/film-media.mjs`, lu aussi par
      `import-media`) : Kenan (13,3 s, les mains croisées de près), maillot (2,4 s, l'écusson suisse), VfB (16,5 s, la bague entière,
      plus l'écrin), croix de Tillman (10 s). Les films de Kenan et du maillot jouent depuis la fin de leur noir (`PLAY_FROM` de
      `src/data/featureFilms.ts`). Test : luminance moyenne ≥ 0,15 pour l'image du premier film de chaque page.
- [x] **Phrases d'accroche, de fin, sous-titres** (`.piece-lead` de `src/index.css` : Cormorant italique 500, 24–28 px, blanc) ; notes
      du maillot (Motif…) à la taille du texte.
- [x] **Dragon Ball : The Art of Detail revenu** (après la composition) : les 4 phrases validées du texte du 23/11 (git ec2d9c67), chacune
      à côté de son gros plan (p09 la sphère, p14 Goku, p16 les sept boules, p11 les tailles tournées), leurs traductions d'alors.
- [x] **T9 : The Evolution of a Signature** en frise sobre (5 noms sur un filet, le T9 seul illustré). Étapes encore sans photo, à
      faire confirmer par Yoni : 1 The Original T, 2 The T with a Sculpted Hand, 3 The T with a Rose-Gold Hand, 4 The T with a Rose-Gold
      Hand and Thorns (le T à épines du site n'a qu'une image IA et une photo sans main visible ; le T-Monster est retiré).
- [x] **Octogone** : Every Angle p09, p10, p05, p07 (le buste p01 tout noir retiré) ; chaînes : 4 puis See More ; lumière blanche / rose
      de la galerie renforcée. **VfB** : « DFB-Pokal » jamais coupé dans le titre (mot à trait d'union gardé entier). **The Art of
      Detail** partout : gros plans plus grands, texte centré sur sa photo, moins d'air entre les blocs. **Inter** : la photo de Yoni
      avec Thuram et Arnautović à côté de l'histoire (loupe), la « photo 2 » en tête des champions (`--only=inter`, `.local/yoni-2711/inter/`).
- [x] **Accueil sur iPhone** : l'écrin remplit le haut de l'écran sous l'en-tête, entier ; la section aussi haute que son contenu.
- [x] **Détourages au niveau studio** (depuis les photos HD du disque ; `scripts/cutouts.py` : bords recalculés sur fond sombre, plus
      aucun liseré ni halo ; plus aucun fondu : une chaîne est entière ou coupée net en haut, `cut: { top }` remplace `fade`, dessinée
      depuis le haut de l'ouverture ; options `peel`, `drop`, `harden`, `edge`, `keepEdge`, `--preview`) : 18 pièces détourées pour la
      première fois (dont le pendentif L, la panthère, la Red Flowers, Oval Eternity, le trèfle, les cubaines, Infinity, FAM sans son image
      IA), 63 vues refaites, 29 ajoutées ; 38 pièces publiées sur 43 s'ouvrent sur un détourage (les 5 autres n'ont que des images IA ou
      portées : T à épines, TM, 3 montres). Non détourables sans inventer : bague NZ (gants), chevalière (main), JACK, JC, 999 (photos
      coupées). `tests/cutouts2711.spec.ts` + `tests/cutout-metrics.ts` (sur gris clair, gris moyen et l'univers : liseré sombre < 8 %
      du bord, voile < 1,5 %, aucun fondu) ; planches `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-02 - corrections/detourages/`.
- [x] **Écrins uniformes** : DFB-Pokal 2025 Display et World Cup Display (caméra à hauteur d'yeux, socle vu de face) posés sur la
      vraie mise en scène du Butterfly (`scripts/trunk-staging.py` appelé par `scripts/trunk-media.mjs`, `STAGED`, `staged` des données) :
      même socle, même lumière, au pixel près ; vitrine détourée net ; les films gardent leurs raccords. Dragon Ball et The Hand (caméra
      basse aussi) : à passer de même si Yoni le souhaite.
- [x] **D'un univers à l'autre** (`src/components/PieceNav.tsx`) : flèches fines sur les côtés (nom au survol, ← → du clavier quand
      l'ouverture est à l'écran), sur iPhone deux boutons en bas et le glissement ; l'ordre des Créations, en boucle ; fondu (View
      Transitions, sinon fondu court ; instantané avec « réduire les animations »), sans recharger. `tests/piecenav2711.spec.ts`.
- Tests : `tests/corrections2711.spec.ts` (ordinateur, iPhone). Vérifié le 27/11 : en local sur le site construit, 390 + 136 tests
  réussis (les anciens tests mis à jour pour les détourages coupés net, l'accueil iPhone, le T9), `audit:coherence` 0 problème
  (258 pages de pièces + écrins, 6 langues, 1440 et iPhone ; les cartes d'une chaîne coupée en haut admises) ; en ligne (commit
  3619d033) : corrections, contenus, navigation, écrins, univers, Atelier 137 réussis (ordinateur, iPhone), mot de passe réel remis à
  l'identique. Captures : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-02 - corrections/{avant,apres,detourages,ecrins,navigation}/`.
- [ ] Yoni : photos studio de la bague NZ, de la chevalière et de JACK ; photos non coupées du JC et du 999 ; une photo HD du FAM ;
      les photos des étapes 1 à 4 du T ; l'original HD du film de Dubaï ; dire si les écrins Dragon Ball et The Hand doivent passer
      sur la même mise en scène.

## Passe « contenus définitifs de Yoni (26-27/11) : 9 pages de pièces, accueil, Atelier, écrins, typographie » — état au 27/11/2026
- [x] **Textes de Yoni mot pour mot** (`src/data/yoni2711.ts`, recopiés par script depuis le prompt de Malik ; les blocs tels quels dans
      `tests/fixtures/yoni-2711.json`, que `tests/contenus2711.spec.ts` compare à la page, caractère par caractère) : « The Vision
      Behind the Creation » (le titre du bloc film + texte partout, 6 langues), « Composition & Craftsmanship » (dans `specs` : un
      libellé en capitales = ligne de Yoni ; ses 3 premiers chiffres en grand, le reste en deux colonnes, « ⸻ » = filet, libellé vide =
      phrase libre, libellé en minuscules = note en petit), « The Art of Detail » (`details`, chacun à côté de son gros plan choisi
      photo par photo, `EXPLAIN` de `src/data/magazine.ts` ; une photo peut venir du dossier de sa chaîne : `baguette-cuban-chain/p06`).
      Pièces : Dragon Ball, VfB, Inter, Kenan (vision seule), OKA, maillot et octogone d'Okafor, T9. Traductions fidèles dans
      `src/i18n/content/<lang>.ts` (anciens textes supprimés ; « Spirit Bomb » = « Genkidama » en français) ; à faire relire, surtout l'arabe.
- [x] **Ordre de chaque page** (`PAGE_ORDER` de `src/data/yoni2711.ts`, `src/pages/PiecePage.tsx` rendu par sections) : Inter (vision →
      Every Angle → composition → détails → The Story Behind the Ring → In the Hands of the Champions → The Art of Presentation →
      Behind the Creation → presse), OKA (Every Angle d'abord, la carte « Worn on / The Two-Tone Baguette Cuban »), maillot (pas
      d'Every Angle : ses autres photos après les détails ; The Moment of Reveal), octogone (The Accompanying Chains, The Berete Circle
      avec la photo de Noah et de l'écrin), T9 (The Evolution of a Signature : seule l'étape 5 a sa photo, les 4 autres attendent Yoni).
      Every Angle partout : 4 photos choisies (`OVERVIEW`, la pièce entière de face d'abord, même si l'ouverture la montre), See More
      juste dessous. Lien vers l'Atelier : « Watch the Making Of ». « Discover His World » pour un joueur.
- [x] **Titres sans le client** : « Dragon Ball Pendant », « Twisted Link Chain », « Snowflake Pendant », « Iced Signet Ring » ;
      « Marcus Thuram — T9 Pendant » (adresse `marcus-thuram-t-serpent-pendant` gardée). L'ancienne adresse du pendentif Inter mène à
      `#piece-details` (le 06 « Beyond the Ring »).
- [x] **Typographie** : tout un cran plus épais (`--font-weight-*` de `src/index.css` : light 400, normal 500, medium 600, semibold 700 ;
      corps 500) ; le texte à côté des pièces en `.piece-text` (17 px, 500) ; **titre de la pièce dans la police de son univers**
      (retour des `@font-face` et de `universeProps`, `npm run audit:coherence` l'admet sur `[data-u-title]`) : Dragon Ball pinceau,
      Stuttgart gothique, Inter en lettres or (Cinzel). Monogramme BRT plus discret derrière les pièces.
- [x] **Films** : Inter = film final de Yoni (album iCloud, original 4K HEVC → 1080p/720p, `scripts/yoni-2711-media.mjs`,
      `src/data/yoni2711.generated.json`, `src/data/yoniMedia.ts`) ; remise aux joueurs : le film complet (49,8 s, déjà un montage :
      le 60-90 s demandé est impossible), un montage de 29 s gardé à côté ; films de moment = `FilmFrame manual` (image + bouton,
      jamais de lecture seule). Les albums ne contenaient aucune photo : 14 images nettes tirées du film 4K dans « View All Moments ».
- [x] **Univers** : Dragon Ball revenu au Genkidama bleu (`genkidama-v1`, `free` + `drop` : la sphère au-dessus de la pièce, l'image
      suit la pièce vers la droite, bords fondus ; pièce « xl ») ; **The Trophy Room** (maillot) et **The Octagon Gallery** (octogone)
      faits en code (`src/components/universe/{CodeScene,TrophyRoom,OctagonGallery}.tsx`, `scenes.css`, `tests/universes2711.spec.ts`).
- [x] **Plus aucune image IA présentée comme une pièce** : couvertures, galeries et détourages tirés de « Pieces sans photo pro (IA) »
      retirés (TM, Thorned T, FAM, 3 montres, chaîne torsadée : `isAiView` de `src/data/showcase.ts`, `withStudio` neutralisé, vignettes
      refaites ; une montre dont les seules photos sont l’ouverture et des photos portées n’a plus d’Every Angle).
- [x] **Accueil** : chargement = le monogramme BRT qui se dessine (`Preloader.tsx`, 2,5 s au plus) ; blocs pièce d'un côté / texte de
      l'autre en alternance (`Feature` de `Home.tsx`), texte = la phrase de la pièce sauf texte écrit dans l'admin (onglet « Textes de
      l'accueil », `ServerSetting` `home.texts`) ; l'image du mécanisme remontée (la pièce entière au-dessus du rond, `tests/home2711.spec.ts`).
- [x] **Atelier** : les chapitres en vrais moments filmés en boucle, muets (`scripts/atelier-chapters.mjs`, `public/media/atelier-chapters/`) ;
      dans la fenêtre de l'atelier « Up next » (même personne, même catégorie…), à la fin « Enter the World » ou « Next film »
      (`tests/atelier2711.spec.ts`).
- Vérifié le 27/11 : en local sur le site construit, 436 tests réussis (pages, contenus, univers, accueil, Atelier, anciens tests mis
  à jour : ordinateur et iPhone) ; `npm run audit:coherence` 258 pages de pièces × 1440 et iPhone + Atelier + écrins, 6 langues,
  0 problème ; `npm run i18n:check` complet. En ligne (commit 65344d51) : `contenus2711`, `universes2711`, `atelier2711`, `film-frame`
  (ordinateur, iPhone) 57 réussis, `home2711` 8 réussis (sans son test admin), mot de passe réel remis à l'identique. Captures avant /
  après : `_verif-contenus-27-11/{avant,apres}/` (effacées du Mac ; accueil, Atelier, écrins, 8 pages ; 1440, 1920, iPhone ; haut et entière).
- [ ] **Malik** : copier les 4 fichiers de Dubaï (vidéo 00.30.56, photos 00.34.33, 00.34.33 (1), 00.49.17) dans
      `.local/yoni-2711/okafor-dubai/` (macOS bloque leur lecture depuis Téléchargements) puis `node scripts/yoni-2711-media.mjs
      --only=okafor-dubai` ; enregistrer depuis WhatsApp la photo de Yoni avec Thuram et Arnautović et la « photo 2 » (absentes des albums).
- [ ] **Écrins (C)** : uniformiser le socle et le détourage de l'écrin de Stuttgart demande les originaux du disque externe (non branché).
- [ ] Yoni : valider le Genkidama bleu, The Trophy Room, The Octagon Gallery, le film complet de la remise Inter (ou le montage de 29 s),
      les 4 étapes du T sans photo, les images tirées du film de remise ; un original HD du film de Dubaï (copie WhatsApp 720p) ;
      les 3D possibles dans le film de Dubaï (vers 8–11 s, 34–36 s) et le film Inter (gros plans 4–21 s).

## Passe « moteur 3D : corriger ce qui est faux, mode simple, parité iJewel » (retour de Malik du 26/11) — état au 27/11/2026
- [x] **Pierres noires : deux causes trouvées et mesurées** (mode mesure du laboratoire, `?gemDebug=1|2` : rayons sortis,
      rebonds, lumière trouvée) : 1) les fichiers allégés gardent les positions en entiers de 16 bits, three-mesh-bvh les recopiait
      sans les décompresser : la pierre « vue » par les rayons était 32 767 fois plus grande, aucun rayon ne la touchait de
      l'intérieur (grosse émeraude de ZR0982 : 7 % de rayons sortis → 73 %, 0 % de noir ; `floatCopy` de `src/viewer/gems.ts`) ;
      2) les éclairages des pierres étaient noirs sur 90 % du ciel : une taille à degrés renvoyait sa lumière vers le noir. Fond
      doux sous les éclairages épars (`softDome`), trois studios denses (`gem-tente`, `gem-boites`, `gem-escalier`), un rayon encore
      enfermé prend la lumière floutée au lieu d'un tiers de la nette, un rayon qui ne touche rien (pierre ouverte) sort. Bornes de
      sécurité dans `setGemParams` (intensité, gamma, renfort) : aucun curseur ne rend une pierre noire ou blanche plate.
- [x] **Planche des 13 tailles** (`src/viewer/lab/cuts.ts`, `/lab3d?jewel=cuts`, `?quantize=1` pour les positions en entiers) et
      `tests/gems-cuts.spec.ts` (serveur de développement) : chaque pierre, tracée et rapide, sous « auto », Studio, Vitrine, Points
      et en entiers de 16 bits : luminance entre 0,12 et 0,88, contraste ≥ 0,06, < 40 % de noir. Échoue avec l'ancien moteur
      (baguette 55 % noire ; page cassée sur les entiers), passe avec le nouveau. `.local/scripts/cuts-sheet.mjs` fait la planche.
- [x] **Réglage parfait du moteur** (`src/viewer/auto.ts`) : chaque calque reconnu pierre ou métal par son nom PUIS par sa forme
      (facettes taillées qui penchent depuis la table ; une lettre plate en métal reste du métal), famille de taille (à degrés /
      ronde-fantaisie), éclairage des pierres « auto » par calque (bandes en escalier / tente blanche), rebonds (8 à degrés, 7 grosses
      pierres, 4–5 pavé), lueur au seuil 3,4 (seuls les vrais éclats brillent). Un pendentif posé à plat dans le fichier est mis
      debout, pierres devant, bélière en haut (`uprightPose` : la bélière est l'extrémité la plus étroite) ; cadrage serré sur les
      points du bijou avec 10 % de marge (`fitView` de `pick.ts`), aussi pour une photo d'une autre forme que l'écran. Les pièces
      posées à part dans un fichier (3 petites pièces à 23 cm du pendentif OKA, les plaques « N » de l'octogone v2) sont gardées ;
      la caméra cadre la pièce principale (`mainBox` écrit par l'import) et un calque entièrement à part est caché (« Afficher »).
- [x] **Mode simple de l'éditeur par défaut** (`src/pages/admin/editor3d/SimpleMode.tsx`) : 1. Ambiance (6 scènes complètes,
      vignettes faites par le moteur : studio blanc, studio noir, chaud, vitrine, marbre noir Berete, fond transparent), 2. Métal
      (or jaune, blanc, rose, platine, rhodium noir ; tout ou par partie), 3. Pierres (diamant blanc, jaune, rose, champagne, noir,
      bleu, rouge, vert), 4. Vue (face, profil, 3/4, dessus, rotation), Exporter (photo 4K, film 8 s), « Revenir au réglage
      parfait », avertissement « pierres trop sombres / blanches et plates » + « Corriger » (le moteur mesure chaque calque :
      `measureStones`). « Mode expert » ouvre l'éditeur en trois zones. Parcours de Yoni mesuré : fichier Rhino neuf → photo 4K
      en 4 clics et 9 s (`.local/scripts/yoni-path.mjs`, captures `yoni-parcours-1..5.png`).
- [x] **Métaux calibrés** (valeurs et sources dans `src/viewer/materials.ts`) : or jaune 18 ct = ISO 8654 « 3N », or rose 18 ct =
      « 5N » (CIELAB de la norme converti), platine, palladium, argent (physicallybased.info), or blanc rhodié (rhodium ≈ 78 %).
      Nouvel éclairage métal par défaut « Studio clair » (jamais de noir à refléter, un panneau doux face au bijou) ; « Studio chaud »
      éclairci. Ambiances d'avant « studio » et « chaud » : Studio clair + pierres « auto ».
- [x] **Vignettes** : pierres et éclairages des pierres rendus par le vrai shader sur un rond brillant vu de 3/4 (plus jamais de
      boule blanche), ambiances du mode simple (`npm run`… `npx tsx scripts/lab-thumbs.ts`, `ONLY=gems|ambiance|…`).
- [x] **Options iJewel ajoutées** : film irisé et teinte (LUT) par matière, LUT de scène (`src/viewer/looks.ts`, looks faits par code),
      tons « Neutral », vernis/rugosité/couleur du métal par calque, mise au point par clic, flou du sol miroir, carte intérieure
      256/512/1024 au choix, vitesse et sens de rotation, limites d'angle, déplacement latéral oui/non, itérations de lueur 0–7.
      Tableau complet : `docs/3d-parite-ijewel.md` ; réglages testés un par un : `docs/3d-reglages-testes.md`.
- [x] Assistants de la passe : essayage (la bague suit l'axe et la largeur du doigt, moitié arrière cachée par un cylindre invisible,
      photo enregistrée à l'endroit ; `tests/tryon.spec.ts`), fichiers Rhino (calques éteints sautés, blocs vérifiés,
      `scripts/rhino-check.ts`, `tests/rhino-files.spec.ts`, `tests/rhino-framing.spec.ts`), visualiseur client (6 langues partout,
      un seul choix de métal, image d'attente + barre, fond transparent, logo, `/embed/<jeton>` + bouton « Intégrer », WebXR sur
      Android ; `tests/client3d.spec.ts`), export (GLB avec notre extension `BERETE_gem`, fichier `.berete-scene.json`, USDZ, WebM 4K,
      import d'un HDR/EXR personnel `storage/hdri/`), confort (annuler/rétablir, raccourcis, comparaison avant/après à trait
      coulissant, préréglages appliqués à plusieurs modèles, versions, aperçu sur la page de la pièce ; `tests/editor3d-confort.spec.ts`),
      site (pendentif L sans rectangle noir, image d'attente des films derrière la vidéo, « The Art of Detail » rééquilibré).
- Réglages experts testés un par un (`npx tsx scripts/settings-audit.ts`, ~1 h, `PHASE=lab,extremes,ui,doc`) : 154 réglages,
  140 OK, 9 réparés (intensité de l'éclairage des pierres jamais lue, puissance de la lueur jamais appliquée, LUT de scène…),
  7 retirés (biseau à l'écran : ne changeait rien ; lumière « Ambiante » ; « Studio sombre » et brossé cachés : métal noir ou
  blanc plat), aide « ? » + aperçu avant/après (`public/media/3d-lib/help/`). Tous les curseurs des pierres poussés ensemble :
  53 images lisibles sur 56, plus aucun noir nulle part (reste : un gris foncé à 0,11 sous « Spot », deux blancs sous
  « Contre-jour » et « Ancien rendu »). La garde : lumière reçue × gain bornée 0,7–2,1, exposition vue par les pierres
  0,8–1,4, plancher de lumière qui grandit avec le nombre de réglages poussés vers le sombre (`floorK` de `gems.ts`).
- Vitesse (Mac de Malik, machine libre) : 54–60 images/s sur ordinateur (Chrome, Safari), 60 en iPhone émulé (carte graphique
  du Mac : jamais mesuré sur un vrai iPhone), lien client en 4G simulée : image d'attente 1,7 s, bijou 1,9 s. La grosse émeraude
  de ZR0982 (108 000 triangles) est tracée sur son enveloppe convexe (`hullOrCopy`) : 17 → 54 images/s.
- Tests : `gems-cuts` (serveur de développement), `rhino-framing`, `rhino-files`, `client3d` (`--workers=1`), `tryon`,
  `editor3d-confort` ; local le 27/11 : site ciblé 205 réussis, 3D et admin 61 réussis, 0 échec ; en ligne le 27/11 : `editor3d`,
  `client3d`, `film-frame`, `retours2511`, `audit2411` (ordinateur, iPhone, Safari) 76 réussis, mot de passe réel remis à
  l'identique. Les 3 fichiers Rhino de Yoni ne sont que sur le Mac (pas dans l'admin en ligne).
- Captures : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - 3D, nouveau moteur/` (planches avant/après, émeraude, vignettes, métaux, fichiers Rhino, essayage,
  comparaisons photo/rendu, parité, parcours de Yoni). Photos de comparaison prises sur le site (disque externe non branché).
- [ ] Yoni : un export iJewel d'une pièce (pour une vraie 3e colonne iJewel : aucune comparaison avec iJewel n'a été faite) ; le
      .3dm de la bague VfB (le STL soude les pierres : rouges et baguettes reconstituées en blanc) ; la boule du pendentif OKA est sur
      le calque du métal blanc (elle sort blanche, en or rose sur la photo) ; dire si les plaques « N » à côté de l'octogone v2 servent.

## Passe « 3D au niveau d'iJewel » (visualiseur et éditeur, cahier des charges v2) — état au 26/11/2026
- [x] **Diamants refaits de zéro** (`src/viewer/gems.ts`) : chaque pixel suit la lumière dans la pierre (réfraction, réflexions
      internes, sortie) jusqu'à **l'éclairage des pierres**, séparé de celui du métal (Environment / Gem Environment). Tous les
      réglages d'iJewel, mêmes noms (`DiamondParams` de `src/data/scene3d.ts`) : Environment, Color, Env Intensity (1,30), Env
      Rotation + X/Y/Z, Dispersion, Absorption, Refractive Index (2,60), Gamma, RGB Boost, Transmission, Reflectivity, Ray
      Bounces (5, jusqu'à 16), Diamond Oriented Lighting ; Fixed Env Direction pour la scène ; inclusions en option. **Deux modes** :
      lancer de rayons (BVH, grosses pierres et pierres soudées) et **mode rapide** (une image cube des normales intérieures par
      taille de pierre, 256/512/1024 selon le nombre, partagée par toutes les pierres de même taille : l'équivalent du cacheKey).
      Piège corrigé : three-mesh-bvh accepte un impact 10 µm derrière le rayon (`TRI_INTERSECT_EPSILON`), le rayon retouchait sa
      propre facette (pierres floues) : 1 µm. Ancien rendu gardé (`gem-classic`, « Ancien rendu »).
- [x] **Bibliothèque d'éclairages faite par code** (`src/viewer/hdri/library.ts`, `npm run hdri` → `public/hdri/berete/<id>.hdr`
      2048 × 1024 et `-1k` pour les téléphones, RGBE, 16,9 Mo) : 10 « métal » (studio chaud, grandes boîtes, horizon, salon flou,
      jour, contre-jour, studio sombre, anneau, trois lumières, fenêtre) et 10 « pierres » (bandes, points, anneau, spot, vitrine,
      contre-jour, croix, ciel étoilé, studio — par défaut —, ancien rendu). Les éclairages des pierres ramenés au niveau du studio
      (`GEM_GAIN`) ; le studio a reçu une bande basse et des cartes dessous (sans elles un pavé serti virait au noir).
- [x] **Effets** (`src/viewer/screen.ts`) : un premier passage d'écran (normales, profondeur, miroir, lueur par matière) sert aux
      **reflets à l'écran (SSR, réglages iJewel)**, au **biseau à l'écran (SSBevel, scène 0–8, matière 0–16)** et à la **lueur par
      matière** (bloom avec seuil, seuil doux, intensité, rayon, puissance, itérations, mode contrôle). Tons : 6 modes (ACES, AgX,
      linéaire, Reinhard, Cineon, Uncharted 2), exposition, saturation, contraste, fond transparent ; AO, profondeur de champ,
      vignette, aberration, grain. Rendu progressif à l'arrêt (48 images, 96 en « très haute ») et **TAA en mouvement**
      (`accumulate.ts`). Sol : ombre douce (AccumulativeShadows + lumière aléatoire), ombre de contact, sol réfléchissant.
      Lumières en plus. Vues de caméra (`cameraPath.ts` : durée, ease, sphérique/linéaire, pause, boucle). Pose stable (`pose.ts`).
- [x] **Éditeur de l'admin** (`src/pages/admin/editor3d/`, remplace « Régler le modèle ») en trois zones : à gauche en un clic avec
      vignettes (éclairage du métal, des pierres, fond, ambiances, socle, sol, pose, exporter, rendu en série, réglages avancés,
      essayage) ; au centre la pièce, contour or rose au clic, barre d'outils (plein écran, réinitialiser, recadrer, vues en boucle,
      animation, rotation, capture, .glb) ; à droite les onglets Vue, Parties, Scène, Rendu, Effets, Vues de caméra, Configurateur,
      Export. Enregistrer / Annuler. **117 vignettes faites par notre moteur** (`scripts/lab-thumbs.ts` → `public/media/3d-lib/`) à
      l'aide du **laboratoire 3D** (`/lab3d`, sur le Mac seulement : la route n'existe pas dans le site construit).
- [x] **Bibliothèque de matières** (`src/viewer/library/materials.ts`, 82) : or jaune/blanc/rose 18 et 14 ct, platine, palladium,
      argent, rhodium noir × poli, satiné, brossé (sens réglable), martelé, vieilli ; émaux ; diamant avec et sans feu, diamants de
      couleur, saphirs bleu et rose, rubis, émeraude (+ inclusions) ; perles avec orient, céramique laquée, onyx, nacre. Chaque
      matière s'exporte et s'importe en `.json`. 5 nouveaux métaux dans `METALS` (14 ct, palladium, argent ; 6 langues) ; le client
      se voit proposer par défaut les 5 d'avant (`CLASSIC_METALS`).
- [x] **Socles faits par code** (`src/viewer/stands.ts`) : écrin à bague ouvert, présentoir, cône, socle en marbre noir Berete,
      buste ; textures par code (`src/viewer/textures.ts`) ; fond « Marbre noir » ajouté (6 langues).
- [x] **Import comme iJewel** (`server/models/pipeline/`) : calques `Metal`, `Metal 01–05`, `Head` → métal ; `Gem`, `Gem 01–05`,
      `Diamond` → diamant ; les autres gardent leur couleur ; FBX lu ; contrôles en mots simples (`stats.notes`, `stats.checks` :
      triangles et alerte au-delà de 200 000, unités, pièces retournées corrigées, pierres en copies) ; **maillage des NURBS par le
      site** (`nurbs.ts`, rhino3dm + cdt2d) : les 3 fichiers Rhino de Yoni s'ouvrent en entier (pendentif OKA d'Okafor, octogone « N »
      d'Okafor en deux versions), 3 234 faces, 0 échec. Lecture des exports iJewel (`src/data/ijewel.ts` : GLB `WEBGI_materials_diamond`
      à l'import, scène `.vjson` dans l'onglet Export) **écrite sans exemple réel : à vérifier sur le premier export de Yoni**.
- [x] **Visualiseur du client** (`JewelViewer.tsx`) : vues enregistrées et visite guidée, configurateur en pastilles en bas, + et −
      (ordinateur), recadrer, invite « Glissez pour tourner », partager, limites du zoom par orientation, qualité ; **essayage des
      bagues** (`src/viewer/tryon/`, MediaPipe Hands en local dans `public/mediapipe/`, 25,9 Mo, chargé seulement au clic ; réglage
      par bague sur un cylindre dans l'éditeur ; à cocher par pièce) ; **« Voir chez moi »** (Quick Look iPhone, USDZ fait sur le
      téléphone ; Scene Viewer Android) ; **Seek on Scroll** sur la page de la pièce. Caméra autorisée par le serveur
      (`camera=(self)`), fichiers de l'essayage admis sur les pages privées.
- [x] **Export** (`src/viewer/export/`) : images PNG/JPEG/WebP jusqu'à 4K (fond transparent), films MP4 (tour ou parcours des vues,
      6–15 s, 1080p/4K, carré, 9:16, 16:9) encodés dans le navigateur (WebCodecs + mp4-muxer, sinon MediaRecorder), rendu en série
      (vues × métaux, zip), fichier .glb. Testé sur le vrai moteur : 4K transparent en 1 s, film 1080 × 1920 de 8 s en 16 s.
- [x] **Lien de partage chiffré** (`server/routes/shares.ts`, `/s/<token>`, `src/pages/SealedView.tsx`) : 7 jours par défaut, mot
      de passe facultatif, AES-256-GCM sur l'appareil, le mot de passe jamais envoyé (sans mot de passe, la clé reste dans `#k=`).
      Migration `20261126120000_sealed_shares`. Les éclairages (`/hdri`) passent maintenant aussi sur les pages privées (le métal
      était presque noir sur `/view/<token>`).
- Captures et planches : `_verif-3d/` (effacées du Mac ; éditeur, éclairages, matières, socles, planche `diamants.jpg`, essayage,
  export 4K et film, fichiers Rhino de Yoni). Tests : `tests/editor3d.spec.ts` (ADMIN_PASSWORD ; l'ordinateur et le téléphone
  changent chacun un modèle différent, remis à l'identique). Sans carte graphique (rendu logiciel : tests sans écran, certains
  ordinateurs de bureau), le visualiseur prend la version légère d'un téléphone (`lowEnd` de `Stage.tsx`). Batterie locale du
  26/11 : 732 réussis, 1 échec par interférence (galerie de l'Inter pendant que `capsules` y pose un modèle 3D ; réussi seul).
  En ligne le 26/11 : `editor3d` (ordinateur, iPhone, Safari) et `retours2511` (33) passent ; modèles en ligne vérifiés propres ;
  mot de passe d'accès réel remis à l'identique. Fluidité mesurée sur ce Mac : 60 images/s en tournant (bracelet de 3 601
  diamants compris), ordinateur et téléphone simulé.
- [ ] Reste en dessous d'iJewel : le rendu des pierres soudées au métal des STL (bague VfB 0542 : pierres reconstituées, grises) ; la
      lecture des exports iJewel n'a vu aucun vrai fichier ; vitesse jamais mesurée sur un vrai iPhone 13 ni un MacBook Air M1.
- [ ] Yoni : un **export iJewel** (GLB + .vjson) d'une pièce pour la planche iJewel contre nous ; les fichiers Rhino des autres pièces
      (calques nommés « Metal 01 », « Gem 01 » si possible) ; l'avis de son spécialiste 3D sur les diamants.

## Passe « retours de Yoni du 25/11 (2 appels + vidéo de l'Atelier) » — état au 26/11/2026
- [x] **WhatsApp** : le vrai numéro de Yoni, **+971 58 593 0211** (`WHATSAPP_NUMBER` = `971585930211`, `PHONE_DISPLAY` de
      `src/lib/site.ts`), sur tous les boutons et dans les données des pages (`telephone` de l'organisation,
      `src/extensions/seo/settings.ts`). Test : chaque lien du site est `https://wa.me/971585930211?text=…`.
- [x] **Pages des pièces en magazine** (`src/pages/PiecePage.tsx`, `src/components/MagazineGallery.tsx`, `src/data/magazine.ts`) :
      après l'ouverture, le film à gauche (collant en descendant, barre pour avancer ou reculer : `src/components/SeekBar.tsx`) et
      à droite « Behind the Creation », la phrase et l'histoire (le nom est juste au-dessus, dans l'ouverture : une seule fois par
      page, règle de l'audit) ; puis « Every Angle » : 4 photos d'ensemble (principale, face, profil, dos) ; puis
      « The Art of Detail » : au plus 5 photos de détail en petit, chacune à côté de la phrase de Yoni qu'elle montre, texte et photo
      alternés ; puis « See more ». `EXPLAIN` : la photo de chaque détail et sa phrase (référence à un paragraphe ou à des phrases
      de l'histoire, ou à un détail : jamais un texte nouveau), 28 pièces faites photo par photo ; une phrase déplacée à côté de sa
      photo quitte l'histoire du haut (lue une fois) ; une traduction coupée autrement prend le paragraphe entier ; l'histoire du
      haut garde toujours un paragraphe. `OVERVIEW` : photos d'ensemble choisies à l'œil (Dragon Ball, T-Serpent). L'**ordre de
      l'admin prime** (`adminOrdered` : la liste de la base n'est pas celle du catalogue). Les légendes écrites dans l'admin
      s'affichent sous la photo et en plein écran (`ownCaption`). Films de la visionneuse : la même barre.
      **Correction du 26/11** (capture de Malik : le film en bande étroite de 128 px, noir dessus et dessous, boutons coupés) : le
      cadre du film prend sa largeur de sa hauteur et de ses proportions (`FilmFrame` de `src/components/FeatureFilm.tsx`), plus
      jamais « à la taille de son contenu » (un navigateur le mesurait à sa barre de progression, 129 px par défaut) ; serré, il
      garde ses proportions et ses boutons passent sur deux lignes. `tests/film-frame.spec.ts` (7 tailles de fenêtre, colonne
      serrée à 128 px ; ordinateur, iPhone, Safari ; vérifié aussi dans Firefox).
- [x] **Loupe au survol** (`src/components/Lightbox.tsx`, `MagnifyingGlass`) : ronde, 180 px, bord or rose, tirée du fichier loupe ;
      seulement sur la photo (jamais sur les flèches, la croix, à côté) ; molette = grossissement ×2 à ×5, jamais plus d'un pixel du
      fichier par point d'écran ; clic pour zoomer et glisser gardés ; iPhone : appui long, la loupe au-dessus du doigt et qui le suit.
- [x] **Pendentif L** : l'image IA retirée partout (photo studio, détourage, vignette, carte, Cercle) ; ouverture sur la vraie
      photo p10 (le L entier, l'illusion de relief), aux bords fondus dans le noir, une ombre douce derrière (`.opening-halo`) :
      détourée, elle perdait soit le L, soit les ombres de l'angelot. Les autres images IA encore en ligne (Thorned T, TM, FAM, les
      3 montres) : liste et vraie photo la plus proche dans `_verif-retours-25-11/photos-ia.md` (effacées du Mac), **à valider par Yoni**.
- [x] **Univers Dragon Ball v2** (`genkidama` : canyon en feu, éclairs bleus, sphère en haut ; l'ancien gardé en `genkidama-v1`,
      choisissable dans l'admin) : la pièce (taille « large ») juste sous la sphère, le bas de la sphère calé sur le haut de la pièce
      à toutes les tailles (`below` du fond) ; énergie qui monte (genkidama), éclairs dans les nuages (régions `bolts`), braises des
      feux (région `fires`) ; la vignette Dragon Ball (Créations, accueil) sur ce décor, bords fondus (`THUMB_DECOR` de `PieceThumb`).
- [x] **Inter et VfB** : l'or des champions (`gold-light` : lueur et reflet dorés, confettis dorés, filet or sous le titre).
      **Profondeur double** sur tous les univers à fond (`src/components/universe/depth.ts`) : cartes de profondeur par Depth Anything
      V2 small en ONNX sur le Mac (`npm run universes:depth`, `scripts/universe-depth.py`, modèle dans `.local/models/`, jamais dans
      Git ; onnxruntime dans `.local/venv-cutout`) ; le fond en plans dans un shader WebGL, le bijou bouge un peu avec la souris, le
      fond moins et à l'inverse ; sans WebGL une parallaxe CSS ; iPhone : dérive lente ; rien avec « réduire les animations » ;
      arrêté hors écran.
- [x] **Univers calés sur la pièce** (`src/components/Universe.tsx`, `data-anchored`) : chaque fond a son point d'ancrage
      (`anchor` / `mobileAnchor` de `universes.generated.json`, `npm run universes -- --meta` les réécrit sans refaire d'image) ; l'image
      est placée pour que ce point soit sous le centre de la pièce, quelle que soit la fenêtre. Planche des 22 univers à 390, 430,
      1280, 1440, 1920 et 2560 px : `_verif-retours-25-11/univers/` (effacées du Mac ; `.local/scripts/univers.ts`).
- [x] **The Bespoke Journey** : « Follow your piece, live » / « Suivez votre pièce, en direct » (signature de la maison, encadré, entre
      les étapes 03 et 04) et « How is the price set? » / « Comment le prix est-il fixé ? » (budget du client, budget minimum, ce dont
      le prix dépend ; aucun chiffre), 6 langues.
- [x] **Atelier** : le making-of dans une scène d'atelier (vraie photo de l'établi floue et assombrie, lampe chaude, grain, le film
      posé sur l'établi), le nom et les étapes de la pièce, plein écran dans les deux sens ; iPhone : la scène autour du film.
- [x] **Admin** : petit cadenas en bas du pied de page vers /admin, seulement pour un appareil entré par l'accès privé ou l'admin
      (marque `bj_in`, `server/access-state.ts`) ; « Stories » retiré ; modèles 3D en cartes avec aperçu, « Régler le modèle » :
      métal, métaux à essayer, lumière, diamants, fond, angle de départ, puis Enregistrer (calques en réglages avancés) ; **diamants
      « Réaliste »** (studio chaud, éclats seulement là où la lumière tape, dispersion légère, `DIAMOND_LOOKS`) ou « Ancien rendu ».
      **Ce que Yoni change dans l'admin reste** : l'ordre des pièces n'est plus remis à l'ordre du catalogue après qu'il les a ordonnées
      (`admin-ordered:<kind>`), une photo retirée ou l'ordre des photos ne reviennent plus à la mise à jour suivante
      (`mergeChosen`, `gallery-seed:<pièce>`). `tests/admin-sync.spec.ts` (ADMIN_PASSWORD) change chaque réglage, vérifie le site,
      remet l'état d'origine.
- `tests/retours2511.spec.ts` (ordinateur, iPhone, Safari), captures `verification/retours2511/` ; avant / après :
  `_verif-retours-25-11/avant/` (effacées du Mac) et `apres/`. Toute la batterie passe en local (759 tests) ; `npm run audit:coherence`
  local : 522 pages × 1280, 1440, 1512 Retina, iPhone, **0 problème** (26/11). En ligne le 26/11 : `retours2511`, `whatsapp`,
  `admin-sync` (sur la vraie base, remise à l'identique), `audit2411` (ordinateur, iPhone, Safari). Tests en ligne derrière la porte :
  mot de passe de test, l'empreinte du vrai mot de passe mise de côté puis remise à l'identique (les appareils de Malik et Yoni
  retrouvent leur accès).
- [ ] Yoni : relire les phrases à côté des photos de détail ; valider les photos IA restantes ; l'avis de son spécialiste 3D sur le
      rendu des diamants ; ses textes.

## Passe « site en construction + accès privé » (beretejewellers.com en ligne) — état au 25/11/2026
- [x] **Domaine en ligne** : beretejewellers.com et www pointent sur le VPS (A 85.190.121.137, AAAA 2001:880:a:337::1d0,
      testé en IPv6), HTTPS Let's Encrypt (demandé à la première visite, `on_demand_tls` de `deploy/Caddyfile`), www → domaine
      (301), HSTS. E-mail du domaine intact (MX one.com, `ed1._domainkey`). Vercel redirige tout vers le domaine.
- [x] **« Coming soon » pour le public** (`server/access.ts`, la barrière ; `server/door.ts`, la page) : sur toutes les
      adresses (pages, 6 langues, photos, films, /media, sitemap, API du site : 403), y compris l'adresse sslip.io. Fond noir,
      monogramme BRT or rose, BERETE JEWELLERS, « Coming soon » / « Bientôt disponible » (langue du navigateur), la signature,
      @beretejewellers (`src/lib/site.ts`) ; ses seuls fichiers : `public/soon/` (`npm run soon` : monogramme, polices, image
      d'aperçu 1200 × 630). Aperçu de lien : « Berete Jewellers — Coming soon » + monogramme. `noindex` partout, robots.txt
      interdit tout, pas de sitemap.
- [x] **Accès privé** : lien discret « Private access » / « Accès privé » en bas → un mot de passe → le vrai site, à la page
      demandée (un lien de pièce envoyé par WhatsApp), 180 jours par appareil (cookie `bj_access` HttpOnly, Secure, SameSite=Lax,
      signé avec le secret du serveur et le mot de passe : changer le mot de passe referme tous les appareils). 5 essais par
      minute et par adresse IP. Se connecter à l'admin ouvre aussi le site sur cet appareil.
- [x] **Toujours accessibles** : /admin (sa propre porte au même style, puis le mot de passe admin), les liens des clients VIP
      (/vip/<jeton>, l'espace une fois entré, le code d'accès) et les liens 3D (/view/<jeton>) : leur page **seule**, sans le
      menu ni les pages du site (`PrivateApp` de `src/App.tsx`, `<meta name="bj-private">`), avec seulement le code des pages
      et le logo ; /api/health. Rien d'autre.
- [x] **Admin → « Accès au site »** (`src/pages/admin/Access.tsx`, 1er onglet) : interrupteur « Site en construction »
      (activé par défaut ; le décocher ouvre le site à tous, après confirmation), mot de passe tapé deux fois, phrase d'état.
      Seule l'empreinte (scrypt + sel) est gardée, dans la base (`ServerSetting` : `access.construction`, `access.password`) :
      sauvegardée chaque nuit, gardée aux mises à jour et restaurations. Sans réglage ou base illisible : en construction.
      Tant qu'aucun mot de passe n'est choisi, personne n'entre et l'admin s'ouvre sur « Choisissez le mot de passe… ».
- [x] **Terminal (secours)** : `npm run vps -- access` (mot de passe demandé deux fois, masqué), `access off` (ouvre le site),
      `access on`, `access status` ; `status` l'affiche ; `launch` refuse tant que le site est en construction. Le serveur voit
      un changement fait au Terminal en 5 s.
- [x] **Tests** : `ACCESS_PASSWORD=… ` (tapé dans le Terminal, jamais écrit) fait entrer les tests (`tests/fixtures.ts`) et
      `npm run audit:coherence` (`BASE_URL=https://beretejewellers.com`). Sur le Mac, le serveur local n'arrête pas le Mac
      lui-même (`ACCESS_LOCAL=closed npm start` pour tester la barrière). Vérifié en ligne le 25/11 sur le domaine et sslip.io
      (ordinateur, iPhone, Safari) : sans accès 10 pages, 5 fichiers /media, sitemap → « Coming soon » ; lien profond → même
      pièce ; mauvais mot de passe → message ; 6e essai bloqué ; accès gardé après redémarrage ; nouveau mot de passe → tout
      refermé ; admin et lien VIP (3D) sans le mot de passe du site, client de test supprimé ; mot de passe de test effacé.
      `npm run audit:coherence` une fois entré : 522 pages × 1280, 1440, 1512 Retina, iPhone, 0 problème (le profil de
      Mittelstädt repassé seul après un chargement lent). Adresses détournées (`/soon/../…`, points encodés) refusées : seuls
      les fichiers de la porte et des pages privées passent, chacun par son nom exact.
      Captures : `/Volumes/Disque externe/_verif/acces-prive/`.
- [ ] **Malik** : admin → Accès au site → choisir le mot de passe (aujourd'hui personne n'entre) ; `npm run vps -- set
      OPENAI_API_KEY` et `set SMTP_USER SMTP_PASS ALERT_TO` (valeurs demandées sans s'afficher ; send.one.com, port 465 déjà
      réglés). Puis tester qu'un message du formulaire arrive à ALERT_TO.
- [ ] **Dépôt GitHub encore public** (code et photos lisibles) : le VPS lit déjà GitHub avec sa propre clé, le dépôt peut passer
      en privé sans rien casser (`gh repo edit MalikosDM/Berete --visibility private`). Anciennes adresses de chaque version
      Vercel : vérifier dans Vercel que « Deployment Protection » les protège (seule l'adresse principale redirige).

## Passe « audit du site en ligne (24/11 au soir) : 14 incohérences » — état au 25/11/2026
- [x] **Plus de mention provisoire** : la ligne « Precious materials … to be confirmed by the atelier » et la ligne « Matières
      précieuses » tirée des photos ne s'affichent plus (seulement ce que Yoni a donné) ; l'audit interdit « to be confirmed »,
      « à confirmer », « TBD », « placeholder », « coming soon » (et leurs équivalents).
- [x] **Plus de section vide** : pièce pour un collectionneur privé = une fine ligne sous son nom (`data-made-for-line`, accordée) ;
      la section « Created exclusively for » seulement s'il y a une personne (ou des photos portées : « Worn »). L'audit vérifie
      qu'aucun titre de section n'est suivi d'un autre titre ou du pied de page.
- [x] **Vignettes sur le même noir** (`src/components/PieceThumb.tsx`, `npm run thumbs` → `scripts/thumbs.ts`,
      `src/data/thumbs.generated.json`) : le détourage de l'ouverture (35 pièces) sinon la photo de couverture aux bords fondus ;
      le bijou à 65 % de la hauteur du cadre, centré (sa place mesurée dans l'image ; `BOX` pour corriger à la main : panthère,
      Oval Eternity, Red Flowers sans leur reflet ni leur sol) ; une photo n'est montrée qu'autour du bijou, bords fondus ; un bijou
      plus large que haut (chaînes, Sirius, Loïs Openda) remplit la largeur du cadre (94 %) au lieu de 55 % de sa hauteur. Créations,
      accueil (cartes et bagues Inter / VfB), « autres créations », profils. L'audit mesure le bord (6 px, ≤ 3 % plus clair que la
      page) et la part du bijou (55–75 % de la hauteur, ou ≥ 85 % de la largeur pour un bijou plus large que haut). Planche :
      `/Volumes/Disque externe/_verif/audit-2411/vignettes-avant-apres.jpg`.
- [x] **Cercle** : une règle pour toutes les cartes (le nom ; le club dessous seulement Inter Milan ou VfB Stuttgart) ; le numéro
      seulement sur la page du joueur (« No. 9 »), plus sur la page du club. **Sambi Lokonga** hors du Cercle et du plan du site
      (301 vers /players) tant qu'il n'a pas de pièce publiée (règle générale de `publicCatalogue`). Portrait de **Tanguy Nianzou**
      recadré sans le texte de la story (`scripts/piece-media.mjs`).
- [x] **Un seul nom** : « In Pictures » / « En images » (« The Moments » retiré), « Their Creation(s) » / « Leur(s) création(s) »
      pour un club, l'écrin de The Hand porte le nom de la pièce dans chaque langue (« Cube La Main »…). L'audit vérifie qu'une
      pièce porte un seul nom par langue.
- [x] **Titres de section** : un seul style (capitales espacées) ; la phrase de l'Atelier devient une citation en italique ;
      « Your story, in diamonds » une seule fois sur /contact.
- [x] **Atelier** : ses 4 grandes photos doublées par Swin2SR depuis leurs originaux (1080 et 1536 px ; maîtres dans `.local/atelier`,
      jamais dans Git, un à la fois), puis 2880 px et copies 1440 / 2160 ; `sizes` justes.
- [x] **iPhone** : l'accueil prend une version de la photo cadrée sur les deux écrins (`hero-phone`, `npm run page-media`), entiers
      et centrés, la phrase et « Discover More » dessous sur le noir ; cartes : « Enter the World → » sur une ligne, sa flèche collée
      au dernier mot (16 px en lettres simples sur téléphone, la règle des 16 px ; une langue plus longue peut passer à la ligne avec
      sa flèche), le type seul sous le nom.
- [x] **Un seul bouton par carte** : mécanismes de l'Atelier (« Enter the World » ; la bague se soulève au survol ou au toucher),
      presse (l'article ; une photo sur chaque carte, Stuttgarter Nachrichten compris).
- [x] **Cartes de pièces, un seul format** : NOM, une ligne « Type · mention », « Enter the World → » (`CardLine`, `EnterWorld` de
      `src/components/PieceGrid.tsx`).
- [x] **Every Angle** : plus aucune légende ; les 4 premières photos sont 4 vues différentes (empreintes d'image,
      `scripts/angle-views.ts` → `src/data/angle-views.generated.json`, `diverseFirst` de `src/data/pageMedia.ts`).
- [x] **Plan du site** : `/creations/chains/tennis` retiré ; l'audit vérifie qu'aucune adresse du plan ne redirige.
- [x] **Mise en page** : page d'un club comme celle d'un joueur (nom près de la photo, aligné en bas) ; The Bespoke Journey en une
      colonne centrée de 760 px (titre, frise, les deux encadrés de même largeur).
- `tests/audit2411.spec.ts` (ordinateur, Safari, iPhone). Toute la batterie passe en local (727 tests, ordinateur, iPhone, Safari,
  25/11) ; en ligne : `audit2411`, `loupe`, `monogram` (ordinateur, Safari, iPhone) et `npm run audit:coherence` **522 pages × 1280,
  1440, 1512 Retina, iPhone, 0 problème** (25/11). Captures avant (de l'audit) : `_verif/audit-2411/` ; après : `_verif/audit-2411/apres/`.
- [ ] Yoni : la pièce de Sambi Lokonga ; une photo propre de Tanguy Nianzou si le recadrage ne lui plaît pas ; les matières, poids et
      carats de chaque pièce (la ligne « Matières précieuses » reviendra avec ses chiffres).

## Passe « photos nettes à la loupe + monogramme BRT » — état au 24/11/2026
- [x] **Palier loupe** (`scripts/loupe.mjs`) : chaque photo qui s'ouvre dans la visionneuse a, à côté de sa copie de page, une
      copie tirée de l'original du disque (côté long 3200 px au plus, jamais agrandie, WebP qualité 86, lanczos), faite par les
      scripts d'import eux-mêmes avec leurs recadrages et leurs couleurs : `import-media` (HD, stories, pièces, joueurs, croquis,
      La Maison : `<photo>.loupe.<v>.webp`), `extra-media` et `trunk-media` (`<photo>.<v>.loupe.webp`). Seuls les manquants ou
      périmés sont refaits ; une photo dont l'original est à peine plus grand que sa copie (WhatsApp 1080 × 1920) n'en a pas.
      Liste : `src/data/loupe.generated.json` (adresse de la photo → src, largeur, hauteur), chargée par la visionneuse à
      l'ouverture seulement (jamais avec les pages). **758 photos, 416 Mo** (24/11). `media-sizes` ne fait pas de petites copies
      des paliers loupe. Les originaux ne vont jamais dans Git.
- [x] **Visionneuse** (`src/components/Lightbox.tsx`, `src/lib/loupe.ts`) : la copie de page tout de suite, le palier loupe
      derrière puis en fondu de 200 ms dans le même cadre ; paliers de la photo d'avant et d'après préchargés. Zoom maximum =
      jamais plus d'un point d'écran par pixel du fichier (×3,6 sur un portable 1512 × 982 pour une photo de 3200 px de haut,
      ×5,5 sur iPhone ; une photo de téléphone se zoome peu) ; + grisé à la limite. Clic / toucher = zoom à l'endroit visé, nouveau
      clic = photo entière, molette et pincement par paliers doux, glisser pour se déplacer, curseur loupe, flèches = photo
      suivante (zoom à 1). Aide « Click to zoom » / « Cliquez pour zoomer » (6 langues, « Touchez » sur téléphone) une fois par
      visite, effacée au premier zoom. Plus de double clic.
- [x] **Netteté des pages** : `npm run audit:coherence` passe aussi en 1512 × 982 à 2 pixels par point (`SIZES` « 1512x982@2 »)
      et vérifie que chaque photo des pages vient d'un fichier au moins aussi large que la photo dessinée (contrôle
      « sharpness »), ou du plus grand fichier qu'elle a. Corrigé : une photo plus large que son cadre (cadres 4:5 de « Porté
      par », « Every Angle », films de l'Atelier) demande une copie plus large (`coverSizes` de `src/lib/responsive.ts`).
- [x] **Monogramme BRT** (`src/components/Monogram.tsx`, `public/media/brand/monogram.<v>.svg` par `npm run brand`) à la place
      du mot BERETE en fond (univers des pièces, accueil sous la photo, Cercle) : lettres BRT et diamant en traits fins à 5 %,
      grand, au centre ; sur ordinateur un reflet (dégradé masqué par le dessin, 20 %, rayon 220 px) suit la souris avec
      inertie, 3 points du diamant scintillent à son passage, relief de 10 px au plus ; sans souris le reflet passe seul en
      diagonale toutes les 9 s (CSS) ; immobile avec « réduire les animations » ; arrêté onglet caché ou hors écran. Même
      réglage `BRAND_WATERMARK` (et `?filigrane=0/1`). L'audit vérifie qu'aucun « BERETE » ne reste en fond (« watermark »).
- `tests/loupe.spec.ts`, `tests/monogram.spec.ts` (Chromium 1512 × 982 à 2 pixels par point, WebKit, iPhone). Planche avant /
  après : `/Volumes/Disque externe/_verif/loupe-hd/avant-apres.jpg` ; captures et films du monogramme : `_verif/brt-fond/`.

## Passe « retours vidéo de Yoni (24/11, 11 h 01 – 11 h 06) » — état au 24/11/2026
- [x] **Plein écran** qu'on quitte toujours (`src/lib/fullscreen.ts`, `useFullscreen`) : c'est le cadre du film (avec ses boutons)
      qui passe en plein écran, jamais la vidéo seule ; le même bouton entre et sort, Échap et le geste du système aussi ; Safari
      (`webkit…`) ; iPhone : lecteur du système (`webkitEnterFullscreen`). À la sortie : même endroit de la page, le film continue,
      le son comme avant. `FeatureFilm` et le visualiseur 3D.
- [x] **Signature Trunks** : plus de grande ouverture (photo Dragon Ball, phrase) ; un petit titre, les 9 écrins 3 par ligne, la
      1re ligne entière avec ses noms à 1280 × 800 et 1440 × 780. Sous chaque écrin : « Discover the photos » / « Découvrir les
      photos » (visionneuse sur toutes ses photos, compteur) ; ouvert : « Discover the piece → » / « Découvrir la pièce ».
      « Begin Your Creation » une seule fois, en bas de la page.
- [x] **Une seule mise en scène des écrins** (`scripts/trunk-media.mjs`) : le socle de marbre est mesuré sur closed.jpg (zone
      `BASES`, puis bords trouvés par sharp), chaque écrin recadré pour que son socle ait la largeur et la hauteur de celui du
      Butterfly (`REFERENCE`), centré ; même recadrage pour closed, open et les deux films ; bords prolongés en miroir. Valeurs
      `marble` et `frame` dans `src/data/trunks.generated.json`, `PLACES` recalculés par `trunkOf`. **Dragon Ball** : zoom
      abaissé (socle à 67 % au lieu de 73 %) pour garder la malle entière. Planche :
      `_verif/appel-24-11/apres-retours/ecrins-avant-apres.jpg`. **Okafor** : nouveaux fichiers v3 (le dossier `_anciens` n'est
      jamais lu), l'octogone sort du milieu des compartiments.
- [ ] **À repasser sur marbre dès que Yoni envoie les images** (mêmes dossiers v3, aucun code à changer) : Tulips on Tour,
      malle Dragon Ball, DFB-Pokal 2025 Display, World Cup Display → `npm run trunks -- --only=<écrin>`.
- [x] **Begin Your Creation** (/contact) tient dans un écran (1280 × 800, 1440 × 780, 1440 × 900) : titre, colonne de gauche,
      formulaire à droite et dessous deux fines lignes qui s'ouvrent (« By phone », « By email ») ; iPhone : l'un sous l'autre.
- [x] **Accueil** : la photo de l'écrin Sirius commence sous l'en-tête (noir opaque dès le haut), entière, centrée, bords en
      fondu (`HeroPhoto`, `.home-photo-*` de `src/index.css`) à toutes les tailles ; phrase et « Discover More » petits sur le
      noir. Menu : Manrope 500, ivoire franc (contraste ≥ 7:1).
- `tests/retours2411.spec.ts` (ordinateur Chromium, Safari WebKit, iPhone), captures `verification/<appareil>/retours2411-*.jpg`
  et avant / après dans `/Volumes/Disque externe/_verif/appel-24-11/apres-retours/`.
  Vérifié sur le site en ligne le 24/11 : tests ordinateur, Safari, iPhone ; `npm run audit:coherence` 534 pages, 0 problème.

## Passe « zéro incohérence » (après l'appel du 23-24/11) — état au 24/11/2026
- [x] **Deux polices** seulement : Cormorant Garamond (titres) et Manrope (textes). Les polices des univers ne sont plus chargées
      ni utilisées (`universeProps` de `src/components/Universe.tsx` prend toujours `maison` ; l'admin le dit) ; les grands signes
      des univers (力, OKA, T…) ne sont plus dessinés (`SHOW_MARKS`). Filigrane BERETE plus discret (opacité 0,018).
- [x] **Tailles et boutons** : titre de page ≤ 56 px, de section ≤ 36 px, petite étiquette 11–12 px, texte 15 px sur ordinateur
      (plus de `lg:text-[0.9375rem]` ni `0.875rem`), 16 px sur téléphone. Une seule étiquette au-dessus d'un titre (les intros de
      page n'en ont plus : `PageIntro`). Deux boutons : `btn-primary` (contour fin or rose) et `btn-secondary` (texte et petite
      flèche), `src/index.css` ; plus aucun bloc blanc plein. Un seul cadre de page : `wrap` (1280 px, mêmes marges).
- [x] **Mouvements** : fondus lents seulement (`Reveal` sans montée, plus de balayage ni de parallaxe dans l'Atelier, plus de
      flottement ni de relief des vues, plus d'étincelles des écrins, plus d'éclat sur l'or rose ; bloc « Movement » en fin de
      `src/index.css`). Les effets propres aux univers restent.
- [x] **Un seul mot par chose** (6 langues) : « Begin Your Creation » / « Commencer votre création » (une seule traduction),
      « WhatsApp », « Enter the World », « Discover Their World », « All Creations », « See More », « Enter the Atelier ». Menu :
      The Creations, The Berete Circle, The Atelier, Signature Trunks, The Bespoke Journey, The House, Press + Begin Your Creation
      (« Private Enquiries » retiré). Titres de page = nom du menu (Cercle : « Worn by Icons. » en sous-titre ; Presse ; Contact).
- [x] **Page pièce** (`src/pages/PiecePage.tsx`, `data-piece-section`) : ouverture (étiquette = la collection, le nom, sa phrase
      si l'histoire ne la dit pas déjà, Begin Your Creation + WhatsApp) → The Finished Piece (ou The Mechanism : Dragon Ball, croix
      de Tillman) → Every Angle (jamais une photo de l'ouverture : `src/data/pageMedia.ts`) → Behind the Creation → (The Art of
      Detail, sans vignettes) → (Worn as a Pendant / Its Chain) → Composition & Craftsmanship → **Created exclusively for …**
      (une section : la personne, « Discover Their World », les photos portées ; « A Berete Signature » pour BRT Flowers et la
      Safi Link ; « a private collector » une seule fois) → The Trunk → une ligne vers l'Atelier → presse → un seul bloc de fin.
      Plus de stories sur les pages pièces. Le français s'accorde : « Créé » (pendentif, bracelet), « Créée » (bague, chaîne,
      montre) ; espagnol et arabe aussi (`common.madeFor(who, type)`).
- [x] **Une pièce = une page** (`PARTS` de `src/data/pieces.ts`, anciennes adresses en 301 vers la section) : le pendentif Inter
      → « Worn as a Pendant » de la bague ; la tennis 2 rangs (dossier 03, même séance) → « Its Chain » de l'octogone d'Okafor ;
      la Cross Infinity (07) → « Its Chain » du pendentif de Loïs Openda. **Reliées** : Sirius (désormais un pendentif, « Sirius
      Nameplate », catégorie Name) ↔ BRT Flowers ; OKA ↔ Baguette Cuban (à confirmer) ; Butterfly ↔ sa chaîne ; Safi Link ↔
      maillot d'Okafor. **Infinity Link** = la
      chaîne en poire du dossier 09 (`pear-link-chain`, sa face ramenée au noir : `npm run extra-media -- --only=pear-link-chain`) ;
      la chaîne de Thuram (retirée par Yoni le 19/11) repart en non publiée. Catégorie Tennis retirée (sa chaîne est dans
      l'octogone). La photo IA retirée de BRT Flowers.
- [x] **Noms** : The Hand, Tulips on Tour Medallion, D&E Pendant, N14 Medallion, Red Crown / Red Flowers Jesus Piece, The Safi
      Link, Rose Cuban Chain 14 mm / 20 mm, Sirius Nameplate, Infinity Link ; **Losene Keita** partout (adresse `keita-losene`
      gardée). « gold tone » → « gold » dans les 6 langues. Français : « Genkidama » partout, « le Genki Dama » dans le texte de Yoni.
- [x] **Accueil en magazine** (`Story` de `src/pages/Home.tsx`) : la photo de l'écrin, puis une section = un sujet centré (la
      maison, The Mechanism, la bague Inter, la bague VfB, The Creations, Presse, la fin). **The Bespoke Journey** : six étapes
      partout, chaque image mène à l'Atelier / aux Créations / aux Écrins, un seul paiement (acompte de design → 50 % à la
      validation → solde avant la remise), « environ dix semaines ». Contact : Pendants, Chains, Rings, Watches.
- [x] **Contrôle automatique** : `npm run audit:coherence` (`scripts/audit-coherence.ts` ; `BASE_URL`, `SIZES`, `LANGS`, `ONLY`)
      sur toutes les pages du plan du site, 6 langues, 1280 × 800, 1440 × 900, iPhone (WebKit) : polices, tailles, doublons de
      photos et de phrases, boutons, photos sans description, « gold tone », anglais oublié, noms coupés, débordements, ordre des
      sections. Rapport : `verification/coherence/rapport.md`. `tests/coherence2411.spec.ts`. **Passé sur le site en ligne le
      24/11 : 534 pages × 1280, 1440, iPhone, 0 problème.** Toute la batterie passe en local (ordinateur, iPhone, Safari) ; en
      ligne : `coherence2411` et `yoni2411` (ordinateur, iPhone, Safari). Captures avant : `verification/tailles/apres/` (le site
      avant ce passage) ; après : `verification/tailles/coherence/` (1280 × 800, 1440 × 900, 1920 × 1080, iPhone).
      Une story s'ouvre depuis le profil : `/players/<personne>?story=<story>&piece=<pièce>` (au moment qui montre la pièce).
- [ ] Yoni : valider les noms, les fusions, les photos IA encore en ligne (liste dans le rapport du 24/11), la Two-Tone (31 :
      2 photos, une floue, gardée hors ligne), les chaînes probables d'autres pièces (Baguette Cuban = chaîne de l'OKA, reliée ; White
      Iced Cuban = chaîne de Dragon Ball ? 14 et 20 mm = un modèle en deux largeurs ?).

## Passe « appel du 23-24/11 : le luxe ne crie pas » — état au 24/11/2026
- [x] **Une seule échelle de tailles** (`src/index.css`) : sur ordinateur tout le site est dessiné à 15 px (`html` 93,75 % dès
      1 024 px ; le téléphone garde 16 px) ; titres `t-hero` (titre de page), `t-title` (section), `t-lead` (citation), `t-sub`
      (petit titre), `eyebrow` plus petit ; plus aucun `text-[clamp(...)]` isolé ; boutons plus petits et plus fins (`font-medium`
      au lieu de `font-semibold`). Plus aucune animation de mots ou de lettres (`SplitHeading` immobile). Captures avant / après
      de chaque page : `verification/tailles/avant/` (site en ligne avant le passage) et `verification/tailles/apres/`
      (1280 × 800, 1440 × 900, 1470 × 956, 1512 × 982, 1920 × 1080, iPhone 393 × 852 ; `tests/tailles.spec.ts`, `SHOTS=avant|apres`).
- [x] **En-tête** : le nom exactement au centre de la page (positionné au milieu, plus entre le logo et les boutons), plus petit ;
      le logo en image vectorielle nette (`logo-sharp.<v>.svg`, traits un peu épaissis : `npm run brand`) ; menu, menu déroulant,
      langue, WhatsApp et « Begin your creation » plus petits et plus fins. **Pied de page** : logo plus petit, net, centré, la
      phrase « Made by us. Inspired by you. » dessous.
- [x] **Accueil** : la photo de l'écrin Sirius en plein écran (`00 Contexte Yoni/Accueil (photo ecrin)/`, version verticale sur
      téléphone, `npm run page-media` → `public/media/pages/`), la phrase dans le noir (une bande noire sous la photo sur un écran
      large, le sol sombre sur téléphone), « Discover More ». Le film croquis → écrin n'est plus sur l'accueil (`SketchToJewel`
      gardé). Dragon Ball : sa photo et un rond où seule la sphère tourne (boucle 1,5 s du dossier 13, muette, lancée à l'écran),
      le titre, une phrase, « Enter the World » ; le film héros reste en haut de sa page. La Safi Link en tête de la sélection.
- [x] **Loupe** : plus aucune au survol (`Loupe.tsx` supprimé) ; seulement sur une photo ouverte en grand (`Lightbox.tsx` : molette
      à l'endroit du curseur, + / −, pincement ; jamais sur un film). Un clic sur la pièce d'ouverture l'ouvre en grand.
- [x] **Pages pièces, une seule structure** (`src/pages/PiecePage.tsx`) : 1. la pièce dans son univers, entière dans le premier écran
      (1280 × 800), plus petite ; 2. le film de la pièce finie (`FeatureFilm` : muet, en boucle, lancé à l'écran, toujours entier ;
      le film fait pour la page s'il existe — Dragon Ball, croix de Tillman —, sinon son film de la pièce finie ; « Watch the film »
      y descend) ; 3. Every Angle : 4 photos (les plus fortes d'abord : sur fond noir), puis « See more » ; 4. l'histoire ; 5.
      Composition & Craftsmanship (petit, une ligne par info, seulement les lignes remplies ; l'admin prépare les lignes « Gold,
      Gold weight, Diamonds, Total diamond weight, Coloured stones, Hours of work », traduites par `piece.composition`) ; 6. Créée
      pour, Porté par, l'écrin, « Enter the Atelier », presse, autres créations, commande. **Plus de making-of ni de fenêtre de
      cinéma sur les pages pièces** : « Enter the Atelier » mène à `/atelier?piece=<slug>`, où le making-of s'ouvre tout de suite et
      où attendent les étapes de la pièce (`src/components/MakingSteps.tsx`).
- [x] **Aucune 3D présentée comme pièce finie** (44 films regardés image par image) : le film de la bague Inter (25/v01) est
      entièrement en 3D et celui de Dragon Ball (13/v01) s'ouvre sur 4,5 s de modélisation : `atelier: { reveal: null }` pour les
      deux (plus de « Final Reveal » non plus dans l'Atelier). Les autres sont de vraies images.
- [x] **Créations** : 4 par ligne sur ordinateur (2 sur iPhone). **Catégories** (`SUBCATEGORIES` de `src/data/collections.ts`, menu,
      pied de page, `/creations/<collection>/<catégorie>`) ; sur la page d'une collection, les catégories d'abord, puis les pièces.
      Pendentifs : Celebration (Kenan, maillot d'Okafor, Dragon Ball, panthère), Cross (croix Tillman, Baguette Cross, Jesus Cross),
      Name (OKA, octogone d'Okafor, AS, JL, TM, Loïs Openda, D&E, FAM), Letter (T-Serpent, Thorned T, L, N14), Jesus Pieces (4) ; dans
      « Tous » seulement : pendentif Inter, trèfle d'Eljero Elia, Butterfly, The Hand, Tulips. Chaînes : Signature (Safi Link, BRT
      Flowers, Sirius), Cuban (14 mm, 20 mm, Baguette, White), Tennis, Infinity (Infinity Link, Cross Infinity). **À faire valider par
      Yoni.** La Safi Link d'abord parmi les chaînes (`FIRST_IN_COLLECTION`).
- [x] **Chaînes** : **BRT Flowers** = une fiche (`brt-flower-chain`, deux largeurs 12 et 16 mm, chiffres de Yoni) qui reprend la chaîne
      torsadée de Kevin Schade (adresse redirigée) et la chaîne seule de Sirius (37/p29 en couverture) ; **Safi Link** : toutes ses
      photos au même noir (niveaux, `npm run extra-media`), couverture de face ; **Sirius** : sans le dos ni les photos de la chaîne
      seule ou de l'écrin, sa plaque redressée de 1,1° (photo et détourage) ; couvertures des chaînes = la chaîne entière de face
      (14 mm p02, Baguette p05). Remises en ligne : **chaîne tennis 2 rangs** (or rose puis or blanc), **White Iced Cuban**,
      **Infinity Link** (`infinity-link-chain`, sans le nom de Marcus Thuram ; photos de téléphone, détourage impossible).
      Détourages refaits et contrôlés : `verification/cutouts/cutouts-2411-grey.jpg` et `-light.jpg`.
- [x] **The Bespoke Journey** : compacte (le haut tient dans un écran 1440 × 900), plus de film au défilement (fichiers gardés), une
      frise des 6 étapes sur une fine ligne (image, numéro, titre, une ligne, paiement) : consultation (`01-consultation-privee.jpg`),
      croquis de Yoni, rendu 3D, atelier, shooting (`05-shooting-editorial.jpg`), écrin ; étape 04 « Live progress photos and videos
      on WhatsApp » ; avec le serveur seulement, l'espace client aux étapes 02 et 04.
- [x] **Espace client VIP** (serveur seulement ; Vercel inchangé) : l'admin règle l'étape (les 6 du Bespoke Journey), la date de fin
      estimée (historique des changements) et publie des nouvelles (photos, vidéos depuis le téléphone, note, date) ; `/vip` montre la
      3D, la frise avec l'étape en cours, les nouvelles (photo en grand avec loupe, vidéo sur place) et la date (« modifiée »).
      Migration `20261124100000_vip_tracking`, fichiers dans `storage/vip/` (jamais dans Git), `tests/vip.spec.ts`.
- [x] **La Maison** : textes plus petits ; plus aucune image de bijou ; un chapitre sans photo de Yoni n'affiche rien ; chapitre 4 =
      Anvers à la loupe en noir et blanc, chapitre 11 = son ancien bureau en Belgique (`npm run import-media -- --only=house`) ;
      chapitres 6 et 7 retirés (presque pareils que le 5) ; 9 et 10 gardés.
- [x] **Atelier** : plus petit ; la seule page avec la fenêtre de cinéma. **Cercle** : « Worn by Icons » sur une petite ligne, 4 par
      ligne, profils plus petits. **Inter** : les photos de Yoni avec les joueurs et les bagues dans « Porté par » (stories 21/03, 04 ;
      originaux 25/p38, p36 des stories 21/01, 06) ; pendentif Inter porté (story 06/17).
- [x] **Univers Inter et VfB v2** (`inter-victoire-v2`, `vfb-victoire-v2`) : larges, l'équipe de chaque côté, bague plus petite ;
      **un réglage chacun pour revenir aux anciens** : `INTER_VICTORY` et `VFB_VICTORY` de `src/data/themes.ts`.
- `tests/yoni2411.spec.ts` (ordinateur, iPhone, Safari ; anglais et français), vérifié sur le site en ligne le 24/11 (33 réussis),
  captures `verification/<appareil>/yoni2411-*.jpg` ; captures « après » du site en ligne : `verification/tailles/apres/`.
- [ ] Yoni : valider le classement des pendentifs et des chaînes ; « le R » des pendentifs lettre : aucune pièce R sur le site ;
      la chaîne « en or rose et en blanc dont la version seule manque » : candidates dans le rapport (Infinity Link remise en ligne,
      Cross Infinity blanche du collier de Tillman, tennis 2 rangs, cubaine glacée) ; photos studio sur fond noir de l'Infinity Link ;
      les fichiers de « Yoni 24-11 (a telecharger depuis WhatsApp) » (3 vidéos atelier, remise à Keita, photos tennis, grand-père,
      premier bijou, malles sur la table, sertissages) : **aucun n'était là le 24/11** ; les poids d'or et carats pièce par pièce.

## Passe « tout ce qui reste des 3 appels (22-23/11) » — état au 23/11/2026
- [x] **La loupe** (`src/components/Loupe.tsx`, remplace PieceLens) : photos seulement, jamais de vidéo ; elle grossit le fichier le
      plus grand de la photo à l'endroit du curseur, jamais au-delà de ses pixels ; molette (à son plus près ou son plus loin, la page
      défile : elle ne bloque jamais la page) et + / − au coin de la photo. Ouverture des pièces, « Sous tous les angles », « Porté
      par », cartes des Créations (+ / − ne suivent pas le lien), photos des écrins (page Écrins et section écrin). Une photo est
      marquée `data-loupe="<fichier>"`. iPhone : pas de loupe ; un toucher ouvre la photo en plein écran (pincement).
- [x] **Plus de sphère qui tourne au survol** (vidéo `dragon-ball-spin` supprimée, `ShowcaseSpin` retiré). La sphère tourne dans le
      **film héros** (`dragon-ball-hero`) : grande section juste après l'ouverture de l'accueil et de la page Dragon Ball
      (`src/components/FeatureFilm.tsx` : muette en boucle à l'écran, son, plein écran ; texte tiré de son histoire). Source :
      `DRAGON_BALL_HERO_SOURCE` de `scripts/mechanism-media.mjs` (720 × 1280, 25 s, image copiée sans réencodage pour l'ordinateur,
      copie légère pour le téléphone) : **la seule ligne à changer quand arrive l'original 1080p ProRes**, puis
      `npm run mechanisms -- --only=dragon-ball-hero`. Le making-of reste dans sa section et dans l'Atelier.
- [x] **Nouveau texte Dragon Ball** (Yoni, mot pour mot, retours à la ligne gardés : `whitespace-pre-line` des paragraphes) ; fiche
      « Settings » : Classic, bezel, channel, reverse ; 5 langues (FR : « le Genki Dama (le Genkidama) », « sertissage inversé »).
- [x] **La croix de Malik Tillman qui tourne** (`tillman-cross-spin`, story Collectors 14 entière, `TILLMAN_CROSS_SOURCE`) : section
      « Le mécanisme » juste après l'ouverture de sa page, et 3e mécanisme de l'Atelier (« La croix qui tourne »).
- [x] **Univers** : `ciel` (L de Deniz Undav : nuages, rayons dorés, effet `feathers`), Inter (`inter-victoire`, variante
      `inter-victoire-echarpes` : **un seul réglage `INTER_VICTORY` de `src/data/themes.ts`**), VfB (`vfb-victoire`), confettis légers
      bleus-noirs-or (Inter) et or-rouges (VfB) derrière la bague (`fx.ts`), collier T de Thuram `gothique` (**un seul réglage
      `RUBY_T_UNIVERSE` de `src/data/pieces.ts`**, "noir" pour revenir au noir complet). Anciens fichiers jamais utilisés.
- [x] **Photos studio en premier** (`withStudio` de `src/data/pieces.ts`) : chaîne torsadée de Kevin Schade, montres de Radja, Tajon
      et Thuram, médaillon FAM, L de Deniz Undav ; les photos portées restent dans « Porté par ».
- [x] **Ordre des galeries** revu sur les 44 pièces (planches regardées une par une) : `firsts()` pour VfB, Inter (p08 de Yoni en
      tête), maillot d'Okafor (p20), L, The Hand, Tulips, Sirius, Jesus Piece Red Flowers, Cross Infinity ; film amateur de la
      panthère en fin de galerie (`AMATEUR_FILMS`).
- [x] **Détourages contrôlés un par un** (planches `verification/cutouts/cutouts-grey-0N.jpg` sur gris #76808c et `cutouts-light-0N.jpg`
      sur fond clair) : 88 vues regardées, 44 refusées, 26 refaites, 18 retirées, 70 publiées. Refusé : fond noir collé, partie
      manquante, partie délavée ou à moitié transparente, trous dans le pavé, contour dentelé ou halo. Une vue impossible à rendre
      propre est **retirée de la liste** de `scripts/cutouts.mjs` (jamais publiée). Nouvelles options : source `png:` (un PNG déjà
      détouré, pris tel quel : le L de Deniz Undav), `near`, `clear`, `holes`, `largest`, `fadeAt`. Sans détourage propre (ouverture
      sur leur photo) : bague Oval Eternity, médaillon trèfle d'Eljero Elia. Retirées aussi : L p10/p08/p02, croix Tillman p03/p06,
      OKA p05, AS p03, Samuel Ballet s06.
- [ ] Yoni : les rendus IA des montres montrent CARTIER (Tajon, Thuram) et ROLEX (Radja) sur le cadran : d'accord pour les publier ?
- [x] **Marcus Thuram avec Kanye West** (story Thuram SS23 06 recadrée, `players/marcus-thuram`), sur son profil seulement ; textes
      des photos nommées : `players.photoNamed` des textes du site.
- `tests/yoni2311d.spec.ts` (ordinateur et iPhone, anglais et français), captures `verification/<appareil>/yoni2311d-*.jpg`.
- [ ] Yoni : l'original 1080p du film Dragon Ball ; la croix de Tillman en HD ; choisir Inter « trophée » ou « écharpes » ; collier T
      gothique ou tout noir.

## Passe « écrins v3 » (validés par Yoni, 23/11/2026) — état au 23/11/2026
- [x] **9 écrins dans la même mise en scène** (socle en marbre noir, lumière dorée du dessus, caméra fixe, 6 s, la vraie pièce
      dedans) : `00 Contexte Yoni/Ecrins IA (ouverture) v3/<dossier>/` (closed.jpg et open.jpg en 4096, ouverture.mp4 et
      fermeture.mp4 en 1440, 24 im/s). `scripts/trunk-media.mjs` : chaque écrin a sa mise en scène (`set` : v3 pour dragon-ball,
      the-hand-cube, sirius, tulips-on-tour, dfb-pokal-2025-display, world-cup-display, brt-coral-case (dossier `malle-brt-corail`),
      okafor-trunk, butterfly-trunk ; v2 pour les 4 autres), `npm run trunks -- --only=…`. Nouvelles versions dans tous les noms.
- [x] **La page des écrins ne montre que la mise en scène v3** (`TRUNK_SET` et `onTrunksPage` de `src/data/trunks.ts`) :
      signature-trunk, photo-case, trophy-trunk, campione-d-italia-case restent publiés, avec leurs fichiers v2 (rien supprimé),
      visibles sur la page de leur pièce, et reviendront sur la page dès que leur dossier v3 sera passé en `set: "v3"`.
- [x] **Hero de la page des écrins** : l'image fermée v3 de la malle Dragon Ball (c'était déjà le même fichier ; le script lit
      maintenant le dossier v3).
- [x] **Lumière et pièce recalées** sur chaque image ouverte (`PLACES`) : la lumière part de la pièce posée dans l'écrin, la
      pièce sort de là et flotte devant le couvercle ouvert, au-dessus de « Refermer », loin de « Revoir l'ouverture » (iPhone
      compris) ; Dragon Ball : devant son crochet (un seul pendentif visible) ; les deux vitrines : la bague monte un peu.
- [x] **Raccords** : images fixes et films ont le même cadre et la même lumière (écart moyen 2 à 3,7 / 255 entre l'image et la
      première ou la dernière image de son film) ; aucun saut d'une image à la suivante dans les 18 films (le plus fort : les
      portes de la malle Dragon Ball qui pivotent) ; la fermeture est l'ouverture à l'envers. Test image par image dans
      `tests/trunks.spec.ts`.
- [ ] Yoni : les fichiers v3 de l'écrin Campione (photo fermée), de l'écrin Signature, de la Photo Case et de la malle au
      trophée (pièce à mettre dedans) ; la pièce de la BRT Coral Case.

## Passe « retours de Yoni du 23/11 au soir » (WhatsApp 16 h 25 – 17 h 22, fin de l'appel du 22/11) — état au 23/11/2026
- [ ] **Making-of Dragon Ball (« la vidéo héros »)** : introuvable sur le Mac le 23/11 au soir (disque externe, Bureau, iCloud
      Drive, Téléchargements, Vidéos ; la photothèque Photos est fermée à Claude) : **chemin demandé à Malik**. Dès qu'on l'a :
      grande section sur l'accueil juste après le hero (muette en boucle à l'écran, boutons son et plein écran, lien vers la
      pièce, texte tiré de son histoire), en haut de la pièce Dragon Ball (pas en film d'entrée), en tête des making-of de
      l'Atelier ; et, si elle a le plan HD de la sphère qui tourne, `DRAGON_BALL_SPIN_SOURCE` (`scripts/mechanism-media.mjs`).
- [x] **Dragon Ball** : la vue avec sa chaîne (p19) en très grand sur ordinateur (`showcase.size: "xl"`, admin « Pièce en très
      grand ») : +20 %, la chaîne sort en fondu par le haut sous le menu (`.sv-xl`), le bijou entier au-dessus du bas de l'écran ;
      iPhone inchangé (déjà plein cadre). Le dos (p06) n'est plus dans les 3 premières photos depuis le 23/11 (2) : vérifié.
- [x] **Butterfly** : le sertissage des ailes (WA 16.32.56, « Sertissage papillon ») = étape « sertissage » du pendentif (vidéo
      copiée telle quelle, sans réencodage, sans son ; l'ancienne image de la story en 2e image). Malle ouverte (WA 16.36.49…50) :
      5 vraies photos, la malle ouverte de face en premier, dans la galerie de l'écrin (/boxes) et dans la section écrin de la
      pièce. Vidéo d'ouverture de l'écrin non touchée.
- [x] **Écrins `keita-trunk`** (relié à la panthère, `boxSlug`) et **`tillman-trunk`** (relié au profil de Malik Tillman par
      `BOX_PEOPLE` de `src/data/pieces.ts`, à aucune pièce) : photos de Yoni entières. **La page des écrins ne montre que les
      écrins qui s'ouvrent avec leur film** (`onTrunksPage` = `trunkOf`) : ces deux-là y arriveront seuls avec leurs vidéos
      (`npm run trunks`). Textes en 6 langues.
- [x] **Section « Présentation sur mesure »** (`src/components/BoxSection.tsx`) : sur chaque pièce qui a un écrin (remplace la
      petite carte de la fiche technique) et sur chaque profil (« Son écrin » : les écrins de ses pièces + `BOX_PEOPLE`) : nom,
      texte, toutes les photos entières (plein écran au clic), « L'ouvrir dans les Écrins Signature » quand l'écrin y est.
- [x] **Keita** (WA 16.50.18, à la boutique avec sa malle) : dans ses photos (`extra-media` « players/keita-losene », ajoutées par
      `photosOf`) et dans « Porté par » de la panthère.
- [x] **Le nom BERETE en filigrane** : **un seul réglage, `BRAND_WATERMARK` de `src/lib/site.ts`** (true / false). Accueil et
      Cercle (`src/components/BrandMark.tsx`, fixe en bas de l'écran, sous tout le contenu : le cadre des pages est isolé), pièces
      (le `.u-brand` de leur univers). Pour comparer sur le site sans toucher au réglage : `?filigrane=0` ou `?filigrane=1` (gardé
      pour la visite). Les sections de l'accueil n'ont plus leur propre fond noir (même noir que la page) pour qu'il se voie.
- [ ] **WhatsApp et presse** : le prompt avait encore « [NUMÉRO] », « [LIEN BILD] », « [LIEN SPORT.DE] » : rien changé
      (`WHATSAPP_NUMBER` de `src/lib/site.ts`, `PRESS` de `src/data/press.ts`).
- `npm run extra-media` sait aussi préparer une vidéo (`"video"` : copie H.264 sans son, image d'attente).
- `tests/yoni2311c.spec.ts` (ordinateur et iPhone, anglais et français), captures `verification/<appareil>/yoni2311c-*.jpg`
  (filigrane avec / sans : `yoni2311c-filigrane-avec-*` et `-sans-*`).

## Passe « retours de Yoni du 23/11 (2) » (WhatsApp : vocal, 5 vidéos, 13 captures, 29 photos, 1 fichier 3D) + audit — état au 23/11/2026
- [x] **Cercle** : un clic sur un joueur ou un club ouvre toujours `/players/<slug>` (`personHref`), partout (mur, clubs, « Créée pour »).
- [x] **Profils sur un seul modèle** (`PlayerPage`, `src/pages/Players.tsx`) : grand portrait (initiales en grand sinon), nom, club,
      numéro, présentation et Instagram seulement s'ils existent (plus de phrase générique), toutes ses pièces, ses photos et ses
      stories (bouton). Ajoutés : portrait d'Angelo Stiller (`Photos joueurs en maillot/Angelo Stiller - 01.jpg`), numéro 16 de
      Karazor (gravé sur sa bague), 9 de Thuram (texte du T-Serpent). Pendentif panthère relié à `keita-losene` (rien renommé).
- [x] **En-tête** : le logo d'origine (losange BRT, BERETE JEWELLERS dessous) et, en plus, le nom en grand au centre de la barre,
      toujours visible (`[data-wordmark]`).
- [x] **Accueil** : d'abord le film croquis → bijou de The Bespoke Journey (piloté par le défilement), puis la photo du Butterfly
      sur sa chaîne sur le buste noir (p54) ; le gros plan de l'aile (p75) est prêt (`HERO_PHOTO` de `src/pages/Home.tsx`).
- [x] **Photos principales demandées** : Butterfly sur sa chaîne (vitrine, 1re photo, couverture), collier T entier (p01, en grand),
      Sirius plaque seule (p28), maillot d'Okafor avec sa chaîne (p20), Inter de face (p08), VfB (p13), T-Serpent p08 en couverture.
- [x] **Dragon Ball** : loupe qui suit la souris (`src/components/PieceLens.tsx`, détail tiré du fichier, jamais agrandi au-delà de
      ses pixels ; sur toutes les pièces, ordinateur) ; au survol la pièce tourne (film `dragon-ball-spin`, story 03/12 en
      720 × 1120 d'origine, aller-retour sans saut), elle s'arrête quand on sort ; au toucher sur iPhone. **Vidéo pro HD attendue** :
      changer `DRAGON_BALL_SPIN_SOURCE` dans `scripts/mechanism-media.mjs`, puis `npm run mechanisms -- --only=dragon-ball-spin`.
- [x] **Pendentif Inter** (`campione-d-italia-pendant`) : 2 photos WhatsApp (fond noir + porté), détourage, joueurs et univers de la
      bague. Son fichier 3D ZP0975-BJ001.3dm n'est **pas publié** : 59 volumes de métal sans maillage de rendu (+ 2 images de
      référence). L'admin le garde en brouillon « incomplet » avec l'avertissement ; formats acceptés : .3dm, .glb, .gltf, .obj, .stl.
- [x] **JL** : les 7 vraies photos pro sur fond noir (vue de face en hero, détourage refait), l'image IA retirée.
- [x] **Jesus Pieces** : texte de Yoni (« From the streets of New York to Biggie… »), 6 langues.
- [x] **Presse** : la carte entière ouvre l'article (nouvel onglet), « Découvrir l'univers de la création » dessous. BILD et
      sport.de réservés en tête, **cachés tant que leurs liens manquent** (jamais reçus).
- [x] **Contact** : étape « Imaginez votre création » (`src/components/Imagine.tsx`, `server/imagine.ts`) : OpenAI Images
      (`gpt-image-1`), clé `OPENAI_API_KEY` sur le serveur seulement (docker-compose, `.env.example`), 5 images / 10 min par
      visiteur, 200 / jour en tout ; « Contacter la maison pour finaliser » remplit le formulaire (idée + image jointe). Cachée sur
      Vercel et sans clé.
- [x] **Écrins** : l'écrin Dragon Ball en grand en haut (`Ecrins v3/dragonball-closed.jpg`), la sélection apparaît au défilement ;
      6 vraies photos de l'écrin Campione dans sa galerie. Vidéos des écrins non touchées.
- [x] **La Maison** : 9 photos de Yoni dans les chapitres 4 à 12 (loupe, plateau de diamants, Inter et l'écrin Campione, la tête dans
      les mains avec 4 bagues) ; chapitres 1 à 3 : croquis et atelier. 09.34.58 jamais publiée.
- [x] **Pièces sur un modèle** : « Sous tous les angles » = la pièce seule ; les photos portées, en main, essayées vont dans
      **« Porté par »** (même bloc partout, avec la remise ; `isWorn`/`wornSet` de `src/data/angles.ts`). Montres de Tajon et Thuram
      détourées ; montre de Radja et chaîne torsadée : pas de détourage propre possible (photos en main), elles gardent leur photo.
- [x] Construction locale sans recopier les photos (Mac plein) : `BERETE_LINK_PUBLIC=1 SITE_URL=http://localhost:3001 npm run build`
      puis `node scripts/link-public.mjs`.
- `tests/yoni2311b.spec.ts` (ordinateur et iPhone, anglais et français), captures `verification/<appareil>/yoni2311b-*.jpg`.
- [ ] Yoni / Malik : liens BILD et sport.de ; clé OpenAI pour le VPS ; vidéo pro HD de la sphère ; photos studio de la chaîne
      torsadée et des 3 montres ; le bon nom du combattant (Lasana Keita ou Keita Losene) ; présentations, clubs, numéros et
      Instagram des joueurs ; .3dm du pendentif Inter réenregistré avec ses maillages (ou STL/OBJ/GLB).

## Passe « retours de Yoni des appels du 22-23/11 » (accueil calme, menu, capsules, presse…) — état au 23/11/2026
- [x] **Accueil refait** (`src/pages/Home.tsx`) : plus de bulles de stories (supprimées partout, aussi sur les pages des joueurs ;
      `StoriesBar` supprimé), plus de film de fond ni de défilé de pièces, aucun univers de capsule. Noir profond, lumière douce
      or rose : la Butterfly Pendant détourée seule en grand, l'accroche « We don't begin with what has been done. We begin
      with what could be. », une phrase (maison de haute joaillerie sur mesure à Dubaï), « Imaginez votre création » / « Explorer
      les créations ». Puis : 1. Dragon Ball, la sphère qui tourne (film 13/v02 joué au clic seulement, jamais tout seul) et sa
      capsule ; 2. les bagues Inter et VfB ; 3. une sélection équilibrée (The Hand, Butterfly Chain, Oval Eternity, Tulips on Tour,
      Sirius, bague Bosnie) ; 4. le bandeau presse. L'animation « le dessus se soulève » est passée dans l'Atelier.
- [x] **Menu** (`src/components/Navbar.tsx`) : le menu complet sur tous les ordinateurs (dès 1 024 px, et dès 900 px avec une
      souris ou un trackpad : variante `desk` de `src/index.css`), sur sa propre ligne sous le nom ; vérifié dans les 6 langues, de
      900 à 1 440 px, Chrome et Safari. Créations : Toutes, Pendentifs (Jesus Pieces), Chaînes, Bagues, Montres. Lien **Presse**.
      **« BERETE JEWELLERS »** à côté du logo dans les lettres mêmes du logo (`npm run brand` : `scripts/brand-media.mjs` découpe le nom
      du logo, `public/media/brand/wordmark.<v>.svg` et `berete.<v>.svg`). Filigrane **BERETE** très discret au fond de chaque
      capsule, derrière le décor (`.u-brand`, jamais sur un bijou).
- [x] **Créations** : grille 3 par 3 (2 sur tablette, 1 sur téléphone), plus de carrousel (`src/components/PieceGrid.tsx`).
- [x] **Capsules** : plus de film à l'entrée ; le film de la pièce finie dans sa section « La pièce achevée » (plein écran avec le
      son au clic). Lumière sombre derrière le bijou (`.piece-calm`) : l'univers ne domine jamais. **Loupe** (`src/components/Lightbox.tsx`)
      dans les galeries des capsules et des écrins : + et −, double clic, glisser à la souris, pincer à deux doigts, molette ou
      pincement du trackpad (Safari aussi). **Sous tous les angles** : une galerie (3 / 2 par rangée), plus aucun texte qui décrit ce
      qu'on voit ; 42 légendes courtes gardées sur 457 photos (titres de `src/data/angles.json`, `text` vidés ; l'admin le dit).
- [x] **Univers** : bianconero assombri (images de Yoni) ; Noah Okafor : `okafor-jersey` (projecteurs Nigeria/Suisse) pour le
      maillot, `okafor-oka` (camouflage or rose) pour l'OKA, l'octogone garde le tunnel ; univers `noir` (tout noir, sans décor) pour le
      collier T de Thuram (le T et sa goutte en grand, vue p02) et la bague Bosnie. Les fonds refaits portent leur version
      (`<id>-1600.<v>.webp`, `version` dans `universes.generated.json`). Kenan : pièce en grand (`size: "large"`).
- [x] **Dragon Ball** : la vue avec sa chaîne seule et en grand à l'ouverture (plus de dos dans la vitrine, dos en fin de galerie) ;
      sur téléphone la sphère d'énergie plus haute et la lumière qui monte vers elle comme sur ordinateur (60 particules).
- [x] **Détourages** refaits et vérifiés un par un (78 vues, 32 pièces, adresses versionnées `<id>-<w>.<v>.webp`) : bagues entières
      (Inter p08, VfB p13/p12/p18, Oval Eternity enfin détourée), pendentif L de Deniz Undav, bague Bosnie, vues studio de JL, TM et
      T à épines. Non propres (jamais montrées) : AS p03, croix Tillman p03 et p06.
- [x] **Photos studio** (`npm run extra-media`, `scripts/extra-media.mjs`, `public/media/extra/<pièce>/<nom>.<v>.webp`) : couverture et
      1re photo de JL, TM et T à épines, les anciennes après.
- [x] **Textes** : Okafor maillot (Oka4, la couronne des 4 frères et sœurs, Nigeria et Suisse, la célébration, la chaîne qui devient
      la Safi Link : lien dans les deux sens, `WORN_TOGETHER`), OKA, T-Serpent (T9), Tulips on Tour, Inter et VfB en 4 parties
      (inspiration, design, technique, détails) ; aucune pierre nommée ; phrases répétées d'une pièce à l'autre réécrites. 5 langues.
- [x] **Bague Bosnie** (`bosnia-and-herzegovina-world-cup-2026-ring`, `BOSNIA`) : 17 photos dans l'ordre de Yoni, cadrées sur la bague,
      texte de ce qu'on voit (aucun nom de joueur), tout noir ; l'écrin World Cup Display mène à elle.
- [x] **Écrins** : « x photos » ouvre la galerie sous la boîte, qui reste ouverte ; loupe ; « Enter the World » discret après la
      galerie quand la page de la pièce existe. Vidéos d'ouverture non touchées (elles vont être refaites).
- [x] **Atelier** : section Philosophie (« No vision too bold, no detail without purpose. ») et « Engineering the Extraordinary »
      (`src/components/Mechanisms.tsx` : la sphère Dragon Ball qui tourne, film 13/v02 `npm run mechanisms` ; le dessus des bagues
      qui se soulève). La croix TM qui tourne et la bague qui s'ouvre viendront avec leurs films (rien d'affiché sans média).
- [x] **The Bespoke Journey** : en tête, 4 étapes avec de vraies images (croquis, planche du design validée tirée du film 13/v01,
      atelier, écrin ouvert), une ligne chacune ; « Comment commander ? » et « Combien de temps ? » (chaque pièce son délai, environ
      dix semaines en moyenne, chiffre de Yoni).
- [x] **La Maison** : une image par chapitre (`houseChapterPhoto` de `src/data/house.ts` : croquis, atelier, diamants, pièces, écrin,
      portrait à la fin), remplacée par la photo de Yoni dès qu'il l'envoie (admin ou dossier). Texte inchangé.
- [x] **Presse** (`/press`, `src/pages/Press.tsx`, `src/data/press.ts`) : Goal.com Deutschland, Stuttgarter Nachrichten, Daily Mail
      (liens ouverts le 23/11 ; Daily Mail du 29/05/2024) ; **BILD garde la 1re place, invisible tant que son lien manque** (le mettre
      dans `PRESS`). Articles VfB dans la capsule VfB, Daily Mail dans celle de l'Inter ; bandeau sur l'accueil.
- `tests/yoni2311.spec.ts` (ordinateur 1440, iPhone, **Safari 1280**), vérifié sur le site en ligne le 23/11 (24 réussis), captures
  `verification/<appareil>/yoni2311-*.jpg`. Les anciens tests adaptés (film d'entrée, textes des galeries, carrousel, bulles) ;
  toute la batterie passe en local sur ordinateur et iPhone. Le Mac n'a presque plus de place (moins de 1 Go libre le 23/11).
- [ ] Yoni : le lien de l'article BILD ; « Créée pour » de la bague Bosnie (aujourd'hui « un collectionneur privé ») ; relire les
      nouveaux textes et leurs traductions ; le titre « Ruby T Necklace » nomme une pierre (à renommer ?) ; films de la croix TM qui
      tourne et de la bague qui s'ouvre ; ses photos personnelles pour les chapitres de La Maison.

## Passe « écrins qui s'ouvrent et se referment » (Yoni, 22/11/2026, 4) — état au 22/11/2026
- [x] **Les 13 écrins s'ouvrent ET se referment avec leurs vidéos** (`00 Contexte Yoni/Ecrins IA (ouverture) v2/<dossier>/` :
      closed.jpg, open.jpg, ouverture.mp4, fermeture.mp4 ; carrés 1440, 6 s, sans son). Nouvelles vidéos pour Dragon Ball,
      The Hand Cube, DFB-Pokal 2025 Display, World Cup Display, Photo Case ; nouvelles images studio + vidéos pour Campione,
      Butterfly et Okafor (remplacent les images des stories et des films de livraison). Dossiers `malle-brt-corail` →
      `brt-coral-case`, `malle-photo-coupe-rouge` → `trophy-trunk`. **Plus aucun écrin ne s'ouvre en fondu de photos** (code
      et styles retirés). Raccords mesurés : première et dernière image de chaque vidéo = images fermée et ouverte (écart
      moyen ≤ 3,4/255).
- [x] **Comportement** (`src/components/TrunkReveal.tsx`) : fermé + « Ouvrir » ; la vidéo d'ouverture, puis la pièce détourée
      monte, « Créer votre écrin » et « Découvrir la pièce » (ou le premier seul). « Refermer » (6 langues, à la place
      d'« Ouvrir ») : les boutons s'en vont, la pièce redescend dans la boîte (0,75 s), la vidéo de fermeture joue, l'écrin
      finit fermé, « Ouvrir » revient ; autant de fois qu'on veut. « Revoir l'ouverture » (coin haut) : la pièce rentre,
      l'image fermée revient en fondu, l'ouverture rejoue. Chaque vidéo reste cachée tant qu'elle ne joue pas (l'image
      dessous est sa première image), s'efface sur l'image de sa dernière, puis revient à son début, cachée. Pendant une
      vidéo, aucun bouton (un clic ne casse rien). Vidéo d'ouverture chargée à l'approche, celle de fermeture dès que
      l'écrin est ouvert. Clavier : le focus passe d'« Ouvrir » à « Refermer » et inversement. « Réduire les animations » :
      ouvert ou fermé d'un coup. Au doigt sur iPhone (tests au toucher).
- [x] **Adresses versionnées** : `npm run trunks` donne à chaque écrin une version (empreinte de tous ses fichiers) dans
      chaque nom (`opening.<v>.mp4`, `closing.<v>.mp4`, `closed-720.<v>.webp`, `photo-01.<v>.webp`…) ; dossier vidé avant,
      dossiers en trop supprimés. 34 Mo pour les 13 écrins (vidéos de 0,5 à 1,3 Mo).
- [x] Photos pro (`Boites (photos pro)`) : seulement dans la galerie « x photos » et sur la page de la pièce, jamais dans
      l'ouverture. Campione, Butterfly et Okafor gardent leurs vraies photos en galerie. Place de la pièce et lumière de
      chaque écrin refaites sur les nouvelles images (`PLACES` de `src/data/trunks.ts`).
- `tests/trunks.spec.ts` : les 13 écrins ouverts puis refermés un par un (ordinateur et iPhone) : chacun joue SA vidéo
  d'ouverture et SA vidéo de fermeture (adresse versionnée), la pièce sort puis rentre, raccords sans saut, liens
  (WhatsApp, capsule) ; plusieurs cycles de suite ; clavier ; chargement à l'approche. Captures `verification/trunks/`.
- [ ] Yoni : les vidéos de la World Cup Display montrent la vitrine qui se vide (l'image ouverte n'a plus la bague) ; la
      pièce de BRT Coral Case, Trophy Trunk, Photo Case, World Cup Display et de l'Écrin Signature.

## Passe « texte officiel de la pièce Dragon Ball » (Yoni, 22/11/2026, 3) — état au 22/11/2026
- [x] **Texte de Yoni mot pour mot** (`kevin-schade-dragon-ball-pendant`, `src/data/pieces.ts`) en deux parties titrées,
      « The Vision Behind the Creation » et « The Art of Craftsmanship » ; sa dernière phrase « Not power taken, but power
      entrusted. » en citation de fin (style des citations de La Maison) et en phrase sous le titre. Le texte d'une pièce
      accepte deux repères en début de paragraphe (`src/data/story.ts`) : `## ` = titre de partie, `> ` = citation de fin
      (hors traductions et hors description Google) ; aide dans l'admin (champ « Texte »). Quand le texte a ses titres, la
      phrase n'est pas répétée en haut du texte.
- [x] **Fiche technique** : seulement ce que dit le texte (Motif, Spirit Bomb, tailles des diamants, sertis) ; l'ancienne
      ligne « Type » et la ligne « d'après les photos » (pierres bleues, baguettes) retirées. Pas d'annotations « L'art du
      détail » sur cette pièce : rien à aligner.
- [x] Traductions fidèles en 5 langues (« Genki Dama » et « Spirit Bomb » tels quels ; les Dragon Balls : « boules de
      cristal » en français, « Bolas de Dragón » en espagnol, « Dragonballs » en allemand, « كرات التنين » en arabe).
      `tests/dragonball.spec.ts` (ordinateur et iPhone, anglais et français), vérifié sur le site en ligne le 22/11, captures
      `verification/dragonball/`.
- [ ] Yoni : relire les traductions (surtout l'arabe) ; droits Dragon Ball toujours à confirmer.

## Passe « carrousel des Créations et vraies boîtes » (Yoni, 22/11/2026, 2) — état au 22/11/2026
- [x] **Créations en carrousel** (depuis le 23/11 : retour à la grille 3 par 3, carrousel supprimé) (`src/components/PieceCarousel.tsx`), dans Toutes, chaque collection et sous-catégorie
      (Chaînes, Pendentifs > Jesus Pieces…) : la création en cours grande au centre (cadre carré), celles d'avant et
      d'après plus petites, floutées, qui dépassent sur les côtés ; défilement natif aimanté (doigt, trackpad), molette
      horizontale (une création par geste), flèches (sur les côtés sur ordinateur, sous la pièce sur téléphone), clavier
      (← →, Début, Fin), compteur « 3 / 18 ». Clic au centre = la pièce ; clic sur une floutée = elle vient au centre. Au
      retour d'une pièce, le carrousel reprend où il était. « Voir toutes les créations » : grille de cartes identiques
      (`?view=grid` ; 3 / 2 / 1 par rangée, même cadre 4:5, titre sur 2 lignes au plus, ligne « Créée pour » sur 2 lignes
      réservées : titres alignés), « Revenir au carrousel ». Aucun saut de mise en page. Textes en 6 langues
      (`creations.carousel…backToCarousel` de `src/i18n/ui/*.ts`). Avec le serveur, la liste arrive ensuite dans l'ordre de
      la base : le carrousel revient sur la première tant que le visiteur n'y a pas touché.
- [x] **Écrins : les vraies boîtes** (`/boxes`). 13 écrins dans l'ordre de `BOXES` (`src/data/pieces.ts`), même carré, grille
      alignée (3 / 2 / 1). `npm run trunks` (`scripts/trunk-media.mjs`, refait en entier) :
      - **avec vidéo** (`00 Contexte Yoni/Ecrins IA (ouverture) v2/<dossier>/`, raccord vidéo → photo ouverte < 4/255) :
        Écrin Signature, Sirius, Tulips on Tour, **BRT Coral Case** (`brt-coral-case`, nouveau), **Trophy Trunk**
        (`trophy-trunk`, nouveau) ;
      - **sans vidéo** (`00 Contexte Yoni/Boites (photos pro)/<dossier>/`, 01 fermée → 03 ouverte, posées entières dans
        le carré sur leur propre fond flouté, transition avec une lumière qui sort de la boîte) : Dragon Ball, **The Hand
        Cube** (`the-hand-cube`), **DFB-Pokal 2025 Display** (`dfb-pokal-2025-display`), **Photo Case** (`photo-case`, le
        joueur n'est pas nommé), **World Cup Display** (`world-cup-display` : sa 03 est le côté au blason, fermée ; elle
        s'ouvre sur la **04**, la vitrine levée) ;
      - **écrins d'avant** (Butterfly, Okafor, Campione d'Italia) : leurs anciennes ouvertures IA supprimées (intérieur
        inventé) ; ils s'ouvrent de leurs vraies images (Campione : photos 25/p20 → p22 ; Butterfly : film de livraison
        23/v01 HD à 0,2 s → 4 s ; Okafor : story 11/03 à 0 s → 7 s). Leurs photos de page inchangées. NZ reste retiré (son
        ouverture IA supprimée aussi).
      Depuis le 22/11 (4) : tous s'ouvrent et se referment avec leurs vidéos, plus aucun fondu de photos (voir « écrins qui
      s'ouvrent et se referment »).
      À la fin de l'ouverture, la **pièce détourée monte et flotte** au-dessus de la boîte (vue principale de la vitrine de
      la pièce, `resolveShowcase`) avec une lueur ; puis **« Créer votre écrin »** (WhatsApp qui nomme l'écrin, 6 langues)
      et **« Découvrir la pièce »** (sa capsule). Pièce inconnue (`pieceSlug: null`, à remplir dans `BOXES` ou l'admin
      « Pièce liée ») : seulement « Créer votre écrin », rien ne sort. Lumière et place de la pièce : `PLACES` de
      `src/data/trunks.ts`. Vidéos chargées à l'approche, image fermée en attente.
- [x] **Photos des écrins** : les photos pro (`public/media/trunks/<écrin>/photo-NN`) remplacent les anciennes (Dragon Ball,
      Sirius, Tulips ; Signature : les 4 pro puis 3 anciennes qui montrent autre chose). Pages des pièces : The Hand → The
      Hand Cube, VfB → DFB-Pokal 2025 Display (`boxSlug`), le lien de l'écrin mène à `/boxes#box-<écrin>`. Étape « remise »
      de Dragon Ball : sa photo pro ouverte. Textes courts d'après les photos (aucune pierre, aucun nom de joueur), 6
      langues ; admin : les nouveaux écrins apparaissent seuls, aide du champ « Pièce liée ».
- `tests/carousel.spec.ts` et `tests/trunks.spec.ts` (ordinateur, tablette, iPhone), vérifiés sur le site en ligne le 22/11
  (50 réussis), captures `verification/carousel/` et `verification/trunks/`.
- [ ] Yoni : la pièce de BRT Coral Case, Trophy Trunk, Photo Case, World Cup Display (et l'Écrin Signature) ; droits des
      dessins d'anime sur la malle Dragon Ball et le cube The Hand ; la bague grise dans la vitrine Coupe du monde est-elle
      un prototype ? accord du joueur photographié sur la Photo Case.

## Passe « retours de Yoni du 22/11 » (Créations, Jesus Pieces, serpent or rose, Butterfly en deux, formulaire photos) — état au 22/11/2026
- [x] **Créations** : 3 pièces par ligne sur ordinateur (grandes cartes, celles des collections), 2 sur tablette, 1 sur
      téléphone (`src/pages/Creations.tsx`). Depuis le 22/11 (2) : carrousel d'abord, cette grille avec « Voir toutes les
      créations » (voir « carrousel des Créations et vraies boîtes »).
- [x] **Jesus Pieces = sous-catégorie des Pendentifs** (`SUBCATEGORIES` de `src/data/collections.ts`, `parent: "pendant"`) :
      onglets « Tous les pendentifs / Jesus Pieces » sur la page des pendentifs, filtre sous « Pendentifs » dans Créations
      (`?category=pendants&sub=jesus-pieces`), adresse directe `/creations/pendants/jesus-pieces` (titre Google déplacé,
      `seo.json` et `ui/*.ts`), sous « Pendentifs » dans le menu, le menu téléphone et le pied de page. L'ancienne adresse
      `/creations/jesus-pieces` y mène (301 : serveur et `vercel.json`). Toujours 4 pièces : la 5e reste introuvable.
- [x] **Univers serpent en or rose** : nouvelles images de Yoni (`serpent-desktop/-mobile.jpg`, jamais `_originaux`),
      `npm run universes -- --only=serpent` ; serpent de lumière, braises, halo et lumière en or rose (`glow: "#e8b4a0"`,
      `fx.ts`) ; noms « écailles or rose » / « serpents or rose ». La lueur rouge de la porte (dans l'image) reste rouge.
- [x] **Butterfly en deux pièces** : `michy-batshuayi-butterfly-pendant` (« Michy Batshuayi — Butterfly Pendant », ancienne
      adresse `michy-batshuayi-butterfly-chain` redirigée vers lui, `RENAMED_PIECES`) garde tout sauf la chaîne seule : le
      pendentif seul, porté sur la chaîne (p52, p54), Michy qui le porte, le brut p77, le making-of (story 07/10), l'écrin,
      son film d'ouverture, son croquis (`sketch` : le fichier garde l'ancien nom). Les 3 vidéos v03, v09, v15 montrent toutes
      le pendentif : elles restent sur lui. **`butterfly-chain`** (« Michy Batshuayi — Butterfly Chain », chaîne) : p60
      (principale), p56, p59, p55, p66. Les deux pièces viennent du même dossier `public/media/hd/michy-batshuayi-butterfly-chain/`
      (`sorted(dir, own, files)` choisit les fichiers). Lien de l'une à l'autre sur leur page (`WORN_TOGETHER`, `wornWith`,
      « Se porte sur » / « Son pendentif »). Textes en 6 langues, détourages et film renommés, aperçus de liens refaits.
- [x] **Fond Butterfly plus sombre** (images de Yoni, `npm run universes -- --only=butterfly`), moins de papillons de lumière
      et plus discrets, lune moins forte (`fx.ts`, `index.css`) : la pièce d'abord.
- [x] **Correspondance privée (formulaire de /contact)** : nom, e-mail, Instagram (facultatif), l'idée et jusqu'à 6 photos
      (ordinateur ou galerie du téléphone, aperçu, retirer avant l'envoi), allégées dans le navigateur (`src/lib/photos.ts` :
      2048 px, JPEG ≤ 1,6 Mo ; une photo HEIC que le navigateur ne sait pas lire part telle quelle si ≤ 3,8 Mo). Serveur :
      `POST /api/contact` (34 Mo au plus pour cette adresse, chaque photo vérifiée par ses premiers octets, ≤ 4 Mo), photos
      dans la base (`ContactPhoto`, migration `20261122100000_contact_photos`), jamais publiques : l'admin (onglet Messages)
      les lit avec le mot de passe, bouton « Supprimer » ; l'e-mail de la maison les joint quand le SMTP est réglé.
      Anti-spam discret : champ caché, envoi en moins de 3 s ignoré, 5 envois / 10 min. Confirmation et erreurs claires
      (6 langues). **Sur Vercel (sans serveur), le formulaire ouvre WhatsApp** avec le texte et demande d'y ajouter les photos :
      l'envoi avec photos et l'admin marcheront sur le VPS.
- `tests/yoni2211.spec.ts` (ordinateur, tablette, iPhone ; formulaire avec 2 photos dont une HEIC reçu dans l'admin puis
  supprimé, en local avec le serveur ; en ligne, le passage par WhatsApp avec ses photos en aperçu), vérifié sur le site
  en ligne le 22/11, captures dans `verification/yoni2211/`.
- [ ] Yoni : la 5e Jesus Piece ; relire les textes de la Butterfly Chain et du pendentif (traductions).

## Passe « portrait de Yoni sur La Maison » — état au 22/11/2026
- [x] **Le portrait noir et blanc** de Yoni (`Berete - La Maison/Portraits IA (propositions)/yoni-noir-blanc.jpg`, copié en
      `Berete - La Maison/portrait.jpg`, `npm run import-media -- --only=house`) est la photo principale de La Maison
      (`public/media/house/portrait.webp`) : cadré depuis le haut (le cadre 4:5 ne retire que le bas du pull, jamais la
      tête), chargé tout de suite. Aucune autre photo de ce dossier sur le site (ni yoni-showroom, ni yoni-etabli, ni
      yoni-portrait-atelier, jamais mises en ligne). Citations et chapitres : toujours sans photo (aucun cadre vide).
- [x] Corrigé au passage : la vitrine d'une pièce plantait quand une de ses vues est exclue dans l'admin (seulement avec le
      serveur, jamais sur Vercel) : `places` de `src/components/Showcase.tsx`.
- `tests/maison.spec.ts` (ordinateur et iPhone, anglais et français : visage entier, rien coupé), captures dans
  `verification/maison/`.
- [ ] Yoni : valider ce portrait (image IA) ; ses vraies photos personnelles pour les citations et les chapitres.

## Passe « réponses aux doutes du Making of » (Yoni, 21/11/2026) — état au 21/11/2026
- [x] **Nouvelles étapes** (`MAKING_STEPS` de `src/data/types.ts`, titres et textes en 6 langues dans `src/i18n/ui/*.ts`) :
      « Préparation du sertissage » (`preparation`), « Les pièces avant assemblage » (`parts`), « Assemblage » (`assembly`),
      « Finition » (`finishing`), « La pièce portée » (`worn`), dans l'ordre esquisse, brut, préparation, sertissage, pièces,
      assemblage, polissage, finition, remise, portée. Une étape peut avoir une 2e image (`setting2` …) : petite image dans le
      coin de la première, qui s'ouvre de même (`makingSteps` de `src/data/making.ts`).
- [x] **Mis en ligne** (planche, lignes validées) : 1. octogone d'Okafor, remise (story 11/05 : la malle à photo est bien
      la sienne, plus dans `BOX_NOT_ITS_OWN`) ; 3. AS, préparation du sertissage (18/v04 à 2 s) ; 4. panthère, assemblage
      (08/v08 à 1 s) ; 5. panthère, les pièces avant assemblage (08/p01, les plaques LASANA) ; 9. T-Serpent, 2e image du
      sertissage (08/v19 à 2 s, à côté de son film 27/v03) ; 10. Inter, 2e image du sertissage (08/v25 à 3 s) ; 16. chaîne
      torsadée de Kevin Schade, remise (story 03/02) ; 18. Jesus piece de Samuel Ballet, la pièce portée (story 15/05 à
      8,4 s ; rien pour la BRT Flower) ; 19. Tulips on Tour, finition (24/v13 à 0,5 s) ; 20. inchangé (making-of 14 mm).
- [x] **Écartés** (rien en ligne) : 2 (étui NZ), 6, 8, 11 à 14 (pièce non identifiée), 7 (BRT Flower ou Sirius), 15
      (maillons du film du maillot d'Okafor), 17 (36/v02 reste sur la BRT Flower seule).
- [x] Planche mise à jour : chaque ligne marquée « VALIDÉ » (vert) ou « ÉCARTÉ » (rouge). `tests/doutes.spec.ts` (les 8
      pièces, ordinateur et iPhone, chaque image ouverte en plein écran), captures dans `verification/doutes/`.
- Les photos de l'écrin Sirius sont passées dans `public/media/trunks/sirius/photo-*` (l'import vidait `media/boxes`).

## Passe « retours de Yoni du 21/11 (3) » (Dragon Ball, Cercle, Sirius, écrin NZ, accueil, menu) — état au 21/11/2026
- [x] **Dragon Ball** : la vue principale détourée en grand à l'ouverture (`showcase: { size: "large" }` de la pièce ; admin
      « Vitrine de l'ouverture » : « Pièce en grand ») : toute la hauteur sur ordinateur (+35 %), un cadre plus haut sur
      téléphone (70 svh, +28 %), jamais coupée. Son montage pro **13/v01** (HD 1080 × 1920, 25 s, du dessin 3D à la pièce
      finie) devient son film d'ouverture (`reveal` dans `scripts/film-media.mjs`) ; il reste dans l'atelier, joué une fois.
      La version des stories (kevin-schade/20) n'est qu'en 720p, aucun « Videos HD » dans le dossier 13.
- [x] **Le Cercle** : un clic sur un joueur mène droit à la capsule de sa pièce, dans son univers (`personHref` de
      `src/data/relations.ts`) ; s'il en a plusieurs (Thuram, Okafor, Kevin Schade, Tillman, Leweling, Undav, Stiller), à sa
      page : ses pièces en premier (cartes « Entrer dans l'univers »), photos, joueurs du club, puis ses stories en petit en
      bas. Partout : mur du Cercle (/players et accueil), joueurs d'un club, « Créée pour » d'une pièce (vers sa page s'il
      n'a que cette pièce). La barre des stories en haut de l'accueil ouvre toujours les stories (la fonction Instagram).
- [x] **Écrin Sirius** : nouveaux fichiers de Yoni (le vrai écrin noir au masque, suède rouge, braises), `npm run trunks --
      --only=sirius` ; ses deux images remplacent ses photos sur la page des écrins (`public/media/trunks/sirius/photo-closed|
      open`, `photos` dans `trunks.generated.json` ; jamais dans `media/boxes`, que `npm run import-media` vide de ce qu'il
      n'a pas fait). Les vraies photos de l'écrin (37/p01, p03, p04) restent sur la page de la chaîne.
- [x] **Univers japonais de Sirius** (remplace le ciel étoilé) : fond `sirius-japon` (`sirius-japon-desktop/-mobile.jpg`),
      preset `japon` : braises rouges, feuilles d'érable rouges qui tombent (effet `maple`, `fx.ts`), brume rouge (`smoke`),
      lune de sang qui respire, yeux des masques qui s'allument par moments (spots `eye`, les 2 yeux d'un masque ensemble ;
      2 masques sur ordinateur, 7 sur téléphone), éclairs discrets dans les nuages (spots `flash`) ; sur la pièce un reflet
      rouge et un halo rouge (`jewel-blood`). Police pinceau. Aucune story ne montre Sirius : le fond (`portrait`) entourera
      sa story dès qu'elle existera.
- [x] **NZ Travel Case retirée** : les écrins ont maintenant une case « Publié » (colonne `published` de `Box`, migration
      `20261121200000_box_published`, `REMOVED_BOXES` dans `src/data/pieces.ts`) ; gardée dans l'admin, invisible partout
      (page des écrins, page du FAM). Toute adresse `/boxes/<écrin>` mène (301) à /boxes (serveur et `vercel.json`).
- [x] **Accueil plus petit** (−15 à −20 %) : titres de section 52 px au plus (64 avant), textes, boutons et marges réduits
      (textes ≥ 16 px et boutons ≥ 48 px gardés sur téléphone). « Explore the Creations » (`CollectionTiles.tsx`) : petites
      cartes (4 de front sur ordinateur, 2 sur téléphone), le bijou entier avec de l'air autour (plus de recadrage). Cartes
      « The Universes » et mur des joueurs plus petits, section « From Vision to Reality » en carrés.
- [x] **Menu** : la page « Worn by Icons » (/players) avait le même menu que les autres ; sous 1 440 px (portable avec sa
      barre de défilement), toutes les pages passaient au bouton menu en haut à droite. Le menu complet tient maintenant dès
      **1 260 px** (`--breakpoint-nav`, lettres un peu plus serrées jusqu'à 1 440 px, `roomy`), vérifié dans les 6 langues.
- `tests/yoni2111.spec.ts` (ordinateur et iPhone), captures dans `verification/yoni2111/`.
- [ ] Yoni : relire l'univers japonais (masques oni : rien d'une œuvre précise) ; une story de Sirius et de The Hand ?

## Passe « The Hand : l'espace infini » — état au 21/11/2026
- [x] **Nouvel univers de The Hand** (remplace le rideau de velours) : fond `infini` (images de Yoni `vide-infini-desktop/
      -mobile.jpg` de `Univers IA (propositions)`, `npm run universes -- --only=infini` ; version téléphone sur téléphone,
      19 à 130 Ko), preset `infini` (`src/data/themes.ts`). Entrée `unfold` : l'écran noir, puis l'espace se déploie depuis la
      pièce dans un cercle de lumière (1,9 s ; `src/index.css`, la pièce et son halo arrivent avec lui). Effets `void` :
      traits de lumière blancs et violets qui filent vers la sphère (`src/components/universe/fx.ts`), trois anneaux qui
      ondulent depuis elle et la respiration lente de sa lumière (`.u-void-ring`, `.u-genki[data-spot="void"]`, position de
      la sphère `core` / `mobileCore`), fines étoiles (`stars`). Sur la pièce : halo bleu-blanc derrière elle et reflets
      froids (`jewel-void`, `JewelFx.tsx`). Pause en bas de page, immobile avec « réduire les animations ».
- [x] Rien de l'animé : ni personnage, ni logo, ni police, ni nom de l'œuvre dans le site (noms neutres « infini »,
      « unfold », « void » ; test). Titre et menu lisibles (contraste AA).
- [ ] **Sa story** : aucune story ne montre The Hand ; le fond est fait pour un écran entier (`portrait`), il entourera sa
      story dès qu'elle existera (comme Dragon Ball). `tests/infini.spec.ts`, captures dans `verification/infini/`.

## Passe « écrins qui s'ouvrent » (Signature Trunks) — état au 21/11/2026
- [x] **Page des écrins** (`/boxes`, `src/pages/Atelier.tsx` « Boxes ») : une grille de carrés de même taille (3 colonnes sur
      ordinateur, 2 sur tablette, 1 sur téléphone), l'écrin Signature en premier, chacun **fermé** avec son nom ; dessous,
      son texte, ses photos (plein écran) et sa pièce. La section qui montrait les 10 photos de l'écrin Signature est
      remplacée (photos toujours accessibles par « 10 photos »).
- [x] **Ouverture** (`src/components/TrunkReveal.tsx`) : au clic, la vidéo d'ouverture joue à la place de l'image fermée,
      muette ; une lueur dorée en CSS (halo qui respire, quelques étincelles, `src/index.css` « .trunk-glow ») ; à la fin,
      l'image ouverte arrive en fondu sur la dernière image de la vidéo (aucun saut, vérifié par test : écart moyen < 9/255),
      puis le bouton « Create my own trunk » / « Créer mon écrin » apparaît dans la lumière (position par écrin, `LIGHT`
      dans `src/data/trunks.ts`), avec un message WhatsApp qui nomme l'écrin dans la langue du site (« Hello Berete, I
      discovered the Sirius trunk on your website and would like to create my own. »). En bas du carré : « Revoir
      l'ouverture » et « Refermer l'écrin ». Avec « réduire les animations », le clic montre directement l'écrin ouvert.
- [x] **Fichiers** de Yoni : `00 Contexte Yoni/Ecrins IA (ouverture)/` (`<nom>-closed.jpg`, `-open.jpg`, `-ouverture.mp4`),
      préparés par `npm run trunks` (`scripts/trunk-media.mjs`) : images carrées 720/1080/1440 en AVIF et WebP (15 à 50 Ko),
      vidéo 1080 × 1080 H.264 sans son (~0,8 Mo, la même sur ordinateur et téléphone), chargée seulement quand l'écrin
      approche de l'écran ou au survol. Originaux jamais dans Git. L'écrin Dragon Ball garde ses photos (droits).
- Depuis le 21/11 (3) : nouvel écrin Sirius, NZ Travel Case retirée (voir plus haut). Depuis le 22/11 (2) : vraies boîtes,
  nouvelles vidéos, la pièce qui sort, 13 écrins (voir « carrousel des Créations et vraies boîtes »).
- `tests/trunks.spec.ts` (Signature, Inter, Sirius ; ordinateur et iPhone ; messages en anglais et en français ;
  « réduire les animations » ; vidéos chargées à l'approche), captures dans `verification/trunks/`.

## Passe « Making of réel, panthère, N14, Jesus Pieces » (retours de Yoni du 21/11, 2) — état au 21/11/2026
- [x] **The Making of a Masterpiece : seulement les vraies étapes** (`src/data/making.ts`, `making` de chaque pièce dans
      `src/data/pieces.ts`). Toutes les vidéos des dossiers (Videos HD, Fabrication/, 08, stories) regardées image par image
      (planches dans le dossier temporaire, rien sur le disque sauf `_verif`). Plus aucune image générique de l'atelier :
      une étape sans média de la pièce disparaît, une pièce sans étape n'a pas de section. Le making-of complet passe en
      premier (`COMPLETE_MAKING_OF` : 15 pièces, plus la Butterfly dont le making-of est la story 07/10), il joue muet à
      l'écran, plein écran avec le son au clic. Étapes tirées des films (`"v2@14.6"` dans `also` de `scripts/hd-media.mjs`,
      images des stories dans `scripts/piece-media.mjs`). Corrigées : le « sertissage » de Dragon Ball était tout le film
      (story 20), celui du AS des logements creusés sans pierres, celui de Sirius une fraise sur la plaque brute, le
      « polissage » de BRT Flower une fraise sur un maillon brut, celui de Tulips la pièce finie en main ; la malle
      d'Okafor (remise de l'octogone depuis le 21/11, réponse de Yoni) et l'étui NZ ne sont plus montrés comme remise (`BOX_NOT_ITS_OWN`) ; la remise de la Butterfly (repost de
      story) remplacée par la chaîne dans sa malle. Aucune remise « photo seule » de la pièce finie.
- [x] **Doutes** : planche `/Volumes/Disque externe/Berete - Dossiers icloud/_verif/making-of-doutes.jpg` (20 lignes :
      pièce, étape, images, fichier source). Réponses de Yoni le 21/11 (voir « Passe réponses aux doutes du Making of »).
- [x] **Plus de séquence épinglée** entre l'ouverture et le contenu (retirée le 21/11 avec « Sous tous les angles ») :
      un défilement mène à la section suivante (test).
- [x] **Vidéos amateur à la fin** de « Sous tous les angles » (`AMATEUR_FILMS` dans `src/data/angles.ts` : 17 vidéos de
      téléphone, en main, essayages ; les 8 montages pro gardent leur place). Doublon retiré : la story 11 de Noah Okafor
      (le même montage que 32/v01) ; la story 07/10 de la Butterfly passe dans son Making of.
- [x] **N14** : 4 photos de plus (le N et sa figure, le dos entier, le dos de biais, la marque BRT ; textes en 6 langues),
      les gros plans des prénoms laissés de côté ; son montage pro 22/v08 (HD) en film d'ouverture et dans l'atelier (joué
      une fois : `resolveAtelier` ne répète pas un film identique). Yoni accepte de montrer le dos gravé.
- [x] **La panthère de Lasana Keita** : fond « keita » (`THEME_PRESETS.keita`), une séquence de 3 images en fondu lent,
      8 s chacune (KO, cage ouverte, célébration ; `SEQUENCES` dans `scripts/universe-media.mjs`, `sequence` du fond ;
      `src/components/Universe.tsx`), chacune avec son projecteur ; braises, confettis dorés, fumée ; flashs de la foule
      seulement sur la célébration (région « crowd », `data-off` sinon). Version mobile de keita-tribune = recadrage de la
      version ordinateur (la version mobile le montre assis dans la cage). Pause hors écran, la célébration fixe avec
      « réduire les animations ». Texte de la célébration en 2e paragraphe de son histoire (6 langues, sans le nom de
      l'organisation ; « Lasana Keita » gardé, orthographe à confirmer). Aucune story ne montre la panthère (la story
      « Keita Losene » montre un écrin vert : même personne ? à confirmer) : sa story prendra la séquence dès qu'elle existe.
- [x] **Jesus Pieces** dans le menu sous Les Créations (ordinateur, téléphone, pied de page) : depuis le 22/11 une
      sous-catégorie des Pendentifs, `/creations/pendants/jesus-pieces` (voir « retours de Yoni du 22/11 »),
      `SUBCATEGORIES` dans `src/data/collections.ts` (Red Crown, Samuel Ballet, Red Flowers, Jesus Cross), 6 langues, titre
      Google. **5e introuvable** : toutes les photos et vidéos des dossiers 01–38, des stories et du 08 regardées ; les
      candidates (Thuram SS23 03/04, Collectors 15, 20, 23, 24) sont des 4 connues. Peut-être dans « 99 - NE PAS ENVOYER »
      (jamais ouvert) ou une pièce retirée : demander à Yoni. La page Thuram retirée reste hors ligne.
- `tests/making.spec.ts` (6 capsules, N14, panthère, Jesus Pieces ; ordinateur et iPhone), captures `verification/making/`.
- [ ] Yoni : la 5e Jesus Piece ; des photos de fabrication pour les pièces sans étape (Baguette Cross, Cross Infinity, Oval Eternity, Red Crown, Baguette
      Cuban, Rose 20 mm).

## Passe « Sous tous les angles » et 4 pièces retirées (retours de Yoni du 21/11) — état au 21/11/2026
- [x] **Une photo + un texte** (depuis le 23/11 : une galerie, au plus une courte légende) sur toutes les pièces (`src/components/EveryAngle.tsx`) : chaque photo et chaque vidéo de la
      pièce a un petit titre et une ou deux phrases, numérotés comme les détails de l'Inter ; ordinateur : photo et texte
      côte à côte en damier, deux par rangée ; tablette : un par rangée, à gauche puis à droite ; iPhone : la photo puis son
      texte. 6 d'abord puis « Voir les N autres » au-delà de 8. Remplace la rangée qui défilait de côté et l'ancienne
      grille. La photo d'ouverture y figure quand l'ouverture montre le bijou détouré, ou quand la pièce n'a pas d'autre
      photo (les montres). L'Inter garde « L'art du détail » (ses 9 symboles) en plus.
- [x] **455 textes** (41 pièces), écrits photo par photo après avoir regardé chacune (vidéos : images extraites, sans son) :
      seulement ce que montre la photo ou ce que la maison a déjà écrit ; aucun chiffre qui ne vient pas de Yoni, aucun nom
      de pierre de couleur, aucun nom de personne privée ni de marque ; corrections de la liste « À vérifier avec Yoni »
      appliquées. Anglais dans `src/data/angles.json` (par pièce puis adresse de photo), traductions dans
      `src/i18n/content/angles/<langue>.json` (5 langues, à faire relire comme le reste, surtout l'arabe).
- [x] **Admin** : « Sous tous les angles » dans chaque pièce (un titre et un texte par photo, puis leurs traductions ;
      vide = la traduction du site, en gris). Colonne `angles` de la base (migration `20261121180000_piece_angles`) ; une
      photo sans texte dans la base prend celui du catalogue ; titre et texte vidés = pas de texte sur le site.
- [x] **4 pièces retirées** (trop peu de photos) : Flâneur, Two-Tone Iced Cuban Chain, White Iced Cuban Chain, Infinity
      Pear Chain. Non publiées (`REMOVED_PIECES`, gardées dans l'admin), adresses redirigées (301) vers /creations
      (`vercel.json` refait). Partout absentes (Créations et ses filtres, « Discover More », stories, plan du site). 41
      pièces en ligne. Les 3 Jesus pieces restent. Leurs univers (`flaneur`, `pluie`) attendent leur retour.
- `tests/angles.spec.ts` (6 pièces dont l'Inter, des chaînes et une montre, ordinateur et iPhone, contraste AA du texte ;
  Créations ; anciennes adresses ; admin), captures dans `verification/angles/`.
- [ ] Yoni : relire les textes (doutes notés par photo : la date « 06-09-2024 » se lit encore sur la photo des griffes de la
      panthère p06 et sur sa photo d'ouverture ; le pendentif de Loïs Openda porte un nom en lettres cursives jamais écrit
      par la maison ; la lettre N sur l'octogone d'Okafor ; le motto « Furchtlos und treu » lu sur la bague VfB ; une bague
      Inter porte « TIKUS » et le 9) ; la story de Kevin Schade dans sa galerie (stories/kevin-schade/01) garde un texte
      d'anniversaire Instagram.

## Passe « 15 univers » (fonds IA de Yoni, effets, effet sur la pièce) — état au 21/11/2026
- [x] **15 fonds** de `00 Contexte Yoni/Univers IA (propositions)/` (`<nom>-desktop.jpg` / `<nom>-mobile.jpg`), préparés par
      `npm run universes` (AVIF + WebP, 3 tailles ordinateur, 2 mobile ; 8,7 Mo en tout, 235 Ko au plus ; originaux hors Git).
      Version mobile sur téléphone, ordinateur sinon. Chaque fond entoure aussi la story de sa pièce (`portrait`).
- [x] **Univers propres** : arène → Lasana Keita (`arene`) ; bianconero → Kenan Yildiz ; serpent → T-Serpent ; Sirius
      (`sirius`) ; tulipes → Tulips on Tour ; Flâneur (`flaneur`, pièce retirée le 21/11) ; trèfle → Eljero Elia (`emeraude`) ; The Hand (`rideau`, remplacé le 21/11
      par l'espace infini `infini`) ;
      forge → chaîne torsadée de Kevin Schade (`forge`) ; N14 (`n14`). **Partagés** (même nom de preset) : `sacre` (Deniz
      Undav L, Samuel Ballet, croix Tillman, Loïs Openda, Baguette Cross, Jesus Piece Red Crown, Cross Infinity), `roses`
      (Thorned T, FAM, Safi Link, Jesus Cross, BRT Flower), `velours` (collier T au rubis, Jesus Piece Red Flowers, 14 mm
      Cuban), `facettes` (TM, D&E, Baguette Cuban, Oval Eternity ; Two-Tone et White Iced retirées le 21/11), `mecanique`
      (les 3 montres).
- [x] **Effets** (`src/data/themes.ts`, admin « Univers de la page ») : « scene » anime les lumières propres au fond
      (projecteur qui respire, étoile qui scintille, constellation du N qui s'allume étoile par étoile, réverbères, bougies
      qui vacillent et leur fumée, faisceaux du stade, rayons des vitraux, reflets des pavés, air chaud de la forge, rideau,
      reflets qui tournent sur les rouages, ailes des moulins ; positions dans `scripts/universe-media.mjs`, dessin dans
      `src/index.css` « .u-spot ») ; effets dessinés (`src/components/universe/fx.ts`) : flashs d'appareils, serpent de
      lumière dorée, lucioles, gerbes d'étincelles, lignes de lumière, éclats prismatiques, rosée, poussière du faisceau,
      gouttes sous le réverbère, pétales rouges, confettis blancs. **Effet sur la pièce** (`JewelFx.tsx`) : reflet doré,
      éclats blancs ou bleu-blanc, halo rouge ou émeraude qui pulse, lumière chaude, rayon de lumière, reflets
      arcs-en-ciel ; sur un détourage il prend la forme du bijou, sur une photo un cercle doux.
- [x] Lisibilité : voile sombre derrière les textes, bande sombre sous le menu de l'ordinateur sur les fonds IA (sauf
      Genkidama) ; contraste AA vérifié (titre et menu). Pause hors écran et en bas de page ; rien ne bouge avec « réduire
      les animations ». `tests/universes15.spec.ts` (une pièce par univers, ordinateur et iPhone, captures dans
      `verification/universes15/`).
- Moulins : les ailes peintes sont effacées d'une copie de l'image ordinateur (`scripts/universe-inpaint.py`, ciel
  reconstitué) et redessinées en train de tourner ; sur téléphone le moulin est sous le texte, il reste tel quel.
- Approchés, faute de pouvoir bouger une image fixe : les rouages ne tournent pas vraiment (un reflet tourne sur les roues,
  le balancier oscille en reflet), l'air de la forge scintille au lieu d'onduler, le rideau bouge par ses plis d'ombre.
- [ ] Hors des 15 univers (gardent l'ancien) : AS de Stiller et JL de Leweling (`stuttgart`), Rose 20 mm (`maison`).
      Chaîne torsadée de Kevin Schade, panthère et les 3 montres s'ouvrent encore sur
      leur photo (pas de photo du bijou seul) : le fond se voit autour.

## Passe « retours de Yoni du 21/11 » (WhatsApp, univers VfB et Butterfly, Openda) — état au 21/11/2026
- [x] **WhatsApp** : chaque bouton ouvre WhatsApp avec un message déjà écrit, adapté à la page (`src/lib/whatsapp.ts`,
      textes « whatsapp » de `src/i18n/ui/*.ts`, 6 langues). Pièce : « Hello Berete, I discovered the <nom affiché> on your
      website and would like to discuss a bespoke creation of my own. » (phrase de Yoni ; en français « J’ai découvert la
      création « … » sur votre site… ») ; joueur ou club : « the creations made for … » ; collection, Créations, Atelier,
      La Maison, Le Cercle, Écrins Signature, L’Expérience sur mesure, accueil : leur message ; ailleurs un bonjour. Menu,
      barre mobile, pied de page, boutons des pages, stories (la pièce montrée, sinon le joueur). Lien universel
      `https://wa.me/<numéro>?text=…` (iPhone, Android, WhatsApp Web) : wa.me garde le texte entier (accents, «», —, ’),
      vérifié le 21/11. Le numéro reste à remplacer dans `src/lib/site.ts`. `tests/whatsapp.spec.ts`.
- [x] **Univers VfB et Butterfly** refaits avec les images de Yoni (`00 Contexte Yoni/Univers IA (propositions)/`,
      `vfb-stade-*`, `butterfly-foret-*` : version mobile sur téléphone, ordinateur sinon ; `npm run universes`). VfB : fumée
      de fumigènes qui monte (effet « smoke-rise ») et confettis dorés qui tombent (« gold-confetti »). Butterfly : papillons
      de lumière aux couleurs de l’univers, scintillements, la lune qui brille à peine (« moon », position de la lune dans
      `scripts/universe-media.mjs`), bande sombre sous le menu de l’ordinateur. Les fonds faits pour le plein écran
      (`portrait`) entourent aussi la story de leur pièce (Genkidama, VfB dans « collectionneurs », Butterfly).
- [x] **Loïs Openda = Bouzou** : une seule pièce, « Loïs Openda — Script Pendant » (`lois-openda-script-pendant`), créée
      pour Loïs Openda : les 12 photos, le film, le détourage et l’étape brute du dossier 14, plus le gros plan des stories
      (après les détails) et le croquis de Yoni. `script-nameplate-pendant` redirige (301, `RENAMED_PIECES`, aussi dans
      `vercel.json` via `npm run redirects`). Texte de la Cross Infinity Chain : « sur ses photos, elle porte le pendentif
      de Loïs Openda ».
- [x] **Atelier en HD sur écran Retina** : l’aperçu du making-of prend la version HD quand son cadre montre plus de pixels
      que la copie légère (Mac Retina) ; téléphone, connexion lente ou écran simple : copie légère (`AtelierPassage.tsx`).
- `tests/universes.spec.ts` : univers VfB et Butterfly (ordinateur et iPhone, contraste du titre et du menu), story,
  fusion Openda (adresses, page joueur, Créations), Retina.

## Passe « films en HD » — état au 21/11/2026
- [x] **94 originaux** dans `<NN dossier>/Videos HD/` (« NN dossier - video NN - nom d'origine », même numéro que la copie
      de « Videos/ ») : ProRes 422 ou H.264, tous en 1080 × 1920, aucun en HDR, durées identiques aux copies ; les 25 utilisés
      lus en entier sans erreur (14/01 : un repère de chapitre absent, sans effet). Jamais copiés dans Git.
- [x] `npm run films` : **36 films sur 40 en vraie HD 1080p** sur ordinateur (au lieu de 10), H.264, 4,5 Mbit/s au plus.
      Mobile : 720p tiré de la HD, jamais plus lourd qu'avant (1,2 Mbit/s au plus pour un making-of, 1,5 pour le film
      d'ouverture) : 202 Mo pour tous les films au lieu de 207. Images d'attente refaites depuis les originaux. Plus de piste
      de timecode (héritée du ProRes). Une copie de « Videos/ » déjà identique à l'original (21/v02, 08/v05, 04/v01) est gardée.
- [x] Chargement : le film d'ouverture à l'entrée dans la page, l'aperçu de l'atelier seulement quand il arrive à l'écran,
      l'atelier plein écran après le clic ; aucun autre film avant. `tests/films.spec.ts` (Inter, VfB, collier T, panthère de
      Lasana Keita, Jesus Cross, Sirius ; ordinateur et iPhone ; captures dans `verification/films/`).
- [ ] Restés en 720p, faute d'original : making-of du AS (18/v04, vidéo téléphone), de Tulips (24/v12, vidéo téléphone), de
      la chaîne 14 mm (01, dossier Fabrication ; son original 1080p existe en 08/v09 « Videos HD ») et de Sirius (37/v05, 848 × 480). Dragon Ball (13/v01), OKA (34/v03),
      Jesus Piece Red Flowers (20/v02) et les dossiers 36, 37, 38 étaient déjà en 1080p dans « Videos/ ».
- [x] Vidéos courtes des galeries (« Sous tous les angles », 720p, 12 s, 25 tirées des dossiers) : toutes depuis les originaux
      le 21/11 (9 refaites depuis « Videos HD », les 16 autres venaient déjà de fichiers en pleine qualité), même poids.

## Passe « toutes les photos » (galeries complètes, pièces cachées publiées) — état au 20/11/2026
- [x] **Tri refait** de tous les dossiers iCloud (photo par photo, images de chaque vidéo regardées) : tout ce qui est
      utile est gardé (chaque angle, détail, mise en scène) ; retirés : doublons et quasi-doublons (la plus nette gardée),
      flous, captures d'écran et rendus 3D, photos d'atelier (gardées pour la fabrication), visages de personnes privées
      (un joueur seulement s'il est reconnu à coup sûr), dessins animés (Dragon Ball). Liste et ordre dans
      `scripts/hd-media.mjs` (`gallery` : `"p7:front"`, ce que montre chaque photo, `src/data/views.ts`, légendes
      traduites dans les 6 langues ; `also` : fichiers des étapes de fabrication). `npm run import-media -- --only=hd`.
      Ordre : la plus belle d'abord, vues d'ensemble, détails, dos et gravures, portées, écrin.
- [x] **Page d'une pièce** : toutes les photos, plus de limite de 10 (depuis le 21/11 : « Sous tous les angles », une photo
      + un texte, voir plus haut ; chargées au fil du défilement, copie légère, vidéos muettes qui ne jouent qu'à l'écran).
- [x] **Aucune pièce cachée** (demande de Yoni, captures de ses albums iPhone du 20/11, cochées en vert) : toutes les
      pièces des dossiers sont en ligne, sauf les 10 retirées et la chaîne **Tennis** (03, barrée par Yoni : non publiée,
      `REMOVED_PIECES`). Titres = noms de ses albums mis au propre (`NEW_PIECES` dans `src/data/pieces.ts`, jamais le nom
      d'une pierre : « red ruby » devient « Red ») : Bouzou — Pendant (14), Cross Infinity Chain (07, la chaîne du
      Bouzou), BRT Flower Chain (photos arrivées le 20/11 : dossier 36, voir plus bas), Baguette Cross
      (06), Jesus Cross (05), D&E — Pendant (04), Jesus Piece — Red Crown (15), Jesus Piece — Red Flowers (20 : la pièce
      retirée « Marcus Thuram — Jesus Piece », remise en ligne sans nom à la demande de Yoni), Oval Eternity Ring (10),
      Rose 20 mm Cuban Chain (02 + 28/p07), 14 mm Cuban Chain (01 : les vignettes de ses albums le montrent ; 01 et 02 sont
      deux chaînes), N14 — Medallion (22), Lasana Keita — Panther Pendant (19, « Created exclusively for Lasana Keita »).
      Non cochées, titre descriptif : Infinity Pear Chain (09, nom de son album), Baguette Cuban Chain (30, sans doute la
      chaîne du pendentif OKA), Two-Tone Iced Cuban Chain (31), White Iced Cuban Chain (33). 46 pièces en ligne (45 depuis le
      21/11 : Bouzou fondu dans la pièce de Loïs Openda ; 41 après le retrait de 4 pièces le même jour).
- [x] **Photos des joueurs** envoyées par Yoni (19/11) en photo principale, rangées dans « Photos joueurs en maillot »
      (`- 03`/`- 04`/`- 02`, `scripts/player-media.mjs`) : Kenan Yildiz (Juventus), Marcus Thuram (Inter), Noah Okafor
      (Leeds), Loïs Openda (Juventus), Michy Batshuayi (Belgique). Kenan (554 px) et Openda (479 px) sont petites, jamais
      agrandies : à redemander en grand.
- [x] Détourages des nouvelles pièces (8 vues propres : D&E, crucifix, croix baguettes, prénom, Jesus piece, médaillon) ;
      l'alliance et la panthère gardaient le reflet du miroir : elles s'ouvrent sur leur photo.
- Galeries : 156 photos et 77 vidéos avant ce chantier (29 pièces), 402 photos et 95 vidéos après (46 pièces).
- [ ] Yoni : **revers de N14** (dossier 22) : prénoms d'une famille et « 1955 – 2022 » gravés : ni ce
      revers ni le film (22/v08) ne sont montrés tant que la famille n'a pas dit oui. **Panthère** : la ceinture porte une
      date et une heure (les deux gros plans sont retirés). **« BRT-Flower »** ressemble à la chaîne torsadée de Kevin
      Schade : même pièce ? Son album « Openda » montre **The Hand** (en ligne pour un collectionneur privé) : pièce de Loïs
      Openda ? **Homme en casquette verte** (40 photos de la livraison du Butterfly) et **homme en
      lunettes** (remise des bagues VfB) : si c'est Yoni, ces photos peuvent revenir. Visages des joueurs de l'Inter
      (remise des bagues) gardés hors galerie. Tulips on Tour porte « Mason Garments ». Les montres de Thuram et Tajon
      ressemblent à des Cartier Santos glacées. Photos des 4 chaînes isolées du dossier 31 et vidéos 08/v18, v19 à identifier.

## Passe « retours de Yoni et albums 36, 37, 38 » — état au 20/11/2026
- [x] **3 nouveaux albums** dans les scripts (`hd-media`, `film-media`, `cutouts`) : 36 BRT Flower (photographiée enfin),
      37 Sirius, 38 pendentif L de Deniz Undav. Sirius : 27 photos + 1 film en galerie (avant : 2 photos), film d'ouverture
      37/v02, atelier 37/v05 (seule vidéo de fabrication, 848 × 480), étape « avant l'assemblage » 37/p30 ; écrin Sirius en HD
      (37/p01, p03, p04). Écartés : 2 doublons, 37/v01 (même montage que v02), 37/v04 (livraison, visage d'une personne
      privée). BRT Flower : titre « BRT Flower Chain », 11 vraies photos (au lieu de 9 images du film), film 36/v01 et
      making-of 36/v02 en HD, étapes 36/v04 (sertissage) et v05 (fermoir à l'établi). Pendentif L : 10 photos (avant : 1),
      atelier 38/v01, polissage 38/v02. Détourages : Sirius (chaîne + plaque, plaque, revers), pendentif L (3 vues) ;
      BRT Flower s'ouvre sur sa photo (chaîne qui sort de la photo, bouts déchirés au détourage).
- [x] **Créations** : grille serrée, 6 pièces au premier écran (1440 × 900) puis environ 6 à chaque écran, 2 colonnes sur
      iPhone, titre plus petit (`PageIntro compact`, `PieceCard compact` : photo, nom, joueur, « Entrer dans l'univers »).
- [x] **Capsules** : bloc de gauche plus petit et discret (catégorie, « Créée exclusivement pour », titre 28–44 px, phrase,
      boutons de 48 px), la pièce prend plus de place (8 colonnes sur 12 dès 1280 px). Photos de « L'art du détail » à la
      taille de celles de « Sous tous les angles ». « Entrer dans l'atelier » : le making-of joue seul, muet, à l'écran.
- [x] **Collier T au rubis** : ouverture sur le collier entier (26/p01), le T et la pampille en bas à gauche. Ses 3
      détourages perdaient le rubis (pris pour le fond noir) : refaits en le gardant (option `stones` de `cutouts.mjs`).
- [x] **22 reposts de story retirés des galeries** (joueur en incrustation, cadre Instagram, mentions @, textes de story) :
      Dragon Ball (kevin-schade/15), Kenan (kenan-yildiz/02), maillot d'Okafor (noah-okafor/05), OKA (noah-okafor-s24/04),
      T-Serpent (thuram/15), collier T (thuram-ii/01), AS (angelo-stiller/01), JL (jamie-leweling/01), croix Tillman
      (collectors/13, malik-tillman/02), TM (malik-tillman-ii/02, 03), FAM (nz/01), Openda (lois-openda/02), Flâneur
      (collectors/03), Tulips (collectors/53), Butterfly (michy-batshuayi/03), chaîne de Kevin Schade (kevin-schade/23),
      Safi Link (noah-okafor/10), montre de Tajon (tajon-buchanan/01, 02), montre de Radja (radja-nainggolan/01). Ils
      restent dans les stories. Liste vérifiée par `tests/feedback.spec.ts`.
- [ ] Yoni : BRT Flower et la chaîne de Sirius sont le même modèle (maillons torsadés, fleurs, feuilles marquise, fermoir
      BRT) : même pièce photographiée sans la plaque, ou deux chaînes ? (BRT Flower reste en ligne.) Making-of de Sirius en
      meilleure qualité.

## Passe « mise en ligne sur VPS » (tout en un) — état au 25/11/2026
- [x] **Tout sur une machine** (`docker-compose.yml`) : base PostgreSQL 17, site construit (`Dockerfile` : pages, API,
      admin, visualiseur 3D, espace VIP), Caddy devant (`deploy/Caddyfile` : HTTPS tout seul, `www.` → sans `www.`).
      Photos et vidéos du site (1 Go) gardées hors de l'image, prêtées au site depuis le code (`public/media`).
- [x] **Installation en une commande** depuis le Mac : `npm run vps -- install [domaine]` (`deploy/install.sh`) : système à
      jour, Docker, swap, pare-feu, fail2ban, mises à jour de sécurité, SSH par clé, code dans `/srv/berete`, réglages dans
      `/srv/berete/.env` (mots de passe tirés au hasard), données dans `/srv/berete-data`. Sans domaine : `<IP>.sslip.io`.
- [x] **Mise à jour toute seule** à chaque envoi sur GitHub (le VPS regarde toutes les 2 min, `deploy/update.sh` :
      construit à côté, bascule, revient à l'ancienne version si la nouvelle ne démarre pas). Vercel continue en parallèle.
- [x] **Sauvegardes** chaque nuit (3 h 30 Dubaï, 14 jours : base + fichiers 3D, `deploy/backup.sh`, `deploy/restore.sh`) ;
      copie sur le disque externe : `npm run vps -- backup`.
- [x] **Protections** (`server/security.ts`) : en-têtes, `noindex` jusqu'au lancement, limites d'essais (admin, formulaires,
      codes VIP, liens 3D). Commandes : `npm run vps -- status | admin | 3d | domain | set | launch | private | logs`.
- [x] Testé en entier sur le Mac avec Docker (https://localhost:8443) : tous les tests du site, admin, 3D envoyée.
      Attention : le Mac a peu de place (~16 Go libres le 20/11 après ménage ; le disque plein a fait planter les tests) ;
      une construction Docker en prend ~4 (`docker builder prune -af` après). La construction du site ne recopie plus les
      photos dans `dist-ssr` (1,5 Go gagnés, `copyPublicDir` dans `vite.config.ts`).
- [x] Clé SSH du Mac pour le VPS : `~/.ssh/berete_vps` (la clé publique va dans le panneau Hostinger à la création).
- [x] VPS de Yoni chez one.com (Cloud server M, Ubuntu 26.04, 85.190.121.137), `Host berete-vps` (root, `~/.ssh/id_ed25519`),
      SSH par clé seulement (root et administrator), installé, 3D envoyée, clé de déploiement GitHub en place, domaine
      beretejewellers.com (25/11). `deploy/restore.sh --test` relit une sauvegarde dans une base à part. Docker en IPv6 (chaque
      visiteur IPv6 garde son adresse : limites d'essais justes).
- [ ] Boîte e-mail des alertes (`set SMTP_USER SMTP_PASS ALERT_TO`) et clé OpenAI (`set OPENAI_API_KEY`) : Malik les tape.
- [ ] Avant d'ouvrir au public : repo GitHub en privé, droits Dragon Ball, ouvrir le site (admin), puis `launch`.

## Ce que Yoni a demandé le 9/11 — état au 13/11/2026
- [x] Stories façon Instagram, pages pièces avec histoire et fabrication, 6 langues, page Process, contact WhatsApp.
- [x] Visualiseur 3D maison (remplace iJewel3D) : métaux par calque, lumières, zoom sans recentrage, liens privés,
      espace VIP. Fonctionne seulement avec le serveur (pas sur la version Vercel).
- [x] Pierres soudées au métal dans les STL (bague VfB 0542) : retrouvées et reconstituées automatiquement (458 sur la
      0542, aucune fausse sur les autres fichiers). Restent en métal : les cônes de la bande « DFB-POKAL » et les carrés du
      bord de la tête (diamants posés à l'envers ou sertis vides ? à demander à Yoni).
- [x] **Section « Special Project » Inter Milan** (depuis le 23/11 : « Les grandes commandes », sans le dessus qui se soulève, passé dans l'Atelier) sur l'accueil, juste après le film : les **deux bagues** (Inter et VfB,
      qui s'ouvrent toutes les deux sur le trophée) côte à côte, chacune mène à sa page.
- [x] **Histoire complète de la bague Inter** : section « The details » (9 symboles, chacun avec sa photo, 6 langues) :
      6 mois de travail, 20 étoiles + 20 diamants, noir-bleu du maillot, drapeau italien, « Forza Inter », logo Serie A
      avec le 20, « Inter Milan Campione d'Italia », la coupe cachée, la bague devient pendentif. « Made for Inter Milan »
      (Marcus Thuram reste dans les joueurs liés). Textes à faire relire par Yoni.
- [x] **Players = mur de célébrités** (/players et accueil) : photo de chaque joueur recadrée sur lui (16 trouvées dans
      les stories, initiales en or rose pour les 8 autres), nom, club, Instagram. Admin : « Photo de profil » et
      « Instagram » (aucun pseudo rempli : à saisir). Reste : photos de remise des bagues aux joueurs de l'Inter (Yoni).
- [x] Page Boxes : bouton **« Create your own box »** en haut et en bas (WhatsApp pré-rempli).
- [x] Atelier : vidéo d'ouverture remplacée (plan horizontal net, noir et blanc chaud). [ ] Revoir la vidéo IA verticale.
- [x] Photos des pièces : **haute résolution et fond noir en premier** pour les 15 pièces dont Yoni a envoyé les photos.
- [x] WhatsApp : vrai numéro (+971 58 593 0211, 25/11) ; message pré-rempli selon la page et la pièce (21/11, voir plus haut) ; Bracelet et
      Montre ajoutés au configurateur de contact (fait).
- [x] La Maison : biographie (fait), portrait noir et blanc en haut de la page (22/11). [ ] Photos personnelles de Yoni pour
      les citations et les chapitres (il les envoie).
- [ ] Étapes « croquis → 3D » de chaque pièce (Yoni envoie ses étapes).
- [ ] Vidéos IA à refaire par Malik : mécanisme bague → pendentif (plus clair), explication de la bague Inter en voix
      off grave, en anglais, sans longue intro.
- [ ] Mise en ligne : serveur VPS (KVM 2, environ 7,79 $/mois) pour la 3D, l'admin et l'espace VIP ; reprendre le nom
      de domaine de Yoni (chez one.com).

## Attendu de Yoni (bloque le lancement)
Photos personnelles pour La Maison (citations, chapitres ; le portrait est en ligne depuis le 22/11), autres noms des pièces publiées le 20/11 s'il en veut (et leurs
destinataires), photos des étapes de
fabrication, 2-3 fichiers 3D (.3dm de préférence), email, accord sur les visuels Dragon Ball.

## Points relevés à l'analyse du 12/11/2026 (à corriger)
- [x] iPhone (SE, 13, 15 Pro Max) : titre, phrase et 3 boutons entiers sous les bulles, noms qui ne se touchent plus ;
  la barre des stories se cache en descendant, revient en remontant, jamais sur le pied de page.
- [x] Film de l'accueil : un halo sombre derrière chaque phrase.
- [x] Aperçus de liens : image 1200 × 630 par page (photo de la pièce, sinon logo + bague), og:locale par langue.
- [x] Vides noirs sous les tuiles Collections (photos recadrées sur le bijou) ; la capsule VfB est reprise dans le
  Special project.
- [x] Fiche technique : « Shared on request » remplacé par ce que montrent les photos (métal, tailles de pierres), marqué
  « d'après les photos, à confirmer » ; ligne absente quand rien n'est sûr (NZ Ring, JACK, Tulips on Tour).
- [x] Saut de mise en page au chargement (CLS 0,15 sur /fr → 0) ; étiquettes des boutons pour lecteur d'écran ;
  « Made for a private collector ».
- 18 photos principales de pièces sur 35 font moins de 900 px de large (captures de stories) : floues sur grand écran.
- [x] Films de l'accueil et de /process en pleine résolution (1920 × 1080, téléphones 608 × 1080) : nets sur grand écran (19/11/2026).
- [x] Alerte e-mail à la maison pour chaque message et demande de rappel (`server/alerts.ts`) : prête, inactive tant que
  la boîte e-mail (SMTP) n'est pas réglée sur le VPS (20/11/2026).
- [x] Admin : 5 essais de mot de passe puis 15 min d'attente, session de 12 h (20/11/2026).
- Toute la version Vercel est en « noindex » (vercel.json) ; le VPS aussi (`SITE_INDEXING=off`) : `npm run vps -- launch`
  le jour du lancement.
- Le repo GitHub est **public** (code, photos des clients, fichier 3D de Yoni) : le passer en privé.

## À vérifier avec Yoni (photos regardées le 13/11/2026)
Des textes brouillons des pièces ne collent pas aux photos : VfB, les pierres rouges autour du blason sont taillées en
écusson, pas en poire ; Inter, le « 20 » est en or rose poli, pas serti (accroche corrigée : « Twenty stars for twenty
titles ») ; Kenan Yildiz, le médaillon « KY » est au poignet, pas sur la bélière ; OKA, le ballon est sur le K ; Malik
Tillman (croix), le centre est en ronds sertis clos, les baguettes font le cadre ; The Hand, une seule pierre rouge
ovale (le texte dit « rubis ») ; Samuel Ballet, la marque BRT est en relief ; Twisted Link et Safi Link, un seul ton
or rose. Les noms des pierres (rubis…) ne sont jamais écrits : seulement leur couleur.
