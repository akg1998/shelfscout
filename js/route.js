// The way from a shop's entrance to an area: worked out from the shop's
// description (see shops.js) and drawn on the shop's map as a moving dotted
// line (the map itself is drawn by shopPlan in views.js).
//
// Positions from left to right are counted in steps of one shelf row: the
// left wall is 0, the shelf rows are 1 … n, the right wall is n + 1. Between
// two of them lies a walkway: the walkway right of position k is at k + 0.5.

// What stands along the front, from left to right: the areas there and the
// entrance ("door") at its place.
export function frontSlots(shop) {
  const slots = [...shop.front];
  const at = shop.entrance === "left" ? 0 : shop.entrance === "right" ? slots.length : Math.floor(slots.length / 2);
  slots.splice(at, 0, "door");
  return slots;
}

// The shortest way to an area, or null when the map does not show the area.
//   key      which box of the map it leads to, e.g. "row-2-0" or "back-1"
//   zone     "front", "left", "right", "row" or "back"
//   walkway  the walkway to walk up, as a position (not for "front")
//   first    what to do after coming in: "left", "right" or "straight"
//   side     for walls and rows: the side it is on while walking up
//   depth    for walls and rows: 0 near the front, 1 halfway, 2 at the back
//   turn     for the back wall: "left", "right" or "ahead" on reaching it
export function findRoute(shop, sectionId) {
  const rows = shop.aisles.length;
  const slots = frontSlots(shop);
  // Things spread evenly along the front or the back wall: where one of them is.
  const along = (index, count) => ((index + 0.5) / count) * (rows + 1);
  const doorX = along(slots.indexOf("door"), slots.length);
  const walkways = Array.from({ length: rows + 1 }, (_, k) => k + 0.5);
  const nearest = (list, cost) => list.reduce((best, x) => (cost(x) < cost(best) ? x : best));
  const depth = (index, count) => (count === 1 ? 1 : Math.round((index / (count - 1)) * 2));

  // Every box that holds the area, with the length of the way to it.
  const ways = [];
  slots.forEach((id, s) => {
    if (id !== sectionId) return;
    const x = along(s, slots.length);
    ways.push({ key: `front-${s}`, zone: "front", x, length: Math.abs(x - doorX) });
  });
  [["left", shop.left, 0.5], ["right", shop.right, rows + 0.5]].forEach(([zone, ids, walkway]) => {
    ids.forEach((id, j) => {
      if (id !== sectionId) return;
      ways.push({ key: `${zone}-${j}`, zone, walkway, side: zone, depth: depth(j, ids.length), length: Math.abs(walkway - doorX) + 1 + j / 10 });
    });
  });
  shop.aisles.forEach((ids, row) => {
    ids.forEach((id, j) => {
      if (id !== sectionId) return;
      // A shelf row has a walkway on either side: take the one nearer to the entrance.
      const walkway = nearest([row + 0.5, row + 1.5], (x) => Math.abs(x - doorX));
      ways.push({ key: `row-${row}-${j}`, zone: "row", walkway, side: row + 1 < walkway ? "left" : "right", depth: depth(j, ids.length), length: Math.abs(walkway - doorX) + 1 + j / 10 });
    });
  });
  shop.back.forEach((id, j) => {
    if (id !== sectionId) return;
    const x = along(j, shop.back.length);
    const walkway = nearest(walkways, (w) => Math.abs(w - doorX) + Math.abs(w - x));
    const turn = Math.abs(x - walkway) < 0.75 ? "ahead" : x < walkway ? "left" : "right";
    ways.push({ key: `back-${j}`, zone: "back", walkway, x, turn, length: Math.abs(walkway - doorX) + Math.abs(walkway - x) + 2 });
  });
  if (!ways.length) return null;

  const way = ways.reduce((best, next) => (next.length < best.length ? next : best));
  const sideways = (way.zone === "front" ? way.x : way.walkway) - doorX;
  way.first = Math.abs(sideways) < 0.75 ? "straight" : sideways < 0 ? "left" : "right";
  return way;
}

// ---- Drawing ----------------------------------------------------------------

// Draw the route on every map on the page that has one. Called after each
// re-draw of the screen and when the window changes size.
export function drawRoutes() {
  document.querySelectorAll(".plan[data-route]").forEach(drawRoute);
}

function drawRoute(plan) {
  plan.querySelector(".plan-route")?.remove();
  const route = JSON.parse(plan.dataset.route);
  const frame = plan.getBoundingClientRect();
  if (!frame.width) return; // the map is not on screen

  // The place of a part of the map, measured from the map's own corner.
  const place = (element) => {
    const box = element.getBoundingClientRect();
    return {
      left: box.left - frame.left, right: box.right - frame.left,
      top: box.top - frame.top, bottom: box.bottom - frame.top,
      x: (box.left + box.right) / 2 - frame.left, y: (box.top + box.bottom) / 2 - frame.top,
    };
  };
  const target = plan.querySelector(`[data-key="${route.key}"]`);
  const door = plan.querySelector(".plan-door");
  if (!target || !door) return;
  const to = place(target);
  const from = place(door);
  const middle = place(plan.querySelector(".plan-mid"));

  // The walkways the route may use: along the front, along the back wall,
  // and upwards between two neighbours (wall or shelf row).
  const frontY = (middle.bottom + place(plan.querySelector(".plan-front")).top) / 2;
  const backY = (place(plan.querySelector(".plan-back")).bottom + middle.top) / 2;
  const columns = [...plan.querySelectorAll(".plan-wall, .plan-aisle")].map(place).sort((a, b) => a.left - b.left);
  const walkwayX = () => {
    const k = route.walkway - 0.5;
    return (columns[k].right + columns[k + 1].left) / 2;
  };

  const points = [[from.x, from.top], [from.x, frontY]];
  if (route.zone === "front") {
    points.push([to.x, frontY], [to.x, to.top]);
  } else if (route.zone === "back") {
    points.push([walkwayX(), frontY], [walkwayX(), backY], [to.x, backY], [to.x, to.bottom]);
  } else {
    const x = walkwayX();
    points.push([x, frontY], [x, to.y], [x < to.x ? to.left : to.right, to.y]);
  }

  const line = "M" + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
  const [endX, endY] = points[points.length - 1];
  plan.insertAdjacentHTML("beforeend", `
    <svg class="plan-route" viewBox="0 0 ${frame.width.toFixed(1)} ${frame.height.toFixed(1)}" aria-hidden="true">
      <path class="route-edge" d="${line}"/>
      <path class="route-line" d="${line}"/>
      <circle class="route-start" cx="${from.x.toFixed(1)}" cy="${from.top.toFixed(1)}" r="5"/>
      <circle class="route-end" cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="7"/>
    </svg>`);
}
