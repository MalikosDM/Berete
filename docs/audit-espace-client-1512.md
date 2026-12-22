# The Private Atelier : audit de l'espace client (15/12/2026)

Référence : le cahier des charges de Yoni « Y copie 23 » (`.local/messages-yoni/TOUT-messages-yoni.txt`, lignes 1080 à 1306) et ses
demandes PAT-01 à PAT-26 (`docs/demandes-yoni.md`). Commits : 6bd7ec99 (l'espace complet), 15d0b66f (session admin courte pour les
vérifications), 27e0a385 (finitions iPhone, test en ligne sans compte).

Où c'est vérifié :
- **en local** (le site construit, base locale, Stripe de test simulé) : `tests/espace-client1512.spec.ts` (21 réussis : Chrome,
  Safari, iPhone) et `tests/private-atelier.spec.ts` (parcours complet avec paiement de test) ;
- **en ligne sans compte** : `tests/espace-client1512-online.spec.ts` (9 réussis : Chrome, Safari, iPhone) : la porte des clients sur
  chaque adresse de l'espace, rien à lire sans session, l'API fermée, la section du site ;
- **en ligne avec un compte** (15/12, avec une session admin courte fabriquée dans le serveur) : `tests/espace-client1512.spec.ts`
  21 réussis et `tests/private-atelier-online.spec.ts` 4 réussis (Chrome, Safari, iPhone). Corrigé en chemin : un client connecté qui
  ouvrait l'adresse d'une commande d'un autre voyait la porte de connexion ; il voit maintenant « cette commande n'est pas dans votre
  espace » (rien ne dit si elle existe).

| Demande | État | Où, comment |
|---|---|---|
| PAT-01 priorités : une expérience fiable pour de vraies commandes | FAIT | une seule porte, sessions en base, chaque action vérifiée par le serveur |
| PAT-02 invitation personnelle, accès créé par le client | FAIT | invitation à usage unique qui expire, mot de passe solide, 2e facteur proposé ; les anciens liens `/vip/<lien>` mènent à la création de l'accès (migration testée sur une copie de la base) |
| PAT-03 le client ne voit que ses projets | FAIT | test « a second client sees nothing of the first » : commande, fichiers, messages, inspiration d'un autre client = 404 |
| PAT-04 design 3D interactif | FAIT | onglet Design : tourner, zoomer, toucher deux fois pour recentrer, réalité augmentée seulement si l'appareil sait le faire |
| PAT-05 versions identifiées, ce qui a changé | FAIT | frise des versions « Design v2 · 3 Nov 2026 », « What changed », comparer (les deux tournent ensemble, ou un curseur avant / après) |
| PAT-06 devis lisible dans le projet | FAIT | onglet Quotation & Payment |
| PAT-07 APPROVE FINAL DESIGN et ACCEPT QUOTATION séparés, obligatoires | FAIT | APPROVE seulement sur la dernière version, après confirmation, trace gardée |
| PAT-08 devis figé en PDF + empreinte, devis remplacé | FAIT | PDF et SHA-256 affichés ; un nouveau devis remplace l'ancien et demande une nouvelle acceptation |
| PAT-09 conditions commerciales de Yoni | ATTEND YONI | admin → Private Atelier → Réglages ; tant qu'elles sont vides, l'envoi d'un devis est bloqué |
| PAT-10 paiement après les deux validations | FAIT | PAY 50% DEPOSIT / PAY 100% seulement après APPROVE et ACCEPT |
| PAT-11 montants (1 000 € de design déduits) | FAIT, à confirmer par Yoni | récapitulatif : payé (honoraires de design compris), reste, à régler maintenant |
| PAT-12 Stripe | EN COURS (Malik) | marche avec Stripe de test en local ; en ligne il manque les clés : le client voit « Contact BERETE to confirm your commission » et WhatsApp |
| PAT-13 reçu et e-mail après paiement | FAIT, e-mail EN COURS (Malik) | reçu PDF dans l'espace ; sans boîte e-mail réglée, les e-mails restent lisibles dans l'admin |
| PAT-14 la fabrication ne démarre qu'après commande acceptée et acompte reçu | FAIT | contrôlé par le serveur |
| PAT-15 frise des 10 étapes | FAIT | jauge de 10 traits dans le Salon, frise dans Overview et The Making, libellés de Yoni mot pour mot |
| PAT-16 journal de l'atelier | FAIT | The Making : grands moments, loupe, films jamais avec le son tout seul, vue Stories sur iPhone, filtre par étape |
| PAT-17 messagerie par projet | FAIT | fil par commande, pièces jointes, décisions dans le fil, « Seen by the house », brouillon gardé |
| PAT-18 notifications | FAIT | cloche : nouvelle version, devis prêt, paiement reçu, étape, moment, message, réponse, document ; chacune mène au bon onglet ; e-mails sobres avec un lien ; messages WhatsApp automatiques préparés mais éteints |
| PAT-19 WhatsApp toujours là | FAIT | bouton rond sur chaque écran, « Write to Berete on WhatsApp » sur chaque commande |
| PAT-20 l'équipe gère clients, projets, accès, dépôts | FAIT | admin Private Atelier ; aperçu « vu par le client » onglet par onglet ; journal rapide depuis le téléphone (brouillon puis publié) ; matières autorisées en cases à cocher |
| PAT-21 tableau de bord | FAIT | ce qui attend le client, demandes sans réponse (avec leurs points sur la 3D), inspiration reçue, designs à valider, devis, paiements, étapes |
| PAT-22 une fonction seulement si elle marche | FAIT | chaque partie derrière son interrupteur dans l'admin ; sans clés, le paiement est caché |
| PAT-23 à 25 AI Creation Studio | ÉTEINT (pas de clé OpenAI en ligne) | s'il a servi à créer le projet, ses concepts apparaissent sous « Your first concepts » avec le message de Yoni |
| PAT-26 métaux et pierres autorisés sur la 3D | FAIT | seulement les métaux et pierres cochés par la maison, avec un fondu ; test « the 3D: only the allowed metals and stones » |

