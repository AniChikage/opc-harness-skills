var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var escapeText = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
var csvText = (rows) => rows.map((row) => row.map((value) => '"' + (/^\s*[=+@-]/.test(value) ? "'" + value : value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
function parseTableCsv(raw) {
  if (raw.length > 2e5)
    throw Error("Use a CSV file with at most 200,000 characters.");
  const text = raw.replace(/^\uFEFF/, ""), rows = [];
  let row = [], cell = "", quoted = false, closed = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else
        cell += c;
      continue;
    }
    if (c === '"') {
      if (cell || closed)
        throw Error("A quoted field must begin at the start of a cell.");
      quoted = true;
    } else if (c === ",") {
      row.push(cell);
      cell = "";
      closed = false;
    } else if (c === "\r" || c === "\n") {
      row.push(cell);
      if (row.some((c2) => c2.length))
        rows.push(row);
      row = [];
      cell = "";
      closed = false;
      if (c === "\r" && text[i + 1] === "\n")
        i++;
    } else {
      if (closed)
        throw Error("Unexpected text after a quoted field.");
      cell += c;
    }
  }
  if (quoted)
    throw Error("A quoted field is not closed.");
  row.push(cell);
  if (row.some((c) => c.length))
    rows.push(row);
  const columns = (rows.shift() || []).map((c) => c.trim());
  if (!columns.length || columns.length > 12 || columns.some((c) => !c || c.length > 50) || new Set(columns.map((c) => c.toLowerCase())).size !== columns.length)
    throw Error("Use 1\u201312 unique, nonempty column names, each up to 50 characters.");
  if (rows.length > 200 || rows.some((r) => r.length !== columns.length || r.some((c) => c.length > 1200)))
    throw Error("Use at most 200 rows with matching columns and cells up to 1,200 characters.");
  return { columns, rows: rows.map((cells, i) => ({ id: "import-" + i, cells })) };
}
var TABLE_SEED = { columns: ["Name", "Category", "Status", "Quantity"], rows: [
  { id: "r1", cells: ["Drawing boards", "Workshop", "Ready", "8"] },
  { id: "r2", cells: ["Seed envelopes", "Garden", "Planned", "24"] },
  { id: "r3", cells: ["Field notebooks", "Workshop", "Ready", "12"] },
  { id: "r4", cells: ["Watering cans", "Garden", "Shared", "4"] },
  { id: "r5", cells: ["Clay tools", "Studio", "Ready", "6"] },
  { id: "r6", cells: ["Display stands", "Studio", "Planned", "3"] }
] };

var q = (selector) => document.querySelector(selector);
var all = (selector) => [...document.querySelectorAll(selector)];
var uid = () => globalThis.crypto?.randomUUID?.() || "local-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function announce(text, error = false) {
  const target = q("#scenario-status");
  target.textContent = text;
  target.classList.toggle("error", error);
}
var storageKey = (name) => "opc.scenario." + document.body.dataset.template + "." + name + ":" + new URL(".", location.href).pathname;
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
    announce("Your work is visible. Browser storage is blocked; export a copy to keep it.", true);
    return false;
  }
}
function pressed(selector, current) {
  all(selector).forEach((button) => button.setAttribute("aria-pressed", String(button === current)));
}
function download(content, type, name) {
  const url = URL.createObjectURL(typeof content === "string" ? new Blob([content], { type }) : content), link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  announce("Your current work has been downloaded.");
}
async function readText(file, extensions = /\.(json|jsonl|csv|txt)$/i) {
  if (!extensions.test(file.name) || file.size > 25e4)
    throw Error("Choose a supported text file up to 250 KB.");
  return file.text();
}
function openDialog(dialog) {
  dialog.showModal();
}

