(() => {
  const root = document.querySelector("#redis-reference");
  const $ = (s) => root.querySelector(s),
    $$ = (s) => Array.from(root.querySelectorAll(s));
  const q = $("#redis-search"),
    mode = $("#mode"),
    cards = $$(".command"),
    groups = $$(".category"),
    indexes = $$("[data-index]");
  const searchable = cards.map((c) => [c, c.textContent.toLowerCase()]);
  function filter() {
    let words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),
      m = mode.value;
    let visible = new Set();
    for (const [c, text] of searchable) {
      let ok = words.every((w) => text.includes(w)) && (m === "all" || (m === "warn" ? c.dataset.mode.includes("!") : c.dataset.mode.startsWith(m)));
      c.hidden = !ok;
      if (ok) visible.add(c.dataset.name);
    }
    for (const g of groups) g.hidden = !g.querySelector(".command:not([hidden])");
    for (const a of indexes) a.hidden = !visible.has(a.dataset.index);
    $("#count").textContent = visible.size + " of " + cards.length + " commands";
    $("#empty").hidden = visible.size !== 0;
  }
  q.addEventListener("input", filter);
  mode.addEventListener("change", filter);
  $("#clear").addEventListener("click", () => {
    q.value = "";
    mode.value = "all";
    filter();
    q.focus();
  });
  $("#compact").addEventListener("click", (e) => {
    let b = root.classList.toggle("compact");
    e.target.textContent = b ? "Full details" : "Compact view";
    e.target.setAttribute("aria-pressed", String(b));
  });
  $("#jump").addEventListener("change", (e) => {
    if (e.target.value) {
      q.value = "";
      mode.value = "all";
      filter();
      location.hash = e.target.value;
      e.target.value = "";
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      q.focus();
    }
    if (e.key === "Escape" && document.activeElement === q) {
      q.value = "";
      filter();
      q.blur();
    }
  });
  root.addEventListener("click", async (e) => {
    const b = e.target.closest("button.copy");
    if (!b) return;
    const val = b.parentElement.querySelector(".commands-only").textContent;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(val);
        } catch (err) {
          fallback(val);
        }
      } else fallback(val);
      b.textContent = "Copied!";
    } catch (err) {
      b.textContent = "Select text";
    }
    setTimeout(() => (b.textContent = "Copy"), 1500);
  });
  function fallback(text) {
    let t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    let ok = document.execCommand("copy");
    t.remove();
    if (!ok) throw Error("Clipboard unavailable");
  }
  const panels = $$("details");
  $("#card-controls").hidden = false;
  function toggleCards(open) {
    for (const panel of panels) if (!panel.hidden) panel.open = open;
  }
  $("#expand-all").addEventListener("click", () => toggleCards(true));
  $("#collapse-all").addEventListener("click", () => toggleCards(false));

  // Print the complete matching cards without changing the reader's view afterwards.
  let closed;
  window.addEventListener("beforeprint", () => {
    closed = panels.filter((panel) => !panel.open);
    toggleCards(true);
  });
  window.addEventListener("afterprint", () => {
    for (const panel of closed || []) panel.open = false;
  });

  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !root.contains(target)) return;
    if (target.closest("[hidden]")) {
      q.value = "";
      mode.value = "all";
      filter();
    }
    if (target.matches("details.command")) target.open = true;
  }
  // Repeated clicks on the same fragment do not fire hashchange.
  root.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) reveal(link.hash);
  });
  window.addEventListener("hashchange", () => reveal(location.hash));
  filter();
  reveal(location.hash);
})();
