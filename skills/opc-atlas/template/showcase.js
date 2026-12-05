var q = (selector) => document.querySelector(selector);
var all = (selector) => [...document.querySelectorAll(selector)];
function message(text, error = false, selector = "#studio-status") {
  const node = q(selector);
  if (!node)
    return;
  node.textContent = text;
  node.classList.toggle("error", error);
}
function pressed(selector, active) {
  all(selector).forEach((node) => node.setAttribute("aria-pressed", String(node === active)));
}
var storageKey = (name) => `opc.showcase.${name}:${new URL(".", location.href).pathname}`;
function load(name) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(name)) || "null");
  } catch {
    return null;
  }
}
function save(name, value) {
  try {
    localStorage.setItem(storageKey(name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function readData(selector) {
  return JSON.parse(q(selector).textContent || "null");
}
function resourceDetails() {
  const items = readData("#resource-data"), dialog = q("#resource-dialog");
  all("[data-detail]").forEach((button) => button.addEventListener("click", () => {
    const item = items[Number(button.dataset.detail)];
    if (!item)
      return;
    q("#resource-title").textContent = item.name;
    q("#resource-category").textContent = item.category;
    q("#resource-description").textContent = item.description;
    const link = q("#resource-link");
    link.hidden = true;
    link.removeAttribute("href");
    try {
      const url = new URL(item.url || "");
      if (["http:", "https:"].includes(url.protocol)) {
        link.href = url.href;
        link.hidden = false;
      }
    } catch {
    }
    dialog.showModal();
  }));
  q(".dialog-close")?.addEventListener("click", () => dialog.close());
}
function atlas() {
  const rows = all("[data-resource-row]"), saved = load("atlas"), favorites = new Set(Array.isArray(saved) ? saved.filter((value) => typeof value === "string") : []);
  let category = "All";
  function update() {
    const term = q("#resource-search").value.trim().toLowerCase(), only = q("#resource-saved").checked;
    let count = 0;
    rows.forEach((row, i) => {
      const kept = favorites.has(row.dataset.title || "");
      row.hidden = Boolean(category !== "All" && row.dataset.category !== category || !(row.dataset.search || "").toLowerCase().includes(term) || only && !kept);
      if (!row.hidden)
        count++;
      const button = q(`[data-save="${i}"]`);
      button.setAttribute("aria-pressed", String(kept));
      button.textContent = kept ? "Saved \u2713" : "Save \uFF0B";
    });
    q("#resource-count").textContent = `${count} ${count === 1 ? "resource" : "resources"}`;
    message(count ? `${count} resources in view. ${favorites.size} saved in this browser.` : "No resources match. Try another search or category.", false, "#resource-status");
  }
  all("[data-resource-category]").forEach((button) => button.addEventListener("click", () => {
    category = button.dataset.resourceCategory || "All";
    pressed("[data-resource-category]", button);
    update();
  }));
  all("[data-save]").forEach((button) => button.addEventListener("click", () => {
    const name = rows[Number(button.dataset.save)].dataset.title || "";
    favorites.has(name) ? favorites.delete(name) : favorites.add(name);
    const persisted = save("atlas", [...favorites]);
    update();
    if (!persisted)
      message("Your shortlist is visible here, but this browser blocked saving it.", true, "#resource-status");
  }));
  q("#resource-search").addEventListener("input", update);
  q("#resource-saved").addEventListener("change", update);
  resourceDetails();
  update();
}
atlas();
