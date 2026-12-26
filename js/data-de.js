// German versions of the texts in data.js, used when the app runs in German
// (see lang.js). Product names need no entry here: data.js already has them.
// When you add or change a tip in data.js, add or change it here too.

// Tip of each store section, by section id.
export const SECTION_TIPS = {
  entrance: "Leere Flaschen und Dosen gibst du vor dem Einkauf am Pfandautomaten ab. Den Pfandbon gibst du an der Kasse ab, der Betrag wird von deinem Einkauf abgezogen.",
  produce: "Fast immer der erste Bereich nach dem Eingang. Steht dort eine Waage mit Bildschirm, wiegst du lose Ware selbst und klebst das Etikett auf den Beutel. Sonst wird an der Kasse gewogen.",
  bakery: "Frische Brötchen gibt es an der Backstation mit Zange und Papiertüte, meist nahe am Eingang. Abgepacktes Brot und Toast stehen im Regal daneben.",
  breakfast: "Müsli, Marmelade, Honig und Schokocreme teilen sich einen Gang, meist neben Kaffee und Tee.",
  coffee: "Kaffeesahne und Kondensmilch stehen hier im Regal, nicht im Kühlregal.",
  baking: "Backpulver, Vanillezucker und Trockenhefe gibt es in kleinen Papiertütchen auf Augenhöhe. Frische Hefe liegt nicht hier, sondern im Kühlregal bei der Butter.",
  pasta: "Nudelsaucen und Pesto stehen direkt neben den Nudeln.",
  canned: "Gemüse-, Fisch- und Obstkonserven, Eingelegtes und Suppen. Eingelegtes ist manchmal extra als Sauerkonserven ausgeschildert.",
  sauces: "Gewürze haben ein eigenes Regal mit Gläschen und Nachfüllbeuteln, oft am Ende dieses Gangs oder bei den Backzutaten.",
  world: "Edeka, Rewe und Kaufland haben dafür ein eigenes Regal. Discounter führen eine kleine Auswahl, die mit den Aktionswochen wechselt.",
  special: "Größere Supermärkte bündeln diese Produkte in einem Regal. Im Discounter steht Bio neben der normalen Variante; achte auf das grüne Bio-Siegel.",
  nonfood: "Die Wühltische im Mittelgang bei Aldi, Lidl, Penny und Netto. Die Angebote wechseln jede Woche: Werkzeug, Kleidung, Küchenartikel.",
  dairy: "Eine lange Kühlwand. H-Milch und Eier werden nicht gekühlt; sie stehen im Regal oder auf einer Palette direkt daneben.",
  meat: "Abgepacktes Fleisch liegt in offenen Kühlregalen. Größere Supermärkte haben zusätzlich eine Bedientheke an der Rückwand.",
  deli: "Ein Kühlregal zwischen Molkereiprodukten und Fleisch mit frischer Pasta, Dips, Fertigsalaten und pflanzlichen Alternativen.",
  frozen: "Tiefkühltruhen oder Schränke mit Glastüren, meist im letzten Drittel des Marktes, damit die Ware auf dem Heimweg gefroren bleibt.",
  sweets: "Saisonware (Weihnachten, Ostern) bekommt einen eigenen Aufbau am Eingang oder im Mittelgang.",
  snacks: "Meist der Gang nach den Süßwaren, auf dem Weg zu den Getränken.",
  drinks: "Kisten und Sixpacks stehen am Ende des Marktes. Manche Edeka- und Rewe-Märkte haben einen eigenen Getränkemarkt nebenan. Auf fast allen Flaschen und Dosen ist Pfand.",
  alcohol: "Bier steht bei den Getränkekisten, Wein hat ein eigenes Regal. Spirituosen sind oft in einer abgeschlossenen Vitrine oder hinter der Kasse; frag an der Kasse.",
  household: "Alufolie, Backpapier, Gefrierbeutel und Müllbeutel stehen auch hier, nicht bei den Lebensmitteln.",
  care: "Eine Grundauswahl. Medikamente wie Schmerzmittel gibt es nicht im Supermarkt, sondern nur in der Apotheke.",
  baby: "Ein kurzes Regal neben der Drogerie.",
  pet: "Meist in der Nähe der Haushaltswaren, am Ende des Marktes.",
  checkout: "Zigaretten kommen aus dem Automaten an der Kasse: Sag dem Kassenpersonal Bescheid oder drück die Markentaste. Gutscheinkarten, Batterien, Kaugummi und Rasierklingen gibt es hier auch.",
};

