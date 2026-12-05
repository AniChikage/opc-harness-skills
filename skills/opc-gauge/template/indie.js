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
function gauge() {
  query("#gauge-start")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = query("#gauge-idea");
    if (input?.reportValidity())
      continueBrief({ idea: input.value, audience: "The people this project is intended to help.", outcome: "Ship a focused first version." }, "#gauge-start-status");
  });
  const inputs = all("[data-release-task]");
  const show = query("#gauge-show-done");
  function update() {
    const done = inputs.filter((input) => input.checked).length;
    const percent = Math.round(done / inputs.length * 100);
    const remaining = inputs.length - done;
    const values = { "#gauge-percent": `${percent}%`, "#gauge-complete": `${done} of ${inputs.length}`, "#gauge-remaining": `${remaining} ${remaining === 1 ? "task" : "tasks"}` };
    for (const [selector, text] of Object.entries(values)) {
      const node = query(selector);
      if (node)
        node.textContent = text;
    }
    inputs.forEach((input) => {
      const row = input.closest(".release-task");
      if (row) {
        row.hidden = !show?.checked && input.checked;
        const label = row.querySelector(".task-state");
        if (label)
          label.textContent = input.checked ? "Done" : "To do";
      }
    });
    let cumulative = 0;
    const points = ["35 120", ...inputs.map((input, i) => {
      if (input.checked)
        cumulative += 25;
      return `${190 + i * 155} ${120 - cumulative}`;
    })];
    query("#gauge-line")?.setAttribute("d", "M" + points.join(" "));
    query("#gauge-area")?.setAttribute("d", "M" + points.join(" ") + "V120Z");
    query("#gauge-chart")?.setAttribute("aria-label", `Readiness is ${percent} percent`);
    status("#gauge-status", `${done} of ${inputs.length} sample tasks complete.${done === inputs.length ? " All sample tasks are ready." : ""}`);
  }
  inputs.forEach((input) => input.addEventListener("change", update));
  show?.addEventListener("change", update);
  query("#gauge-reset")?.addEventListener("click", () => {
    inputs.forEach((input, i) => {
      input.checked = i < 3;
    });
    if (show)
      show.checked = true;
    update();
  });
  update();
}
gauge();
