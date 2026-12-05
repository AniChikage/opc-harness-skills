var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var escapeText = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
var TOPICS = [
  { id: "first", title: "What is one useful thing you made this week?", category: "Making", body: "I finished a small shelf for the neighborhood seed library. It has room for a growing note beside each envelope. What have you been making?", author: "Rowan", replies: [{ id: "a", author: "Morgan", body: "A set of clear labels for our shared tools. Small work, but everyone can find things again.", mine: false }, { id: "b", author: "Ari", body: "A folding stand for the open-studio sign. It packs away with the drawing boards.", mine: false }], saved: false },
  { id: "tools", title: "A good starting set of drawing tools", category: "Questions", body: "We are setting up a small weekend workshop. Which simple tools would you include for someone starting with observational drawing?", author: "Sam", replies: [{ id: "c", author: "Rowan", body: "A soft pencil, a plain notebook and something ordinary to look at. Keep the first setup simple.", mine: false }], saved: false },
  { id: "share", title: "The next open studio afternoon", category: "Gatherings", body: "Our fictional creative circle is planning a shared afternoon of making. Bring one unfinished thought and a little curiosity.", author: "Ari", replies: [], saved: false },
  { id: "garden", title: "A little progress in the garden", category: "Making", body: "The first leaves are up. We are keeping a shared notebook of observations and drawings. A useful reminder that small things take time.", author: "Morgan", replies: [], saved: false }
];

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
function openDialog(dialog) {
  dialog.showModal();
}

