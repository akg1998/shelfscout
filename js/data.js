// ShelfScout data: store sections, the product catalogue and store chains.
// Everything the app "knows" lives in this file, so adding a product is one line.

// Sections are listed in the order you typically walk through a German
// grocery store, from the entrance to the checkout. The position in this
// array is the "stop number" shown in the app.
//   de    = the main word on the overhead sign
//   signs = other words the same area is labelled with
export const SECTIONS = [
  {
    id: "entrance", en: "Entrance area", de: "Eingang",
    signs: ["Leergut", "Pfand", "Pfandautomat"],
    tip: "Empty bottles and cans go into the Pfandautomat before you shop. It prints a slip (Pfandbon); hand it to the cashier and the amount comes off your bill.",
  },
  {
    id: "produce", en: "Fruit & vegetables", de: "Obst & Gemüse",
    signs: ["Frische", "Salate", "Kräuter"],
    tip: "Almost always the first area after the entrance. If there is a scale with a touch screen, weigh loose items and stick the label on the bag. If not, the cashier weighs them.",
  },
  {
    id: "bakery", en: "Bread & bakery", de: "Brot & Backwaren",
    signs: ["Backstation", "Backshop", "Brot"],
    tip: "Fresh rolls come from a self-service bake station with tongs and paper bags, usually close to the entrance. Packaged bread and toast sit on a normal shelf beside it.",
  },
  {
    id: "breakfast", en: "Breakfast & spreads", de: "Frühstück",
    signs: ["Cerealien", "Müsli", "Konfitüre", "Brotaufstrich"],
    tip: "Cereal, jam, honey and chocolate spread share one aisle, usually next to coffee and tea.",
  },
  {
    id: "coffee", en: "Coffee, tea & cocoa", de: "Kaffee & Tee",
    signs: ["Kaffee", "Tee", "Kakao"],
    tip: "Coffee creamer and condensed milk stand here on the shelf, not in the fridge.",
  },
  {
    id: "baking", en: "Baking & flour", de: "Backzutaten",
    signs: ["Backen", "Mehl", "Zucker"],
    tip: "Baking powder, vanilla sugar and dry yeast come in small paper sachets hanging or stacked at eye level. Fresh yeast is not here; it is in the dairy fridge.",
  },
  {
    id: "pasta", en: "Pasta, rice & grains", de: "Nudeln & Reis",
    signs: ["Teigwaren", "Reis", "Hülsenfrüchte", "Pastasaucen"],
    tip: "Pasta sauces and pesto stand right beside the pasta.",
  },
  {
    id: "canned", en: "Cans, jars & ready meals", de: "Konserven",
    signs: ["Fertiggerichte", "Suppen", "Gemüsekonserven", "Fischkonserven"],
    tip: "Canned vegetables, fish, pickles and soups. Pickled items are sometimes signed separately as Sauerkonserven.",
  },
  {
    id: "sauces", en: "Oil, sauces & spices", de: "Öl, Essig & Gewürze",
    signs: ["Speiseöl", "Saucen", "Feinkost", "Gewürze"],
    tip: "Spices have their own rack of small jars and sachets, often at the end of this aisle or of the baking aisle.",
  },
  {
    id: "world", en: "World foods", de: "Internationale Spezialitäten",
    signs: ["Asia", "Mexiko", "Orient", "Spezialitäten"],
    tip: "Edeka, Rewe and Kaufland have a dedicated shelf. Discounters carry a small range that changes with their theme weeks.",
  },
  {
    id: "special", en: "Organic, vegan & free-from", de: "Bio & Vegan",
    signs: ["Bio", "Vegan", "Glutenfrei", "Reformwaren"],
    tip: "Larger supermarkets group these on one shelf. In discounters organic items sit next to the regular version; look for the green Bio logo.",
  },
  {
    id: "nonfood", en: "Weekly specials & non-food", de: "Aktionsware",
    signs: ["Angebote", "Non-Food", "Aktion"],
    tip: "The middle-aisle bins at Aldi, Lidl, Penny and Netto. Offers change every week: tools, clothes, kitchenware.",
  },
  {
    id: "dairy", en: "Milk, cheese & eggs", de: "Molkereiprodukte",
    signs: ["Kühlregal", "Milch", "Käse", "Joghurt"],
    tip: "One long refrigerated wall. Long-life milk (H-Milch) and eggs are not chilled in Germany; they stand on a shelf or pallet right next to this wall.",
  },
  {
    id: "meat", en: "Meat, sausage & fish", de: "Fleisch & Wurst",
    signs: ["Frischfleisch", "Geflügel", "Wurstwaren", "Fisch"],
    tip: "Pre-packed meat sits in open fridges. Larger supermarkets also have a staffed counter (Bedientheke) along the back wall.",
  },
  {
    id: "deli", en: "Chilled ready food & veggie", de: "Feinkost & Veggie",
    signs: ["Convenience", "Frische Pasta", "Veggie", "Salate"],
    tip: "A fridge between dairy and meat with fresh pasta, dips, ready salads and plant-based alternatives.",
  },
  {
    id: "frozen", en: "Frozen food", de: "Tiefkühlkost",
    signs: ["TK", "Tiefkühl", "Eis", "Pizza"],
    tip: "Chest freezers or glass-door cabinets, usually in the last third of the store so food stays frozen on the way home.",
  },
  {
    id: "sweets", en: "Sweets & chocolate", de: "Süßwaren",
    signs: ["Schokolade", "Gebäck", "Kekse", "Bonbons"],
    tip: "Seasonal sweets (Christmas, Easter) get their own display near the entrance or in the middle aisle.",
  },
  {
    id: "snacks", en: "Crisps & nuts", de: "Knabbereien",
    signs: ["Chips", "Nüsse", "Snacks"],
    tip: "Usually the aisle after sweets, on the way to the drinks.",
  },
  {
    id: "drinks", en: "Water, juice & soft drinks", de: "Getränke",
    signs: ["Alkoholfreie Getränke", "Wasser", "Säfte"],
    tip: "Crates and six-packs stand near the end of the store. Some Edeka and Rewe markets have a separate Getränkemarkt next door. Almost every bottle and can carries a deposit (Pfand).",
  },
  {
    id: "alcohol", en: "Beer, wine & spirits", de: "Bier, Wein & Spirituosen",
    signs: ["Bier", "Wein", "Sekt", "Spirituosen"],
    tip: "Beer is with the drinks crates and wine has its own shelf. Spirits are often in a locked cabinet or behind the checkout; ask the cashier.",
  },
  {
    id: "household", en: "Cleaning & paper goods", de: "Haushalt",
    signs: ["Putzmittel", "Waschmittel", "Papierwaren", "Reinigen"],
    tip: "Foil, baking paper, freezer bags and bin bags are here too, not in the food aisles.",
  },
  {
    id: "care", en: "Body care", de: "Drogerie",
    signs: ["Körperpflege", "Kosmetik", "Hygiene"],
    tip: "A basic range. Medicines such as painkillers are not sold in German supermarkets; you need a pharmacy (Apotheke).",
  },
  {
    id: "baby", en: "Baby", de: "Babybedarf",
    signs: ["Babynahrung", "Windeln"],
    tip: "A short shelf next to body care.",
  },
  {
    id: "pet", en: "Pet food", de: "Tiernahrung",
    signs: ["Tierbedarf", "Katze", "Hund"],
    tip: "Usually near the household aisle, towards the end of the store.",
  },
  {
    id: "checkout", en: "Checkout", de: "Kasse",
    signs: ["Kassenzone"],
    tip: "Cigarettes come from a dispenser at the till: tell the cashier or press the brand button. Gift cards, batteries, chewing gum and razor blades are here too.",
  },
];

