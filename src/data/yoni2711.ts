/*
 * The definitive texts of Yoni (26-27/11/2026), word for word in English: copied by a script from the brief of Malik (the blocks
 * are kept as they came in tests/fixtures/yoni-2711.json, which the test of the pages compares with what they show). Each
 * other language translates them in src/i18n/content/<lang>.ts, keyed by the English text.
 *   story    the paragraphs of « The Vision Behind the Creation » (its first one, the line of the piece, set apart as its lead);
 *   specs    « Composition & Craftsmanship », [label, value]: a label in capitals is a line of the composition (a value whose first
 *            line is a figure is shown large), an empty label a free line ("⸻": a fine rule), a label in small letters a note;
 *   details  « The Art of Detail », [title, text], each beside the photo that shows it (src/data/magazine.ts).
 */
import { SAFE_LINK_DETAILS, SAFE_LINK_SPECS, SAFE_LINK_STORY, SAFE_LINK_TEXTS } from "./safeLink.js";

type Texts = { story: string[]; specs?: [string, string][]; details?: [string, string][] };

export const YONI: Record<string, Texts> = {
  // The signature chain of the house (Yoni, brief « The Safe Link », 2/12/2026): src/data/safeLink.ts.
  "the-safi-link": { story: SAFE_LINK_STORY, specs: SAFE_LINK_SPECS, details: SAFE_LINK_DETAILS },
  "kevin-schade-dragon-ball-pendant": {
    story: [
      "Created for Kevin Schade, a passionate Dragon Ball Z admirer, this piece began with a challenge: to reinterpret Goku's iconic Genki Dama through high jewellery.",
      "The Spirit Bomb draws energy from living beings and the world around them, uniting different sources into one collective force.",
      "We translated this philosophy through contrasting gemstone cuts, settings and orientations. Even the inverted diamonds represent the unseen contributions that form this energy.",
      "But to us, energy was never meant to remain still.",
      "We therefore engineered the Spirit Bomb to rotate, transforming symbolism into movement.",
      "Beneath it, Goku channels this collective power, surrounded by the seven Dragon Balls.",
      "Every stone, every setting, every movement has a purpose.",
    ],
    specs: [
      ["", "A fusion of sculptural artistry, precision stone setting and mechanical innovation."],
      ["THE COMPOSITION", "Goku beneath the Spirit Bomb, surrounded by the seven Dragon Balls, each bearing its distinctive number of stars."],
      ["THE MECHANISM", "A custom-engineered rotating Spirit Bomb, bringing movement to the heart of the creation."],
      ["DIAMOND CUTS & COMPOSITION", "Round, emerald, baguette and princess cuts, carefully combined to create a multidimensional composition."],
      ["SETTING TECHNIQUES", "Pavé, channel, bezel and reverse settings, each chosen for its distinct visual expression."],
      ["", "⸻"],
      ["MATERIALS & GEMSTONES", "Gold: 10K · 137.47 g\nVVS Round Diamonds: 51.486 ct\nAquamarine: 14.254 ct"],
      ["", "⸻"],
      ["", "Created Exclusively for Kevin Schade."],
    ],
    // Its details, the validated sentences of Yoni's text of 23/11/2026 (git ec2d9c67), each beside its close-up (27/11/2026:
    // « The Art of Detail » back, nothing rewritten): the sphere and its cuts, Goku, the seven Dragon Balls, the cuts turned.
    details: [
      ["", "At its center, the energy sphere is composed of multiple diamond cuts; round, emerald, and princess, set through different techniques: classic, bezel, channel, and reverse settings."],
      ["", "Beneath the sphere stands Goku, the conduit rather than the source."],
      ["", "Surrounding him are the seven Dragon Balls, symbols of balance, destiny, and collective hope, completing the universe."],
      ["", "Each cut, each orientation, represents a different form of life contributing its energy.\nEven the reverse-set stones placed upside down reflect the unseen forces that give without being visible."],
    ],
  },
  "vfb-stuttgart-dfb-pokal-2025": {
    story: [
      "Some victories deserve more than a memory.",
      "Created to immortalise VfB Stuttgart's historic 2025 DFB-Pokal triumph, this championship ring transforms the club's identity and its players' achievements into high jewellery.",
      "Stuttgart's iconic white jersey and signature red chest stripe are reinterpreted through contrasting white baguette-cut diamonds and deep-red gemstones, with each ring personalised with the player's name and number.",
      "The club's crest, surrounded by diamonds, crowns the design, while \"Furchtlos und treu\" honours its enduring spirit.",
      "But the most extraordinary detail lies within.",
      "An intricate opening mechanism reveals a miniature DFB-Pokal trophy sculpted in rose gold, concealing the ultimate symbol of victory inside the ring itself.",
      "A victory celebrated on the outside. Immortalised on the inside.",
    ],
    specs: [
      ["GOLD WEIGHT", "42.45 g"],
      ["DIAMONDS", "11.252 ct\nRound · Baguette · Emerald · Kite Cuts"],
      ["RUBIES", "3.141 ct\nBullet · Round · Emerald Cuts"],
      ["TOTAL GEMSTONE WEIGHT", "14.393 ct"],
      ["HIDDEN MECHANISM", "Removable ring top revealing a miniature DFB-Pokal trophy sculpted in rose gold."],
      ["PERSONALIZATION", "Individual player name and shirt number."],
    ],
    details: [
      ["THE JERSEY, REIMAGINED", "Stuttgart's iconic white jersey and red chest stripe are reinterpreted through contrasting diamonds and deep-red gemstones. Each ring carries its player's name and number."],
      ["THE CLUB'S IDENTITY", "At the heart of the design, the enamelled VfB Stuttgart crest is framed by a shield-shaped composition of red gemstones, a tribute to the club's identity."],
      ["THE HIDDEN VICTORY", "Beneath the removable crown lies a miniature DFB-Pokal trophy sculpted in rose gold. An intricate mechanism transforms the ring into a lasting tribute to victory."],
    ],
  },
  "campione-d-italia-2023-2024": {
    story: [
      "Twenty titles. One historic moment.",
      "Born from a special project initiated by Marcus Thuram alongside Hakan Çalhanoğlu and Marko Arnautović, this ring was conceived to immortalise Inter Milan's historic 20th Scudetto.",
      "Twenty stars and twenty diamonds surround the iconic crest, celebrating the club's championship legacy.",
      "The Nerazzurri's black-and-blue identity, Italy's tricolour and personalised player details unite history and individuality within one creation.",
      "Beyond its design lies an unexpected transformation.",
      "The ring's crown detaches to become a necklace pendant, revealing a miniature Serie A trophy concealed beneath.",
      "Twenty championships. One creation. A legacy made tangible.",
    ],
    specs: [
      ["GOLD WEIGHT", "53.39 g"],
      ["VVS DIAMONDS", "15.916 ct\nRound · Emerald Cuts"],
      ["FINISHING", "Custom Enamel Detailing"],
      ["MECHANISM", "Detachable ring top, wearable as a pendant, revealing a hidden miniature Serie A trophy."],
    ],
    details: [
      ["01 · TWENTY STARS, TWENTY DIAMONDS", "One star and one diamond for each of Inter Milan's twenty Serie A titles."],
      ["02 · THE NERAZZURRI COLORS", "The club's iconic black-and-blue stripes reinterpreted around the ring's crown."],
      ["03 · THE ITALIAN IDENTITY", "Italy's green, white and red tricolor, complemented by the club's commemorative inscriptions."],
      ["04 · A PERSONAL LEGACY", "Each ring personalized with the player's name and shirt number."],
      ["05 · THE HISTORIC TWENTIETH", "The Serie A emblem accompanied by the number 20, commemorating Inter's twentieth league title."],
      ["06 · BEYOND THE RING", "The detachable crown transforms into a necklace pendant, revealing a miniature Serie A trophy concealed beneath."],
    ],
  },
  "kenan-yildiz-celebration-pendant": {
    story: [
      "A signature celebration. Immortalised in diamonds.",
      "Inspired by Kenan Yıldız's distinctive goal celebration, this pendant transforms a personal gesture into a lasting expression of identity.",
      "The crossed hands, instantly recognisable on the football pitch, are recreated in a sculptural composition, capturing the movement and character of the original gesture.",
      "Every curve is carefully shaped, with diamonds following the contours of the hands and contrasting stone cuts bringing depth to the creation.",
      "More than a representation of a celebration, the piece captures something uniquely his.",
      "A moment on the pitch. A signature beyond it.",
    ],
  },
  "noah-okafor-oka-pendant": {
    story: [
      "His name. His origins. His game.",
      "The first creation for Noah Okafor began through a mutual friend whose Swiss military service inspired an unexpected design direction: camouflage.",
      "Layered across the diamond-set OKA initials, the camouflage conceals two maps: Nigeria within the O and Switzerland within the K, honouring both sides of his heritage.",
      "Between the letters, a miniature football rotates, bringing movement to the sport that defines his career.",
      "Paired with a bespoke two-tone Cuban chain, the creation transforms three simple letters into something deeply personal.",
      "More than a name. An identity hidden in plain sight.",
    ],
    specs: [
      ["TOTAL GOLD WEIGHT", "628.09 g"],
      ["TOTAL DIAMOND WEIGHT", "132.444 ct"],
      ["OKA PENDANT", "Gold Weight: 196.53 g\nDiamonds: 69.267 ct\nRound · Emerald Cuts\nPavé · Phantom Settings\nDimensions: 110.10 mm wide × 47.67 mm high (excluding bail)"],
      ["TWO-TONE CUBAN CHAIN", "Gold Weight: 431.56 g\nDiamonds: 63.177 ct\nRound · Baguette Cuts\nChannel-set Baguette Diamonds\nWidth: 20 mm\nLength: 55 cm"],
      ["SPECIAL MECHANISM", "Rotating football integrated between the OKA initials."],
    ],
    details: [
      ["01 · CAMOUFLAGE, REIMAGINED", "Inspired by Swiss military service, polished rose-gold camouflage patterns are layered over the diamond-set initials, creating depth and contrast."],
      ["02 · TWO HIDDEN COUNTRIES", "Concealed within the camouflage are two maps: Nigeria inside the O and Switzerland inside the K. A subtle tribute to Noah's heritage."],
      ["03 · THE ROTATING FOOTBALL", "Positioned between the O and K, a miniature football rotates, representing Noah's passion and career."],
      ["04 · THE ART OF SETTING", "Phantom-set emerald-cut diamonds define the O and A, while round pavé diamonds shape the K. Rose-gold frames and larger diamonds along the borders complete the composition."],
      ["05 · THE TWO-TONE CUBAN", "A bespoke 20 mm-wide, 55 cm-long Cuban chain combining white and rose gold, with baguette diamonds arranged in channel settings across every link."],
    ],
  },
  "noah-okafor-jersey-pendant": {
    story: [
      "His celebration. His roots. His legacy.",
      "Created for Noah Okafor, this monumental pendant transforms his signature crossed-arms goal celebration into an extraordinary piece of high jewellery.",
      "Standing over 13 centimetres tall, the creation brings together his Swiss and Nigerian heritage through intricate gemstone compositions and symbolic details.",
      "On the reverse, OKA 4 forms a personal interpretation of his surname, crowned by a tribute to family and legacy.",
      "Suspended from BERETE's detachable Safi Link, the creation moves beyond conventional jewellery, designed to be worn as a statement or displayed as a personal trophy.",
      "A moment on the pitch, immortalised beyond it.",
    ],
    specs: [
      ["GOLD WEIGHT", "421.30 g"],
      ["VVS DIAMONDS", "495.333 ct"],
      ["STONE CUTS", "Round · Pear · Hexagon · Oval · Baguette · Trillion Cuts"],
      ["COLORED GEMSTONES", "24.114 ct\nRubies · Tsavorites"],
      ["DIMENSIONS", "131.61 × 108.57 mm"],
      ["CONSTRUCTION", "Detachable XXL pendant with convertible Safi Link chain."],
    ],
    details: [
      ["THE SIGNATURE CELEBRATION", "Noah's crossed-arms goal celebration recreated in jewellery."],
      ["TWO FLAGS, ONE IDENTITY", "Swiss emblem and Nigerian flag, both featuring Phantom-set baguette stones."],
      ["THE NIGERIAN STRIPES", "Green, white and green shoulder stripes."],
      ["OKA 4", "The personalized name and number forming a play on \"Okafor.\""],
      ["THE CROWN", "A symbol of legacy and his four siblings."],
      ["THE ART OF SETTING", "Mosaic-set rose-gold arms, hexagon-cut stones on the sleeves, and contrasting diamond settings across the jersey."],
      ["THE SAFI LINK", "Removable chain that can be closed and worn independently."],
      ["BEYOND JEWELLERY", "The oversized pendant can also be displayed as a personal trophy."],
    ],
  },
  "noah-okafor-octagon-pendant": {
    story: [
      "Two letters. One identity.",
      "Following his first OKA creation, Noah Okafor returned to BERETE with a new vision: something more compact, yet equally personal.",
      "This time, the design centred around his initials, N and O, brought together in a sculptural octagonal composition.",
      "White and rose gold create a deliberate contrast, while Phantom-set baguettes, claw-set emerald cuts and bezel-set pear diamonds introduce different dimensions of light.",
      "Paired with diamond tennis chains, the creation reflects the same individuality as his first commission, expressed through a more refined silhouette.",
      "A signature made personal. An identity expressed in diamonds.",
    ],
    specs: [
      ["GOLD WEIGHT", "47.50 g"],
      ["VVS DIAMONDS", "21.434 ct\nRound · Emerald · Baguette · Pear Cuts"],
      ["SETTING TECHNIQUES", "Phantom · Claw · Bezel · Mosaic"],
      ["ACCOMPANYING TENNIS CHAINS", "Double-row tennis chains featuring 0.50 ct round diamonds per stone, presented in white and rose gold versions."],
    ],
    details: [
      ["01 · THE LETTER O", "Crafted in white gold, the O features Phantom-set baguette diamonds, with claw-set emerald-cut diamonds adding depth to the composition."],
      ["02 · THE LETTER N", "Sculpted in rose gold, the N combines a mosaic-set foundation with pear-shaped diamonds in bezel settings."],
      ["03 · TWO METALS, ONE IDENTITY", "The contrast between white and rose gold brings Noah's two initials together in a distinctive octagonal composition."],
      ["04 · THE TENNIS CHAINS", "Double-row tennis chains featuring 0.50 ct round diamonds per stone, presented in white and rose gold versions."],
    ],
  },
  "marcus-thuram-t-serpent-pendant": {
    story: [
      "An evolving signature. A new identity.",
      "For Marcus Thuram, the letter T has become a personal signature, reimagined through several creations with BERETE.",
      "For its latest evolution, we drew inspiration from Inter Milan's iconic serpent, transforming his shirt number 9 into a sculptural, snake-inspired form intertwined with his initial.",
      "The white-gold T contrasts with a rose-gold 9, whose layered pear-shaped diamonds recreate the texture of serpent scales through our distinctive Serpent Bezel Setting.",
      "Through our Float Setting, partially embedded baguette diamonds extend beyond the metal's edges, introducing an unexpected architectural dimension.",
      "A deep red pear-shaped ruby completes the composition.",
      "A signature in constant evolution. An identity expressed through jewellery.",
    ],
    specs: [
      ["GOLD WEIGHT", "171.90 g"],
      ["VVS DIAMONDS", "44.328 ct\nRound · Baguette · Pear Cuts"],
      ["RUBIES", "3.385 ct\nPear Cut"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["SETTING TECHNIQUES", "Mosaic · Pavé · Serpent Bezel Setting · Float Setting"],
      ["TOTAL GEMSTONE WEIGHT", "47.713 ct"],
    ],
    details: [
      ["01 · THE DIAMOND MOSAIC", "The white-gold T features round diamonds in varying sizes, creating depth and texture through a carefully arranged mosaic."],
      ["02 · THE FLOAT SETTING", "Baguette-cut diamonds are partially embedded in the metal, with their exposed ends extending beyond its edges, creating the illusion of floating diamonds.\nThis distinctive technique frames the T and contributes to the pointed detailing of the number 9."],
      ["03 · THE SERPENT BEZEL SETTING", "The rose-gold 9 features overlapping layers of pear-shaped diamonds, individually secured in bezel settings to recreate the natural texture of serpent scales.\nA signature artistic feature of the T9 creation."],
      ["04 · THE RUBY EYE", "A pear-shaped ruby, framed by pavé diamonds, forms the focal point of the serpent-inspired composition."],
      ["05 · TWO ELEMENTS, ONE SIGNATURE", "The white-gold T and rose-gold 9 come together in a sculptural design representing Marcus Thuram's initial and shirt number."],
    ],
  },
  // Yoni's texts of 27/11/2026 (afternoon), word for word (tests/fixtures/yoni-2711b.json): the AngeL Pendant of Deniz Undav and
  // the AS Pendant of Angelo Stiller (a label in capitals without value: the title of a group of its composition).
  "deniz-undav-l-pendant": {
    story: [
      "An initial. An angel. A meaning beyond words.",
      "Created exclusively for Deniz Undav, the AngeL Pendant was conceived as a deeply personal expression of family and love.",
      "The letter L, representing his daughter's initial, takes shape in a sculptural three-dimensional design, entirely covered in diamonds.",
      "Resting gently against the letter, a rose-gold angel introduces a softer dimension to the creation.",
      "Its presence carries a meaning that goes beyond what can be seen, a quiet symbol of love, protection and an everlasting connection.",
      "Two elements brought together in one creation, where craftsmanship becomes a personal expression of what matters most.",
      "Some stories are not meant to be told. Only carried.",
    ],
    specs: [
      ["GOLD WEIGHT", "69.90 g"],
      ["VVS DIAMONDS", "23.921 ct"],
      ["DIAMOND CUTS", "Round"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["SETTING TECHNIQUE", "Mosaic Setting"],
      ["DESIGN", "Three-dimensional L initial with a sculpted rose-gold angel."],
    ],
    details: [
      ["01 · THE SCULPTURAL INITIAL", "The letter L is constructed with depth and dimension, transforming a simple initial into a sculptural jewellery creation."],
      ["02 · THE DIAMOND MOSAIC", "Round diamonds of varying sizes are arranged across the white-gold surface, creating a rich mosaic of light and texture."],
      ["03 · THE GUARDIAN ANGEL", "Sculpted in rose gold, the angel rests against the diamond-set initial.\nA quiet symbol of love and protection, giving the creation a meaning beyond its precious materials."],
      ["04 · THE HIDDEN CRAFTSMANSHIP", "The reverse of the pendant features an intricate geometric pattern, completed with the BERETE emblem in rose gold.\nEven the surfaces hidden from view receive the same attention to design and finishing."],
      ["05 · THE CONTRAST OF MATERIALS", "The brilliance of white-gold diamond mosaic contrasts with the softly sculpted rose-gold angel, bringing together two different artistic expressions."],
    ],
  },
  // Yoni's texts of 28/11/2026, word for word (tests/fixtures/yoni-2811.json): Samuel Ballet's Jesus Piece and Malik Tillman's
  // MT — NEXUS CROSS.
  "samuel-ballet-jesus-piece": {
    story: [
      "An icon of hip-hop culture. Reimagined.",
      "Few pieces of jewellery have become as deeply connected to hip-hop culture as the Jesus Piece.",
      "Popularized by The Notorious B.I.G., it became a symbol of identity, ambition and personal expression.",
      "For Samuel Ballet, BERETE set out to reinterpret this cultural icon through its own artistic vision.",
      "A sculpted rose-gold face, covered in a mosaic of diamonds, is crowned by 32 pear-shaped diamonds set in white gold, creating a striking contrast and giving the iconic silhouette a new dimension.",
      "A legacy respected. An icon reimagined.",
    ],
    specs: [
      ["GOLD WEIGHT", "90.98 g"],
      ["VVS DIAMONDS", "29.085 ct"],
      ["DIAMOND CUTS", "Round · Pear"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["SETTING TECHNIQUES", "Mosaic Setting · Claw Setting"],
      ["SIGNATURE DETAIL", "32 pear-shaped diamonds in the crown."],
    ],
    details: [
      ["01 · THE CROWN OF 32 DIAMONDS", "Thirty-two pear-shaped diamonds form the white-gold crown, giving the creation its distinctive sculptural character."],
      ["02 · THE PRECISION OF THE CLAWS", "Each pear-shaped diamond is individually secured with carefully executed claws, designed to enhance the appearance of the stones while preserving their distinctive silhouettes."],
      ["03 · THE DIAMOND MOSAIC", "Round diamonds of varying sizes are arranged across the rose-gold face, following its sculpted contours and creating depth and texture."],
      ["04 · THE CONTRAST OF GOLD", "The brilliance of the white-gold crown contrasts with the warmth of the rose-gold face, bringing two different sculptural expressions together."],
    ],
  },
  "malik-tillman-cross-pendant": {
    story: [
      "A symbol of faith. A vision without boundaries.",
      "Following his first bespoke creation with BERETE, the original MT pendant, Malik Tillman returned with a new idea: a cross.",
      "This time, he gave us complete creative freedom, with only one direction, the cross itself.",
      "We reimagined this timeless symbol through a mosaic of bezel-set diamonds in varying sizes, creating an intricate composition where every stone contributes to the whole.",
      "Paired with a custom infinity chain, the creation brings together faith, individuality and artistic expression.",
      "One symbol. Endless possibilities.",
    ],
    specs: [
      ["CREATION", "Cross Pendant & Infinity Chain"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["GOLD WEIGHT", "290.56 g"],
      ["TOTAL DIAMONDS", "100.855 ct"],
      ["DIAMOND CUTS", "Round · Baguette · Emerald"],
      ["ROUND DIAMONDS", "53.662 ct"],
      ["BAGUETTE DIAMONDS", "10.554 ct"],
      ["EMERALD-CUT DIAMONDS", "36.639 ct"],
      ["CHAIN LENGTH", "52 cm"],
      ["SETTING TECHNIQUES", "Bezel Setting · Mosaic Composition · Phantom Setting · Halo Setting · Pavé Setting"],
    ],
    details: [
      ["01 · THE BEZEL MOSAIC", "At the heart of the cross, round diamonds of varying sizes are individually bezel-set and arranged into an intricate mosaic. The combination of different proportions creates a composition of depth and contrast."],
      ["02 · THE ROTATING MT SIGNATURE", "A circular element at the centre of the cross features Malik Tillman's MT initials, continuing the visual identity established in his first BERETE pendant.\nThe central element is designed to rotate, bringing movement to the creation."],
      ["03 · THE EMERALD-CUT ARCHITECTURE", "Emerald-cut diamonds form a geometric border around the central mosaic, introducing clean lines and a structured architectural contrast to the round stones."],
      ["04 · THE DIAMOND HALO", "The outer silhouette is surrounded by larger round diamonds, each framed by a halo of smaller stones.\nThis continuous arrangement gives the cross its distinctive outline and striking visual presence."],
      ["05 · THE INFINITY CHAIN", "The custom chain is composed of infinity-shaped links, each incorporating a cross motif set with baguette diamonds.\nBetween the infinity links, additional crosses featuring emerald-cut diamonds connect the entire necklace, creating a continuous pattern of interconnected symbols."],
      ["06 · THE SCULPTURAL BAIL", "The pendant is suspended from a custom, diamond-shaped bail, designed as a rotated square with softly rounded corners.\nIts interior features an intricate geometric composition of Phantom-set baguette diamonds, with a cross motif in baguette setting at the centre.\nThe bail is designed as an integral decorative element rather than a conventional pendant attachment."],
    ],
  },
  "angelo-stiller-as-pendant": {
    story: [
      "From a shared victory to a personal signature.",
      "Our journey with Angelo Stiller began with the championship rings created for VfB Stuttgart's historic DFB-Pokal triumph.",
      "What started as a celebration of the team became a personal connection. When Angelo decided to commission his first bespoke jewellery creation, he returned to BERETE.",
      "His vision was simple: a clean, distinctive pendant built around his initials.",
      "We translated the letters AS into a sculptural composition, combining baguette diamonds geometrically arranged in Phantom Weave Setting with the brilliance of round VVS diamonds.",
      "A creation defined not by excess, but by precision, balance and individuality.",
      "Two initials. One personal signature.",
    ],
    specs: [
      ["AS PENDANT", ""],
      ["GOLD WEIGHT", "32.50 g"],
      ["VVS DIAMONDS", "16.370 ct"],
      ["DIAMOND CUTS", "Round · Baguette"],
      ["SETTING TECHNIQUES", "Phantom Weave Setting · Pavé"],
      ["GOLD COMPOSITION", "White Gold"],
      ["ACCOMPANYING TENNIS CHAIN", ""],
      ["GOLD WEIGHT", "37.22 g"],
      ["DIAMONDS", "43.880 ct · Round Cut"],
      ["LENGTH", "53 cm"],
    ],
    details: [
      ["01 · THE PHANTOM WEAVE COMPOSITION", "Baguette diamonds in Phantom Weave Setting form an intricate geometric pattern across the pendant, creating an interwoven composition with minimal visible metal and exceptional precision."],
      ["02 · THE AS MONOGRAM", "Angelo's initials emerge from the diamond composition, outlined with round diamonds that contrast with the angular baguette pattern."],
      ["03 · THE ARCHITECTURAL SILHOUETTE", "A distinctive pointed silhouette frames the monogram, combining strong geometry with carefully balanced proportions."],
    ],
  },
  // Yoni's written messages (Y copie 28 to 32, 07/12/2026), word for word: SKP — The Butterfly Effect (Michy Batshuayi), N°14 —
  // Astralis (a private collector), Losene Keita — Black Panther, FAM 1. The names of the settings are the house names of
  // « The Art of Setting » (src/data/artOfSetting.ts): « Phantom Setting » where the classic name was « Invisible Setting », the
  // connected bezels of N°14 « Stellar Network Setting » (Y copie 31).
  "skp-the-butterfly-effect": {
    story: [
      "The Art of Standing Apart.",
      "When Michy Batshuayi approached BERETE, he gave us the creative freedom to imagine something entirely from scratch, inspired by his SKP brand.",
      "Known for his unconventional fashion sense, love of purple and fascination with butterflies, Michy inspired us to create something as distinctive as his personality.",
      "We brought together the two symbols of his SKP universe (a globe and an eccentric cartoon face), transforming them into a sculptural creation surrounded by butterfly wings.",
      "Purple accents brought his signature aesthetic into the design. To complete the vision, we created a matching chain where polished rose gold intertwines with diamonds, incorporating two sculpted butterflies.",
      "A world of its own. An expression of individuality without compromise.",
    ],
    specs: [
      ["SKP BUTTERFLY PENDANT", ""],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["GOLD WEIGHT", "153.50 g"],
      ["TOTAL DIAMONDS", "38.391 ct"],
      ["ROUND DIAMONDS", "23.494 ct"],
      ["MARQUISE DIAMONDS", "0.230 ct"],
      ["PEAR-SHAPED DIAMONDS", "1.080 ct"],
      ["BAGUETTE DIAMONDS", "13.587 ct"],
      ["PURPLE AMETHYSTS", "2.774 ct"],
      ["SETTING TECHNIQUES", "Phantom Setting · Pavé Setting · Mosaic Setting · Bezel Setting · Claw Setting"],
      ["REVERSE CRAFTSMANSHIP", "CNC-Engraved SKP Cartoon Motifs"],
      ["BUTTERFLY CHAIN", ""],
      ["GOLD COMPOSITION", "Rose Gold"],
      ["GOLD WEIGHT", "268.40 g"],
      ["LENGTH", "55 cm"],
      ["TOTAL DIAMONDS", "38.377 ct"],
      ["ROUND DIAMONDS", "33.038 ct"],
      ["MARQUISE DIAMONDS", "5.339 ct"],
      ["PURPLE AMETHYSTS", "2.060 ct"],
      ["SIGNATURE DETAILS", "Two Butterfly Motifs · Intertwining Polished Rose Gold"],
    ],
    details: [
      ["01 · THE SKP WORLD", "Two symbols from Michy's original SKP identity (the globe and the eccentric cartoon face) are brought together in a three-dimensional jewellery composition.\nThe white-gold globe features an intricate diamond mosaic, while sculpted rose-gold elements give the character its distinctive expression.\nSetting: Mosaic Setting"],
      ["02 · THE PHANTOM WINGS", "The butterfly wings incorporate baguette diamonds arranged in Phantom Setting, creating geometric surfaces where the metalwork appears to disappear beneath the stones.\nSculpted rose gold and purple gemstones bring additional depth and contrast to the design.\nSetting: Phantom Setting"],
      ["03 · THE SKP EXPRESSION", "The playful cartoon face is sculpted in rose gold and covered in pavé-set round diamonds.\nIts white-gold sunglasses feature baguette diamonds arranged in Phantom Setting, a technique also used to create the character's diamond-set teeth.\nThe contrast between the white-gold sunglasses, the rose-gold face and the different diamond arrangements creates the character's distinctive expression.\nSettings: Pavé Setting · Phantom Setting"],
      ["04 · THE PURPLE SIGNATURE", "Purple gemstones appear throughout the creation, reflecting Michy's personal aesthetic.\nRound and pear-shaped amethysts are individually secured in Bezel Setting, creating a striking contrast against the surrounding diamonds and rose gold.\nSetting: Bezel Setting"],
      ["05 · THE CENTRAL DIAMOND", "A prominent pear-shaped diamond forms a striking focal point within the composition.\nIt is secured through Claw Setting, allowing the diamond's distinctive silhouette to stand out against the surrounding stonework.\nSetting: Claw Setting"],
      ["06 · THE SCULPTURAL BAIL", "The bail is designed as an extension of the artwork rather than a conventional attachment.\nIts diamond composition uses Mosaic Setting, creating a visual transition between the matching chain and the sculpted SKP pendant.\nSetting: Mosaic Setting"],
      ["07 · THE CARTOON UNIVERSE (THE REVERSE)", "The reverse reveals another dimension of the SKP identity.\nInspired by the wild, expressive character of Michy's original cartoon logo, BERETE transformed the back into a playful composition of repeated SKP faces.\nThe characters are CNC-engraved directly into the rose-gold surface, creating an intricate pattern of cartoon expressions.\nDifferent orientations and overlapping arrangements give the reverse its own energy, contrasting with the diamond-covered front.\nAt the center sits the BERETE house signature.\nAn unexpected artwork, even where the diamonds end."],
      ["08 · THE BUTTERFLY CHAIN", "The chain was conceived specifically to complement the pendant.\nPolished rose gold twists and intertwines with diamond-set elements, creating a continuous contrast between smooth metal and diamond brilliance.\nTwo sculpted butterfly motifs echo the identity of the pendant, bringing the entire necklace into one cohesive artistic composition."],
    ],
  },
  "celestial-initial-medallion": {
    story: [
      "An identity written in the stars.",
      "When a private collector approached BERETE, his wish was simple: to create a pendant that represented him as completely as possible.",
      "Rather than beginning with a design, we began by discovering his story.",
      "The initial N, the 14th day of his birth and Aquarius, his zodiac sign, became the foundations of Astralis.",
      "A sculpted Aquarius pours water onto fire, a reflection of his ambition, and the importance of never allowing that fire to consume him.",
      "Around these personal symbols, diamonds become stars, connected through delicate rose-gold lines to form an intricate constellation imagined by BERETE.",
      "Even the bail carries a symbol inspired by his hometown, while the reverse brings the people closest to him into his own universe.",
      "Not simply a pendant. An identity translated into art.",
    ],
    specs: [
      ["CREATION", "N°14 · Astralis Pendant"],
      ["CREATED FOR", "Private Collector"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["GOLD WEIGHT", "148.85 g"],
      ["TOTAL VVS DIAMONDS", "37.251 ct"],
      ["ROUND DIAMONDS", "22.759 ct"],
      ["MARQUISE DIAMONDS", "3.616 ct"],
      ["PEAR-SHAPED DIAMONDS", "2.296 ct"],
      ["BAGUETTE DIAMONDS", "8.580 ct"],
      ["PENDANT DIAMETER", "6 cm"],
      ["SETTING TECHNIQUES", "Stellar Network Setting · Phantom Setting · Bezel Setting · Mosaic Setting · Pavé Setting"],
      ["SIGNATURE FEATURE", "Constellation-inspired diamond connections in rose gold"],
      // (Y copie 30, after its lines; Malik, 07/12/2026: it was missing.)
      ["", "All diamonds used in the creation are VVS clarity."],
    ],
    details: [
      ["01 · THE CONSTELLATION OF DIAMONDS", "Individual round diamonds are secured in bezel settings and connected through delicate rose-gold lines, recreating the appearance of a constellation.\nThis distinctive interpretation was developed within the BERETE house, transforming individual diamond settings into a network of connected stars."],
      ["02 · THE N°14 SIGNATURE", "The central letter N features an intricate composition of Phantom-set baguette diamonds, arranged in a geometric pattern.\nThe number 14 incorporates bezel-set baguette diamonds, introducing another setting technique into the central composition.\nTogether, they form the collector's personal signature."],
      ["03 · THE AQUARIUS SCULPTURE", "A three-dimensional rose-gold sculpture represents Aquarius, the Water Bearer.\nThe figure pours water onto flames crafted in plain rose gold.\nThis composition carries a meaning specific to the collector: the fire represents his ambition and motivation, while the water symbolizes the balance required to keep that ambition from consuming him."],
      ["04 · THE CELESTIAL BORDER", "Marquise-shaped diamonds individually framed in rose-gold bezels follow the circular perimeter of the pendant.\nTheir repeated forms create a continuous border around the central composition."],
      ["05 · THE MOSAIC-SET SIDES", "The sides feature a mosaic setting of round diamonds in varying sizes, creating texture and depth beyond the main front-facing composition."],
      ["06 · THE HOMETOWN SIGNATURE (THE BAIL)", "The bail carries a design inspired by a symbol from the collector's hometown.\nThis is another personal element incorporated into the creation, representing where he comes from.\nBeyond its symbolism, the bail features a sculptural composition of diamonds, including marquise-shaped stones and a geometric arrangement of baguettes."],
      ["07 · THE CELESTIAL REVERSE", "The reverse features an engraved universe of stars, planets and flowing celestial patterns.\nWithin this composition are the names of people who hold an important place in the collector's life, including a commemorative engraving.\nRather than leaving the reverse plain, BERETE transformed it into another meaningful part of his personal universe."],
    ],
  },
  "losene-keita-black-panther": {
    story: [
      "The strength of a champion. The love of a father.",
      "When professional MMA fighter Losene Keita, known as the Black Panther, approached BERETE, he wanted a creation that represented who he was.",
      "But beyond his identity as a fighter, there was something even more personal: the birth of his son, Lasana.",
      "We brought these two worlds together in one creation.",
      "A diamond-covered black panther rises above a miniature interpretation of his championship belt, with his son's name proudly displayed at its center.",
      "A symbol of everything he has fought for, and everything that matters beyond the fight.",
      "A champion's identity. A father's legacy.",
    ],
    specs: [
      ["GOLD COMPOSITION", "White & Yellow Gold"],
      ["GOLD WEIGHT", "73.08 g"],
      ["TOTAL DIAMONDS", "9.910 ct"],
      ["ROUND DIAMONDS", "9.542 ct"],
      ["MARQUISE DIAMONDS", "0.368 ct"],
      ["SETTING TECHNIQUES", "Pavé Setting · Bezel Setting"],
      ["ADDITIONAL MATERIAL", "Black Enamel"],
      ["SIGNATURE ELEMENTS", "Sculpted Panther · Miniature Championship Belt · Personal Engravings"],
    ],
    details: [
      ["01 · THE BLACK PANTHER", "A three-dimensional interpretation of Losene Keita's fighting identity, sculpted in white gold and covered in pavé-set diamonds."],
      ["02 · THE MARQUISE EYES", "Marquise-shaped diamonds set in polished bezels give the panther its distinctive feline expression."],
      ["03 · THE SCULPTURAL DETAILS", "Polished white-gold fangs and claws contrast with the diamond-covered body, bringing depth and character to the sculpture."],
      ["04 · THE CHAMPIONSHIP BELT", "A miniature interpretation of the OKTAGON MMA championship belt, recreated with intricate yellow-gold details, diamond accents and black enamel."],
      ["05 · A FATHER'S TRIBUTE", "The name LASANA is displayed on the central championship plate.\nTwo smaller plates commemorate his son's birth:\n06-09-2024 (date of birth)\n07h31 (time of birth)"],
      ["06 · THE CONTRAST OF MATERIALS", "The white-gold panther, black-enamel belt and engraved yellow-gold plates create a strong contrast between sculptural craftsmanship and championship symbolism."],
    ],
  },
  "tanguy-nianzou-fam-medallion": {
    story: [
      "Family first. Always.",
      "FAM 1 was created around a belief that needs no explanation: family comes before everything.",
      "At its center, the letters FAM stand in sculpted rose gold, surrounded by delicate roses and a brilliant composition of diamonds.",
      "Hidden among the leaves, six marquise-shaped diamonds each represent a family member, six individual lives united in one creation.",
      "Six lives. One bond. Family first.",
    ],
    specs: [
      ["CREATION", "Bespoke Pendant & Two-Tone Chain"],
      ["GOLD COMPOSITION", "White & Rose Gold"],
      ["DIAMOND CUTS", "Round · Marquise"],
      ["SIGNATURE DETAIL", "Six marquise-shaped diamonds, each representing a family member"],
      ["DISTINCTIVE ELEMENTS", "Sculpted Gold Roses · Fluted Border · Rose-Gold Lettering"],
      ["CHAIN", "Custom Two-Tone Diamond-Set Chain"],
    ],
    details: [
      ["01 · SIX STONES. SIX FAMILY MEMBERS.", "Among the sculpted leaves, six marquise-shaped diamonds each represent a family member.\nA subtle detail carrying the deepest meaning of the creation."],
      ["02 · THE SCULPTED ROSES & FAM SIGNATURE", "Polished rose-gold lettering rises above a diamond-set surface, framed by sculpted gold roses and delicate leaves.\nThe contrast between the smooth gold and the brilliance of the diamonds creates the pendant's distinctive character."],
      ["03 · THE FLUTED BORDER", "A sculpted fluted border frames the circular pendant, inspired by the iconic geometry of fluted watch bezels.\nThe alternating polished ridges create an architectural contrast with the organic floral details."],
      ["04 · THE FINISHING DETAILS", "The reverse features an intricate openwork construction surrounding the BERETE signature.\nThe accompanying two-tone chain includes a diamond-set clasp carrying the BERETE emblem."],
    ],
  },
};

/** The story behind the Inter ring (Yoni, 26/11/2026), beside his photo with the players in Milan. */
export const INTER_STORY = {
  "title": "THE STORY BEHIND THE RING",
  "lead": "A Victory Shared. A Legacy Created.",
  "paragraphs": [
    "With Inter Milan already crowned champions before the end of the 2023-24 Serie A season, an extraordinary idea began to take shape.",
    "Through our close relationship with Marcus Thuram, the opportunity emerged to create something special for the team.",
    "Together with Hakan Çalhanoğlu and Marko Arnautović, the vision was to commemorate Inter's historic 20th title with personalised championship rings for the squad.",
    "After developing the design, we travelled to Milan to present the project, where it was immediately embraced.",
    "What began as an idea shared among players became a lasting symbol of an extraordinary achievement."
  ]
} as const;

/** The hand-over in Dubai of Noah Okafor's jersey pendant (Yoni, 27/11/2026), beside its film. */
export const JERSEY_REVEAL = {
  "title": "THE MOMENT OF REVEAL",
  "paragraphs": [
    "From the first sketches to the final fitting, every detail was created around Noah Okafor's vision.",
    "In Dubai, the journey reached its final moment as Noah received his monumental jersey pendant and signature Safi Link.",
    "A personal creation. A moment to remember."
  ]
} as const;

/** The evolution of Marcus Thuram's T (Yoni, 27/11/2026): each step linked to its piece only when it is sure. */
export const T_EVOLUTION = {
  "title": "THE EVOLUTION OF A SIGNATURE",
  /**
   * The five T pendants of Marcus Thuram (Yoni, Y copie 22, 07/12/2026: not steps of making, his five creations), each with the photo
   * of its pendant when the house has one, and its page when it is published: 2 the T-Monster (its white-gold hand: its page is
   * retired, its photo stays), 3 the T with a rose-gold hand (a frame of his story marcus-thuram/06 held up in the showroom, `still`:
   * scripts/messages-yoni-media.mjs, 07/12/2026), 4 the Thorned T (its rose-gold hand and its thorns), 5 the T9 (this page). 1: no
   * photo anywhere (asked to Yoni): not shown until it comes, never an empty frame (Malik, 07/12/2026).
   */
  "pieces": [null, { "photo": "/media/pieces/marcus-thuram-t-monster-pendant/cover.webp", "page": "marcus-thuram-t-monster-pendant" }, { "still": "rose-gold-hand" }, { "photo": "/media/pieces/marcus-thuram-thorned-t-pendant/cover.webp", "page": "marcus-thuram-thorned-t-pendant" }, { "photo": "", "page": "marcus-thuram-t-serpent-pendant" }] as ({ photo?: string; still?: string; page?: string } | null)[],
  "intro": "From a simple initial to increasingly elaborate interpretations, Marcus Thuram's T has evolved through several bespoke BERETE creations.",
  "steps": [
    "The Original T",
    "The T with a Sculpted Hand",
    "The T with a Rose-Gold Hand",
    "The T with a Rose-Gold Hand and Thorns",
    "The T9 · The Serpent Evolution"
  ]
} as const;

/** The text of the way to the making-of of the Inter ring (« Behind the Creation »). */
export const INTER_BEHIND = "Discover the craftsmanship behind Inter Milan's historic championship rings.";
/** The sections of a page of a piece, in the order of the page (src/pages/PiecePage.tsx). */
export type PageSection =
  | "vision"
  | "angles"
  | "details"
  | "model3d"
  | "part"
  | "worn-with"
  | "composition"
  | "created-for"
  | "circle"
  | "champions"
  | "story-ring"
  | "reveal"
  | "evolution"
  | "chain"
  | "as-victory"
  | "language"
  | "motion"
  | "trunk"
  | "presentation"
  | "atelier"
  | "press"
  // Yoni's written messages (07/12/2026): the Butterfly Chain beside the SKP pendant, « Created exclusively for a private collector »,
  // the custom box of Losene Keita, his moment of handover, FAM 1 worn.
  | "beyond-pendant"
  | "attribution"
  | "custom-box"
  | "celebration"
  | "real-life";

/**
 * (10/12/2026, Yoni, his call) « Composition & Craftsmanship » near the end of every page, a thin band of its figures just before the
 * closing block: the story and the photos first. Losene Keita · Black Panther keeps it fourth, as his brief (Y copie 29) writes its
 * « FINAL PAGE STRUCTURE ».
 */
/** The order of every page (the house, 24/11/2026): its vision beside its film, its photos, its composition, for whom, its trunk… */
export const DEFAULT_ORDER: PageSection[] = ["vision", "angles", "details", "model3d", "part", "created-for", "trunk", "atelier", "press", "composition"];

/**
 * The final order of Yoni's pages (26-27/11/2026). The Inter ring: its vision, its photos, then the story behind it, the
 * champions with their rings, its case (« The Art of Presentation »), « Behind the Creation », its press. Noah Okafor's OKA:
 * Every Angle first, the vision, its composition, its details, its Cuban chain, for whom, the Atelier. His jersey: the vision,
 * its composition, its details and its Safi Link, the moment of reveal in Dubai, for whom (no photo again: the reveal holds them), the
 * Atelier. His octagon: Every Angle, the
 * vision, its composition, its details, its tennis chains, The Berete Circle, its trunk, the Atelier. Marcus Thuram's T9: Every
 * Angle, the vision, its composition, its details, the evolution of the T, The Berete Circle, the Atelier.
 */
export const PAGE_ORDER: Record<string, PageSection[]> = {
  // Its details back between its composition and the rest (27/11/2026).
  "kevin-schade-dragon-ball-pendant": ["vision", "angles", "details", "model3d", "created-for", "trunk", "atelier", "press", "composition"],
  "campione-d-italia-2023-2024": ["vision", "angles", "details", "model3d", "story-ring", "champions", "presentation", "atelier", "press", "composition"],
  // (27/11/2026, Yoni: on every page, without exception, the universe, then « The Vision Behind the Creation », then Every Angle.)
  "noah-okafor-oka-pendant": ["vision", "angles", "details", "model3d", "worn-with", "atelier", "press", "composition"],
  "noah-okafor-jersey-pendant": ["vision", "angles", "details", "model3d", "worn-with", "reveal", "atelier", "press", "composition"],
  // Its trunk after The Berete Circle, as in Yoni's order above (11/12/2026, Yoni looked for it there: « la boîte, elle n'est même pas
  // dans l'univers de là-bas »).
  "noah-okafor-octagon-pendant": ["vision", "angles", "details", "model3d", "part", "circle", "trunk", "atelier", "press", "composition"],
  "marcus-thuram-t-serpent-pendant": ["vision", "angles", "details", "model3d", "evolution", "circle", "atelier", "press", "composition"],
  // The AngeL Pendant and the AS Pendant (Yoni, 27/11/2026).
  "deniz-undav-l-pendant": ["vision", "angles", "details", "model3d", "circle", "atelier", "press", "composition"],
  "angelo-stiller-as-pendant": ["vision", "angles", "details", "model3d", "chain", "as-victory", "circle", "atelier", "press", "composition"],
  "samuel-ballet-jesus-piece": ["vision", "angles", "details", "model3d", "circle", "atelier", "press", "composition"],
  "malik-tillman-cross-pendant": ["vision", "angles", "details", "model3d", "circle", "atelier", "press", "composition"],
  // The signature chain (brief « The Safe Link » of Yoni, 2/12/2026), in the order of the brief: its vision beside a real photo,
  // Every Angle, its composition, its four details, The Language of Links, A Signature in Motion; then the jersey of Noah Okafor
  // it is also worn with; its call to action closes the page (src/pages/PiecePage.tsx).
  "the-safi-link": ["vision", "angles", "details", "model3d", "language", "motion", "worn-with", "atelier", "press", "composition"],
  // Yoni's written messages (07/12/2026), each in the « FINAL PAGE STRUCTURE » of its document: SKP — The Butterfly Effect (Y copie
  // 32), N°14 — Astralis (Y copie 30: its attribution, no circle), Losene Keita — Black Panther (Y copie 29: his box, his circle, the
  // Atelier, his handover last), FAM 1 (Y copie 28: no Atelier, no circle without the client's permission).
  "skp-the-butterfly-effect": ["vision", "angles", "details", "model3d", "beyond-pendant", "circle", "atelier", "press", "composition"],
  "celestial-initial-medallion": ["vision", "angles", "details", "model3d", "attribution", "atelier", "press", "composition"],
  "losene-keita-black-panther": ["vision", "angles", "composition", "details", "model3d", "custom-box", "circle", "atelier", "celebration", "press"],
  "tanguy-nianzou-fam-medallion": ["vision", "angles", "details", "model3d", "real-life", "press", "composition"],
};

/** The four photos of the Inter case shown first in « The Art of Presentation »: its lid, open, the ring in it, its card. */
export const PRESENTATION_FIRST: Record<string, string[]> = {
  "campione-d-italia-case": ["p22", "p20", "01", "p2"],
};

/**
 * A chain of a piece shown in a section of its own, its photos out of the rest of the page (the tennis chain of the AS Pendant,
 * 27/11/2026: whole, then its round diamonds set up close).
 */
export const CHAIN_PHOTOS: Record<string, string[]> = { "angelo-stiller-as-pendant": ["p03", "p02", "p04"] };

/** The pieces whose Berete Circle says « Created Exclusively for … » (the AngeL Pendant, 27/11/2026). */
export const CIRCLE_MADE_FOR = new Set(["deniz-undav-l-pendant", "samuel-ballet-jesus-piece", "malik-tillman-cross-pendant", "skp-the-butterfly-effect", "losene-keita-black-panther"]);

/** From a piece to the one that came before it for the same client (the MT — NEXUS CROSS → his first pendant, the TM). */
export const CIRCLE_EARLIER: Record<string, string> = { "malik-tillman-cross-pendant": "malik-tillman-tm-pendant" };
export const EARLIER_LABEL = "His first BERETE pendant";

/** The words under the title of a piece in its universe (Yoni's mock-up for the Genki Dama, 27/11/2026). */
export const HERO_LINES: Record<string, { tagline: string; dedication?: string; technical?: string }> = {
  "kevin-schade-dragon-ball-pendant": { tagline: "The Energy of All", dedication: "A one-of-one creation for Kevin Schade" },
  // MT — NEXUS CROSS (Yoni, 28/11/2026).
  "malik-tillman-cross-pendant": { tagline: "A Symbol of Connection", dedication: "Created exclusively for Malik Tillman" },
  // Yoni's written messages (07/12/2026): the artistic subtitle, for whom, the technical description (none named: « Created
  // exclusively for a private collector », the line of the house, in its language).
  "skp-the-butterfly-effect": { tagline: "The Art of Standing Apart", dedication: "Created exclusively for Michy Batshuayi", technical: "Bespoke SKP Butterfly Pendant & Matching Butterfly Chain" },
  "celestial-initial-medallion": { tagline: "An Identity Written in the Stars", technical: "Bespoke Celestial Pendant" },
  "tanguy-nianzou-fam-medallion": { tagline: "Family First", technical: "Bespoke Pendant & Two-Tone Chain" },
};

/** The closing words of a vision, set apart as a quote (the Dragon Ball pendant: its last line in both versions of Yoni's text). */
export const VISION_QUOTE: Record<string, string> = {
  "kevin-schade-dragon-ball-pendant": "Not power taken, but power entrusted.",
};

/** SKP — The Butterfly Effect (Yoni, Y copie 32): the matching chain, presented as part of the creation. */
export const SKP_BEYOND = {
  title: "AN ARTWORK BEYOND THE PENDANT",
  paragraphs: [
    "The vision extended beyond the pendant itself.",
    "To accompany the SKP Butterfly, BERETE created a matching chain where sculpted rose gold intertwines with diamonds, and two butterflies echo the identity of the pendant.",
    "Every detail was imagined as part of the same creation.",
  ],
  closing: "Two elements. One complete vision.",
  /** The chain whole, then its sculptural links up close (folder 23: p60, p56), never shown elsewhere on the page. */
  photos: ["p60", "p56"],
} as const;

/** Losene Keita — Black Panther (Yoni, Y copie 29): his custom box, his handover. */
export const CUSTOM_BOX = {
  title: "BEYOND THE CREATION",
  subtitle: "THE CUSTOM PRESENTATION BOX",
  text: "A custom box was developed featuring Keita with his son and the championship belts he has won in the background.",
} as const;
export const CELEBRATION_TITLE = "FROM CREATION TO CELEBRATION";

/** FAM 1 (Yoni, Y copie 28): the photo where it is worn, discreet, toward the bottom of the page. */
export const REAL_LIFE_TITLE = "THE CREATION IN REAL LIFE";

/** The photo beside the vision of a piece without a film of its own (FAM 1: « a beautiful, carefully framed photograph »). */
export const VISION_PHOTO: Record<string, string> = { "tanguy-nianzou-fam-medallion": "front-bust" };

/** The photo of The Berete Circle on a page (the octagon: Noah Okafor at the counter with its trunk); else his portrait. */
export const CIRCLE_PHOTO: Record<string, string> = {
  "noah-okafor-octagon-pendant": "/media/stories/noah-okafor-ii/05.webp",
  // Michy Batshuayi wearing it, in his SKP T-shirt (folder 23); his other photos with it beside (CIRCLE_MORE).
  "skp-the-butterfly-effect": "p48",
};

/** More photos of the client wearing it, small, in The Berete Circle (Yoni: « may be included »), by file. (10/12/2026, Yoni, his
 *  call: of Michy Batshuayi only two photos, p48 where he speaks, his hands open, and p41, his arms crossed.) */
export const CIRCLE_MORE: Record<string, string[]> = { "skp-the-butterfly-effect": ["p41"] };

/** The name of the chain a pendant is worn on, as Yoni writes it (« Worn on / The Two-Tone Baguette Cuban »). */
export const WORN_ON_NAME: Record<string, string> = {
  "noah-okafor-oka-pendant": "The Two-Tone Baguette Cuban",
};

/** The way from the AS Pendant to the championship ring where it began (Yoni, 27/11/2026). */
export const AS_VICTORY = {
  "title": "FROM A SHARED VICTORY TO A PERSONAL CREATION",
  "text": "Our collaboration with Angelo Stiller began with the VfB Stuttgart championship rings. It later continued through a personal commission: his first bespoke AS Pendant."
} as const;

/** Yoni's caption of the JL pendant worn on its Cuban chain (27/11/2026, src/data/yoni2711.generated.json). */
export const JL_CUBAN_CAPTION = "JL + 14 mm Cuban";

/**
 * The Private Atelier on the site (Yoni, 27/11/2026, word for word): its section in The Bespoke Journey, then a short
 * explanation of the whole journey (each step shown only when it really works: the AI studio and the online payment follow
 * their switches in the admin), and « Beyond the Creation » on the home page.
 */
export const PRIVATE_ATELIER = {
  title: "THE PRIVATE ATELIER",
  lead: "Your vision. Your creation. Every step of the journey.",
  paragraphs: [
    "Every BERETE creation is personal. We believe the experience of bringing it to life should be just as extraordinary.",
    "Through our exclusive Private Atelier, clients will be able to explore their jewellery in 3D, discover different material combinations, approve their final design and quotation, and securely confirm their commission online.",
    "As their creation comes to life, they can follow its progress through our workshops, receiving personal updates, exclusive photographs and behind-the-scenes moments.",
  ],
  closing: "An experience as personal as the creation itself.",
} as const;

/** The steps of the journey under it (our short words, not Yoni's): `when` = the switch it waits for. */
export const PRIVATE_JOURNEY: { key: string; title: string; text: string; when?: "aiStudio" | "payment" }[] = [
  { key: "inspiration", title: "Inspiration", text: "Explore your first ideas with our AI Creation Studio.", when: "aiStudio" },
  { key: "design", title: "Professional 3D design", text: "Your piece designed by BERETE, to explore in 3D in your Private Atelier." },
  { key: "validation", title: "Validation", text: "Approve your final design and your quotation." },
  { key: "payment", title: "Secure payment", text: "Confirm your commission online.", when: "payment" },
  { key: "follow", title: "Follow-up", text: "Follow every step of the making, with photographs and films from our workshops." },
];

export const BEYOND_CREATION = { title: "BEYOND THE CREATION", text: "An exclusive journey into the making of your jewellery." } as const;

/** The texts of these sections, to translate in every language (scripts/i18n-check.ts). */
export const SECTION_TEXTS: string[] = [
  ...SAFE_LINK_TEXTS,
  INTER_STORY.title,
  INTER_STORY.lead,
  ...INTER_STORY.paragraphs,
  JERSEY_REVEAL.title,
  ...JERSEY_REVEAL.paragraphs,
  T_EVOLUTION.title,
  T_EVOLUTION.intro,
  ...T_EVOLUTION.steps,
  INTER_BEHIND,
  ...Object.values(WORN_ON_NAME),
  AS_VICTORY.title,
  AS_VICTORY.text,
  ...Object.values(HERO_LINES).flatMap((h) => [h.tagline, h.dedication ?? "", h.technical ?? ""]).filter(Boolean),
  ...Object.values(VISION_QUOTE),
  SKP_BEYOND.title,
  ...SKP_BEYOND.paragraphs,
  SKP_BEYOND.closing,
  CUSTOM_BOX.title,
  CUSTOM_BOX.subtitle,
  CUSTOM_BOX.text,
  CELEBRATION_TITLE,
  REAL_LIFE_TITLE,
  JL_CUBAN_CAPTION,
  EARLIER_LABEL,
  PRIVATE_ATELIER.title,
  PRIVATE_ATELIER.lead,
  ...PRIVATE_ATELIER.paragraphs,
  PRIVATE_ATELIER.closing,
  ...PRIVATE_JOURNEY.flatMap((j) => [j.title, j.text]),
  BEYOND_CREATION.title,
  BEYOND_CREATION.text,
];
