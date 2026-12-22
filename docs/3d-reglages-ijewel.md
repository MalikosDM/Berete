# Le « réglage parfait » du moteur 3D : les valeurs d'iJewel, une par une

État au 16/12/2026. Le nouveau moteur 3D du site (`src/viewer/tp/`) reprend **toutes les valeurs de la scène par défaut de
l'éditeur iJewel3D** (leur fichier publié `scenesettings.vjson`, lu le 16/12/2026). Seuls des nombres et des interrupteurs sont
repris ; leur code compilé n'est pas copié et leurs fichiers d'éclairage ne sont jamais sur le site ni dans Git (voir
« Éclairages »). Les valeurs sont dans `src/viewer/tp/scene.ts` ; ce document les donne avec les nôtres à côté quand elles
diffèrent, et pourquoi.

Le moteur : **threepipe** 0.8 et **@threepipe/webgi-plugins** 0.9 (licence Apache 2.0, `THIRD_PARTY_LICENSES.md`), tels qu'ils
sont publiés sur npm. Les diamants sont dessinés par notre propre extension (`src/viewer/gems/`), pas par la leur.

**Seul le fond change d'une page à l'autre** (le noir de la maison, un univers, le fond choisi par le client) ; la lumière, le
métal et les pierres restent ce réglage.

## Caméra

| Réglage | iJewel | Berete | Note |
|---|---|---|---|
| Angle de vue | 25° | 25° | Les vues enregistrées avec l'ancien moteur (30°) sont converties (même cadrage). |
| Amortissement | oui, 0,08 | idem | |
| Vitesse du zoom | 0,15 (max 0,2) | idem | |
| Vitesse de rotation | 2 | idem | |
| Déplacement latéral | 1, dans le plan de l'écran | idem | Coupé quand l'admin l'interdit. |
| Distance la plus proche / lointaine | 0,35 / 1000 | 0,35 / limites de l'admin | Les limites de l'admin passent dans l'échelle du moteur. |
| Taille du bijou | rayon 2 (mise à l'échelle auto) | rayon 2 | Les effets (reflets, ombre) sont réglés pour cette taille. |

## Scène

| Réglage | iJewel | Berete | Note |
|---|---|---|---|
| Intensité de l'éclairage | 1 | 1 | |
| Lumière fixée à la vue (Fixed Env Direction) | oui | oui | La lumière tourne avec la caméra : les reflets restent beaux sous tous les angles. |
| Fond | blanc | celui de la page | La seule différence voulue. |
| Tons (Tone Mapping) | ACES Filmic (4) | idem | |
| Exposition / saturation / contraste | 1 / 1 / 1,1 | idem | |
| Fond hors des tons | oui | oui | |

## Effets

| Effet | Valeurs iJewel | Berete |
|---|---|---|
| Image affinée à l'arrêt (Progressive) | 32 images, décalées (jitter) | idem |
| Anticrénelage en mouvement (TAA) | retour 0,88 / 0,97 | idem |
| Reflets à l'écran (SSR) | intensité 1, puissance 1,1, tolérance 0,5, 16 pas, rayon auto, masque des rayons de face −0,2 | idem |
| Ombre douce des creux (SSAO) | intensité 0,25, rayon 1, biais 0,001, chute 1,3, netteté 0,3, flou | idem |
| Lueur (Bloom) | seuil 2, seuil doux 0,5, intensité 0,2, 4 itérations, rayon 0,6, puissance 1 | idem |
| Fondu des images (FrameFade) | oui | idem |

Sur téléphone et sans carte graphique : ni reflets à l'écran, ni ombre des creux, ni TAA, ni lueur, ni fondu (l'image affinée
reste), 4 rebonds dans les pierres, 1,5 pixel par point au plus.

## Sol