// The zones of the store map. Each zone groups the sections found there.
//   label = short text drawn on the map ("\n" starts a second line)
//   text  = the same place in a full sentence
// The order is the walking order from entrance to checkout.
export const ZONES = [
  { id: "foyer", label: "Entrance", text: "In the foyer, before the shop floor", ids: ["entrance"] },
  { id: "fresh", label: "Fruit, veg\nand bread", text: "Right after the entrance", ids: ["produce", "bakery"] },
  { id: "dry", label: "Dry goods", text: "Dry-goods aisles in the first half of the store", ids: ["breakfast", "coffee", "baking", "pasta", "canned", "sauces", "world", "special"] },
  { id: "specials", label: "Weekly\nspecials", text: "Bins and tables in the middle aisle", ids: ["nonfood"] },
  { id: "chilled", label: "Chilled: milk, cheese, meat", text: "Refrigerated wall along the side or back", ids: ["dairy", "meat", "deli"] },
  { id: "frozen", label: "Frozen,\nsweets", text: "Last third of the store", ids: ["frozen", "sweets", "snacks"] },
  { id: "drinks", label: "Drinks", text: "Far end of the store, on the way to the checkout", ids: ["drinks", "alcohol"] },
  { id: "household", label: "Household\nand care", text: "Last aisles before the checkout", ids: ["household", "care", "baby", "pet"] },
  { id: "checkout", label: "Tills", text: "At the tills", ids: ["checkout"] },
];

