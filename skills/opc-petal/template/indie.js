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
function petal() {
  const note = query("#petal-note"), output = query("#petal-result");
  if (!note || !output)
    return;
  let mode = "clarify";
  function apply() {
    if (!note || !output)
      return;
    const text = note.value.trim();
    if (!text) {
      status("#petal-status", "Write an idea before applying a writing mode.", true);
      return;
    }
    const normalized = text.replace(/\s+/g, " ");
    output.textContent = mode === "shorten" ? normalized.length <= 150 ? normalized : normalized.slice(0, 147).trimEnd() + "\u2026" : mode === "checklist" ? text.split(/\n+|(?<=[.!?])\s+/).map((item) => item.trim()).filter(Boolean).map((item) => "\u2022 " + item).join("\n") : normalized;
    status("#petal-status", { clarify: "Spacing cleaned up. Your meaning is unchanged.", shorten: "A shorter excerpt of your idea. No AI service is called.", checklist: "Your sentences, arranged as a checklist." }[mode] || "Preview updated.");
  }
  query("#petal-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    apply();
  });
  all("[data-petal-mode]").forEach((button) => button.addEventListener("click", () => {
    mode = button.dataset.petalMode || "clarify";
    all("[data-petal-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    apply();
  }));
  query("#petal-reset")?.addEventListener("click", () => {
    note.value = reading.idea;
    apply();
  });
  query("#petal-continue")?.addEventListener("click", () => {
    if (!note.reportValidity())
      return;
    continueBrief(note.value.trim() === reading.idea ? reading : {
      idea: note.value,
      audience: "The people this project is intended to help.",
      outcome: "Create the smallest useful version of this idea."
    }, "#petal-status");
  });
}
petal();
