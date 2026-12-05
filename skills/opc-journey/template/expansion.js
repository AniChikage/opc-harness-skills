var esc = (value) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function wrap(text, length) {
  const words = text.trim().split(/\s+/).flatMap((word) => word.length > length ? word.match(new RegExp(`.{1,${length}}`, "gu")) || [] : [word]), lines = [];
  let line = "";
  for (const word of words) {
    if (line && line.length + word.length + 1 > length) {
      lines.push(line);
      line = word;
    } else
      line += (line ? " " : "") + word;
  }
  if (line)
    lines.push(line);
  return lines;
}
function svgText(text, x, y, width, size, color, weight = 600) {
  const rows = wrap(text, Math.max(8, Math.floor(width / (size * 0.64))));
  return `<text x="${x}" y="${y}" fill="${color}" font-family="Inter, sans-serif" font-size="${size}" font-weight="${weight}">${rows.map((line, i) => `<tspan x="${x}" ${i ? `dy="${size * 1.25}"` : ""}>${esc(line)}</tspan>`).join("")}</text>`;
}
var PALETTES = [["#efe5f6", "#74589a", "#c4a6d4"], ["#e4ecd9", "#42654a", "#adc397"], ["#f3ddcc", "#9d553b", "#dca176"], ["#dfe8f4", "#405f8d", "#99b4da"], ["#282831", "#f0d88e", "#67637d"]];
function artwork(seed = 0, palette = 0, caption = "Make a little room.", layout = 0) {
  const [paper, ink, soft] = PALETTES[palette % PALETTES.length], cx = 340 + seed * 37 % 130, cy = 250 + seed * 29 % 100;
  return `<svg viewBox="0 0 600 440" role="img" aria-label="${esc(caption)}"><rect width="600" height="440" fill="${paper}"/><circle cx="${cx}" cy="${cy}" r="${110 + seed % 40}" fill="${soft}"/><path d="M${layout ? 0 : 420} 440V160q100-110 200 0v280" fill="${ink}" opacity=".15"/><path d="M40 350q80-180 180-80t140-120" fill="none" stroke="${ink}" stroke-width="${layout ? 24 : 5}"/><circle cx="500" cy="65" r="22" fill="${ink}"/>${svgText(caption, 42, 85, 350, 36, ink)}<text x="42" y="402" fill="${ink}" font-family="Inter,sans-serif" font-size="11" letter-spacing="2">A SMALL ORIGINAL STUDY / ${String(seed + 1).padStart(2, "0")}</text></svg>`;
}

var q = (selector) => document.querySelector(selector);
var all = (selector) => [...document.querySelectorAll(selector)];
function pressed(selector, button) {
  all(selector).forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
}
var data = (id = "#expansion-data") => JSON.parse(q(id).textContent || "null");

function details(item) {
  q("#item-title").textContent = item.name;
  q("#item-category").textContent = item.category;
  q("#item-description").textContent = item.description;
  const link = q("#item-link");
  link.hidden = true;
  link.removeAttribute("href");
  try {
    const url = new URL(item.url || "");
    if (url.protocol === "https:") {
      link.href = url.href;
      link.hidden = false;
    }
  } catch {
  }
  q("#item-dialog").showModal();
  q("#item-close").addEventListener("click", () => q("#item-dialog").close(), { once: true });
}
function portfolio(items) {
  let category = 0;
  function render() {
    const categories = ["", "Design", "Community"];
    q("#portfolio-projects").innerHTML = items.map((item, i) => ({ item, i })).filter(({ item }) => !categories[category] || item.category === categories[category]).map(({ item, i }) => `<button class="journey-project" data-project-detail="${i}">${artwork(i, i % 4, item.name, i % 2)}<span>${esc(item.category)}</span><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p></button>`).join("") || '<p class="empty-state">No projects in this category.</p>';
    all("[data-project-detail]").forEach((b) => b.onclick = () => details(items[Number(b.dataset.projectDetail)]));
  }
  all("[data-portfolio-filter]").forEach((b) => b.onclick = () => {
    category = Number(b.dataset.portfolioFilter);
    pressed("[data-portfolio-filter]", b);
    render();
  });
  render();
}
portfolio(data().items);
