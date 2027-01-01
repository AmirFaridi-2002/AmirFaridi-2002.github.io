/* Make long, typeset equations keyboard-scrollable without changing MathJax's math. */
(() => {
  const article = document.querySelector(".note-page__body");
  if (!article) return;

  const annotate = () => {
    article.querySelectorAll('mjx-container[display="true"]').forEach((equation, index) => {
      const overflowing = equation.scrollWidth > equation.clientWidth + 3;
      const hint = equation.nextElementSibling?.classList.contains("note-math-hint") ? equation.nextElementSibling : null;
      if (overflowing) {
        equation.tabIndex = 0;
        equation.classList.add("note-math-scrollable");
        if (!equation.dataset.noteScrollKeys) {
          equation.dataset.noteScrollKeys = "true";
          equation.addEventListener(
            "keydown",
            (event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              equation.scrollLeft += event.key === "ArrowRight" ? 90 : -90;
            },
            true
          );
        }
        if (!hint) {
          const label = document.createElement("span");
          label.id = `note-equation-scroll-${index + 1}`;
          label.className = "note-math-hint";
          label.textContent = "Scroll to read the full equation →";
          equation.after(label);
          equation.setAttribute("aria-describedby", label.id);
        }
      } else if (hint) {
        hint.remove();
        equation.removeAttribute("aria-describedby");
        equation.removeAttribute("tabindex");
        equation.classList.remove("note-math-scrollable");
      }
    });
  };

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      annotate();
    });
  };
  new MutationObserver(schedule).observe(article, { childList: true, subtree: true });
  window.addEventListener("resize", schedule);
  schedule();
})();
