function handoffKey(href) {
  return "opc.brief-handoff:" + new URL(".", href).pathname;
}
function parseBriefInput(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return null;
  const record = value;
  const limits = { idea: 3e3, audience: 300, outcome: 500 };
  const result = { idea: "", audience: "", outcome: "" };
  for (const field of ["idea", "audience", "outcome"]) {
    const text = record[field];
    if (typeof text !== "string" || !text.trim() || text.length > limits[field])
      return null;
    result[field] = text.trim();
  }
  return result;
}
function stageBrief(storage, href, value) {
  const brief = parseBriefInput(value);
  if (!brief)
    return false;
  try {
    storage.setItem(handoffKey(href), JSON.stringify(brief));
    return true;
  } catch {
    return false;
  }
}

var query = (selector) => document.querySelector(selector);
var all = (selector) => [...document.querySelectorAll(selector)];
function status(selector, text, error = false) {
  const node = query(selector);
  if (node) {
    node.textContent = text;
    node.classList.toggle("error", error);
  }
}
function continueBrief(brief, message) {
  try {
    if (stageBrief(sessionStorage, location.href, brief)) {
      location.assign(new URL("workspace.html#workspace", location.href));
      return;
    }
  } catch {
  }
  status(message, "This browser blocked draft transfer. Keep a copy of your text, then open the workspace above.", true);
}
var reading = {
  idea: "A small reading notebook to keep the passages worth remembering close at hand.",
  audience: "Readers who want to put useful ideas into practice.",
  outcome: "Save one useful passage and decide what to try next."
};
var workshop = {
  idea: "A simple website for a weekend workshop.",
  audience: "People who want to learn and get hands-on practice.",
  outcome: "Help people sign up and show what to expect."
};
function letterline() {
  all("[data-note]").forEach((button) => button.addEventListener("click", () => continueBrief(button.dataset.note === "reading" ? reading : workshop, "#letter-status")));
}
letterline();
