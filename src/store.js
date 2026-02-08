const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "expenses.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function load() {
  ensureDir();
  if (!fs.existsSync(DB_FILE)) return [];
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

function save(expenses) {
  ensureDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(expenses, null, 2));
}

function loadExpenses() {
  return load();
}

function addExpense(expense) {
  const list = load();
  expense.id = uuidv4().slice(0, 8);
  list.push(expense);
  save(list);
  return expense;
}

function removeExpense(id) {
  const list = load();
  const idx = list.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  save(list);
  return true;
}

function getExpensesByCategory() {
  const grouped = {};
  for (const e of load().filter((e) => e.is_expense && e.amount !== "unknown")) {
    const cat = e.category || "other";
    grouped[cat] = (grouped[cat] || 0) + Number(e.amount);
  }
  return grouped;
}

function getMonthlyTotals() {
  const monthly = {};
  for (const e of load().filter((e) => e.is_expense && e.amount !== "unknown")) {
    const d = new Date(e.timestamp);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthly[key] = (monthly[key] || 0) + Number(e.amount);
  }
  return monthly;
}

function getCategoryTimeline() {
  const timeline = {};
  for (const e of load().filter((e) => e.is_expense && e.amount !== "unknown")) {
    const d = new Date(e.timestamp);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const cat = e.category || "other";
    if (!timeline[cat]) timeline[cat] = {};
    timeline[cat][month] = (timeline[cat][month] || 0) + Number(e.amount);
  }
  return timeline;
}

function getSummary() {
  const all = load().filter((e) => e.is_expense);
  const valid = all.filter((e) => e.amount !== "unknown");
  const total = valid.reduce((s, e) => s + Number(e.amount), 0);
  return {
    count: all.length,
    total,
    average: valid.length ? Math.round(total / valid.length) : 0,
    categories: [...new Set(all.map((e) => e.category))],
  };
}

module.exports = {
  loadExpenses,
  addExpense,
  removeExpense,
  getExpensesByCategory,
  getMonthlyTotals,
  getCategoryTimeline,
  getSummary,
};