| Réglage | iJewel | Berete |
|---|---|---|
| Taille | 8 | 8 |
| Ombre cuite | oui, 400 images d'une lumière tirée au hasard au-dessus du bijou | idem |
| Lumière de l'ombre | intensité 10, ombre 1024 × 1024, rayon 10, proche 1,5, loin 20, cadre 4 ; focus 0,64, étalement 1, distance 20, direction presque verticale | idem |
| Matière du sol | blanc, rugosité 1, opacité 0,95 | idem, couleur du fond quand il est clair |
| Reflet du sol | non | non |
| Caméra au-dessus du sol | oui | oui |
| Quand | toujours (fond blanc) | seulement sur un fond clair (sur un fond sombre, l'ombre blanche se verrait) |

## Vues

Leurs trois vues (côté, dessus, trois-quarts), 1 s, « easeInOutSine », sphérique, pause 0,2 s. Sur le site : les vues de
l'admin d'abord (Face, Côté, Dessus et celles que Yoni enregistre).

## Métaux

| Métal | iJewel (couleur, poli) | Berete |
|---|---|---|
| Or blanc | #c8c8c8, rugosité 0, métal 1 | idem |
| Or jaune | #fac484 | idem |
| Or rose | #eaaa80 | idem |
| Or 14 ct, platine, palladium, argent, rhodium noir | (absents) | la couleur de leur famille ci-dessus, déplacée comme nos alliages mesurés (`metalColor` de `scene.ts`) |
| Finitions | (poli) | satiné 0,3, brossé 0,22, martelé 0,12, vieilli 0,4 de rugosité |

Mesuré sur leurs images (16/12) : écart de couleur du métal (ΔE 2000) **2,6 en moyenne** (avant : 11,6). Détail dans
`~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-16 - 3D comme iJewel/mesures.txt`.

## Pierres (WEBGI_materials_diamond)

| Réglage | Diamant | Saphir | Rubis | Émeraude | Saphir jaune | Diamant noir |
|---|---|---|---|---|---|---|
| Couleur | #ffffff | #6ab2e4 | #e14276 | #22dfa3 | #ffeebc | #0d0d0d |
| Intensité de l'éclairage | 1,3 | 1 | 1 | 1 | 1,3 | 1,3 |
| Éclairage (index) | 0 | 1 | 1 | 1 | 1 | 0 |
| Indice de réfraction | 2,42 | 1,77 | 1,77 | 1,58 | 1,77 | 2,42 |
| Rebonds | 5 | 5 | 5 | 5 | 5 | 5 |
| Dispersion (feu) | 0 | 0 | 0 | 0 | 0 | 0 |
| Absorption | 1 | 1,6 | 1,8 | 1,6 | 0,9 | 8 |
| Gamma | 1 | 1 | 1 | 1 | 1 | 1 |
| Renfort RGB | 1 / 1 / 1 | 1 / 1 / 1,2 | 1,3 / 0,16 / 0,9 | −0,3 / 1 / 1 | 1,5 / 1,3 / 0 | 1 / 1 / 1 |
| Reflet de surface | 0,5 | 0,5 | 0,5 | 0,5 | 0,3 | 0,5 |
| Facteurs de forme (squash / geometry) | 0,98 / 0,5 | idem | idem | idem | idem | idem |
| Éclairage orienté | 0 | 0 | 0 | 0 | 0 | 0 |
| Transmission | 0 | 0 | 0 | 0 | 0 | 0 |

Ce que fait le site en plus, et pourquoi :
- **8 rebonds pour les tailles à degrés** (émeraude, baguette, Asscher) : leur lumière fait plus de chemin avant de sortir.
- **Rayon posé sur la facette** (`exact`, ordinateur seulement) : la carte de la taille garde aussi la distance au centre ; plus
  proche de leurs images sur les pavés (mesuré dans le cadre des pierres seules : OKA 0,67 → 0,69, octogone 0,70 → 0,72).
- **Carte de la taille** : 1 024 pour 4 pierres au plus, 512 jusqu'à 400, 256 au-delà, partagée par toutes les pierres de même
  taille (cacheKey) ; une grosse pierre seule ou non convexe est suivie sur ses propres facettes.
- **Jamais moins de 4 rebonds** : avec 2 ou 3, la lumière de beaucoup de brillants sort par la culasse, vers le bas sombre, et
  les pierres noircissent (mesuré sur la bague VfB).
- Couleurs du client : diamant blanc, jaune, rose, champagne, noir ; saphir bleu et rose ; rubis ; émeraude. Une couleur
  libre devient un saphir teinté (sa couleur à mi-chemin du blanc).
- Les anciens réglages d'une pierre faits dans l'admin (indice, feu, rebonds…) passent dans le nouveau moteur quand ils
  diffèrent des anciens défauts.

## Éclairages

Le métal et les pierres ont chacun leur éclairage, **dessinés par notre code** (`src/viewer/hdri/ijewel.ts`, fichiers faits par
`npm run hdri` → `public/hdri/berete/`) sur le même plan que ceux de leur scène :

| Pour | iJewel | Berete | Ce qu'il contient |
|---|---|---|---|
| Métal | lightmap-2 | `studio-ref` (2 048 × 1 024, et 1 024 pour les téléphones) | un studio dégradé du haut vers le bas, quatre panneaux plats aux bords nets autour du bijou (deux grands face à face, deux plus étroits entre eux), un halo doux au-dessus, un petit point chaud |
| Pierres | env-gem-002 | `gem-salon` (2 048 × 1 024, et 1 024) | une pièce claire, des tubes de lumière au plafond et au sol, des lampes rondes (lustre, spots), des fenêtres de nuit sombres, quelques panneaux colorés |

Leurs fichiers HDR publics ont été téléchargés **sur le Mac seulement**, pour mesurer (positions, tailles, niveaux :
`.local/scripts/ij-fit-metal.py`, `.local/scripts/ij-fit-gem.py`, résultats `src/viewer/hdri/ij-metal.json` et `ij-gem.json`) ;
aucun de leurs pixels n'est gardé, leurs fichiers ne vont jamais dans Git ni sur le site.

Résultat sur les 6 pièces de test (même angle, même taille d'image) : ressemblance des pierres (SSIM dans le bijou) **0,66**
avec nos éclairages (0,69 avec les leurs : l'écart qui reste vient surtout des pierres), **0,20 avant**. L'objectif de 0,9
n'est pas atteint.

## Vitesse

- Ordinateur : 60 images par seconde pour une pièce légère ; image affinée en 0,5 s environ (32 images).
- Si les images arrivent trop lentement (`src/viewer/tp/quality.ts`), le dessin s'allège tout seul, par étapes, jamais plus
  lourd ensuite : 4 rebonds, puis moins de pixels (1,5, puis 1 pixel par point sur ordinateur ; 0,75 au plus bas sur
  téléphone). La bague VfB (458 pierres reconstituées) : 2,5 → environ 30 images par seconde (ancien moteur : 14).
- Le moteur (threepipe et nos pierres) est chargé seulement quand une 3D s'affiche : 509 Ko compressés.

## Finitions du 17/12/2026

**Cadrage** (`frameSphere` de `src/viewer/tp/TpStage.tsx`) : à l'ouverture, et après Face, Profil, Dessus ou un double appui, la
caméra se place à la distance où la sphère qui entoure tout le bijou (tous ses points) tient dans 80 % du cadre, en hauteur comme
en largeur (angle de vue réel de 25°, rapport du cadre) : il reste au moins 10 % libre de chaque côté, sous tous les angles. Le
bijou se cadre dans la bande que laissent les boutons du haut (Front / Side / Top) et du bas (« Drag to turn », boutons) : le
visualiseur les mesure (`insets` de `TpStage`, `data-viewer-top`, `data-viewer-foot` dans `JewelViewer.tsx`) et la caméra glisse
vers le haut ou le bas d'autant. Recadré quand le cadre change de taille, jusqu'au premier geste. Le rectangle du bijou à l'écran est
écrit sur la toile (`data-jewel-rect`) pour les tests. « Drag to turn » : en bas du cadre, au-dessus des boutons, parti au premier
geste ou après 3 s, une seule fois par visite (`sessionStorage` « bj-drag-to-turn »).

**Pierres** (`src/viewer/gems/DiamondPlugin.ts`) : chaque pierre par la carte de sa taille (`fast`), comme leur éditeur ; taille de
la carte d'après la taille de la pierre dans le bijou (`mapSizeBySize` de `cube.ts` : 1 024 / 512 / 256 / 128) ; les pierres d'un
calque enregistrées une par une partagent une carte (512 au plus). Une pièce dont un maillage contient plusieurs pierres soudées
en bloc (la bague VfB, rangées entières) reçoit 1,55 fois plus de lumière (`BLOCK_GAIN`, `stonesIn`) : dessinées par une carte du
bloc entier, elles en renvoyaient moitié moins que les leurs (médiane 0,25 contre 0,50). Mémoire des cartes de la VfB : 4,7 Go → 152 Mo.

**Métal** (`keepGroundOutOfSize` de `src/viewer/tp/engine.ts`) : le sol n'entre plus dans la taille de la scène ; les reflets à
l'écran se règlent sur la taille du bijou seul (octogone de biais : ΔE de l'or rose 10,7 → 0,3).

**Mesures** (6 pièces × 3 vues, nos éclairages, contre leurs images ; `.local/scripts/tp-measure.py`, planches
`~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-17 - 3D comme iJewel, finitions/planche-*.jpg`, chiffres et raisons vue par vue dans `mesures.txt`) : SSIM moyen 0,663 (16/12)
→ 0,689 ; vues à 0,8 ou plus 4 → 6 sur 18 ; or rose ΔE moyen 2,6 → 1,5, sous 3 sur 14 vues sur 15 (toutes sauf l'OKA de biais, 8,8 : même teinte,
leurs creux des plaques noirs, les nôtres gris) ; or blanc sous 3 sur 5 vues sur 6, sauf le bracelet de biais (3,5 : l'ombre entre les
maillons plus claire chez nous). Essayés sans gain, gardés hors du site : éclairage des pierres recalé sur leurs niveaux,
lumière qui sort de la pierre en une fois, plus de rebonds partout, ombre des creux plus forte (noircit l'octogone).