// Products grouped by the section they are shelved in.
//   en / de = English name / what the German shelf label says
//   aka     = other words people type for it (English, German, brand, Hindi…)
//   tip     = the detail that saves the search inside the aisle
//   notSold = set when supermarkets do not carry it at all
const CATALOGUE = {
  entrance: [
    { en: "Bottle return machine", de: "Pfandautomat", aka: "pfand, leergut, deposit, bottle deposit, return bottles, recycling, cans back", tip: "Feed bottles in bottom first, one at a time. Press the green button for the slip and give it to the cashier." },
    { en: "Shopping trolley", de: "Einkaufswagen", aka: "cart, trolley, wagen", tip: "Chained together outside or in the foyer. You need a 1 euro coin or a trolley token; you get it back when you return the trolley." },
    { en: "Shopping basket", de: "Einkaufskorb", aka: "basket, korb", tip: "Stacked just inside the entrance. Not every discounter has them." },
    { en: "Flowers & plants", de: "Blumen", aka: "schnittblumen, bouquet, pflanzen, tulips, roses", tip: "Right at the entrance, next to fruit and vegetables or outside the door." },
    { en: "Newspapers & magazines", de: "Zeitungen & Zeitschriften", aka: "zeitung, magazine, newspaper, presse", tip: "A rack at the entrance or just before the checkout." },
    { en: "Barbecue charcoal", de: "Grillkohle", aka: "charcoal, holzkohle, grill, briketts, grillanzünder", tip: "Seasonal (spring to autumn). Stacked on pallets at the entrance or outside." },
  ],

  produce: [
    { en: "Apples", de: "Äpfel", aka: "apfel" },
    { en: "Bananas", de: "Bananen" },
    { en: "Oranges", de: "Orangen", aka: "apfelsinen, mandarinen, clementinen, mandarins" },
    { en: "Lemons", de: "Zitronen", aka: "lemon, zitrone" },
    { en: "Limes", de: "Limetten" },
    { en: "Grapes", de: "Weintrauben", aka: "trauben" },
    { en: "Strawberries", de: "Erdbeeren" },
    { en: "Blueberries", de: "Heidelbeeren", aka: "blaubeeren" },
    { en: "Raspberries", de: "Himbeeren" },
    { en: "Pears", de: "Birnen" },
    { en: "Mango", de: "Mango" },
    { en: "Pineapple", de: "Ananas" },
    { en: "Watermelon", de: "Wassermelone", aka: "melone, melon" },
    { en: "Kiwi", de: "Kiwi" },
    { en: "Avocado", de: "Avocado" },
    { en: "Tomatoes", de: "Tomaten", aka: "tomato, cherry tomatoes, cherrytomaten, rispentomaten" },
    { en: "Cucumber", de: "Gurke", aka: "salatgurke" },
    { en: "Potatoes", de: "Kartoffeln", aka: "potato, aloo, festkochend, mehlig", tip: "Bags say festkochend (firm, for salads and frying) or mehlig kochend (floury, for mash)." },
    { en: "Sweet potatoes", de: "Süßkartoffeln" },
    { en: "Onions", de: "Zwiebeln", aka: "onion, pyaz, rote zwiebeln, red onions" },
    { en: "Garlic", de: "Knoblauch" },
    { en: "Ginger", de: "Ingwer", aka: "adrak", tip: "Loose roots in a small crate near garlic and chillies." },
    { en: "Carrots", de: "Karotten", aka: "möhren, mohrrüben, carrot" },
    { en: "Bell peppers", de: "Paprika", aka: "capsicum, peppers, paprikaschoten" },
    { en: "Chillies", de: "Chilischoten", aka: "chili, chilli, peperoni, green chilli, hot pepper" },
    { en: "Courgette", de: "Zucchini", aka: "zucchini" },
    { en: "Aubergine", de: "Aubergine", aka: "eggplant, brinjal" },
    { en: "Broccoli", de: "Brokkoli" },
    { en: "Cauliflower", de: "Blumenkohl", aka: "gobi" },
    { en: "Spinach (fresh)", de: "Blattspinat", aka: "spinat, palak, baby spinach" },
    { en: "Lettuce", de: "Salat", aka: "kopfsalat, eisbergsalat, iceberg, romana, feldsalat" },
    { en: "Bagged salad", de: "Salatmischung", aka: "salad mix, ready salad, fertigsalat beutel", tip: "In the small fridge inside the produce area, with smoothies and cut fruit." },
    { en: "Rocket", de: "Rucola", aka: "arugula, rauke" },
    { en: "Mushrooms", de: "Champignons", aka: "pilze, mushroom" },
    { en: "White cabbage", de: "Weißkohl", aka: "cabbage, kohl, spitzkohl, chinakohl" },
    { en: "Leek", de: "Lauch", aka: "porree" },
    { en: "Spring onions", de: "Frühlingszwiebeln", aka: "lauchzwiebeln, scallions, green onions" },
    { en: "Celery", de: "Staudensellerie", aka: "sellerie" },
    { en: "Pumpkin", de: "Kürbis", aka: "hokkaido, butternut, squash" },
    { en: "Green beans", de: "Grüne Bohnen", aka: "buschbohnen, french beans" },
    { en: "Asparagus", de: "Spargel", tip: "Seasonal: white asparagus from April to late June, often at its own stand near the entrance." },
    { en: "Fresh herbs", de: "Frische Kräuter", aka: "basil, basilikum, parsley, petersilie, coriander, koriander, cilantro, dhania, mint, minze, dill, schnittlauch, chives", tip: "Potted herbs stand at the edge of the produce area; cut herbs are in its small fridge." },
    { en: "Smoothies & cut fruit", de: "Smoothies", aka: "smoothie, obstsalat, fruit cup, frischer saft", tip: "In the small fridge inside the produce area." },
  ],

  bakery: [
    { en: "Bread rolls", de: "Brötchen", aka: "rolls, semmeln, schrippen, wecken, buns", tip: "From the bake station: take a paper bag and use the tongs. The cashier counts them, so keep the bag open or say how many." },
    { en: "Pretzel", de: "Brezel", aka: "laugenbrezel, laugengebäck, brezn" },
    { en: "Croissant", de: "Croissant", aka: "buttercroissant, schokocroissant" },
    { en: "Fresh bread loaf", de: "Brot", aka: "bread, loaf, mischbrot, roggenbrot, bauernbrot, sourdough, sauerteig" },
    { en: "Toast bread", de: "Toastbrot", aka: "sandwich bread, white bread, buttertoast, sliced bread, weißbrot", tip: "On the packaged bread shelf, not at the bake station." },
    { en: "Whole-grain bread", de: "Vollkornbrot", aka: "wholemeal, brown bread, schnittbrot, pumpernickel" },
    { en: "Baguette", de: "Baguette", aka: "ciabatta" },
    { en: "Burger buns", de: "Burger Brötchen", aka: "hamburger buns, hot dog buns, hot dog brötchen" },
    { en: "Flatbread", de: "Fladenbrot", aka: "pita, pide, turkish bread, pitabrot" },
    { en: "Bake-at-home rolls", de: "Aufbackbrötchen", aka: "part-baked, bake off, aufbacken", tip: "Unrefrigerated bags on the packaged bread shelf. There are frozen ones too." },
    { en: "Crispbread", de: "Knäckebrot", aka: "knäcke, wasa, zwieback, rusk" },
    { en: "Packaged cake", de: "Kuchen", aka: "cake, marmorkuchen, fertigkuchen, muffins, sandkuchen" },
    { en: "Doughnuts", de: "Berliner", aka: "donut, doughnut, krapfen, donuts" },
  ],

  breakfast: [
    { en: "Muesli", de: "Müsli", aka: "granola, knuspermüsli, crunchy" },
    { en: "Cornflakes", de: "Cornflakes", aka: "cereal, cerealien, frosties, smacks" },
    { en: "Oats", de: "Haferflocken", aka: "oatmeal, porridge, rolled oats", tip: "Zarte are fine oats, kernige are coarse. Sometimes on the bottom shelf." },
    { en: "Jam", de: "Marmelade", aka: "konfitüre, jelly, fruchtaufstrich, erdbeermarmelade" },
    { en: "Honey", de: "Honig" },
    { en: "Chocolate spread", de: "Nuss-Nugat-Creme", aka: "nutella, schokocreme, hazelnut spread" },
    { en: "Peanut butter", de: "Erdnussbutter", aka: "erdnussmus, erdnusscreme", tip: "With jam and chocolate spread, not with nuts." },
    { en: "Maple syrup", de: "Ahornsirup", aka: "pancake syrup" },
    { en: "Cereal bars", de: "Müsliriegel", aka: "granola bars, corny" },
  ],

  coffee: [
    { en: "Ground coffee", de: "Gemahlener Kaffee", aka: "kaffee, filterkaffee, coffee, coffee powder" },
    { en: "Coffee beans", de: "Kaffeebohnen", aka: "ganze bohne, espresso beans, whole beans" },
    { en: "Instant coffee", de: "Löslicher Kaffee", aka: "instantkaffee, nescafe, cappuccino pulver" },
    { en: "Coffee capsules & pads", de: "Kaffeekapseln & Pads", aka: "nespresso, kapseln, senseo, kaffeepads, dolce gusto, tassimo" },
    { en: "Coffee filters", de: "Kaffeefilter", aka: "filtertüten, filter paper, melitta" },
    { en: "Black tea", de: "Schwarzer Tee", aka: "schwarztee, chai, assam, darjeeling, earl grey, tea" },
    { en: "Green tea", de: "Grüner Tee", aka: "grüntee" },
    { en: "Herbal tea", de: "Kräutertee", aka: "pfefferminztee, kamillentee, peppermint, chamomile, fencheltee" },
    { en: "Fruit tea", de: "Früchtetee", aka: "hagebutte, rooibos" },
    { en: "Drinking chocolate", de: "Kakao", aka: "trinkschokolade, kaba, hot chocolate, nesquik, cocoa drink" },
    { en: "Coffee creamer", de: "Kaffeesahne", aka: "kondensmilch, condensed milk, evaporated milk, kaffeeweißer", tip: "Small cartons or tins on the coffee shelf, not in the fridge." },
  ],

  baking: [
    { en: "Flour", de: "Mehl", aka: "weizenmehl, wheat flour, all-purpose flour, plain flour, maida, type 405, type 550", tip: "Type 405 is all-purpose flour, Type 550 is bread flour. Usually on the bottom shelf." },
    { en: "Whole-wheat flour", de: "Vollkornmehl", aka: "atta, weizenvollkornmehl, wholemeal flour, dinkelmehl, spelt flour, type 1050" },
    { en: "Sugar", de: "Zucker", aka: "white sugar, raffinade, feinzucker" },
    { en: "Brown sugar", de: "Brauner Zucker", aka: "rohrzucker, cane sugar" },
    { en: "Icing sugar", de: "Puderzucker", aka: "powdered sugar, confectioners sugar" },
    { en: "Vanilla sugar", de: "Vanillezucker", aka: "vanillinzucker, vanilla", tip: "Small sachets. German recipes use this instead of liquid vanilla extract." },
    { en: "Vanilla extract", de: "Vanilleextrakt", aka: "vanillearoma, vanilla essence, backaroma, vanilleschote", tip: "Tiny bottles or tubes with the baking flavourings." },
    { en: "Baking powder", de: "Backpulver", tip: "Sold in small paper sachets in packs of five or ten, not in tubs." },
    { en: "Baking soda", de: "Natron", aka: "bicarbonate of soda, bicarb, kaiser natron, sodium bicarbonate", tip: "Sachets or a small green box labelled Natron, next to baking powder." },
    { en: "Dry yeast", de: "Trockenhefe", aka: "yeast, hefe, instant yeast", tip: "Paper sachets with baking powder. One sachet equals half a cube of fresh yeast." },
    { en: "Cornstarch", de: "Speisestärke", aka: "corn flour, maisstärke, mondamin, starch, cornflour" },
    { en: "Baking cocoa", de: "Backkakao", aka: "cocoa powder, kakaopulver, unsweetened cocoa" },
    { en: "Baking chocolate", de: "Kuvertüre", aka: "chocolate chips, schokotropfen, couverture, blockschokolade" },
    { en: "Ground almonds", de: "Gemahlene Mandeln", aka: "almond flour, mandelmehl, gehackte mandeln, haselnüsse gemahlen" },
    { en: "Raisins", de: "Rosinen", aka: "sultaninen, kishmish" },
    { en: "Desiccated coconut", de: "Kokosraspeln", aka: "coconut flakes, grated coconut" },
    { en: "Gelatine", de: "Gelatine", aka: "gelatin, agartine, tortenguss" },
    { en: "Custard powder", de: "Puddingpulver", aka: "pudding powder, vanillepudding, dr oetker" },
    { en: "Cake mix", de: "Backmischung", aka: "brownie mix, muffin mix, pancake mix" },
    { en: "Sprinkles & decorations", de: "Zuckerstreusel", aka: "sprinkles, streusel, tortendeko, food colouring, lebensmittelfarbe" },
    { en: "Breadcrumbs", de: "Paniermehl", aka: "semmelbrösel, panko" },
    { en: "Semolina", de: "Grieß", aka: "sooji, suji, rava, weichweizengrieß, hartweizengrieß", tip: "Next to flour, or beside rice pudding in the rice aisle." },
    { en: "Sweetener", de: "Süßstoff", aka: "stevia, sugar substitute, erythrit, xylit" },
  ],

  pasta: [
    { en: "Spaghetti", de: "Spaghetti" },
    { en: "Pasta", de: "Nudeln", aka: "penne, fusilli, teigwaren, macaroni, makkaroni, farfalle, tagliatelle" },
    { en: "Lasagne sheets", de: "Lasagneplatten", aka: "lasagna, cannelloni" },
    { en: "Egg noodles", de: "Eiernudeln", aka: "spätzle, bandnudeln, suppennudeln" },
    { en: "Pasta sauce", de: "Nudelsauce", aka: "pastasauce, tomatensauce, bolognese, arrabbiata, sugo", tip: "Jars right next to the pasta." },
    { en: "Pesto", de: "Pesto", aka: "pesto genovese, pesto rosso", tip: "Small jars with the pasta sauces. Fresh pesto is in the chilled ready-food fridge." },
    { en: "Rice", de: "Reis", aka: "langkornreis, long grain, parboiled, chawal, jasminreis, jasmine rice" },
    { en: "Basmati rice", de: "Basmatireis", aka: "basmati" },
    { en: "Risotto rice", de: "Risottoreis", aka: "arborio" },
    { en: "Rice pudding rice", de: "Milchreis", aka: "pudding rice, rundkornreis, short grain" },
    { en: "Couscous", de: "Couscous", aka: "bulgur" },
    { en: "Quinoa", de: "Quinoa", aka: "hirse, millet" },
    { en: "Lentils", de: "Linsen", aka: "dal, daal, rote linsen, red lentils, tellerlinsen, masoor" },
    { en: "Dried chickpeas", de: "Kichererbsen (getrocknet)", aka: "chana, chole, garbanzo" },
    { en: "Dried beans", de: "Bohnen (getrocknet)", aka: "weiße bohnen, white beans, rajma, hülsenfrüchte, erbsen getrocknet, split peas" },
    { en: "Dumpling mix", de: "Knödel", aka: "kartoffelknödel, klöße, semmelknödel" },
    { en: "Instant mashed potato", de: "Kartoffelpüree", aka: "mash, püree, stampfkartoffeln" },
  ],

  canned: [
    { en: "Chopped tomatoes", de: "Gehackte Tomaten", aka: "canned tomatoes, dosentomaten, tinned tomatoes, geschälte tomaten, peeled tomatoes" },
    { en: "Passata", de: "Passierte Tomaten", aka: "tomato puree, strained tomatoes, tomato sauce" },
    { en: "Tomato paste", de: "Tomatenmark", aka: "tomato concentrate, tomato purée", tip: "In a tube or a very small tin, next to canned tomatoes." },
    { en: "Sweetcorn", de: "Mais", aka: "corn, gemüsemais" },
    { en: "Kidney beans", de: "Kidneybohnen", aka: "red beans, rajma, bohnen dose, weiße bohnen dose" },
    { en: "Canned chickpeas", de: "Kichererbsen (Dose)", aka: "chana, garbanzo, chickpeas" },
    { en: "Baked beans", de: "Baked Beans", aka: "bohnen in tomatensauce, heinz" },
    { en: "Peas & carrots", de: "Erbsen & Möhren", aka: "canned peas, erbsen dose, canned vegetables, gemüsekonserven" },
    { en: "Tuna", de: "Thunfisch", aka: "tuna can, thunfisch dose" },
    { en: "Canned fish", de: "Fischkonserven", aka: "sardines, sardinen, makrele, mackerel, hering, herring" },
    { en: "Pickled gherkins", de: "Gewürzgurken", aka: "pickles, essiggurken, cornichons, saure gurken" },
    { en: "Olives", de: "Oliven", aka: "kapern, capers, getrocknete tomaten, sun dried tomatoes" },
    { en: "Sauerkraut", de: "Sauerkraut", aka: "rotkohl glas, red cabbage jar" },
    { en: "Canned fruit", de: "Obstkonserven", aka: "pfirsiche dose, peaches, ananas dose, canned pineapple, mandarinen dose" },
    { en: "Apple sauce", de: "Apfelmus", aka: "apfelmark, applesauce" },
    { en: "Canned soup & stew", de: "Suppen & Eintöpfe", aka: "soup, dosensuppe, eintopf, linsensuppe, tomatensuppe" },
    { en: "Instant soup", de: "Tütensuppe", aka: "packet soup, cup soup, 5 minuten terrine" },
    { en: "Stock cubes", de: "Brühe", aka: "brühwürfel, gemüsebrühe, bouillon, broth, stock, hühnerbrühe, fond", tip: "Cubes, powder in tubs or jars of liquid stock, with the soups or next to the spices." },
    { en: "Instant noodles", de: "Instantnudeln", aka: "ramen, maggi, yum yum, cup noodles, 2 minute noodles", tip: "With the instant soups. More flavours on the world foods shelf." },
    { en: "Canned ready meals", de: "Fertiggerichte", aka: "ravioli, ready meal, dosengericht, chili con carne dose" },
  ],

  sauces: [
    { en: "Sunflower oil", de: "Sonnenblumenöl", aka: "cooking oil, speiseöl, vegetable oil, pflanzenöl, frying oil" },
    { en: "Olive oil", de: "Olivenöl", aka: "extra virgin, natives olivenöl" },
    { en: "Rapeseed oil", de: "Rapsöl", aka: "canola oil" },
    { en: "Coconut oil", de: "Kokosöl", aka: "kokosfett, palmin" },
    { en: "Vinegar", de: "Essig", aka: "balsamico, apfelessig, apple cider vinegar, weißweinessig, essigessenz" },
    { en: "Ketchup", de: "Ketchup", aka: "tomatenketchup, curry ketchup" },
    { en: "Mayonnaise", de: "Mayonnaise", aka: "mayo, remoulade, salatcreme" },
    { en: "Mustard", de: "Senf", aka: "mittelscharf, dijon, süßer senf", tip: "Mostly in tubes. Mittelscharf is the everyday medium-hot one." },
    { en: "Barbecue sauce", de: "Grillsauce", aka: "bbq sauce, knoblauchsauce, garlic sauce, burger sauce" },
    { en: "Salad dressing", de: "Salatdressing", aka: "dressing, salatsauce, salatkräuter" },
    { en: "Hot sauce", de: "Chilisauce", aka: "tabasco, sriracha, sambal oelek, scharfe sauce" },
    { en: "Salt", de: "Salz", aka: "jodsalz, meersalz, sea salt, table salt", tip: "Bottom shelf near the spices or in the baking aisle." },
    { en: "Black pepper", de: "Pfeffer", aka: "pepper, pfefferkörner, peppercorns" },
    { en: "Spices", de: "Gewürze", aka: "masala, seasoning, gewürzmischung, garam masala", tip: "A rack of small jars and refill sachets. Sachets are much cheaper than jars." },
    { en: "Cinnamon", de: "Zimt", aka: "zimtstangen, dalchini" },
    { en: "Cumin", de: "Kreuzkümmel", aka: "jeera, cumin seeds", tip: "Kreuzkümmel is cumin. Plain Kümmel is caraway, a different spice." },
    { en: "Turmeric", de: "Kurkuma", aka: "haldi, gelbwurz" },
    { en: "Paprika powder", de: "Paprikapulver", aka: "paprika edelsüß, rosenscharf, chili powder, chilipulver, cayennepfeffer" },
    { en: "Curry powder", de: "Currypulver", aka: "curry" },
    { en: "Dried herbs", de: "Getrocknete Kräuter", aka: "oregano, thymian, thyme, rosmarin, rosemary, basilikum getrocknet, italian herbs, lorbeer, bay leaves" },
    { en: "Garlic powder", de: "Knoblauchpulver", aka: "garlic granules, zwiebelpulver, onion powder" },
    { en: "Coriander & cardamom", de: "Koriander & Kardamom", aka: "coriander powder, dhania powder, cardamom, elaichi, nelken, cloves, muskat, nutmeg", tip: "On the spice rack; whole cardamom is easier to find at Edeka, Rewe or an Asian grocer." },
  ],

  world: [
    { en: "Soy sauce", de: "Sojasauce", aka: "soya sauce, kikkoman, teriyaki" },
    { en: "Coconut milk", de: "Kokosmilch", aka: "coconut cream, kokosnussmilch", tip: "Tins on the Asia shelf, not with milk or with baking." },
    { en: "Curry paste", de: "Currypaste", aka: "thai curry, red curry, green curry" },
    { en: "Rice noodles", de: "Reisnudeln", aka: "mie nudeln, asia nudeln, glass noodles, glasnudeln, udon, wok noodles" },
    { en: "Sushi rice & nori", de: "Sushireis & Nori", aka: "sushi, seaweed, algen, wasabi, reisessig, rice vinegar" },
    { en: "Sesame oil", de: "Sesamöl" },
    { en: "Fish & oyster sauce", de: "Fischsauce", aka: "austernsauce, hoisin" },
    { en: "Sweet chilli sauce", de: "Süße Chilisauce", aka: "sweet chili, süß-sauer, sweet and sour" },
    { en: "Tortilla wraps", de: "Tortilla Wraps", aka: "wraps, tortillas, weizentortillas, fajita", tip: "On the Mexican shelf. Some stores put them with packaged bread instead." },
    { en: "Taco shells & salsa", de: "Taco Shells & Salsa", aka: "tacos, salsa dip, guacamole, jalapenos, burrito, taco seasoning" },
    { en: "Tahini", de: "Tahin", aka: "sesampaste, sesammus, tahina" },
    { en: "Naan bread", de: "Naan Brot", aka: "naan, roti, chapati, poppadoms, papadam", tip: "Packaged, unrefrigerated, on the world foods shelf or with packaged bread." },
    { en: "Indian curry sauces", de: "Indische Saucen", aka: "tikka masala, korma, mango chutney, butter chicken sauce, curry sauce jar" },
    { en: "Harissa & ajvar", de: "Ajvar", aka: "harissa, paprikamark, sambal" },
  ],

  special: [
    { en: "Gluten-free bread & pasta", de: "Glutenfreie Produkte", aka: "gluten free, glutenfrei, schär, celiac, coeliac" },
    { en: "Chia & flax seeds", de: "Chiasamen & Leinsamen", aka: "chia, flaxseed, linseed, hanfsamen, superfood, sesam, sesame seeds, sonnenblumenkerne, kürbiskerne, pumpkin seeds" },
    { en: "Agave syrup", de: "Agavendicksaft", aka: "agave, reissirup, dattelsirup, date syrup" },
    { en: "Vegan spreads", de: "Vegetarischer Brotaufstrich", aka: "veggie spread, streich, aufstrich, pflanzlicher aufstrich", tip: "Small jars, unrefrigerated, on the organic or vegan shelf." },
    { en: "Nut butter", de: "Nussmus", aka: "almond butter, mandelmus, cashewmus" },
    { en: "Protein powder & bars", de: "Sportnahrung", aka: "protein, whey, eiweißpulver, proteinriegel, protein bar", tip: "Bars are also at the checkout and with the cereal bars." },
  ],

  dairy: [
    { en: "Fresh milk", de: "Frischmilch", aka: "milk, milch, vollmilch, fettarme milch, whole milk, skimmed, doodh", tip: "In the fridge. 3.5% is whole milk, 1.5% is semi-skimmed." },
    { en: "Long-life milk", de: "H-Milch", aka: "uht milk, haltbare milch, milk carton", tip: "Not chilled. Stacked in cartons or on pallets next to the dairy fridge." },
    { en: "Lactose-free milk", de: "Laktosefreie Milch", aka: "minus l, lactose free" },
    { en: "Oat milk", de: "Haferdrink", aka: "hafermilch, oatly, plant milk, pflanzenmilch, barista", tip: "Shelf-stable cartons stand beside long-life milk; a few chilled ones are in the dairy fridge." },
    { en: "Soy & almond milk", de: "Sojadrink & Mandeldrink", aka: "sojamilch, mandelmilch, soy milk, almond milk, reisdrink, kokosdrink", tip: "Shelf-stable cartons beside long-life milk." },
    { en: "Butter", de: "Butter", aka: "süßrahmbutter, kerrygold, salted butter, gesalzene butter" },
    { en: "Margarine", de: "Margarine", aka: "rama, lätta, streichfett, vegan butter" },
    { en: "Clarified butter", de: "Butterschmalz", aka: "ghee, butterfett", tip: "Butterschmalz is the German ghee. A small block or tub in the fridge by the butter." },
    { en: "Herb butter", de: "Kräuterbutter", aka: "garlic butter, knoblauchbutter" },
    { en: "Whipping cream", de: "Schlagsahne", aka: "sahne, cream, heavy cream, double cream, malai" },
    { en: "Cooking cream", de: "Kochsahne", aka: "cremefine, single cream, sahne zum kochen" },
    { en: "Sour cream", de: "Saure Sahne", aka: "schmand, sauerrahm", tip: "Saure Sahne is 10% fat, Schmand is thicker at about 24%." },
    { en: "Crème fraîche", de: "Crème fraîche", aka: "creme fraiche" },
    { en: "Plain yoghurt", de: "Naturjoghurt", aka: "yogurt, joghurt, curd, dahi, plain yogurt" },
    { en: "Greek yoghurt", de: "Griechischer Joghurt", aka: "greek yogurt, joghurt griechischer art, sahnejoghurt" },
    { en: "Fruit yoghurt", de: "Fruchtjoghurt", aka: "flavoured yogurt, erdbeerjoghurt, müller, actimel, trinkjoghurt" },
    { en: "Quark", de: "Quark", aka: "speisequark, magerquark, skyr, curd cheese" },
    { en: "Buttermilk & kefir", de: "Buttermilch & Kefir", aka: "ayran, lassi, chaas" },
    { en: "Chilled desserts", de: "Pudding & Desserts", aka: "pudding, milchreis becher, grießpudding, mousse, dessert" },
    { en: "Sliced cheese", de: "Scheibenkäse", aka: "cheese, käse, gouda, emmentaler, cheddar, butterkäse, edamer, cheese slices" },
    { en: "Grated cheese", de: "Reibekäse", aka: "geriebener käse, pizza cheese, streukäse, shredded cheese, pizzakäse" },
    { en: "Mozzarella", de: "Mozzarella", aka: "burrata" },
    { en: "Feta", de: "Feta", aka: "hirtenkäse, schafskäse, white cheese, weißkäse" },
    { en: "Cream cheese", de: "Frischkäse", aka: "philadelphia, soft cheese, ricotta, mascarpone" },
    { en: "Parmesan", de: "Parmesan", aka: "parmigiano, grana padano, hartkäse", tip: "Wedges in the cheese fridge. Dry grated Parmesan in a shaker stands with the pasta." },
    { en: "Cottage cheese", de: "Hüttenkäse", aka: "körniger frischkäse" },
    { en: "Halloumi", de: "Halloumi", aka: "grillkäse, grilling cheese" },
    { en: "Paneer", de: "Paneer", aka: "indian cheese, panir", tip: "Only some larger supermarkets stock it, in the cheese fridge. An Indian or Asian grocer is the safer bet." },
    { en: "Camembert & brie", de: "Camembert & Brie", aka: "weichkäse, soft cheese, blue cheese, blauschimmelkäse" },
    { en: "Eggs", de: "Eier", aka: "egg, anda, freilandeier, bio eier, bodenhaltung", tip: "Not refrigerated. Cartons of 6 or 10 on a shelf or pallet beside the dairy fridge, sometimes in the baking aisle." },
    { en: "Fresh yeast", de: "Frische Hefe", aka: "yeast, hefe, hefewürfel, backhefe", tip: "A tiny 42 g cube in the dairy fridge, usually next to the butter. Very easy to miss." },
    { en: "Ready-rolled dough", de: "Fertigteig", aka: "blätterteig, puff pastry, pizzateig, pizza dough, pastry, mürbeteig, shortcrust, filo, strudelteig", tip: "Rolled doughs lie or hang in the fridge near butter and margarine." },
  ],

  meat: [
    { en: "Chicken breast", de: "Hähnchenbrust", aka: "chicken, hähnchen, hähnchenbrustfilet, hühnchen, geflügel, chicken fillet" },
    { en: "Chicken thighs & wings", de: "Hähnchenschenkel", aka: "chicken legs, drumsticks, hähnchenflügel, wings, unterkeulen" },
    { en: "Whole chicken", de: "Ganzes Hähnchen", aka: "roast chicken, brathähnchen, suppenhuhn" },
    { en: "Minced meat", de: "Hackfleisch", aka: "ground beef, mince, rinderhack, gehacktes, gemischtes hack, keema", tip: "Rinderhack is beef, gemischt is a beef and pork mix, Schweinemett is pork only." },
    { en: "Beef", de: "Rindfleisch", aka: "steak, rindersteak, rumpsteak, gulasch, rouladen" },
    { en: "Pork", de: "Schweinefleisch", aka: "schnitzel, kotelett, pork chop, schweinefilet, schweinebauch" },
    { en: "Turkey", de: "Pute", aka: "putenbrust, putenschnitzel, truthahn" },
    { en: "Lamb", de: "Lamm", aka: "lammfleisch, mutton, lamb chops", tip: "Not always stocked. Try the staffed counter at larger supermarkets or the frozen section." },
    { en: "Sausages", de: "Bratwurst", aka: "würstchen, wiener, frankfurter, hot dogs, bockwurst, sausage" },
    { en: "Bacon", de: "Speck", aka: "frühstücksspeck, schinkenwürfel, lardons, bacon strips" },
    { en: "Ham", de: "Schinken", aka: "kochschinken, cooked ham, rohschinken, serrano, prosciutto" },
    { en: "Salami & cold cuts", de: "Aufschnitt", aka: "salami, wurst, lyoner, mortadella, sliced sausage, leberwurst, putenaufschnitt" },
    { en: "Fresh salmon", de: "Lachs", aka: "salmon, lachsfilet, fish, fisch, fischfilet", tip: "Chilled packs near the meat. The bigger choice of fish is in the frozen section." },
    { en: "Smoked salmon", de: "Räucherlachs", aka: "smoked fish, forelle, trout, matjes, hering" },
  ],

  deli: [
    { en: "Tofu", de: "Tofu", aka: "räuchertofu, smoked tofu, seidentofu, tempeh, bean curd", tip: "In the chilled veggie fridge with plant-based alternatives, not with cheese." },
    { en: "Plant-based meat", de: "Vegane Fleischalternativen", aka: "veggie burger, vegan schnitzel, vegetarische wurst, plant based, meat substitute, rügenwalder, vegan mince, veganes hack" },
    { en: "Vegan cheese & yoghurt", de: "Vegane Alternativen", aka: "vegan cheese, veganer käse, soja joghurt, simply v, plant based yogurt" },
    { en: "Hummus", de: "Hummus", aka: "houmous, dips, tzatziki, zaziki, guacamole" },
    { en: "Fresh pasta", de: "Frische Pasta", aka: "tortellini, ravioli fresh, frische nudeln, fresh pesto" },
    { en: "Gnocchi", de: "Gnocchi", aka: "schupfnudeln", tip: "In the chilled fresh-pasta fridge. Some stores also keep an unrefrigerated pack with the dry pasta." },
    { en: "Ready-made salads", de: "Feinkostsalate", aka: "kartoffelsalat, potato salad, nudelsalat, coleslaw, krautsalat, eiersalat, fleischsalat" },
    { en: "Sandwiches & snacks to go", de: "Snacks to go", aka: "sandwich, wrap to go, sushi, salad bowl, lunch, meal deal" },
    { en: "Chilled pizza & tarte flambée", de: "Frische Pizza & Flammkuchen", aka: "fresh pizza, flammkuchen, quiche" },
    { en: "Falafel", de: "Falafel", aka: "gemüsebällchen, veggie balls" },
    { en: "Antipasti", de: "Antipasti", aka: "gefüllte peperoni, stuffed olives, marinated, getrocknete tomaten frisch" },
  ],

  frozen: [
    { en: "Frozen pizza", de: "Tiefkühlpizza", aka: "pizza, tk pizza, wagner, dr oetker ristorante, gustavo gusto", tip: "Pizza has a freezer cabinet of its own inside the frozen section. Look for a sign saying Pizza or the wall of flat boxes." },
    { en: "Oven chips", de: "Pommes frites", aka: "french fries, fries, backofen pommes, chips, wedges, kroketten" },
    { en: "Potato rösti & hash browns", de: "Rösti & Kartoffelpuffer", aka: "hash browns, reibekuchen, potato pancakes, röstitaler" },
    { en: "Frozen vegetables", de: "Tiefkühlgemüse", aka: "tk gemüse, mixed vegetables, buttergemüse, frozen peas, erbsen, wok gemüse, frozen corn" },
    { en: "Frozen spinach", de: "Rahmspinat", aka: "spinat tk, blattspinat tk, palak", tip: "Rahmspinat is creamed spinach. For plain leaves pick Blattspinat." },
    { en: "Frozen berries", de: "Tiefkühlbeeren", aka: "tk obst, frozen fruit, himbeeren tk, beerenmischung, frozen mango" },
    { en: "Ice cream", de: "Eis", aka: "eiscreme, speiseeis, ben and jerry, magnum, stieleis, ice lolly, popsicle, cornetto" },
    { en: "Fish fingers", de: "Fischstäbchen", aka: "fish sticks, iglo, backfisch" },
    { en: "Frozen fish", de: "Tiefkühlfisch", aka: "frozen salmon, lachs tk, schlemmerfilet, seelachs, pangasius, fish fillet, kabeljau, cod" },
    { en: "Prawns", de: "Garnelen", aka: "shrimp, shrimps, king prawns, meeresfrüchte, seafood, jhinga" },
    { en: "Chicken nuggets", de: "Chicken Nuggets", aka: "nuggets, frozen chicken, hähnchen tk, chicken wings tk, cordon bleu" },
    { en: "Frozen ready meals", de: "Tiefkühl-Fertiggerichte", aka: "frozen lasagne, lasagne tk, frozen meal, pfannengericht, frosta, baguette tk, pizzabaguette" },
    { en: "Frozen herbs", de: "Tiefkühlkräuter", aka: "tk kräuter, frozen parsley, 8 kräuter, frozen garlic" },
    { en: "Frozen bread rolls", de: "Tiefkühlbrötchen", aka: "tk brötchen, frozen croissants, frozen pretzels" },
    { en: "Spring rolls & dumplings", de: "Frühlingsrollen", aka: "gyoza, dim sum, samosa, frozen dumplings, maultaschen tk" },
    { en: "Frozen cake & dessert", de: "Tiefkühltorten", aka: "tk torte, frozen cake, coppenrath, käsekuchen, cheesecake, apfelstrudel" },
    { en: "Frozen puff pastry", de: "Blätterteig (TK)", aka: "frozen pastry, puff pastry" },
    { en: "Ice cubes", de: "Eiswürfel", aka: "ice, crushed ice" },
  ],

  sweets: [
    { en: "Chocolate", de: "Schokolade", aka: "tafelschokolade, milka, ritter sport, lindt, dark chocolate, zartbitter, vollmilch" },
    { en: "Chocolate bars", de: "Schokoriegel", aka: "snickers, mars, twix, kitkat, kinder, bounty" },
    { en: "Biscuits", de: "Kekse", aka: "cookies, butterkekse, gebäck, oreo, leibniz, prinzenrolle, waffeln, wafers" },
    { en: "Gummy bears", de: "Fruchtgummi", aka: "gummibärchen, haribo, weingummi, katjes, jelly sweets, lakritz, liquorice" },
    { en: "Hard sweets", de: "Bonbons", aka: "candy, sweets, lutscher, lollipop, hustenbonbons, cough drops" },
    { en: "Pralines", de: "Pralinen", aka: "box of chocolates, merci, ferrero rocher, raffaello, gift chocolate, mon cheri" },
    { en: "Marzipan", de: "Marzipan", aka: "nougat" },
    { en: "Seasonal sweets", de: "Saisonartikel", aka: "lebkuchen, stollen, adventskalender, advent calendar, osterhase, easter eggs, weihnachtsmann, spekulatius, dominosteine", tip: "On a special display near the entrance or in the middle aisle, from September for Christmas and from January for Easter." },
  ],

  snacks: [
    { en: "Crisps", de: "Chips", aka: "kartoffelchips, potato chips, pringles, funny frisch, paprika chips" },
    { en: "Tortilla chips", de: "Tortilla Chips", aka: "nachos, doritos" },
    { en: "Pretzel sticks", de: "Salzstangen", aka: "salzbrezeln, salted sticks, tuc, cracker, crackers" },
    { en: "Peanut puffs", de: "Erdnussflips", aka: "flips, puffs" },
    { en: "Popcorn", de: "Popcorn", aka: "mikrowellenpopcorn, popcornmais" },
    { en: "Peanuts", de: "Erdnüsse", aka: "salted peanuts, erdnüsse geröstet" },
    { en: "Nuts", de: "Nüsse", aka: "cashews, cashewkerne, almonds, mandeln, walnuts, walnüsse, pistachios, pistazien, haselnüsse, hazelnuts, nussmischung", tip: "Salted snack nuts are here. Plain nuts for baking are in the baking aisle, and some stores keep both near the produce." },
    { en: "Trail mix", de: "Studentenfutter", aka: "nut and raisin mix" },
    { en: "Dried fruit", de: "Trockenfrüchte", aka: "dates, datteln, apricots, aprikosen, feigen, figs, pflaumen, prunes, cranberries", tip: "With the nuts, or on a small stand near the produce." },
    { en: "Rice cakes", de: "Reiswaffeln", aka: "maiswaffeln, corn cakes" },
  ],

  drinks: [
    { en: "Still water", de: "Stilles Wasser", aka: "water, wasser, wasser ohne kohlensäure, naturell, plain water, volvic, vittel", tip: "Sparkling is the German default. Still water says Still or Naturell on the label." },
    { en: "Sparkling water", de: "Mineralwasser", aka: "sprudel, wasser mit kohlensäure, classic, medium, soda water, gerolsteiner, selters", tip: "Classic is strongly fizzy, Medium is gently fizzy." },
    { en: "Cola", de: "Cola", aka: "coca cola, coke, pepsi, cola zero, fritz kola" },
    { en: "Lemonade & soft drinks", de: "Limonade", aka: "fanta, sprite, limo, soda, soft drinks, spezi, mezzo mix, erfrischungsgetränke" },
    { en: "Orange juice", de: "Orangensaft", aka: "o-saft, juice, saft, direktsaft" },
    { en: "Apple juice", de: "Apfelsaft", aka: "naturtrüb, cloudy apple juice" },
    { en: "Apple spritzer", de: "Apfelschorle", aka: "schorle, saftschorle" },
    { en: "Mixed juices", de: "Multivitaminsaft", aka: "multisaft, traubensaft, grape juice, mango juice, nektar, tomatensaft, ace" },
    { en: "Iced tea", de: "Eistee", aka: "ice tea, lipton, pfanner" },
    { en: "Energy drinks", de: "Energydrinks", aka: "red bull, monster, energy, club mate, mate" },
    { en: "Squash & syrup", de: "Sirup", aka: "cordial, tri top, getränkesirup" },
    { en: "Tonic & mixers", de: "Tonic Water", aka: "bitter lemon, ginger ale, ginger beer, schweppes" },
    { en: "Sports & coconut water", de: "Isodrinks", aka: "iso, gatorade, powerade, kokoswasser, coconut water, vitamin water" },
  ],

  alcohol: [
    { en: "Beer", de: "Bier", aka: "pils, helles, weizen, weißbier, lager, kölsch, export, craft beer, sixpack" },
    { en: "Alcohol-free beer", de: "Alkoholfreies Bier", aka: "non alcoholic beer, 0.0, radler, malzbier" },
    { en: "Red wine", de: "Rotwein", aka: "wine, wein, merlot, spätburgunder, dornfelder" },
    { en: "White wine", de: "Weißwein", aka: "riesling, grauburgunder, pinot grigio, rosé, rose wine" },
    { en: "Sparkling wine", de: "Sekt", aka: "prosecco, champagner, champagne, crémant" },
    { en: "Cider", de: "Cidre", aka: "apfelwein, cider" },
    { en: "Mulled wine", de: "Glühwein", aka: "punsch", tip: "Seasonal, from October. Stacked on displays near the wine or the entrance." },
    { en: "Spirits", de: "Spirituosen", aka: "vodka, wodka, whisky, whiskey, gin, rum, tequila, jägermeister, likör, liqueur, schnaps, aperol, baileys", tip: "Often in a locked cabinet or on a shelf behind the checkout. Ask the cashier." },
  ],

  household: [
    { en: "Toilet paper", de: "Toilettenpapier", aka: "klopapier, toilet roll, loo roll, tissue roll" },
    { en: "Kitchen roll", de: "Küchenrolle", aka: "paper towels, küchentücher, zewa, haushaltsrolle" },
    { en: "Tissues", de: "Taschentücher", aka: "tempo, kosmetiktücher, kleenex, facial tissues" },
    { en: "Napkins", de: "Servietten", aka: "paper napkins, pappteller, paper plates" },
    { en: "Bin bags", de: "Müllbeutel", aka: "trash bags, garbage bags, müllsäcke, rubbish bags, biomüllbeutel", tip: "Sizes are in litres: 20–35 L for a kitchen bin, 60 L or more for a large one." },
    { en: "Washing-up liquid", de: "Spülmittel", aka: "dish soap, dishwashing liquid, pril, fairy, geschirrspülmittel" },
    { en: "Dishwasher tablets", de: "Spülmaschinentabs", aka: "geschirrspültabs, dishwasher tabs, somat, finish, spülmaschinensalz, dishwasher salt, klarspüler, rinse aid" },
    { en: "Laundry detergent", de: "Waschmittel", aka: "washing powder, persil, ariel, colorwaschmittel, vollwaschmittel, laundry liquid, washing pods", tip: "Vollwaschmittel is for whites, Colorwaschmittel for coloured clothes." },
    { en: "Fabric softener", de: "Weichspüler", aka: "softener, lenor, fleckenentferner, stain remover, vanish" },
    { en: "All-purpose cleaner", de: "Allzweckreiniger", aka: "putzmittel, cleaner, cleaning spray, meister proper, floor cleaner, bodenreiniger" },
    { en: "Bathroom & toilet cleaner", de: "Badreiniger & WC-Reiniger", aka: "bathroom cleaner, toilet cleaner, wc ente, klostein, bleach, chlorreiniger" },
    { en: "Glass cleaner", de: "Glasreiniger", aka: "window cleaner, sidolin, fensterreiniger" },
    { en: "Limescale remover", de: "Entkalker", aka: "descaler, kalk, kalkreiniger, zitronensäure, citric acid, kettle descaler", tip: "German tap water is hard in many regions; this is for kettles and coffee machines." },
    { en: "Drain cleaner", de: "Rohrreiniger", aka: "abflussreiniger, unblocker" },
    { en: "Sponges & cloths", de: "Schwämme & Putztücher", aka: "sponge, spülschwamm, spültuch, microfibre, wischtuch, scourer, stahlwolle, gummihandschuhe, rubber gloves" },
    { en: "Aluminium foil", de: "Alufolie", aka: "tin foil, aluminum foil" },
    { en: "Cling film", de: "Frischhaltefolie", aka: "plastic wrap, cling wrap" },
    { en: "Baking paper", de: "Backpapier", aka: "parchment paper, baking parchment, muffinförmchen", tip: "With foil and freezer bags in the household aisle, not in the baking aisle." },
    { en: "Freezer & sandwich bags", de: "Gefrierbeutel", aka: "zip bags, ziploc, frühstücksbeutel, food bags" },
    { en: "Candles & matches", de: "Kerzen & Streichhölzer", aka: "teelichter, tea lights, matches, candle, zündhölzer" },
    { en: "Light bulbs", de: "Leuchtmittel", aka: "glühbirne, led lampe, bulb" },
    { en: "Air freshener", de: "Lufterfrischer", aka: "raumspray, febreze, duftkerze" },
    { en: "Vacuum cleaner bags", de: "Staubsaugerbeutel", aka: "hoover bags, swirl" },
    { en: "Insect spray", de: "Insektenspray", aka: "mückenspray, mosquito, fly trap, fliegenfänger, ant bait, ameisenköder" },
  ],

  care: [
    { en: "Shampoo & conditioner", de: "Shampoo & Spülung", aka: "hair wash, conditioner, haarspülung, haarkur" },
    { en: "Shower gel", de: "Duschgel", aka: "body wash, duschbad, shower cream" },
    { en: "Soap", de: "Seife", aka: "hand wash, handseife, flüssigseife, liquid soap, bar soap" },
    { en: "Toothpaste", de: "Zahnpasta", aka: "zahncreme, colgate, elmex, sensodyne" },
    { en: "Toothbrush & floss", de: "Zahnbürste & Zahnseide", aka: "toothbrush, dental floss, mundspülung, mouthwash, listerine" },
    { en: "Deodorant", de: "Deo", aka: "deodorant, deospray, deo roller, antitranspirant" },
    { en: "Razors & shaving foam", de: "Rasierer & Rasierschaum", aka: "razor, rasierklingen, blades, gillette, shaving gel, rasiergel", tip: "Refill blades are often kept at the checkout because they are expensive." },
    { en: "Body lotion & creams", de: "Bodylotion & Creme", aka: "moisturiser, handcreme, hand cream, gesichtscreme, face cream, nivea, lip balm, labello" },
    { en: "Sunscreen", de: "Sonnencreme", aka: "sun cream, sonnenschutz, spf, after sun", tip: "Seasonal in discounters; all year at larger supermarkets." },
    { en: "Hair styling", de: "Haarstyling", aka: "hair gel, haargel, haarspray, hairspray, wax, haarfarbe, hair dye" },
    { en: "Cotton pads & buds", de: "Wattepads & Wattestäbchen", aka: "cotton wool, q-tips, ear buds, make up remover, abschminktücher" },
    { en: "Sanitary pads & tampons", de: "Damenhygiene", aka: "binden, damenbinden, tampons, slipeinlagen, panty liners, always, o.b., period" },
    { en: "Condoms", de: "Kondome", aka: "durex, gleitgel" },
    { en: "Plasters", de: "Pflaster", aka: "band-aid, bandaid, hansaplast, bandage, verband" },
    { en: "Vitamins & supplements", de: "Nahrungsergänzung", aka: "vitamins, vitamine, magnesium, vitamin c, vitamin d, brausetabletten, effervescent" },
    { en: "Hand sanitiser & wipes", de: "Desinfektionsmittel", aka: "sanitizer, handdesinfektion, feuchtes toilettenpapier, wet wipes" },
    { en: "Painkillers & medicine", de: "Schmerzmittel", aka: "ibuprofen, paracetamol, aspirin, medicine, medikamente, cold medicine, tablets, cough syrup, hustensaft", notSold: "Not sold in German supermarkets. Ibuprofen, paracetamol and cold medicine are only available at a pharmacy (Apotheke), marked with a red letter A." },
  ],

  baby: [
    { en: "Nappies", de: "Windeln", aka: "diapers, pampers, babylove, pull-ups" },
    { en: "Baby wipes", de: "Feuchttücher", aka: "wet wipes, babytücher" },
    { en: "Baby food", de: "Babynahrung", aka: "gläschen, babybrei, hipp, baby jars, quetschie, fruit pouch" },
    { en: "Infant formula", de: "Babymilch", aka: "formula, anfangsmilch, pre milch, folgemilch, aptamil, milchpulver, milk powder" },
  ],

  pet: [
    { en: "Cat food", de: "Katzenfutter", aka: "whiskas, felix, nassfutter katze, trockenfutter katze" },
    { en: "Dog food", de: "Hundefutter", aka: "pedigree, frolic, hundesnacks, dog treats" },
    { en: "Cat litter", de: "Katzenstreu", aka: "litter, streu" },
    { en: "Bird & small animal food", de: "Vogelfutter & Kleintierfutter", aka: "bird seed, meisenknödel, hamster, kaninchen, rabbit food, fischfutter" },
  ],

  nonfood: [
    { en: "Weekly special offers", de: "Aktionsware", aka: "angebote, offers, specials, middle aisle, deals, prospekt", tip: "New offers start on fixed weekdays, usually Monday and Thursday. Popular items sell out the same morning." },
    { en: "Kitchenware", de: "Küchenhelfer", aka: "pan, pfanne, topf, pot, tupperware, frischhaltedosen, food containers, messer, knife, besteck, cutlery, glasses" },
    { en: "Stationery", de: "Schreibwaren", aka: "pens, kugelschreiber, notebook, heft, tape, klebeband, glue, kleber, geschenkpapier, wrapping paper, envelopes, briefumschläge" },
    { en: "Clothing & socks", de: "Textilien", aka: "socks, socken, underwear, t-shirt, strumpfhose, tights, handtuch, towel" },
    { en: "Toys", de: "Spielwaren", aka: "spielzeug, games, lego, puzzle" },
    { en: "Tools & electronics", de: "Elektro & Werkzeug", aka: "charger, ladekabel, usb cable, headphones, kopfhörer, werkzeug, extension lead, verlängerungskabel, mehrfachsteckdose" },
  ],

  checkout: [
    { en: "Chewing gum & mints", de: "Kaugummi", aka: "gum, mints, tic tac, pfefferminz, wrigleys, airwaves" },
    { en: "Cigarettes & tobacco", de: "Zigaretten", aka: "tabak, tobacco, marlboro, smoking, drehtabak, rolling tobacco, vape, e-zigarette, filter, papers", tip: "Only at the till. Ask the cashier or press the brand button on the dispenser above the belt; the pack is released after age check." },
    { en: "Batteries", de: "Batterien", aka: "aa, aaa, knopfzelle, button cell, varta, duracell, akku" },
    { en: "Gift cards", de: "Gutscheinkarten", aka: "geschenkkarten, voucher, amazon card, google play, apple gift card, paysafecard, netflix, steam", tip: "On a rack before or at the checkout. The card is activated when you pay." },
    { en: "Phone top-up", de: "Handy-Guthaben", aka: "prepaid, aufladen, sim card, sim karte, mobile credit, aldi talk, lidl connect, guthabenkarte", tip: "Ask at the till. The code is printed on a separate receipt." },
    { en: "Carrier bags", de: "Einkaufstaschen", aka: "bags, tragetasche, tüte, shopping bag, papiertüte, paper bag, kühltasche, cool bag", tip: "Bags cost money in Germany. They hang under or beside the conveyor belt; put one on the belt with your shopping." },
    { en: "Lighters", de: "Feuerzeuge", aka: "lighter, feuerzeug" },
  ],
};

