(() => {
  const root = document.querySelector(".field-reference");
  if (!root) return;
  const $ = (id) => root.querySelector("#" + id);
  const search = root.querySelector(".search"),
    level = $("level"),
    topic = $("topic"),
    jump = $("jump");
  const disclosures = [...root.querySelectorAll("details")];
  const cards = disclosures.filter((el) => !el.matches(".chapter"));
  const sections = [...root.querySelectorAll(".chapter")].map((section) => ({
    section,
    text: [...section.querySelectorAll(":scope > summary, :scope > .chapter-content")]
      .map((el) => el.textContent)
      .join(" ")
      .toLowerCase(),
    items: [...section.querySelectorAll("details")].map((card) => ({ card, text: card.textContent.toLowerCase() })),
  }));
  function refresh() {
    const q = search.value.trim().toLowerCase();
    let count = 0;
    for (const { section, text, items } of sections) {
      const allowed = [level, topic].every(
        (el) => el.value === "all" || !section.hasAttribute(`data-${el.id}`) || el.value === section.dataset[el.id]
      );
      const match = text.includes(q);
      for (const { card, text: cardText } of items) {
        const scopeMismatch = card.dataset.scope && level.value !== "all" && card.dataset.scope !== level.value;
        card.hidden = scopeMismatch || (!match && !cardText.includes(q));
      }
      section.hidden = !allowed || (items.length ? items.every(({ card }) => card.hidden) : !match);
      if (!section.hidden) count++;
    }
    const visible = cards.filter((card) => !card.closest("[hidden]")).length;
    $("count").textContent = `${count} section${count === 1 ? "" : "s"} · ${visible} card${visible === 1 ? "" : "s"}`;
    $("empty").hidden = count > 0;
    $("expand").disabled = $("collapse").disabled = !count;
  }
  function clear() {
    search.value = "";
    level.value = topic.value = "all";
    refresh();
  }
  search.oninput = level.onchange = topic.onchange = refresh;
  $("reset").onclick = () => {
    clear();
    search.focus();
  };
  $("compact").onclick = () => {
    $("compact").setAttribute("aria-pressed", root.classList.toggle("compact"));
  };
  for (const action of ["expand", "collapse"])
    $(action).onclick = () => {
      for (const el of disclosures) if (!el.closest("[hidden]")) el.open = action === "expand";
    };
  let closed = [];
  window.addEventListener("beforeprint", () => {
    closed = disclosures.filter((c) => !c.open);
    closed.forEach((c) => (c.open = true));
  });
  window.addEventListener("afterprint", () => closed.forEach((c) => (c.open = false)));
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target || !root.contains(target)) return;
    if (target.closest("[hidden]")) clear();
    for (let el = target.closest("details"); el; el = el.parentElement.closest("details")) el.open = true;
    target.scrollIntoView();
  }
  root.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) reveal(a.hash);
  });
  window.addEventListener("hashchange", () => reveal(location.hash));
  jump.onchange = () => {
    if (jump.value) {
      location.hash = jump.value;
      reveal(location.hash);
      jump.value = "";
    }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches("input,textarea,select")) {
      e.preventDefault();
      search.focus();
    }
    if (e.key === "Escape" && e.target === search) {
      search.value = "";
      refresh();
      search.blur();
    }
  });
  root.querySelectorAll(".copy").forEach(
    (button) =>
      (button.onclick = async () => {
        const source = button.closest(".codewrap").querySelector("pre code");
        try {
          await navigator.clipboard.writeText(source.textContent);
          button.textContent = "Copied";
        } catch {
          const range = document.createRange();
          range.selectNodeContents(source);
          const selection = getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          button.textContent = "Selected";
        }
        setTimeout(() => (button.textContent = "Copy"), 1500);
      })
  );
  root.querySelectorAll(".bar,.tools,#jump").forEach((el) => (el.hidden = false));
  refresh();
  if (location.hash) requestAnimationFrame(() => reveal(location.hash));
})();