function setupForum() {
  const raw = load("topics");
  let topics = Array.isArray(raw) && raw.length <= 100 && raw.every((t) => isRecord(t) && typeof t.id === "string" && typeof t.title === "string" && typeof t.body === "string" && typeof t.author === "string" && ["Making", "Questions", "Gatherings"].includes(String(t.category)) && Array.isArray(t.replies) && t.replies.length <= 200 && t.replies.every((r) => isRecord(r) && typeof r.id === "string" && typeof r.body === "string" && typeof r.author === "string")) ? raw : structuredClone(TOPICS);
  let category = 0, selected = "", editing = "";
  const dialog = q("#topic-dialog");
  const persist = () => save("topics", topics);
  const current = () => topics.find((t) => t.id === selected);
  function list() {
    selected = "";
    history.replaceState(null, "", location.pathname + location.search);
    render();
  }
  function render() {
    const topic = current();
    q("#topic-back").hidden = !topic;
    if (topic) {
      q("#forum-view").innerHTML = `<article class="topic-detail"><p class="eyebrow">${escapeText(topic.category)}</p><h2>${escapeText(topic.title)}</h2><p class="small">Started by ${escapeText(topic.author)}</p><p class="message-body">${escapeText(topic.body)}</p><div class="actions"><button class="quiet" data-save="${escapeText(topic.id)}" aria-pressed="${!!topic.saved}">${topic.saved ? "Saved" : "Save discussion"}</button>${topic.mine ? '<button class="quiet" id="topic-edit">Edit discussion</button><button class="quiet" id="topic-delete">Delete discussion</button>' : ""}</div><button class="quiet" id="topic-export">Export discussion</button><h3>${topic.replies.length} replies</h3>${topic.replies.map((r) => `<article class="forum-reply"><strong>${escapeText(r.author)}</strong><p class="message-body">${escapeText(r.body)}</p>${r.mine ? `<button class="quiet" data-reply-delete="${escapeText(r.id)}">Delete your reply</button>` : ""}</article>`).join("")}<form id="forum-reply-form"><label class="field">Your reply<textarea id="forum-reply-body" rows="4" maxlength="4000" required></textarea></label><button class="action">Save reply locally</button><p id="forum-reply-error" role="alert"></p></form></article>`;
      q("#topic-export").onclick = () => download(`# ${topic.title}

Local discussion in ${topic.category}

${topic.author}: ${topic.body}

` + topic.replies.map((r) => `${r.author}: ${r.body}`).join("\n\n") + "\n", "text/markdown;charset=utf-8", "local-discussion.md");
      q("#forum-reply-form").onsubmit = (event) => {
        event.preventDefault();
        const body = q("#forum-reply-body").value.trim();
        if (!body || body.length > 4e3 || topic.replies.length >= 200) {
          q("#forum-reply-error").textContent = "Write 1\u20134,000 characters. A topic can hold up to 200 replies.";
          return;
        }
        topic.replies.push({ id: uid(), author: "You", body, mine: true });
        persist();
        render();
        announce("Your reply has been saved in this browser.");
      };
      if (topic.mine) {
        q("#topic-edit").onclick = () => open(topic);
        q("#topic-delete").onclick = () => {
          topics = topics.filter((t) => t !== topic);
          persist();
          list();
          announce("Your discussion has been removed.");
        };
      }
    } else {
      const search = q("#forum-search").value.toLowerCase();
      let matches = topics.filter((t) => (category === 0 || (category === 4 ? t.saved : t.category === ["", "Making", "Questions", "Gatherings"][category])) && [t.title, t.body, ...t.replies.map((r) => r.body)].join(" ").toLowerCase().includes(search));
      const sort = q("#forum-sort").value;
      if (sort === "Most replies")
        matches.sort((a, b) => b.replies.length - a.replies.length);
      if (sort === "Title A\u2013Z")
        matches.sort((a, b) => a.title.localeCompare(b.title));
      q("#forum-view").innerHTML = `<p class="small">${matches.length} discussions</p><div class="topic-list">${matches.map((t) => `<article class="topic-row"><span class="topic-avatar">${escapeText(t.author.slice(0, 1))}</span><div><button class="topic-link" data-topic="${escapeText(t.id)}">${escapeText(t.title)}</button><p>${escapeText(t.category)} \xB7 ${escapeText(t.author)}</p><p class="topic-excerpt">${escapeText(t.body)}</p></div><span>${t.replies.length} replies</span><button class="quiet" data-save="${escapeText(t.id)}" aria-pressed="${!!t.saved}" aria-label="${t.saved ? "Unsave" : "Save"} ${escapeText(t.title)}">${t.saved ? "Saved" : "Save"}</button></article>`).join("") || '<p class="empty-state">No discussions match. Try another space or search.</p>'}</div>`;
    }
  }
  function open(topic) {
    editing = topic?.id || "";
    q("#topic-subject").value = topic?.title || "";
    q("#topic-category").value = topic?.category || "Making";
    q("#topic-body").value = topic?.body || "";
    q("#topic-title").textContent = topic ? "Edit your discussion" : "Start a useful conversation";
    q("#topic-error").textContent = "";
    openDialog(dialog);
  }
  q("#topic-new").onclick = () => open();
  q("#topic-back").onclick = list;
  q("#forum-search").addEventListener("input", list);
  q("#forum-sort").addEventListener("change", render);
  all("[data-forum-category]").forEach((button) => button.onclick = () => {
    category = Number(button.dataset.forumCategory);
    pressed("[data-forum-category]", button);
    list();
  });
  q("#forum-view").onclick = (event) => {
    const target = event.target.closest("[data-topic],[data-save],[data-reply-delete]");
    if (!target)
      return;
    if (target.dataset.topic) {
      selected = target.dataset.topic;
      history.replaceState(null, "", "#topic=" + encodeURIComponent(selected));
      render();
    } else if (target.dataset.save) {
      const topic = topics.find((t) => t.id === target.dataset.save);
      if (topic) {
        topic.saved = !topic.saved;
        persist();
        render();
      }
    } else {
      const topic = current();
      if (topic) {
        topic.replies = topic.replies.filter((r) => r.id !== target.dataset.replyDelete || !r.mine);
        persist();
        render();
      }
    }
  };
  q("#topic-form").onsubmit = (event) => {
    event.preventDefault();
    const title = q("#topic-subject").value.trim(), body = q("#topic-body").value.trim(), space = q("#topic-category").value;
    if (!title || title.length > 160 || !body || body.length > 4e3 || !editing && topics.length >= 100) {
      q("#topic-error").textContent = "Use a title up to 160 characters and 1\u20134,000 characters of opening text. Keep up to 100 discussions.";
      return;
    }
    let topic = topics.find((t) => t.id === editing && t.mine);
    if (topic)
      Object.assign(topic, { title, body, category: space });
    else {
      topic = { id: uid(), title, body, category: space, author: "You", replies: [], saved: false, mine: true };
      topics.unshift(topic);
    }
    selected = topic.id;
    persist();
    dialog.close();
    history.replaceState(null, "", "#topic=" + encodeURIComponent(selected));
    render();
    announce("Your discussion has been saved locally.");
  };
  function restore() {
    try {
      selected = decodeURIComponent(location.hash.replace(/^#topic=/, ""));
    } catch {
      selected = "";
    }
    render();
  }
  window.addEventListener("hashchange", restore);
  restore();
}

document.querySelectorAll("[data-close]").forEach((button) => button.onclick = () => document.querySelector("#" + button.dataset.close)?.close());
setupForum();
