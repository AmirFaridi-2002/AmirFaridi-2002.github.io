(() => {
  const root = document.querySelector("#atlas");
  if (!root) return;
  const work = root.querySelector("#arc-work"),
    nav = root.querySelector("#arc-nav"),
    content = root.querySelector("#arc-content");
  const names = {
    overview: "Overview",
    foundations: "Foundations",
    semantics: "Semantics",
    logic: "Logic",
    metatheory: "Metatheory",
    soundness: "Soundness",
    completeness: "Completeness",
    source: "Source",
  };
  const layers = ["foundations", "semantics", "logic", "metatheory"];
  const groups = [
    "foundations",
    "foundations",
    "foundations",
    "foundations",
    "semantics",
    "semantics",
    "logic",
    "logic",
    "semantics",
    "semantics",
    "logic",
    "logic",
    "metatheory",
    "soundness",
    "metatheory",
    "completeness",
  ];
  const notes = {
    overview: "Select a node for details. Hover to trace connections. ¹ Completeness requires support and supply assumptions.",
    foundations: "Relations describe reachability. Stores, assertions and syntax give the language its objects.",
    semantics: "A command denotes two relations: one for normal exits and one for errors.",
    logic: "Derivable records the proof rules. The examples use those rules to establish concrete triples.",
    metatheory: "Rule validity leads to soundness. The exact image construction gives a separate route to completeness.",
    soundness: "Induct on the derivation. Each rule must preserve validity, with no finite-support assumption.",
    completeness:
      "Derive the entire reachable image, then shrink it to Q. This needs infinitely many names, an embedding ℕ ↪ V and finite support of P (W P).",
  };
  const defaults = { overview: "validity", soundness: "ind", completeness: "size" };
  let data,
    blob,
    code,
    current,
    scale = 1;
  const el = (tag, cls = "", text = "") => {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  };
  const link = (label, href, cls = "") => {
    const a = el("a", cls, label);
    a.href = href;
    return a;
  };
  const button = (label, action, title = label) => {
    const b = el("button", "", label);
    b.type = "button";
    b.setAttribute("aria-label", title);
    b.onclick = action;
    return b;
  };
  const read = async (url) => {
    const r = await fetch(url);
    if (!r.ok) throw Error(r.status);
    return r.json();
  };
  const route = (...parts) => "#" + parts.map(encodeURIComponent).join("/");
  function jump(href) {
    const [file, id] = href.split("#");
    if (file.startsWith("code-")) return route("source", file.slice(5, -5), id || "");
    const view = file.replace(/^(layer-|il-lean-)/, "").replace(".html", "");
    return route(view === "files" ? "source" : view, (id || "").replace("focus=", ""));
  }
  // Shapes contain only geometry and typography exported by the importer.
  const vector = (tag, attrs = {}, text = "", children = []) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text) e.textContent = text;
    for (const child of children) e.append(vector(...child));
    return e;
  };
  let isolate = false;
  function draw(key, board, chosen, controls) {
    const { width, height, nodes, edges, bounds } = data.views[key];
    const svg = vector("svg", { viewBox: `0 0 ${width} ${height}`, role: "group", "aria-label": names[key] + " diagram" });
    const defs = vector("defs");
    svg.append(defs);
    for (const [name, color] of [
      ["base", "var(--site-muted)"],
      ["active", "var(--site-gold)"],
      ["risk", "#ff9c95"],
    ]) {
      const tip = vector("marker", {
        id: "tip-" + name,
        markerWidth: 7,
        markerHeight: 7,
        refX: 6,
        refY: 3.5,
        orient: "auto",
        markerUnits: "userSpaceOnUse",
      });
      tip.append(vector("path", { d: "M0 0L7 3.5L0 7L2 3.5Z", fill: color }));
      defs.append(tip);
    }
    for (const item of bounds) svg.append(vector(...item));
    const captions = vector("g");
    const routes = edges.map((edge) => {
      const path = vector("path", { d: edge.path, class: "arc-wire" }),
        group = vector("g", { class: "arc-route" }),
        caption = vector(...edge.caption);
      group.append(vector("path", { d: edge.path, class: "arc-bridge" }), path);
      svg.append(group);
      captions.append(caption);
      return { edge, group, caption, path };
    });
    svg.append(captions);
    const select = el("select");
    select.setAttribute("aria-label", "Jump to node");
    const anchors = nodes.map((n, i) => {
      const tone = n.lane === "EX" ? "risk" : key === "overview" ? groups[i] : key;
      const a = vector("a", {
        href: route(key, n.id),
        class: "arc-node",
        "data-id": n.id,
        "data-tone": tone,
        "aria-label": n.label + " · " + n.sublabel,
      });
      if (n === chosen) a.setAttribute("aria-current", "true");
      a.append(vector(...n.shape));
      svg.append(a);
      select.add(new Option(n.label, n.id, false, n === chosen));
      a.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") trace(n.id, true);
      });
      a.addEventListener("pointerleave", () => trace(chosen.id, isolate));
      a.addEventListener("focus", () => trace(n.id, true));
      a.addEventListener("blur", () => trace(chosen.id, isolate));
      return a;
    });
    function trace(id, only) {
      const neighbors = new Set([id]);
      for (const { edge, group, path, caption } of routes) {
        const active = edge.from === id || edge.to === id;
        if (active) {
          neighbors.add(edge.from);
          neighbors.add(edge.to);
        }
        const state = edge.role === "error" ? "risk" : active ? "active" : "base";
        path.setAttribute("marker-end", `url(#tip-${state})`);
        for (const e of [group, caption]) {
          e.dataset.state = state;
          e.classList.toggle("arc-fade", only && !active);
        }
      }
      anchors.forEach((a) => a.classList.toggle("arc-dim", only && !neighbors.has(a.dataset.id)));
    }
    const toggle = button(
      "Trace",
      () => {
        isolate = !isolate;
        toggle.setAttribute("aria-pressed", String(isolate));
        trace(chosen.id, isolate);
      },
      "Show only connected paths"
    );
    toggle.setAttribute("aria-pressed", String(isolate));
    select.onchange = () => {
      location.hash = route(key, select.value);
    };
    controls.prepend(select, toggle);
    board.append(svg);
    trace(chosen.id, isolate);
  }
  function map(key, id) {
    const { nodes, edges } = data.views[key],
      proof = ["soundness", "completeness"].includes(key);
    const chosen = nodes.find((n) => n.id === (id || defaults[key])) || nodes[0];
    const tools = el("div", "arc-row arc-tools"),
      controls = el("div", "arc-controls");
    const board = el("div", "arc-board"),
      viewport = el("div", "arc-window");
    const zoom = (amount) => {
      scale = Math.max(0.75, Math.min(2, amount));
      board.style.width = scale < 1 ? "100%" : `max(${scale * 100}%, ${Math.round(data.views[key].width * scale * 0.84)}px)`;
      reset.textContent = scale < 1 ? "Fit" : Math.round(scale * 100) + "%";
      minus.disabled = scale < 1;
      plus.disabled = scale === 2;
    };
    const reset = button("", () => zoom(scale === 1 ? 0.75 : 1), "Fit map or reset zoom"),
      minus = button("−", () => zoom(scale - 0.25), "Zoom out"),
      plus = button("+", () => zoom(scale + 0.25), "Zoom in");
    controls.append(minus, reset, plus);
    zoom(scale);
    if (document.fullscreenEnabled) {
      const full = button(document.fullscreenElement ? "Exit" : "Expand", () =>
        document.fullscreenElement ? document.exitFullscreen() : work.requestFullscreen()
      );
      controls.append(full);
    }
    tools.append(el("span", "", notes[key]), controls);
    if (proof) tools.firstChild.append(el("small", "", "Arrows group proof cases, not execution steps. Coral marks pitfalls, not premises."));
    draw(key, board, chosen, controls);
    board.dataset.view = key;
    viewport.append(board);
    viewport.tabIndex = 0;
    viewport.setAttribute("aria-label", "Scrollable diagram");
    const detail = el("section", "arc-detail");
    detail.tabIndex = -1;
    detail.append(el("h2", "", chosen.label), el("p", "", chosen.sublabel));
    if (chosen.explanation) detail.append(el("p", "", chosen.explanation));
    if (chosen.lane === "EX") detail.append(link("Read the interpretation notes ↗", blob + "INTERPRETATION.md"));
    const actions = el("div", "arc-actions");
    if (data.modules[chosen.id]) actions.append(link("Browse declarations →", route("source", chosen.id)));
    if (chosen.href) actions.append(link("Read the Lean declaration →", jump(chosen.href)));
    for (const dest of chosen.drilldowns || []) actions.append(link(dest.label + " →", jump(dest.href)));
    for (const s of chosen.sources || [])
      actions.append(link(`${s.path.split("/").pop()}:${s.line} ↗`, blob + s.path + "#L" + s.line + (s.end_line > s.line ? "-L" + s.end_line : "")));
    detail.append(actions);
    for (const edge of edges.filter((e) => [e.from, e.to].includes(chosen.id))) {
      const incoming = edge.to === chosen.id,
        other = nodes.find((n) => n.id === (incoming ? edge.from : edge.to));
      const row = el("div", "arc-edge");
      row.append(link((incoming ? "← " : "→ ") + other.label, route(key, other.id)), el("span", "", edge.condition || edge.label));
      for (const s of edge.citations || []) row.append(link("L" + s.line + " ↗", blob + s.path + "#L" + s.line));
      detail.append(row);
    }
    const back = button("↑ Back to map", () => {
      const active = board.querySelector("[aria-current]");
      active.focus({ preventScroll: true });
      active.scrollIntoView({ block: "center" });
    });
    detail.append(back);
    content.replaceChildren(tools, viewport, detail);
    // Mouse drag on the canvas; touch and trackpads use native scrolling.
    viewport.onpointerdown = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("a")) return;
      viewport.setPointerCapture(e.pointerId);
      const x = e.clientX + viewport.scrollLeft,
        y = e.clientY + viewport.scrollTop;
      viewport.onpointermove = (event) => {
        viewport.scrollTo(x - event.clientX, y - event.clientY);
      };
      viewport.onlostpointercapture = () => {
        viewport.onpointermove = null;
      };
    };

    if (id) {
      const a = board.querySelector("[aria-current]");

      const rect = a.getBoundingClientRect(),
        frame = viewport.getBoundingClientRect();
      viewport.scrollLeft += rect.left + rect.width / 2 - frame.left - frame.width / 2;
      viewport.scrollTop += rect.top + rect.height / 2 - frame.top - frame.height / 2;
      if (innerWidth < 721) {
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ block: "start" });
      } else if (detail.getBoundingClientRect().top > innerHeight - 155 || viewport.getBoundingClientRect().bottom < 100)
        detail.scrollIntoView({ block: "center" });
    }
  }
  function source(module, id) {
    const search = el("input");
    search.type = "search";
    search.placeholder = "Search files and declarations…";
    search.setAttribute("aria-label", search.placeholder);
    const list = el("div", "arc-list"),
      panel = el("section", "arc-reader"),
      split = el("div", "arc-split");
    split.append(list, panel);
    content.replaceChildren(search, split);
    const modules = Object.entries(data.modules),
      [name, m] = modules.find(([key]) => key === module) || modules.find(([key]) => key === "Soundness");
    const show = () => {
      const q = search.value.trim().toLowerCase();
      list.replaceChildren();
      for (const layer of layers) {
        const section = el("div");
        section.append(el("h3", "", names[layer]));
        for (const [key, item] of modules.filter(([, v]) => v.layer === layer)) {
          const file = item.path.toLowerCase().includes(q),
            matches = item.index.filter(([label, type]) => file || `${type} ${label}`.toLowerCase().includes(q));
          if (!matches.length) continue;
          const a = link(key + " · " + item.index.length, route("source", key));
          if (name === key) a.setAttribute("aria-current", "true");
          section.append(a);
          if (q || name === key)
            for (const [label, type] of matches) {
              const l = link(label.startsWith("L") && type === "example" ? "example " + label : label, route("source", key, label), "arc-decl");
              if (name === key && label === id) l.setAttribute("aria-current", "true");
              section.append(l);
            }
        }
        if (section.children.length > 1) list.append(section);
      }
      const extras = el("details");
      extras.open = !!q;
      extras.append(el("summary", "", "Other files on GitHub"));
      for (const path of data.files)
        if (!modules.some(([, item]) => item.path === path) && path.toLowerCase().includes(q)) extras.append(link(path + " ↗", blob + path));
      if (extras.children.length > 1) list.append(extras);
      if (!list.children.length) list.textContent = "No matching files or declarations.";
    };
    search.oninput = show;
    show();
    const decl = m.index.find(([label]) => label === id),
      line = decl?.[2] || 1;
    panel.append(
      link("← " + names[m.layer] + " map", route(m.layer, name)),
      el("h2", "", decl?.[0] || name + ".lean"),
      link(m.path + " ↗", blob + m.path + "#L" + line)
    );
    const pre = el("pre", "", "Loading Lean source…");
    pre.tabIndex = 0;
    panel.append(pre);
    code ??= read(root.dataset.source);
    code
      .then((files) => {
        if (!panel.isConnected) return;
        pre.replaceChildren();
        let target;
        files[name].forEach((text, i) => {
          const row = el("span", "arc-line");
          const number = link(String(i + 1), blob + m.path + "#L" + (i + 1));
          number.setAttribute("aria-label", `Line ${i + 1} on GitHub`);
          row.append(number);
          for (const token of text) {
            row.append(token[0] === "t" ? document.createTextNode(token.slice(1)) : el("span", "lean-" + token[0], token.slice(1)));
          }
          row.append(document.createTextNode("\n"));
          if (i + 1 === line) {
            target = row;
            row.classList.add("target");
          }
          pre.append(row);
        });
        pre.scrollTop = target.offsetTop - 50;
        const active = list.querySelector(".arc-decl[aria-current]") || list.querySelector("[aria-current]");
        if (active && module) list.scrollTop = active.offsetTop - 45;
        if (module) (innerWidth < 721 ? panel : work).scrollIntoView({ block: "start" });
      })
      .catch(() => {
        code = null;
        pre.textContent = "Source unavailable. Open the pinned file above.";
      });
  }
  function render() {
    const [raw, id, decl] = location.hash
      .slice(1)
      .split("/")
      .map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          return "";
        }
      });
    const key = Object.hasOwn(names, raw) ? raw : "overview";
    if (current !== key) scale = 1;
    current = key;
    for (const a of nav.children) {
      if (a.hash === "#" + key) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (key === "source") source(id, decl);
    else map(key, id);
    if (!id && work.getBoundingClientRect().top < 0) work.scrollIntoView();
  }
  read(root.dataset.catalog)
    .then((result) => {
      data = result;
      blob = `${data.repo.url}/blob/${data.repo.revision}/`;
      const rev = root.querySelector("#arc-revision");
      rev.href = data.repo.url + "/tree/" + data.repo.revision;
      rev.textContent = "GitHub · " + data.repo.revision.slice(0, 7) + " ↗";
      for (const [key, label] of Object.entries(names)) {
        const a = link(label, route(key));
        a.dataset.tone = key;
        nav.append(a);
      }
      render();
      window.addEventListener("hashchange", render);
      document.addEventListener("fullscreenchange", () => {
        const b = work.querySelector(".arc-controls button:last-child");
        if (b) {
          b.textContent = document.fullscreenElement ? "Exit" : "Expand";
          b.setAttribute("aria-label", b.textContent);
        }
      });
    })
    .catch(() => content.prepend(el("p", "", "The interactive map could not load.")));
})();
