const express = require("express");
const path = require("path");
const { processExpense } = require("./processor");
const store = require("./store");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

// process OCR text through claude
app.post("/api/process", async (req, res) => {
  const { ocr_text, category, timestamp } = req.body;

  if (!ocr_text || !category) {
    return res.status(400).json({ error: "ocr_text and category are required" });
  }

  try {
    const result = await processExpense(
      ocr_text,
      category,
      timestamp || new Date().toISOString()
    );

    if (result.is_expense) {
      const saved = store.addExpense(result);
      return res.json(saved);
    }

    return res.json(result);
  } catch (err) {
    console.error("Process error:", err.message);
    return res.status(500).json({ error: "Failed to process expense" });
  }
});

// add expense manually
app.post("/api/expenses", (req, res) => {
  const { amount, category, merchant, notes } = req.body;

  if (!amount || !category) {
    return res.status(400).json({ error: "amount and category are required" });
  }

  const expense = {
    is_expense: true,
    amount: Number(amount),
    currency: "INR",
    merchant: merchant || "unknown",
    category,
    confidence: 1.0,
    notes: notes || "",
    timestamp: req.body.timestamp || new Date().toISOString(),
  };

  const saved = store.addExpense(expense);
  res.json(saved);
});

// get all expenses
app.get("/api/expenses", (req, res) => {
  const expenses = store.loadExpenses().filter((e) => e.is_expense);
  res.json(expenses);
});

// delete an expense
app.delete("/api/expenses/:id", (req, res) => {
  const removed = store.removeExpense(req.params.id);
  if (removed) {
    res.json({ ok: true });
  } else {
    res.status(404).json({ error: "not found" });
  }
});

// chart data endpoints
app.get("/api/stats/category", (req, res) => {
  res.json(store.getExpensesByCategory());
});

app.get("/api/stats/monthly", (req, res) => {
  res.json(store.getMonthlyTotals());
});

app.get("/api/stats/timeline", (req, res) => {
  res.json(store.getCategoryTimeline());
});

app.get("/api/stats/summary", (req, res) => {
  res.json(store.getSummary());
});

app.listen(PORT, () => {
  console.log(`SnapExpenses running on http://localhost:${PORT}`);
});
