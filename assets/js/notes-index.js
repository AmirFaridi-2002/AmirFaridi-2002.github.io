/* Filter the rendered notes; without JavaScript, the complete index stays visible. */
(() => {
  const index = document.querySelector(".notes-index");
  if (!index) return;

  const controls = index.querySelector("#notes-filters");
  const query = index.querySelector("#notes-query");
  const fieldSelect = index.querySelector("#notes-field");
  const tagSelect = index.querySelector("#notes-tag");
  const count = index.querySelector("#notes-count");
  const empty = index.querySelector("#notes-no-results");
  const reset = index.querySelector("#notes-reset");
  const normalize = (value) =>
    String(value || "")
      .normalize("NFKC")
      .toLowerCase()
      .trim();
  const fields = new Map();
  const tags = new Map();

  const notes = Array.from(index.querySelectorAll(".notes-entry"), (row) => {
    const field = row.querySelector(".notes-entry__field")?.textContent.trim() || "";
    if (field) fields.set(normalize(field), field);

    const noteTags = Array.from(row.querySelectorAll(".notes-entry__tags li"), (tag) => tag.textContent.trim());
    noteTags.forEach((tag) => tags.set(normalize(tag), tag));

    return {
      row,
      field: normalize(field),
      tags: noteTags.map(normalize),
      text: normalize(`${row.textContent} ${row.dataset.searchAliases || ""}`),
    };
  });

  if (!notes.length) return;

  const collator = new Intl.Collator(undefined, { sensitivity: "base" });
  const addOptions = (select, values) => {
    Array.from(values.values())
      .sort(collator.compare)
      .forEach((value) => select.add(new Option(value, normalize(value))));
  };
  addOptions(fieldSelect, fields);
  addOptions(tagSelect, tags);

  const update = () => {
    const words = normalize(query.value).split(/\s+/).filter(Boolean);
    const selectedField = normalize(fieldSelect.value);
    const selectedTag = normalize(tagSelect.value);
    let visible = 0;

    notes.forEach((note) => {
      const matches =
        (!selectedField || note.field === selectedField) &&
        (!selectedTag || note.tags.includes(selectedTag)) &&
        words.every((word) => note.text.includes(word));
      note.row.hidden = !matches;
      if (matches) visible += 1;
    });

    count.textContent = `${visible} ${visible === 1 ? "note" : "notes"}`;
    empty.hidden = visible !== 0;
  };

  query.addEventListener("input", update);
  fieldSelect.addEventListener("change", update);
  tagSelect.addEventListener("change", update);
  reset.addEventListener("click", () => {
    query.value = "";
    fieldSelect.value = "";
    tagSelect.value = "";
    update();
    query.focus();
  });

  controls.hidden = false;
  update();
})();
