// Shared by the day preview and the catalogue.

// Point sizes on a 390×844 iPhone (12–14); other models differ slightly.
const FAMILIES = [
  ["small", "Small", 158, 158, 22],
  ["medium", "Medium", 338, 158, 22],
];

/** Adds an empty widget of each size to `parent`; returns [family, element] pairs. */
export function createHosts(parent) {
  return FAMILIES.map(([family, name, w, h, radius]) => {
    const figure = document.createElement("figure");
    const host = document.createElement("div");
    host.className = "widget";
    host.style.cssText = `width:${w}px;height:${h}px;border-radius:${radius}px`;
    const caption = document.createElement("figcaption");
    caption.textContent = name;
    figure.append(host, caption);
    parent.append(figure);
    return [family, host];
  });
}

export async function get(path) {
  const res = await fetch(path);
  const body = await res.text();
  if (!res.ok) throw new Error(body);
  return body;
}
