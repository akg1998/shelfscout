# ShelfScout

**Find anything in a German supermarket.** Type a product in English or German and ShelfScout shows which section it is in, what the overhead sign says, and where that section usually is.

**Open the app:** https://akg1998.github.io/shelfscout/

![ShelfScout: search "fresh yeast" and see the sign Molkereiprodukte](icons/preview.png)

ShelfScout is a free web app. It needs no account, shows no adverts and is not affiliated with any supermarket chain.

---

## Part 1: For people who use it

### What it does

- **Tells you where to look.** Search for "yeast", "dates" or "Schmand" and see the store section, the German word on the sign, and where that section usually is.
- **Explains the tricky ones.** Fresh yeast is in the dairy fridge next to the butter, not with the baking goods. About 120 products carry a tip like this.
- **Understands words it has no entry for.** Type "coconut powder" or "besan" and an AI helper works out which product you mean, its German name and its section. It is marked as a suggestion.
- **Finds a product from a photo.** Take or upload a photo of one product or its barcode, for example an empty pack from home, and the app says what it is and where to find it.
- **Shows what it looks like.** One tap loads real photos of the product as sold in Germany, so you recognise the pack on the shelf.
- **Knows where you shop.** Choose your store with "Use my current location" or from a list of chains. The product photos are then only those recorded for that chain, brand products recorded for it come first, marked "Seen at …", and the chain's weekly offers are one tap away.
- **Checks where you are.** "Am I in the right place?": tap the sign you are standing under and the app says whether your product is there, or which sign to look for instead.
- **Lets you browse the store.** The Areas tab lists all 25 store sections in the order you usually walk through a German supermarket, from the entrance to the checkout.
- **Keeps a shopping list** that is sorted by store section, in that same walking order.
- **Helps you ask.** "Show this to staff" fills the screen with the German sentence, and the phone can speak it.
- **Links to this week's offers** on each chain's own page.
- **Speaks English and German.** It follows the language of your phone; you can switch on the About screen.
- **Works in Germany, Austria and Switzerland.** The app takes the country from the phone's time zone and language, and from your position when you look up stores. It then uses that country's chains, shelf-label words (Quark is Topfen in Austria, Sahne is Rahm in Switzerland), product photos and tips.

It covers 409 everyday product types in 25 store sections, for Edeka, Rewe, Lidl, Aldi, Penny, Netto, Kaufland and other German grocery stores.

### How to use it

1. Open https://akg1998.github.io/shelfscout/ on your phone.
2. Type what you are looking for.
3. Follow the sign shown on the screen.

### Put it on your home screen

- **Android (Chrome):** tap **Install** on the start screen, or use the browser menu and choose "Add to Home screen".
- **iPhone (Safari):** tap **Share**, then "Add to Home Screen". On an iPhone this also stops Safari from deleting your shopping list after a week without a visit.

Once installed, the app also opens without a connection.

### What it does not know

- **No chain publishes shelf positions or live stock.** The app tells you the section and its sign, which is the same in every store. The "usual place" is typical for German stores; every store is laid out a little differently.
- **It does not know aisle numbers.** Many German stores have none, so the app relies on the signs instead.
- **It does not know what a single store has in stock.** No chain publishes that. "Seen at …" means a volunteer recorded the product for that chain in Open Food Facts; a product without the mark may be sold there too.
- **Brand search is incomplete.** It uses the open database Open Food Facts, which does not list every product.

### Your data

- Your stores, your shopping list and your own products stay on your device.
- Your position is read only when you tap "Use my current location" (it is sent once to OpenStreetMap to list nearby shops) and, if you allowed location, when the app opens, to select the saved store you are standing in.
- Search by photo: a barcode is read on your phone; otherwise a small copy of the photo is sent to the ShelfScout service and an AI model at Cloudflare to be recognised, and is not stored.
- Search by voice: a recording of a few seconds is sent to the ShelfScout service and an AI speech model at Cloudflare to be written down, and is not stored.
- When a search finds no exact match, the words are sent to the service and an AI model at Cloudflare to work out what you mean. The service keeps the words and the answer, not who asked.
- The app sends anonymous counts (for example "the app was opened" or "a search found nothing") so we can see whether it is used and what is missing. No cookie, id or IP address is stored. You can switch this off on the About screen.

The full privacy text and the imprint are on the About screen of the app.

---

## Part 2: For developers

### How it is built

ShelfScout is a static web app: plain HTML, CSS and JavaScript modules. There is no framework, no build step and no package to install for the app itself. Node.js is only used for the local preview server and for generating the pages for search engines.

| Part | Technology | Where |
|---|---|---|
| App | HTML, CSS, JavaScript (ES modules), installable (PWA) | `index.html`, `css/`, `js/`, `sw.js` |
| Hosting | GitHub Pages, served from the `main` branch | this repository |
| Pages for search engines | Static HTML, generated by a script | `en/`, `de/`, `sitemap.xml` |
| Online service | Cloudflare Worker with a D1 database (free plan) | `backend/` |

The app talks to three outside services:

- **OpenStreetMap Overpass** (`overpass-api.de`): lists the supermarkets around the user when they tap "Use my current location".
- **Open Food Facts** (`search.openfoodfacts.org`): brand-product search and product photos, after the user taps the button.
- **The ShelfScout service** (`backend/`): anonymous usage counts, and naming the product in a photo with Cloudflare Workers AI.

### Files

