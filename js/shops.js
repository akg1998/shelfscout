// Shops with a map. A shop's layout is written down here once, by someone
// who walked through that shop, and the app draws its map from it.
//
// How to describe a shop: stand at the front of the shop, where the tills
// are, and look towards the back. "left" and "right" always mean that view.
//
//   id        short name for the address bar, e.g. "rewe-maintal-bahnhofstr"
//   name      what the user sees, e.g. "Rewe Bahnhofstraße 1, Maintal"
//   checked   the day someone last checked the layout in the shop
//   entrance  where you come in along the front: "left", "middle" or "right"
//   checkout  where the tills are along the front: "left", "middle" or "right"
//   left      areas along the left wall, from the front to the back
//   back      areas along the back wall, from left to right
//   right     areas along the right wall, from the back to the front
//   aisles    the aisles in the middle, from left to right; each aisle is
//             the list of areas in it
//   front     areas at the front, by the tills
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
//     checkout: "left",
//     left: ["drinks", "alcohol"],
//     back: ["frozen", "dairy", "meat"],
//     right: ["produce", "bakery"],
//     aisles: [["sweets", "snacks"], ["pasta", "canned"], ["breakfast", "coffee"]],
//     front: ["checkout"],
//   },

export const SHOPS = [];
