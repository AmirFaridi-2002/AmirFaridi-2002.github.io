(() => {
  const root = document.getElementById("kafka-reference");
  if (!root) return;
  const $ = (id) => root.querySelector("#" + id);
  // Inline lightweight syntax coloring: no external dependencies. Escaping is strict.
  const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const keys =
    /\b(import|from|def|return|try|except|finally|raise|class|if|else|elif|for|while|with|as|pass|continue|break|lambda|True|False|None|public|static|void|new|var|private|catch|throw|final)\b/g;
  root.querySelectorAll("pre code").forEach((code) => {
    const source = code.textContent;
    const token = /(#[^\n]*|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g;
    let out = "",
      start = 0;
    for (const match of source.matchAll(token)) {
      const raw = match[0];
      const pos = match.index;
      out += esc(source.slice(start, pos)).replace(keys, '<span class="tok-kw">$1</span>');
      out += `<span class="${raw.startsWith("#") || raw.startsWith("//") ? "tok-com" : "tok-str"}">${esc(raw)}</span>`;
      start = pos + raw.length;
    }
    out += esc(source.slice(start)).replace(keys, '<span class="tok-kw">$1</span>');
    code.innerHTML = out;
  });
  const range = (id, out) => {
    const input = $(id);
    const display = $(out);
    input.addEventListener("input", () => (display.textContent = input.value));
    return input;
  };
  const partitions = range("parts", "partsval");
  const consumers = range("cons", "consval");
  function drawAssignments() {
    const n = Number(partitions.value),
      c = Number(consumers.value);
    const grid = $("assignment");
    grid.replaceChildren();
    for (let i = 0; i < c; i++) {
      const assigned = [];
      for (let p = 0; p < n; p++) if (p % c === i) assigned.push(p);
      const el = document.createElement("div");
      el.className = "partition";
      const title = document.createElement("b");
      title.textContent = "Consumer " + (i + 1);
      const subt = document.createElement("small");
      subt.textContent = assigned.length ? "P" + assigned.join(", P") : "idle";
      el.append(title, subt);
      grid.append(el);
    }
  }
  [partitions, consumers].forEach((el) => el.addEventListener("input", drawAssignments));
  drawAssignments();
  const isr = range("isr", "isrval"),
    minisr = range("minisr", "minval"),
    acks = $("acks");
  function ackResult() {
    const n = Number(isr.value),
      m = Number(minisr.value),
      a = acks.value;
    let result;
    if (a === "all" && n < m) result = `REJECT: only ${n} current in-sync replicas; min.insync.replicas=${m}.`;
    else if (a === "all")
      result = `Can succeed after ALL ${n} current ISR replica(s) acknowledge. Configured RF=3 does not require out-of-ISR replicas.`;
    else if (a === "1")
      result = `Leader append may be acknowledged even with ISR=${n} and minimum=${m}. A leader failure before replication can lose it.`;
    else result = "No broker acknowledgment waited for. Client enqueue/transport success is not a durability guarantee.";
    $("ackanswer").textContent = result;
  }
  [isr, minisr, acks].forEach((el) => el.addEventListener("input", ackResult));
  ackResult();
  const production = range("prod-rate", "prod-label"),
    consumption = range("cons-rate", "cons-label");
  let produced = 0,
    consumed = 0,
    steps = 0;
  function renderLag() {
    $("laganswer").textContent = `Step ${steps} · log end ${produced} · processed ${consumed} · modeled lag ${produced - consumed}`;
  }
  $("lagstep").addEventListener("click", () => {
    steps++;
    produced += Number(production.value);
    consumed += Math.min(Number(consumption.value), produced - consumed);
    renderLag();
  });
  $("lagreset").addEventListener("click", () => {
    produced = 0;
    consumed = 0;
    steps = 0;
    renderLag();
  });
  renderLag();
  let log = [];
  let offset = 0;
  function showLog() {
    $("compaction").textContent = log.length
      ? log.map((r) => `${r.offset}: ${r.key} → ${r.value === null ? "(tombstone)" : r.value}`).join("   |   ")
      : "(empty log)";
  }
  $("append-record").addEventListener("click", () => {
    log.push({ offset: offset++, key: $("compact-key").value, value: $("compact-value").value === "null" ? null : $("compact-value").value });
    showLog();
  });
  $("compact-log").addEventListener("click", () => {
    const last = new Map();
    for (const record of log) last.set(record.key, record.offset);
    log = log.filter((r) => last.get(r.key) === r.offset);
    showLog();
  });
  $("reset-log").addEventListener("click", () => {
    log = [];
    offset = 0;
    showLog();
  });
  showLog();
})();
