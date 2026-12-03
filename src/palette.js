// Hues for ring-1 groups that have no fixed meaning (sources, models, toolsets, sessions): [day, night] pairs,
// ordered so neighbours differ. A value keeps its hue while it keeps its place in the count order.
export const HUES = [
  ["#2b8a93", "#5fd3dc"], ["#c27c0e", "#ffbf4d"], ["#6d4bc4", "#b59cff"], ["#1f8a5b", "#4fd69a"], ["#c2457a", "#ff86b8"], ["#2f6fd6", "#6ea8ff"],
  ["#d6453d", "#ff6b5f"], ["#7a8a1f", "#c8dc5a"], ["#4f5fb8", "#9aa8ff"], ["#b0552a", "#ffc2a0"], ["#1f7a8a", "#7fe0f0"], ["#9a3fc4", "#e0a6ff"],
];
export const GREY = ["#8a857a", "#8f8a80"];
export const hue = (i) => HUES[i % HUES.length];
export const band = (id, name, night, color, ask) => ({ id, name, night, color, ask });

// Ramps for metric lenses (low -> high), as the engine's [r, g, b] stops.
export const RAMP = {
  ember: [[119, 113, 106], [160, 122, 76], [207, 143, 60], [242, 171, 58], [255, 211, 107]],
  frost: [[93, 108, 143], [125, 147, 196], [163, 186, 240], [205, 220, 255], [255, 255, 255]],
  alarm: [[79, 214, 154], [200, 220, 90], [255, 191, 77], [255, 134, 96], [255, 90, 80]],
  coin: [[110, 120, 130], [95, 180, 160], [120, 215, 150], [205, 225, 110], [255, 215, 100]],
};
export const TIME_BANDS = [
  band("day", "Last day", "#ffffff", "#14286b", "within a day of the latest"), band("week", "Last week", "#cddcff", "#33508f", "within 7 days"),
  band("month", "Last month", "#a3baf0", "#5d73a8", "within 30 days"), band("quarter", "3 months", "#7d93c4", "#8d9cc0", "within 3 months"),
  band("earlier", "Earlier", "#5d6c8f", "#b9c2d6", "more than 3 months before the latest"),
];
const DAY = 86400;
export const timeBand = (t, latest) => { if (!t) return null; const d = latest - t; return d <= DAY ? "day" : d <= 7 * DAY ? "week" : d <= 30 * DAY ? "month" : d <= 91 * DAY ? "quarter" : "earlier"; };