// Turn a name into a stable id, e.g. "Frozen pizza" -> "frozen-pizza".
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Flat product list. Each product knows its section id.
export const PRODUCTS = Object.entries(CATALOGUE).flatMap(([sec, items]) =>
  items.map((item) => ({ id: slugify(item.en), sec, aka: "", ...item }))
);

// Products that newcomers most often cannot find. Shown on the start screen.
export const TRICKY_IDS = [
  "fresh-yeast", "eggs", "baking-soda", "long-life-milk",
  "still-water", "tofu", "coconut-milk", "bottle-return-machine",
];

// Store chains offered when adding a store. The first eight show as buttons.
export const CHAINS = [
  "Edeka", "Rewe", "Lidl", "Aldi Süd", "Aldi Nord", "Penny", "Netto", "Kaufland",
  "Norma", "tegut", "Globus", "Other",
];

// Official weekly-offer page of each chain. Offers and special items change
// every week, so the app links to the source instead of copying it.
export const OFFERS = {
  "Edeka": "https://www.edeka.de/angebote/",
  "Rewe": "https://www.rewe.de/angebote/",
  "Lidl": "https://www.lidl.de/c/online-prospekte/s10005610",
  "Aldi Süd": "https://www.aldi-sued.de/angebote",
  "Aldi Nord": "https://www.aldi-nord.de/angebote.html",
  "Penny": "https://www.penny.de/angebote",
  "Netto": "https://www.netto-online.de/",
  "Kaufland": "https://filiale.kaufland.de/angebote/uebersicht.html",
  "Norma": "https://www.norma-online.de/de/angebote/",
  "tegut": "https://www.tegut.com/angebote-produkte/angebote.html",
  "Globus": "https://www.globus.de/",
};

// Who runs the app. Shown on the About screen; needed for a public launch
// in Germany (Impressum). Leave a field empty to hide it.
export const IMPRINT = {
  name: "Akshay Ghavale",
  address: "63477 Maintal",
  email: "akshayghavale49@gmail.com",
};
