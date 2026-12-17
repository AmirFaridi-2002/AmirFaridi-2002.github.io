/* Apply the saved palette before styles paint; bind the native picker when it exists. */
(() => {
  const storageKey = "amir-site-palette";
  const root = document.documentElement;
  const validId = (id) => typeof id === "string" && /^[a-z][a-z0-9-]*$/.test(id);

  try {
    const stored = window.localStorage.getItem(storageKey);
    if (validId(stored)) root.dataset.sitePalette = stored;
  } catch (_) {
    // Private browsing can block storage. The configured default remains usable.
  }

  const apply = (id, persist) => {
    const picker = document.getElementById("site-palette-select");
    if (!picker || !picker.options.length) return;
    const resolved = Array.from(picker.options).some((option) => option.value === id) ? id : picker.options[0].value;
    root.dataset.sitePalette = resolved;
    picker.value = resolved;
    if (persist) {
      try {
        window.localStorage.setItem(storageKey, resolved);
      } catch (_) {
        // A storage failure should not prevent a live visual preview.
      }
    }
  };

  const ready = () => {
    const picker = document.getElementById("site-palette-select");
    if (!picker) return;
    apply(root.dataset.sitePalette, false);
    picker.addEventListener("change", () => apply(picker.value, true));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ready, { once: true });
  } else {
    ready();
  }

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) apply(event.newValue, false);
  });
})();
