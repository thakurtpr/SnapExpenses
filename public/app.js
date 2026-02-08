// SnapExpenses - mobile app logic

const COLORS = [
  "#FF6384","#36A2EB","#FFCE56","#4BC0C0",
  "#9966FF","#FF9F40","#7CB342","#EF5350",
  "#AB47BC","#26A69A","#FFA726","#E7E9ED",
];

function fmt(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

function shortDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2000);
}

// tabs
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("page-" + btn.dataset.tab).classList.add("active");

    if (btn.dataset.tab === "home") loadHome();
    if (btn.dataset.tab === "charts") loadCharts();
  });
});

// tag pickers
document.querySelectorAll(".tag-picker").forEach((picker) => {
  picker.querySelectorAll(".tag").forEach((tag) => {
    tag.addEventListener("click", () => {
      picker.querySelectorAll(".tag").forEach((t) => t.classList.remove("selected"));
      tag.classList.add("selected");
      const hidden = picker.parentElement.querySelector("input[type=hidden]");
      if (hidden) hidden.value = tag.dataset.val;
    });
  });
});

// load home
async function loadHome() {
  try {
    const [expenses, summary] = await Promise.all([
      fetch("/api/expenses").then((r) => r.json()),
      fetch("/api/stats/summary").then((r) => r.json()),
    ]);

    document.getElementById("summaryBar").textContent = fmt(summary.total);
    document.getElementById("statTotal").textContent = fmt(summary.total);
    document.getElementById("statCount").textContent = summary.count;
    document.getElementById("statAvg").textContent = fmt(summary.average);

    const list = document.getElementById("expenseList");
    const empty = document.getElementById("emptyMsg");

    if (expenses.length === 0) {
      list.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");
    const sorted = expenses.slice().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    list.innerHTML = sorted
      .slice(0, 30)
      .map(
        (e) => `
      <div class="expense-item">
        <div class="exp-left">
          <span class="exp-merchant">${e.merchant || "Unknown"}</span>
          <span class="exp-meta">
            <span class="exp-cat">${e.category}</span>${shortDate(e.timestamp)}${e.notes ? " · " + e.notes.slice(0, 30) : ""}
          </span>
        </div>
        <div style="display:flex;align-items:center">
          <span class="exp-amount">${e.amount === "unknown" ? "?" : fmt(e.amount)}</span>
          <button class="exp-delete" onclick="deleteExpense('${e.id}')">&times;</button>
        </div>
      </div>`
      )
      .join("");
  } catch (err) {
    console.error("Load error:", err);
  }
}

async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  await fetch("/api/expenses/" + id, { method: "DELETE" });
  toast("Deleted");
  loadHome();
}

// add form
document.getElementById("addForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const amount = document.getElementById("addAmount").value;
  const category = document.getElementById("addCategory").value;
  const merchant = document.getElementById("addMerchant").value;
  const notes = document.getElementById("addNotes").value;

  if (!category) { toast("Pick a category"); return; }

  await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, category, merchant, notes }),
  });

  toast("Expense added!");
  document.getElementById("addForm").reset();
  document.querySelectorAll("#addTags .tag").forEach((t) => t.classList.remove("selected"));
  document.getElementById("addCategory").value = "";
});

// scan form
document.getElementById("scanForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = document.getElementById("scanText").value;
  const category = document.getElementById("scanCategory").value;

  if (!category) { toast("Pick a category"); return; }

  const btn = document.getElementById("scanBtn");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span>Processing...';

  const result = document.getElementById("scanResult");

  try {
    const res = await fetch("/api/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ocr_text: text, category }),
    });

    const data = await res.json();
    result.classList.remove("hidden");

    if (data.is_expense) {
      result.innerHTML = `
        <p style="color:var(--green);font-weight:600;margin-bottom:8px">Expense recorded!</p>
        <pre>${JSON.stringify(data, null, 2)}</pre>`;
      toast("Saved - " + fmt(data.amount));
    } else {
      result.innerHTML = `
        <p style="color:var(--accent);font-weight:600;margin-bottom:8px">Not an expense</p>
        <p>${data.reason || "Could not extract expense info"}</p>`;
    }
  } catch (err) {
    result.classList.remove("hidden");
    result.innerHTML = `<p style="color:var(--accent)">Error: ${err.message}</p>`;
  }

  btn.disabled = false;
  btn.textContent = "Process with AI";
});

// charts
async function loadCharts() {
  try {
    const [catData, monthData, timelineData] = await Promise.all([
      fetch("/api/stats/category").then((r) => r.json()),
      fetch("/api/stats/monthly").then((r) => r.json()),
      fetch("/api/stats/timeline").then((r) => r.json()),
    ]);

    drawPie(catData);
    drawBar(monthData);
    drawTimeline(timelineData);
  } catch (err) {
    console.error("Chart error:", err);
  }
}