function storedTable(value) {
  if (!isRecord(value) || !Array.isArray(value.columns) || !Array.isArray(value.rows) || !value.columns.length || value.columns.length > 12 || value.rows.length > 200)
    return null;
  const columns = value.columns, rows = value.rows;
  if (!columns.every((c) => typeof c === "string" && c.length > 0 && c.length <= 50) || new Set(columns.map((c) => String(c).toLowerCase())).size !== columns.length)
    return null;
  const parsed = [];
  for (const row of rows) {
    if (!isRecord(row) || typeof row.id !== "string" || !Array.isArray(row.cells) || row.cells.length !== columns.length || !row.cells.every((c) => typeof c === "string" && c.length <= 1200))
      return null;
    parsed.push({ id: row.id, cells: row.cells });
  }
  return { columns, rows: parsed };
}
function setupTable() {
  let table = storedTable(load("records")) || structuredClone(TABLE_SEED), view = 0, editing = null, fieldIndex = -1;
  const recordDialog = q("#record-dialog");
  const filters = load("view");
  if (isRecord(filters)) {
    if (typeof filters.query === "string")
      q("#table-search").value = filters.query.slice(0, 1200);
    if (typeof filters.sort === "string" && ["Collection order", "Name A\u2013Z", "Name Z\u2013A"].includes(filters.sort))
      q("#table-sort").value = filters.sort;
    if (Number.isInteger(filters.view) && Number(filters.view) >= 0 && Number(filters.view) < 3)
      view = Number(filters.view);
  }
  const keepView = () => save("view", { query: q("#table-search").value, status: q("#table-status").value, sort: q("#table-sort").value, view });
  function visible() {
    const query = q("#table-search").value.toLowerCase(), status = q("#table-status").value, index = table.columns.findIndex((c) => c.toLowerCase() === "status");
    const rows = table.rows.filter((row) => (!query || row.cells.join(" ").toLowerCase().includes(query)) && (status === "All statuses" || index < 0 || row.cells[index] === status));
    const sort = q("#table-sort").value;
    if (sort !== "Collection order")
      rows.sort((a, b) => (a.cells[0] || "").localeCompare(b.cells[0] || "", "en") * (sort === "Name Z\u2013A" ? -1 : 1));
    return rows;
  }
  function tile(row, gallery = false) {
    return `<button class="record-tile" data-edit="${escapeText(row.id)}">${gallery ? '<div class="record-cover"><svg width="38" height="38" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 3h26v26H3ZM3 12h26M12 3v26" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></div>' : ""}<div><strong>${escapeText(row.cells[0] || "Untitled record")}</strong><span>${escapeText(row.cells.slice(1, 3).filter(Boolean).join(" \xB7 "))}</span></div></button>`;
  }
  function render() {
    const status = q("#table-status"), previous = status.value, index = table.columns.findIndex((c) => c.toLowerCase() === "status");
    const values = index < 0 ? [] : [...new Set(table.rows.map((r) => r.cells[index]).filter(Boolean))];
    status.innerHTML = ["All statuses", ...values].map((v) => `<option>${escapeText(v)}</option>`).join("");
    status.value = values.includes(previous) ? previous : "All statuses";
    status.disabled = index < 0;
    const rows = visible();
    q("#table-count").textContent = rows.length + " of " + table.rows.length + " records \xB7 " + table.columns.length + " fields";
    if (!rows.length) {
      q("#table-view").innerHTML = '<p class="empty-state">No records match. Clear the search or choose another status.</p>';
      return;
    }
    if (view === 0)
      q("#table-view").innerHTML = `<table class="record-table"><thead><tr>${table.columns.map((name, i) => `<th scope="col"><button data-field="${i}" aria-label="Edit field ${escapeText(name)}">${escapeText(name)}</button></th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.cells.map((cell, i) => `<td>${i === 0 ? `<button data-edit="${escapeText(row.id)}">${escapeText(cell || "Untitled record")}</button>` : i === index ? `<span class="status-label">${escapeText(cell)}</span>` : escapeText(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    else if (view === 1) {
      const groupIndex = index >= 0 ? index : Math.min(1, table.columns.length - 1), groups = [...new Set(rows.map((r) => r.cells[groupIndex] || "Uncategorized"))];
      q("#table-view").innerHTML = '<div class="record-board">' + groups.map((group) => `<section class="record-column"><h3>${escapeText(group)} \xB7 ${rows.filter((r) => (r.cells[groupIndex] || "Uncategorized") === group).length}</h3>${rows.filter((r) => (r.cells[groupIndex] || "Uncategorized") === group).map((row) => tile(row)).join("")}</section>`).join("") + "</div>";
    } else
      q("#table-view").innerHTML = '<div class="record-gallery">' + rows.map((row) => tile(row, true)).join("") + "</div>";
  }
  function edit(id) {
    editing = id;
    const row = table.rows.find((r) => r.id === id);
    q("#record-title").textContent = row ? "Edit a record" : "Add a useful record";
    q("#record-fields").innerHTML = table.columns.map((name, i) => `<label for="record-cell-${i}">${escapeText(name)}<input id="record-cell-${i}" data-cell="${i}" maxlength="1200" value="${escapeText(row?.cells[i] || "")}" ${i === 0 ? "required" : ""}></label>`).join("");
    q("#record-delete").hidden = !row;
    q("#record-error").textContent = "";
    openDialog(recordDialog);
  }
  q("#table-view").addEventListener("click", (event) => {
    const target = event.target.closest("[data-edit],[data-field]");
    if (!target)
      return;
    if (target.dataset.edit) {
      edit(target.dataset.edit);
      return;
    }
    fieldIndex = Number(target.dataset.field);
    q("#field-name").value = table.columns[fieldIndex];
    q("#field-error").textContent = "";
    q("#field-delete").disabled = table.columns.length <= 1;
    openDialog(q("#field-dialog"));
  });
  q("#record-form").onsubmit = (event) => {
    event.preventDefault();
    const cells = all("#record-fields input").map((input) => input.value);
    if (!cells[0]?.trim()) {
      q("#record-error").textContent = "Give the record a name in the first field.";
      return;
    }
    const row = table.rows.find((r) => r.id === editing);
    if (row)
      row.cells = cells;
    else {
      if (table.rows.length >= 200) {
        q("#record-error").textContent = "Keep this collection to 200 records.";
        return;
      }
      table.rows.push({ id: uid(), cells });
    }
    save("records", table);
    recordDialog.close();
    render();
    announce("Your record has been saved.");
  };
  q("#record-delete").addEventListener("click", () => {
    table.rows = table.rows.filter((row) => row.id !== editing);
    save("records", table);
    recordDialog.close();
    render();
    announce("The record has been removed.");
  });
  q("#table-add").addEventListener("click", () => edit(null));
  all("[data-table-view]").forEach((button) => button.onclick = () => {
    view = Number(button.dataset.tableView);
    pressed("[data-table-view]", button);
    render();
    keepView();
  });
  for (const id of ["table-search", "table-status", "table-sort"])
    q("#" + id).addEventListener(id === "table-search" ? "input" : "change", () => {
      render();
      keepView();
    });
  q("#column-form").onsubmit = (event) => {
    event.preventDefault();
    const input = q("#column-name"), name = input.value.trim();
    if (table.columns.length >= 12 || !name || table.columns.some((c) => c.toLowerCase() === name.toLowerCase())) {
      announce("Use a unique field name; this collection supports up to 12 fields.", true);
      return;
    }
    table.columns.push(name);
    table.rows.forEach((row) => row.cells.push(""));
    save("records", table);
    input.value = "";
    render();
    announce("Your new field is ready.");
  };
  q("#field-form").onsubmit = (event) => {
    event.preventDefault();
    const name = q("#field-name").value.trim();
    if (!name || table.columns.some((c, i) => i !== fieldIndex && c.toLowerCase() === name.toLowerCase())) {
      q("#field-error").textContent = "Use a unique, nonempty field name.";
      return;
    }
    table.columns[fieldIndex] = name;
    save("records", table);
    q("#field-dialog").close();
    render();
    announce("The field name has been updated.");
  };
  q("#field-delete").addEventListener("click", () => {
    if (table.columns.length <= 1)
      return;
    table.columns.splice(fieldIndex, 1);
    table.rows.forEach((row) => row.cells.splice(fieldIndex, 1));
    save("records", table);
    q("#field-dialog").close();
    render();
    announce("The field and its values have been removed.");
  });
  q("#table-import").onchange = async (event) => {
    const input = event.currentTarget;
    try {
      const file = input.files?.[0];
      if (!file)
        return;
      const imported = parseTableCsv(await readText(file, /\.csv$/i));
      table = imported;
      save("records", table);
      q("#table-search").value = "";
      q("#table-status").value = "All statuses";
      render();
      keepView();
      announce("Your CSV is now the current collection.");
    } catch (error) {
      announce(error.message + " Your previous collection is unchanged.", true);
    } finally {
      input.value = "";
    }
  };
  q("#table-export").addEventListener("click", () => download(csvText([table.columns, ...visible().map((row) => row.cells)]), "text/csv;charset=utf-8", "your-visible-records.csv"));
  render();
  if (isRecord(filters) && typeof filters.status === "string") {
    const status = q("#table-status");
    if ([...status.options].some((o) => o.value === filters.status))
      status.value = filters.status;
  }
  pressed("[data-table-view]", all("[data-table-view]")[view]);
  render();
}

document.querySelectorAll("[data-close]").forEach((button) => button.onclick = () => document.querySelector("#" + button.dataset.close)?.close());
setupTable();
