// What differs in Austria ("at") and Switzerland ("ch"). Germany needs no
// entry here: data.js and data-de.js already describe it.
//
// Keep it to things that are really different there. A product or tip that
// is missing here simply shows the German one.

// The word on the shelf label, by product id. It replaces the German word
// for users in that country; the German word still works in the search.
export const LOCAL_NAMES = {
  at: {
    "quark": "Topfen",
    "whipping-cream": "Schlagobers",
    "sour-cream": "Sauerrahm",
    "long-life-milk": "Haltbarmilch",
    "potatoes": "Erdäpfel",
    "tomatoes": "Paradeiser",
    "apricots": "Marillen",
    "cauliflower": "Karfiol",
    "green-beans": "Fisolen",
    "aubergine": "Melanzani",
    "beetroot": "Rote Rüben",
    "brussels-sprouts": "Kohlsprossen",
    "plums": "Zwetschken",
    "blackberries-currants": "Brombeeren & Ribisel",
    "horseradish": "Kren",
    "bread-rolls": "Semmeln",
    "doughnuts": "Krapfen",
    "minced-meat": "Faschiertes",
    "chicken-breast": "Hühnerbrust",
    "whole-chicken": "Hendl",
    "fresh-yeast": "Germ",
    "dry-yeast": "Trockengerm",
    "icing-sugar": "Staubzucker",
  },
  ch: {
    "whipping-cream": "Vollrahm",
    "cooking-cream": "Halbrahm",
    "sour-cream": "Sauerrahm",
    "long-life-milk": "UHT-Milch",
    "clarified-butter": "Bratbutter",
    "carrots": "Rüebli",
    "bell-peppers": "Peperoni",
    "courgette": "Zucchetti",
    "beetroot": "Randen",
    "bread-rolls": "Brötli",
    "croissant": "Gipfeli",
    "biscuits": "Guetzli",
    "jam": "Konfitüre",
    "muesli": "Müesli",
    "ice-cream": "Glace",
    "chicken-breast": "Pouletbrust",
    "chicken-thighs-wings": "Pouletschenkel",
    "whole-chicken": "Poulet",
    "bottle-return-machine": "PET-Sammlung",
  },
};

// More local words that people type, by product id. They are added to the
// search in every country.
export const LOCAL_WORDS = {
  "whipping-cream": "obers, schlagrahm, rahm",
  "lettuce": "vogerlsalat, nüsslisalat",
  "mushrooms": "schwammerl, eierschwammerl",
  "sweetcorn": "kukuruz",
  "waffles-pancakes": "palatschinken, omeletten",
  "sausages": "frankfurter, cervelat, wienerli",
  "nuts": "baumnüsse",
  "carrier-bags": "sackerl, tragtasche",
  "meatballs-meatloaf": "fleischlaberl, hacktätschli",
  "potatoes": "härdöpfel",
};

