(() => {
  const filters = document.querySelector(".repo-filters");
  if (!filters || filters.children.length < 3) return;
  const cards = document.querySelectorAll(".repo-grid [data-subject]");
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const subject = button.dataset.filter;
    for (const option of filters.children) option.setAttribute("aria-pressed", String(option === button));
    for (const card of cards) card.hidden = Boolean(subject && card.dataset.subject !== subject);
  });
  filters.hidden = false;
})();