| File | What it does |
|---|---|
| `index.html` | The page frame: header, tabs, tutorial and overlay containers |
| `css/app.css` | All styles of the app; colours and fonts are named once in `:root` |
| `css/pages.css` | Extra styles for the generated pages |
| `js/app.js` | Start, routing by `#hash`, and every tap and form (`data-action`, `data-form`) |
| `js/views.js` | Screens; each function returns HTML text |
| `js/data.js` | Everything the app knows: sections, usual places, products, offer links, imprint |
| `js/data-de.js` | German tips and texts; keep in step with `data.js` |
| `js/catalog.js` | Sections and products in the app's language, plus the user's own products |
| `js/search.js` | Search: English or German words, umlaut variants, small typos, single-word fallback |
| `js/store.js` | What the user saves, kept in `localStorage` under `shelfscout.v1` |
| `js/lang.js` | Picks German or English and provides `t("English", "Deutsch")` |
| `js/country.js` | Picks Germany, Austria or Switzerland, with each country's chains and offer links |
| `js/data-local.js` | Shelf-label words and tips that differ in Austria and Switzerland |
| `js/locate.js` | Position lookup and nearby stores from OpenStreetMap |
| `js/online.js` | Brand-product search, product photos and barcode lookup from Open Food Facts |
| `js/photo.js` | Search by photo: reads a barcode on the phone, or sends the photo to the service |
| `js/voice.js` | Search by voice: records a few seconds and has the service write down what was said |
| `js/helper.js` | Search helper: asks the service what unknown words mean |
| `js/service.js` | Address of the online service |
| `js/count.js` | Anonymous usage counts and their off switch |
| `sw.js` | Service worker: network first, with a saved copy for offline use |
| `make-pages.mjs` | Generates `en/`, `de/` and `sitemap.xml` from the product data |
| `server.js` | Small preview server for the laptop |
| `backend/worker.js` | The online service |
| `js/shops.js` | Layouts of single shops, written down by hand (none yet) |
| `js/route.js` | The way from a shop's entrance to an area, drawn as a moving dotted line |
| `backend/schema.sql` | Its database tables: `counts` and `answers` |

### Run it on your computer

You need Node.js (tested with version 24). Nothing has to be installed for the app.

```sh
node server.js
```

Then open http://localhost:5173. The server also prints an address for a phone in the same Wi-Fi.

### Change products or tips

1. Edit `js/data.js`. A product is one line: English name, German name, other search words and an optional tip.
2. Add the German tip in `js/data-de.js`.
3. Regenerate the pages for search engines:

```sh
node make-pages.mjs
```

4. Raise `VERSION` in `sw.js`, so installed copies pick up the change.

### The online service

The service runs on Cloudflare Workers and stores its data in a D1 database.

| Request | Purpose |
|---|---|
| `POST /count` `{ kind, label }` | Add 1 to today's total for that kind and label |
| `POST /identify` `{ image }` | Name the product in a photo: `{ de, en, brand }` |
| `POST /hear` `{ audio, lang }` | Write down what was said in a short recording: `{ text }` |
| `POST /where` `{ q, country, heard }` | What product some words mean and its section: `{ de, en, section, sold }` |

Rules it follows:

- Counts are stored as one total per day, kind and label. Nothing identifies the sender.
- Input is checked against fixed patterns, and only the app's own address may write counts or send photos.
- A photo is passed to the AI model (`@cf/meta/llama-4-scout-17b-16e-instruct` on Workers AI) and not stored. At most 300 photos a day are accepted, which keeps the feature inside the AI's free daily allowance.

Run it locally:

```sh
cd backend
npm install
npm run setup-local
npm run dev
```

The app on `localhost:5173` then uses the service on `localhost:8787`.

Deploy it (needs a Cloudflare account and `npx wrangler login`):

```sh
npx wrangler d1 execute shelfscout-aisles --remote --file=schema.sql
npx wrangler deploy
```

Read the counts of the last 30 days:

```sh
npm run stats
npm run stats-days
```

The service and its database are still called `shelfscout-aisles`, a name from an earlier version of the app that let shoppers save aisle numbers.

### Publish a change

GitHub Pages serves the `main` branch, so a push to `main` goes live within about a minute.

1. Raise `VERSION` in `sw.js` when any app file changed.
2. Run `node make-pages.mjs` when products or tips changed.
3. Deploy the service first when `backend/` changed.
4. Push to `main`.

### Running your own copy

Change these places to your own addresses:

| Where | What |
|---|---|
| `js/service.js` | `LIVE_HOST` and `LIVE_API` |
| `backend/worker.js` | `ALLOWED_ORIGINS` |
| `backend/wrangler.toml` | `database_id` of your own D1 database |
| `make-pages.mjs` | `SITE` |
| `index.html` | the `og:url` and `og:image` addresses |
| `js/data.js` | `IMPRINT`, with your own details |

### How this project is kept

- **Readable over clever.** Each file starts with a comment that says what it is for.
- **No automated test suite**, by choice. Changes are checked by hand in the browser, on the laptop first and then on the live address.
- **Honest about what it knows.** The section and its sign are reliable; where the section is in a particular store is given as a usual place, not as a fact.

### Credits and licences

- Store data © OpenStreetMap contributors, under the Open Database License.
- Product data © Open Food Facts contributors, under the Open Database License; product photos under CC BY-SA.
- The Barlow fonts are under the SIL Open Font License (`fonts/LICENSE.txt`).
- No licence has been chosen for the code of ShelfScout yet. Until then, all rights are reserved.