// Tips that differ, by country and language. A key is a product id, or
// "s:" plus a section id for the tip of a whole area. For a product that
// supermarkets do not sell at all, the text replaces the "not sold" note.
export const LOCAL_TIPS = {
  at: {
    en: {
      "s:entrance": "Empty bottles and cans go into the return machine (Leergutautomat) before you shop. It prints a slip; hand it to the cashier and the amount comes off your bill.",
      "s:world": "Interspar, Billa Plus and other large stores have a dedicated shelf. Discounters carry a small range that changes with their theme weeks.",
      "s:nonfood": "The middle-aisle bins at Hofer, Lidl and Penny. Offers change every week: tools, clothes, kitchenware.",
      "s:dairy": "One long refrigerated wall. Long-life milk (Haltbarmilch) and eggs are not chilled; they stand on a shelf right next to this wall.",
      "s:drinks": "Crates and six-packs stand near the end of the store. Plastic bottles and cans carry a deposit (Pfand).",
      "s:care": "A basic range. Medicines such as painkillers are not sold in supermarkets; you need a pharmacy (Apotheke).",
      "painkillers-medicine": "Not sold in Austrian supermarkets. Ibuprofen, paracetamol and cold medicine are only available at a pharmacy (Apotheke).",
      "flour": "Glatt (W480) is fine all-purpose flour; griffig is coarser, for dumplings and pasta. Usually on the bottom shelf. Self-raising flour is not sold: use glatt flour and add a sachet of baking powder.",
      "still-water": "Still water says Still, Ohne or Naturell on the label. Prickelnd is sparkling.",
      "clarified-butter": "Butterschmalz is the local ghee. A small block or tub in the fridge by the butter.",
      "coriander-cardamom": "On the spice rack; whole cardamom is easier to find at Interspar or Billa Plus, or at an Asian grocer.",
      "make-up-nail-care": "Only a small range. A drugstore (dm, Bipa) has far more.",
      "contact-lens-solution": "Rare in supermarkets. Drugstores (dm, Bipa) and opticians carry it.",
      "baby-bottles-dummies-baby-oil": "Only a small range. A drugstore (dm, Bipa) has far more.",
    },
    de: {
      "s:entrance": "Leere Flaschen und Dosen gibst du vor dem Einkauf am Leergutautomaten ab. Den Bon gibst du an der Kassa ab, der Betrag wird von deinem Einkauf abgezogen.",
      "s:world": "Interspar, Billa Plus und andere große Märkte haben dafür ein eigenes Regal. Diskonter führen eine kleine Auswahl, die mit den Aktionswochen wechselt.",
      "s:nonfood": "Die Wühltische im Mittelgang bei Hofer, Lidl und Penny. Die Angebote wechseln jede Woche: Werkzeug, Kleidung, Küchenartikel.",
      "s:dairy": "Eine lange Kühlwand. Haltbarmilch und Eier werden nicht gekühlt; sie stehen im Regal direkt daneben.",
      "s:drinks": "Kisten und Sixpacks stehen am Ende des Marktes. Auf Plastikflaschen und Dosen ist Pfand.",
      "s:care": "Eine Grundauswahl. Medikamente wie Schmerzmittel gibt es nicht im Supermarkt, sondern nur in der Apotheke.",
      "painkillers-medicine": "Gibt es nicht im Supermarkt. Ibuprofen, Paracetamol und Erkältungsmittel bekommst du nur in der Apotheke.",
      "flour": "Glattes Mehl (W480) ist das feine Universalmehl, griffiges ist gröber und eignet sich für Knödel und Nudeln. Meist ganz unten im Regal. Mehl mit Backpulver (self-raising flour) gibt es nicht: Nimm glattes Mehl und ein Packerl Backpulver.",
      "still-water": "Auf dem Etikett steht Still, Ohne oder Naturell. Prickelnd enthält Kohlensäure.",
      "coriander-cardamom": "Im Gewürzregal; ganzer Kardamom ist bei Interspar, Billa Plus oder im Asia-Laden leichter zu finden.",
      "make-up-nail-care": "Nur eine kleine Auswahl. Drogeriemärkte (dm, Bipa) haben deutlich mehr.",
      "contact-lens-solution": "Im Supermarkt selten. Drogeriemärkte (dm, Bipa) und Optiker führen sie.",
      "baby-bottles-dummies-baby-oil": "Nur eine kleine Auswahl. Drogeriemärkte (dm, Bipa) haben deutlich mehr.",
    },
  },
  ch: {
    en: {
      "s:entrance": "Switzerland has no deposit on PET bottles and cans. Stores have free collection bins for PET, usually near the entrance.",
      "bottle-return-machine": "There is no deposit. Put empty PET bottles into the free collection bin, usually near the entrance or the exit.",
      "s:world": "Larger Migros and Coop stores have a dedicated shelf. Discounters carry a small range.",
      "s:nonfood": "The middle-aisle bins at Aldi and Lidl. Offers change every week: tools, clothes, kitchenware.",
      "s:dairy": "One long refrigerated wall. Long-life milk (UHT) and eggs are not chilled; they stand on a shelf right next to this wall.",
      "s:drinks": "Crates and six-packs stand near the end of the store. There is no deposit on PET bottles and cans.",
      "s:alcohol": "Migros sells no alcohol at all: go to Coop, Denner, Aldi or Lidl. There, wine has its own shelf and beer is with the drinks.",
      "s:care": "A basic range. Medicines such as painkillers are not sold in supermarkets; you need a pharmacy (Apotheke).",
      "painkillers-medicine": "Not sold in Swiss supermarkets. Ibuprofen, paracetamol and cold medicine are available at a pharmacy (Apotheke), marked with a green cross.",
      "flour": "Weissmehl is all-purpose flour; Halbweissmehl and Ruchmehl are darker bread flours. Usually on the bottom shelf. Self-raising flour is rare: use Weissmehl and add a sachet of baking powder.",
      "still-water": "Still water says Ohne Kohlensäure or Still on the label. Mit Kohlensäure is sparkling.",
      "clarified-butter": "Bratbutter is the Swiss ghee. A block or tub in the fridge by the butter.",
      "coriander-cardamom": "On the spice rack; whole cardamom is easier to find at a large Migros or Coop, or at an Asian grocer.",
      "make-up-nail-care": "Only a small range. A drugstore (Drogerie) has far more.",
      "contact-lens-solution": "Rare in supermarkets. Drugstores and opticians carry it.",
      "baby-bottles-dummies-baby-oil": "Only a small range. A drugstore (Drogerie) has far more.",
    },
    de: {
      "s:entrance": "In der Schweiz gibt es kein Pfand auf PET-Flaschen und Dosen. Die Märkte haben kostenlose Sammelbehälter für PET, meist beim Eingang.",
      "bottle-return-machine": "Es gibt kein Pfand. Leere PET-Flaschen wirfst du in den kostenlosen Sammelbehälter, meist beim Eingang oder Ausgang.",
      "s:world": "Grössere Migros- und Coop-Filialen haben dafür ein eigenes Regal. Discounter führen eine kleine Auswahl.",
      "s:nonfood": "Die Wühltische im Mittelgang bei Aldi und Lidl. Die Angebote wechseln jede Woche: Werkzeug, Kleidung, Küchenartikel.",
      "s:dairy": "Eine lange Kühlwand. UHT-Milch und Eier werden nicht gekühlt; sie stehen im Regal direkt daneben.",
      "s:drinks": "Kisten und Sixpacks stehen am Ende des Marktes. Auf PET-Flaschen und Dosen gibt es kein Pfand.",
      "s:alcohol": "Die Migros verkauft keinen Alkohol: Geh zu Coop, Denner, Aldi oder Lidl. Dort hat Wein ein eigenes Regal, Bier steht bei den Getränken.",
      "s:care": "Eine Grundauswahl. Medikamente wie Schmerzmittel gibt es nicht im Supermarkt, sondern in der Apotheke.",
      "painkillers-medicine": "Gibt es nicht im Supermarkt. Ibuprofen, Paracetamol und Erkältungsmittel bekommst du in der Apotheke, erkennbar am grünen Kreuz.",
      "flour": "Weissmehl ist das Standardmehl, Halbweissmehl und Ruchmehl sind dunklere Brotmehle. Meist ganz unten im Regal. Mehl mit Backpulver (self-raising flour) ist selten: Nimm Weissmehl und ein Päckli Backpulver.",
      "still-water": "Auf dem Etikett steht Ohne Kohlensäure oder Still. Mit Kohlensäure ist Sprudel.",
      "clarified-butter": "Bratbutter: ein Block oder Becher im Kühlregal bei der Butter. Ghee ist fast dasselbe.",
      "coriander-cardamom": "Im Gewürzregal; ganzer Kardamom ist in einer grossen Migros oder Coop oder im Asia-Laden leichter zu finden.",
      "make-up-nail-care": "Nur eine kleine Auswahl. Eine Drogerie hat deutlich mehr.",
      "contact-lens-solution": "Im Supermarkt selten. Drogerien und Optiker führen sie.",
      "baby-bottles-dummies-baby-oil": "Nur eine kleine Auswahl. Eine Drogerie hat deutlich mehr.",
    },
  },
};

// A few tips name Germany in passing. Outside Germany these phrases are
// swapped, so the tip reads right without a version of its own.
export const PHRASES = {
  en: [
    ["Rare in German supermarkets", "Rare in supermarkets here"],
    ["German supermarkets", "Supermarkets here"],
    ["in Germany", "here"],
    ["German tap water", "Tap water"],
    ["German recipes", "Recipes here"],
    ["Sparkling is the German default", "Sparkling is common here"],
  ],
  de: [
    ["In deutschen Supermärkten", "In den Supermärkten hier"],
    ["Deutsche Supermärkte", "Die Supermärkte hier"],
    ["in Deutschland", "hier"],
  ],
};
