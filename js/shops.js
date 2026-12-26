// Shops with a map. A shop's layout is written down here once, by someone
// who walked through that shop, and the app draws its map from it. The way
// from the entrance to a product is worked out from the same description
// (see route.js).
//
// How to describe a shop: stand at the front of the shop, where you come
// in, and look towards the back. "left" and "right" always mean that view.
//
//   id        short name for the address bar, e.g. "rewe-maintal-bahnhofstr"
//   name      what the user sees, e.g. "Rewe Bahnhofstraße 1, Maintal"
//   checked   the day someone last checked the layout in the shop
//   entrance  where you come in along the front: "left", "middle" or "right"
//   left      areas along the left wall, from the front to the back
//   back      areas along the back wall, from left to right
//   right     areas along the right wall, from the front to the back
//   aisles    the rows of shelves in the middle, from left to right; each
//             row is the list of areas in it, from the front to the back
//   front     areas at the front, from left to right (the tills are the
//             area "checkout")
//
// An area is the id of a section in data.js ("produce", "dairy", "frozen" …).
// An area may appear in more than one place. Leave a list empty if there is
// nothing there.
//
// Example:
//   {
//     id: "rewe-example",
//     name: "Rewe Example Street 1",
//     checked: "2026-12-27",
//     entrance: "right",
//     left: ["drinks", "alcohol"],
//     back: ["frozen", "dairy", "meat"],
//     right: ["produce", "bakery"],
//     aisles: [["snacks", "sweets"], ["canned", "pasta"], ["coffee", "breakfast"]],
//     front: ["checkout"],
//   },

export const SHOPS = [];