En plus de ses demandes (brief de Malik du 15/12) : le Salon (« Welcome back », une carte par commande, une seule prochaine action),
The Art of Setting (12 techniques, noms officiels jamais traduits, « I'd love this for my piece » qui écrit dans le fil avec la macro),
From the Atelier (pièces publiées racontées par leur fabrication, filtres type / sertissage / métal, « You may also like »), Inspiration
Board (enregistrer, noter, envoyer à une commande ou pour une nouvelle consultation ; la maison le voit), client de démonstration
marqué DEMO partout, sans paiement ni e-mail, supprimé en un clic.

## Reste à faire

- **Malik** : les clés Stripe (`npm run vps -- set STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET STRIPE_PUBLISHABLE_KEY`) et le webhook
  `https://beretejewellers.com/api/stripe/webhook` ; la boîte e-mail (`npm run vps -- set SMTP_USER SMTP_PASS ALERT_TO`).
- **Yoni** : ses conditions commerciales et son échéancier ; confirmer le calcul de l'acompte (50 % du total, les 1 000 € de design
  comptés dedans) ; relire les nouveaux libellés (ci-dessous) et leurs traductions.
- **Client de démonstration en ligne** : créé le 15/12 ; ses identifiants sont dans `.local/demo-espace-client.txt` sur le Mac de Malik
  (jamais dans Git). À supprimer dans l'admin : Private Atelier → Réglages → Client de démonstration → Supprimer.

## Nouveaux libellés à faire relire par Yoni (anglais, puis français)

Ses libellés à lui restent mot pour mot : THE PRIVATE ATELIER, APPROVE FINAL DESIGN, ACCEPT QUOTATION, PAY 50% DEPOSIT, PAY 100%,
les 10 étapes. Les noms officiels des sertissages ne sont jamais traduits. Nouveaux, en anglais sobre :

| Anglais | Français |
|---|---|
| The Salon | Le Salon |
| The Art of Setting | L'Art du sertissage |
| From the Atelier | Depuis l'atelier |
| Inspiration Board | Carnet d'inspiration |
| Welcome back, … | Ravis de vous retrouver, … |
| Next step for you | Votre prochaine étape |
| Approve your final design / Review and accept your quotation / Settle your payment | Approuvez votre design final / Consultez et acceptez votre devis / Réglez votre paiement |
| Your piece is in the hands of our artisans. | Votre pièce est entre les mains de nos artisans. |
| Latest from the atelier | Dernières nouvelles de l'atelier |
| Overview · Design · Quotation & Payment · The Making · Messages · Documents | Vue d'ensemble · Design · Devis et paiement · La fabrication · Messages · Documents |
| An action awaits you | Une action vous attend |
| Estimated delivery | Livraison estimée |
| Your first concepts | Vos premiers concepts |
| The versions · What changed | Les versions · Ce qui a changé |
| Save this view | Enregistrer cette vue |
| Side by side · Before and after · Turn one, the other follows. | Côte à côte · Avant et après · Tournez l'une, l'autre suit. |
| Your requests and the answers of the house | Vos demandes et les réponses de la maison |
| Only the latest version can be approved. | Seule la version la plus récente peut être approuvée. |
| Your summary · Paid · Design fee included · Remaining · Due now · History and receipts | Votre récapitulatif · Réglé · Honoraires de design compris · Reste à payer · À régler maintenant · Historique et reçus |
| Moments from the atelier · View as stories · All steps | Les moments de l'atelier · Voir en stories · Toutes les étapes |
| Seen by the house · Your draft is kept. | Lu par la maison · Votre brouillon est conservé. |
| Certificate · Care guide · Receipt | Certificat · Guide d'entretien · Reçu |
| I'd love this for my piece | Je l'aimerais pour ma pièce |
| Save to my Inspiration Board · Send my Inspiration Board · A new consultation | Ajouter à mon carnet d'inspiration · Envoyer mon carnet d'inspiration · Une nouvelle consultation |
| Its making · The films · View its page · You may also like · All the creations | Sa fabrication · Les films · Voir sa page · Vous aimerez aussi · Toutes les créations |
| A new design version is ready · Your quotation is ready · Your payment has been received · Your piece reached a new step · A new moment from the atelier · A new message from the house | Une nouvelle version du design est prête · Votre devis est prêt · Votre paiement a bien été reçu · Votre pièce a franchi une nouvelle étape · Un nouveau moment de l'atelier · Un nouveau message de la maison |
| Your space now lives in The Private Atelier: your commission, its steps and your pieces in 3D are waiting for you there. · Create my access | Votre espace se trouve désormais dans le Private Atelier : votre commande, ses étapes et vos pièces en 3D vous y attendent. · Créer mon accès |
| The client would like to explore the Phantom Setting for this piece (message dans le fil, pour la maison) | (gardé en anglais : le nom officiel du sertissage) |

La liste complète (157 libellés, les six langues) est dans `src/i18n/atelier/<langue>.ts`, bloc `space`.

Captures (client et admin, ordinateur 1440 et iPhone 390) et une planche par écran : `~/Site Yoni/05 Vérifications du site/Captures de Claude Code/2026-12-15 - espace client/`
(`client/`, `admin/`, `planches/` ; `.local/scripts/shots-1512-espace.mjs`, `.local/scripts/planche-1512-espace.py`).