function drawPie(data) {
  const svg = document.getElementById("pieChart");
  const legend = document.getElementById("pieLegend");
  const labels = Object.keys(data);
  const values = Object.values(data);

  if (labels.length === 0) {
    svg.innerHTML = '<text x="200" y="150" text-anchor="middle" fill="#999" font-size="14">No data yet</text>';
    legend.innerHTML = "";
    return;
  }

  const total = values.reduce((a, b) => a + b, 0);
  const cx = 200, cy = 140, r = 100;
  let html = "";
  let startAngle = -Math.PI / 2;

  for (let i = 0; i < labels.length; i++) {
    const slice = (values[i] / total) * 2 * Math.PI;
    const end = startAngle + slice;
    const large = slice > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);

    html += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z" fill="${COLORS[i % COLORS.length]}" opacity="0.9"/>`;

    const mid = startAngle + slice / 2;
    const lx = cx + r * 0.6 * Math.cos(mid);
    const ly = cy + r * 0.6 * Math.sin(mid);
    const pct = ((values[i] / total) * 100).toFixed(0);
    if (slice > 0.3) {
      html += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="11" font-weight="bold">${pct}%</text>`;
    }

    startAngle = end;
  }

  svg.innerHTML = html;
  legend.innerHTML = labels
    .map(
      (l, i) =>
        `<span class="legend-item"><span class="legend-dot" style="background:${COLORS[i % COLORS.length]}"></span>${l} ${fmt(values[i])}</span>`
    )
    .join("");
}

function drawBar(data) {
  const svg = document.getElementById("barChart");
  const months = Object.keys(data).sort();
  const values = months.map((m) => data[m]);

  if (months.length === 0) {
    svg.innerHTML = '<text x="200" y="125" text-anchor="middle" fill="#999" font-size="14">No data yet</text>';
    return;
  }

  const max = Math.max(...values);
  const pad = { l: 60, r: 20, t: 20, b: 40 };
  const w = 400 - pad.l - pad.r;
  const h = 250 - pad.t - pad.b;
  const barW = Math.min(40, (w / months.length) * 0.65);
  const gap = w / months.length;

  let html = "";

  // grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + h - (h * i) / 4;
    const val = Math.round((max / 4) * i);
    html += `<line x1="${pad.l}" y1="${y}" x2="${400 - pad.r}" y2="${y}" stroke="#333" stroke-width="0.5"/>`;
    html += `<text x="${pad.l - 5}" y="${y + 4}" text-anchor="end" fill="#999" font-size="9">₹${(val / 1000).toFixed(1)}k</text>`;
  }

  for (let i = 0; i < months.length; i++) {
    const x = pad.l + gap * i + (gap - barW) / 2;
    const barH = (values[i] / max) * h;
    const y = pad.t + h - barH;

    html += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="#36A2EB" opacity="0.85"/>`;
    html += `<text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" fill="#eee" font-size="8" font-weight="bold">₹${(values[i] / 1000).toFixed(1)}k</text>`;

    const label = months[i].slice(5);
    html += `<text x="${x + barW / 2}" y="${pad.t + h + 18}" text-anchor="middle" fill="#999" font-size="9">${label}</text>`;
  }

  svg.innerHTML = html;
}

function drawTimeline(data) {
  const svg = document.getElementById("lineChart");
  const legend = document.getElementById("lineLegend");
  const cats = Object.keys(data);

  if (cats.length === 0) {
    svg.innerHTML = '<text x="200" y="125" text-anchor="middle" fill="#999" font-size="14">No data yet</text>';
    legend.innerHTML = "";
    return;
  }

  const allMonths = new Set();
  cats.forEach((c) => Object.keys(data[c]).forEach((m) => allMonths.add(m)));
  const months = [...allMonths].sort();

  let max = 0;
  cats.forEach((c) => months.forEach((m) => { const v = data[c][m] || 0; if (v > max) max = v; }));
  if (max === 0) max = 1;

  const pad = { l: 60, r: 20, t: 20, b: 40 };
  const w = 400 - pad.l - pad.r;
  const h = 250 - pad.t - pad.b;

  let html = "";

  // grid
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + h - (h * i) / 4;
    const val = Math.round((max / 4) * i);
    html += `<line x1="${pad.l}" y1="${y}" x2="${400 - pad.r}" y2="${y}" stroke="#333" stroke-width="0.5"/>`;
    html += `<text x="${pad.l - 5}" y="${y + 4}" text-anchor="end" fill="#999" font-size="9">₹${(val / 1000).toFixed(1)}k</text>`;
  }

  // x labels
  for (let i = 0; i < months.length; i++) {
    const x = pad.l + (w / (months.length - 1 || 1)) * i;
    html += `<text x="${x}" y="${pad.t + h + 18}" text-anchor="middle" fill="#999" font-size="9">${months[i].slice(5)}</text>`;
  }

  // lines
  cats.forEach((cat, ci) => {
    const color = COLORS[ci % COLORS.length];
    const pts = months.map((m, i) => {
      const v = data[cat][m] || 0;
      const x = pad.l + (w / (months.length - 1 || 1)) * i;
      const y = pad.t + h - (v / max) * h;
      return `${x},${y}`;
    });

    html += `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
    pts.forEach((p) => {
      const [px, py] = p.split(",");
      html += `<circle cx="${px}" cy="${py}" r="3" fill="${color}" stroke="#1a1a2e" stroke-width="1.5"/>`;
    });
  });

  svg.innerHTML = html;
  legend.innerHTML = cats
    .map(
      (c, i) =>
        `<span class="legend-item"><span class="legend-dot" style="background:${COLORS[i % COLORS.length]}"></span>${c}</span>`
    )
    .join("");
}

// init
loadHome();