// The usual place of each zone, by zone id.
export const ZONE_TEXTS = {
  foyer: "Im Vorraum, vor der Verkaufsfläche",
  fresh: "Gleich hinter dem Eingang",
  dry: "Regalgänge in der ersten Hälfte des Marktes",
  specials: "Wühltische und Körbe im Mittelgang",
  chilled: "Kühlwand an der Seite oder an der Rückwand",
  frozen: "Im letzten Drittel des Marktes",
  drinks: "Am Ende des Marktes, auf dem Weg zur Kasse",
  household: "Letzte Gänge vor der Kasse",
  checkout: "An der Kasse",
};

// Product tips, by product id. A product without an entry shows the tip of
// its section instead.
export const PRODUCT_TIPS = {
  // Entrance
  "bottle-return-machine": "Flaschen einzeln mit dem Boden voran einlegen. Grüne Taste drücken, Bon entnehmen und an der Kasse abgeben.",
  "shopping-trolley": "Angekettet vor dem Markt oder im Vorraum. Du brauchst eine 1-Euro-Münze oder einen Einkaufswagenchip; beim Zurückbringen bekommst du sie wieder.",
  "shopping-basket": "Gestapelt direkt hinter dem Eingang. Nicht jeder Discounter hat welche.",
  "flowers-plants": "Direkt am Eingang, neben Obst und Gemüse oder vor der Tür.",
  "newspapers-magazines": "Ein Ständer am Eingang oder kurz vor der Kasse.",
  "barbecue-charcoal": "Saisonware (Frühjahr bis Herbst). Auf Paletten am Eingang oder vor dem Markt.",

  // Fruit and vegetables
  "potatoes": "Auf dem Beutel steht festkochend (für Salat und Bratkartoffeln) oder mehlig kochend (für Püree).",
  "ginger": "Lose Knollen in einer kleinen Kiste bei Knoblauch und Chili.",
  "bagged-salad": "In der kleinen Kühlung in der Obst- und Gemüseabteilung, bei Smoothies und geschnittenem Obst.",
  "asparagus": "Saisonware: weißer Spargel von April bis Ende Juni, oft an einem eigenen Stand am Eingang.",
  "fresh-herbs": "Kräutertöpfe stehen am Rand der Obst- und Gemüseabteilung, geschnittene Kräuter in der kleinen Kühlung dort.",
  "smoothies-cut-fruit": "In der kleinen Kühlung in der Obst- und Gemüseabteilung.",

  // Bread
  "bread-rolls": "An der Backstation: Papiertüte nehmen und die Zange benutzen. An der Kasse wird gezählt, also Tüte offen lassen oder die Anzahl sagen.",
  "toast-bread": "Im Regal mit abgepacktem Brot, nicht an der Backstation.",
  "bake-at-home-rolls": "Ungekühlte Beutel im Regal mit abgepacktem Brot. Es gibt sie auch tiefgekühlt.",

  // Breakfast, coffee
  "oats": "Zarte Haferflocken sind fein, kernige grob. Manchmal ganz unten im Regal.",
  "peanut-butter": "Bei Marmelade und Schokocreme, nicht bei den Nüssen.",
  "coffee-creamer": "Kleine Packungen oder Dosen im Kaffeeregal, nicht im Kühlregal.",

  // Baking
  "flour": "Type 405 ist das Standardmehl, Type 550 eignet sich für Brot und Brötchen. Meist ganz unten im Regal. Mehl mit Backpulver (self-raising flour) gibt es in Deutschland nicht: Nimm Type 405 und ein Tütchen Backpulver.",
  "vanilla-sugar": "Kleine Tütchen bei den Backzutaten, meist im Zehnerpack.",
  "vanilla-extract": "Kleine Fläschchen oder Röhrchen bei den Backaromen.",
  "baking-powder": "Kleine Papiertütchen im Fünfer- oder Zehnerpack, auf Augenhöhe bei den Backzutaten.",
  "baking-soda": "Tütchen oder eine kleine grüne Packung mit der Aufschrift Natron, neben dem Backpulver.",
  "brown-sugar": "Jaggery selbst gibt es selten. Am nächsten kommt Vollrohrzucker, beim Zucker oder im Bio-Regal.",
  "indian-staples": "Deutsche Supermärkte führen nur wenige indische Grundzutaten: Basmatireis, Linsen, einige Gewürze und Saucen. Für Poha, Hing, verschiedene Dal-Sorten oder Curryblätter geh in einen indischen oder asiatischen Lebensmittelladen (Asia-Laden).",
  "desiccated-coconut": "Beutel bei den Backzutaten, neben gemahlenen Mandeln und Rosinen. Kokosmilchpulver steht, wenn ein Markt es führt, im Asia-Regal.",
  "chickpea-rice-flour": "Nicht in jedem Markt. Größere Supermärkte haben diese Mehle neben dem Weizenmehl oder im Bio-Regal; Discounter führen sie selten.",
  "dry-yeast": "Papiertütchen beim Backpulver. Ein Tütchen entspricht einem halben Würfel frischer Hefe.",
  "semolina": "Neben dem Mehl oder beim Milchreis im Reisregal.",

  // Pasta, cans, sauces
  "pasta-sauce": "Gläser direkt neben den Nudeln.",
  "pesto": "Kleine Gläser bei den Nudelsaucen. Frisches Pesto liegt im Kühlregal bei der frischen Pasta.",
  "tomato-paste": "In der Tube oder in einer sehr kleinen Dose, neben den Dosentomaten.",
  "stock-cubes": "Würfel, Pulver in Dosen oder Gläser mit flüssigem Fond, bei den Suppen oder neben den Gewürzen.",
  "instant-noodles": "Bei den Tütensuppen. Mehr Sorten gibt es im Regal mit internationalen Spezialitäten.",
  "mustard": "Meist in der Tube, bei Ketchup und Mayonnaise.",
  "salt": "Ganz unten im Regal bei den Gewürzen oder bei den Backzutaten.",
  "spices": "Ein Regal mit Gläschen und Nachfüllbeuteln. Die Beutel sind deutlich günstiger als die Gläser.",
  "cumin": "Kreuzkümmel (Cumin) ist nicht dasselbe wie Kümmel. Achte auf die genaue Bezeichnung.",
  "coriander-cardamom": "Im Gewürzregal; ganzer Kardamom ist bei Edeka, Rewe oder im Asia-Laden leichter zu finden.",

  // World foods, organic
  "coconut-milk": "Dosen im Asia-Regal, nicht bei der Milch und nicht bei den Backzutaten.",
  "tortilla-wraps": "Im Mexiko-Regal. Manche Märkte stellen sie stattdessen zum abgepackten Brot.",
  "naan-bread": "Abgepackt und ungekühlt, bei den internationalen Spezialitäten oder beim abgepackten Brot.",
  "vegan-spreads": "Kleine Gläser, ungekühlt, im Bio- oder Vegan-Regal.",
  "protein-powder-bars": "Riegel gibt es auch an der Kasse und bei den Müsliriegeln.",

  // Milk, cheese, eggs
  "fresh-milk": "Im Kühlregal. 3,5 % ist Vollmilch, 1,5 % fettarme Milch.",
  "long-life-milk": "Nicht gekühlt. In Kartons oder auf Paletten neben dem Kühlregal mit den Molkereiprodukten.",
  "oat-milk": "Haltbare Packungen stehen neben der H-Milch; einige gekühlte Sorten sind im Kühlregal.",
  "soy-almond-milk": "Haltbare Packungen neben der H-Milch.",
  "clarified-butter": "Ein kleiner Block oder Becher im Kühlregal bei der Butter. Ghee ist fast dasselbe.",
  "sour-cream": "Saure Sahne hat 10 % Fett, Schmand ist fester und hat etwa 24 %.",
  "parmesan": "Am Stück im Käseregal. Trocken geriebener Parmesan im Streuer steht bei den Nudeln.",
  "paneer": "Nur manche größere Supermärkte führen ihn, im Käseregal. Im indischen oder Asia-Laden findest du ihn sicherer.",
  "eggs": "Nicht gekühlt. 6er- oder 10er-Packungen im Regal oder auf einer Palette neben dem Kühlregal, manchmal bei den Backzutaten.",
  "fresh-yeast": "Ein winziger 42-g-Würfel im Kühlregal, meist neben der Butter. Leicht zu übersehen.",
  "ready-rolled-dough": "Fertigteige liegen oder hängen im Kühlregal bei Butter und Margarine.",

  // Meat, chilled ready food
  "minced-meat": "Rinderhack ist reines Rind, gemischtes Hack halb Rind, halb Schwein, Schweinemett reines Schwein.",
  "lamb": "Nicht immer vorrätig. Frag an der Bedientheke größerer Supermärkte oder schau in die Tiefkühlung.",
  "fresh-salmon": "Gekühlte Packungen beim Fleisch. Die größere Fischauswahl gibt es in der Tiefkühlung.",
  "tofu": "Im Kühlregal bei den pflanzlichen Alternativen, nicht beim Käse.",
  "gnocchi": "Im Kühlregal bei der frischen Pasta. Manche Märkte haben auch eine ungekühlte Packung bei den Nudeln.",

  // Frozen, sweets, snacks
  "frozen-pizza": "Pizza hat in der Tiefkühlabteilung eine eigene Truhe oder einen eigenen Schrank. Achte auf das Schild Pizza oder die Wand aus flachen Kartons.",
  "frozen-spinach": "Rahmspinat ist mit Sahne zubereitet. Für pure Blätter nimm Blattspinat.",
  "seasonal-sweets": "Auf einem Sonderaufbau am Eingang oder im Mittelgang, ab September für Weihnachten und ab Januar für Ostern.",
  "nuts": "Hier stehen gesalzene Knabbernüsse. Naturbelassene Nüsse zum Backen sind bei den Backzutaten, manche Märkte haben beides beim Obst und Gemüse.",
  "dried-fruit": "Bei den Nüssen oder auf einem kleinen Ständer beim Obst und Gemüse.",

  // Drinks, alcohol
  "still-water": "Auf dem Etikett steht Still oder Naturell. Classic und Medium enthalten Kohlensäure.",
  "sparkling-water": "Classic hat viel Kohlensäure, Medium wenig.",
  "mulled-wine": "Saisonware ab Oktober. Auf Aufbauten beim Wein oder am Eingang.",
  "spirits": "Oft in einer abgeschlossenen Vitrine oder im Regal hinter der Kasse. Frag an der Kasse.",

  // Household, body care
  "bin-bags": "Die Größe steht in Litern auf der Packung: 20–35 L für den Kücheneimer, 60 L oder mehr für große Tonnen.",
  "laundry-detergent": "Vollwaschmittel ist für Weißes, Colorwaschmittel für Buntes.",
  "limescale-remover": "Für Wasserkocher und Kaffeemaschinen. Steht bei den Reinigern.",
  "baking-paper": "Bei Alufolie und Gefrierbeuteln in der Haushaltsabteilung, nicht bei den Backzutaten.",
  "razors-shaving-foam": "Ersatzklingen liegen oft an der Kasse, weil sie teuer sind.",
  "sunscreen": "Im Discounter nur in der Saison, in größeren Supermärkten das ganze Jahr.",

  // Weekly specials, checkout
  "weekly-special-offers": "Neue Angebote starten an festen Wochentagen, meist Montag und Donnerstag. Beliebte Artikel sind oft schon am Vormittag weg.",
  "cigarettes-tobacco": "Nur an der Kasse. Frag das Kassenpersonal oder drück die Markentaste am Automaten über dem Band; die Packung wird nach der Alterskontrolle freigegeben.",
  "gift-cards": "An einem Ständer vor oder an der Kasse. Die Karte wird beim Bezahlen aktiviert.",
  "phone-top-up": "Frag an der Kasse. Der Code steht auf einem separaten Bon.",
  "carrier-bags": "Sie hängen unter oder neben dem Kassenband; leg eine mit aufs Band.",

  // Added with the gap check of December 2026
  "dates": "Schachteln mit Medjool- oder Deglet-Nour-Datteln stehen in der Obstabteilung, oft bei Nüssen und Trockenfrüchten. Günstige Beutel gibt es auch bei den Backzutaten oder den Knabbereien.",
  "cherries": "Frisch nur im Frühsommer (Juni und Juli). Schattenmorellen im Glas stehen das ganze Jahr bei den Obstkonserven.",
  "beetroot": "Rohe Rote Bete liegt beim Wurzelgemüse. Die vorgekochte, vakuumverpackte liegt in der kleinen Kühlung der Obst- und Gemüseabteilung oder im Gemüseregal.",
  "soup-greens": "Ein Bund aus Möhre, Lauch, Sellerie und Petersilie für Brühe, als eine Packung verkauft.",
  "bean-sprouts": "In der kleinen Kühlung der Obst- und Gemüseabteilung. Sprossen im Glas stehen im Asia-Regal.",
  "okra": "In deutschen Supermärkten selten. Versuch es im türkischen, indischen oder Asia-Laden oder in der Tiefkühlung großer Märkte.",
  "sponge-flan-base": "Fertige Böden stehen bei den Backzutaten oder beim abgepackten Kuchen.",
  "gravy-sauce-mixes": "Tütchen und Dosen bei den Suppen und der Brühe.",
  "horseradish": "Kleine Gläser oder Tuben, beim Senf oder im Kühlregal beim Räucherfisch.",
  "organic-products": "In den meisten Märkten steht die Bio-Variante neben dem normalen Produkt; achte auf das grüne Bio-Siegel. Größere Supermärkte haben zusätzlich ein eigenes Bio-Regal.",
  "milk-drinks": "Im Kühlregal. Haltbare Schokomilch in kleinen Packungen steht bei der H-Milch.",
  "duck-goose": "Meist tiefgekühlt, frisch vor allem zur Weihnachtszeit.",
  "liver-offal": "Nicht immer vorrätig; frag an der Bedientheke.",
  "broom-mop-bucket": "Eine kleine Auswahl bei den Putzmitteln; mehr gibt es zeitweise bei der Aktionsware.",
  "make-up-nail-care": "Nur eine kleine Auswahl. Drogeriemärkte (dm, Rossmann) haben deutlich mehr.",
  "contact-lens-solution": "Im Supermarkt selten. Drogeriemärkte (dm, Rossmann) und Optiker führen sie.",
  "baby-bottles-dummies-baby-oil": "Nur eine kleine Auswahl. Drogeriemärkte (dm, Rossmann) haben deutlich mehr.",
  "stamps": "Frag an der Kasse oder am Serviceschalter; nicht jeder Markt verkauft sie.",
};

// Products that supermarkets do not sell at all, by product id.
export const NOT_SOLD = {
  "painkillers-medicine": "Gibt es nicht im Supermarkt. Ibuprofen, Paracetamol und Erkältungsmittel bekommst du nur in der Apotheke, erkennbar am roten A.",
};
