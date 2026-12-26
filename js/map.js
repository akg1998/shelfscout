// The store map: a floor plan of a typical German grocery store, drawn as SVG.
// It highlights one zone and draws the walk from the entrance to it.

import { zones } from "./catalog.js";
import { t } from "./lang.js";

// Where each zone sits on a 340 x 300 grid: [x, y, width, height].
const SHAPES = {
  foyer: [14, 264, 100, 28],
  fresh: [14, 152, 100, 104],
  dry: [14, 62, 100, 82],
  specials: [122, 62, 68, 106],
  chilled: [14, 14, 312, 40],
  frozen: [198, 62, 70, 106],
  drinks: [276, 62, 50, 194],
  household: [198, 176, 70, 80],
  checkout: [122, 176, 68, 80],
};

// The point inside a zone that the walking line passes through.
// It sits in the lower part so it does not cover the label.
function anchor(zoneId) {
  const [x, y, w, h] = SHAPES[zoneId];
  if (zoneId === "foyer") return [x + w - 14, y + h / 2];
  return [x + w / 2, Math.round(y + h * 0.7)];
}

// targetId   = zone to highlight (or null)
// interactive = true makes every zone a button (used on the Map screen)
export function storeMap(targetId, interactive = false) {
  // Drawn in three layers so the walking line never hides a label:
  // zone boxes at the bottom, the line above them, the labels on top.
  const boxes = zones.map((zone) => {
    const [x, y, w, h] = SHAPES[zone.id];
    const isTarget = zone.id === targetId;
    const button = interactive
      ? `data-action="pick-zone" data-id="${zone.id}" role="button" tabindex="0" aria-pressed="${isTarget}" aria-label="${zone.text}"`
      : "";
    return `<rect class="zone ${isTarget ? "is-target" : ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5" ${button}/>`;
  });

  const labels = zones.map((zone) => {
    const [x, y, w] = SHAPES[zone.id];
    const lines = zone.label
      .split("\n")
      .map((line, i) => `<tspan x="${x + w / 2}" y="${y + 17 + i * 13}">${line}</tspan>`)
      .join("");
    return `<text class="zone-label ${zone.id === targetId ? "is-target" : ""}">${lines}</text>`;
  });

  // Walking line: entrance, then every zone on the way, then the target.
  // The middle-aisle specials are skipped unless they are the target.
  let walk = "";
  const targetIndex = zones.findIndex((zone) => zone.id === targetId);
  if (targetIndex > 0) {
    const points = zones.slice(0, targetIndex + 1)
      .filter((zone, i) => zone.id !== "specials" || i === targetIndex)
      .map((zone) => anchor(zone.id).join(","));
    const [px, py] = anchor(targetId);
    walk = `
      <polyline class="map-walk" points="${points.join(" ")}"/>
      <circle class="map-pulse" cx="${px}" cy="${py}" r="11"/>
      <circle class="map-pin" cx="${px}" cy="${py}" r="6"/>`;
  }

  const target = zones[targetIndex];
  const title = target
    ? t(`Store map. Highlighted: ${target.text}.`, `Marktplan. Markiert: ${target.text}.`)
    : t("Map of a typical German grocery store.", "Plan eines typischen deutschen Supermarkts.");

  return `
    <svg class="map" viewBox="0 0 340 300" ${interactive ? `role="group"` : `role="img"`} aria-label="${title}">
      <rect class="map-wall" x="8" y="8" width="324" height="254" rx="8"/>
      ${boxes.join("")}
      ${walk}
      ${labels.join("")}
      <text class="map-exit" x="156" y="282">${t("Exit", "Ausgang")}</text>
    </svg>`;
}
