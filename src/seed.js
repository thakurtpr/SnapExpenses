const store = require("./store");

const samples = [
  { is_expense: true, amount: 2340, currency: "INR", merchant: "MSEDCL", category: "electricity", confidence: 0.95, notes: "Monthly electricity bill", timestamp: "2025-01-15T10:30:00.000Z" },
  { is_expense: true, amount: 450, currency: "INR", merchant: "Swiggy", category: "food", confidence: 0.97, notes: "Dinner order", timestamp: "2025-01-18T20:15:00.000Z" },
  { is_expense: true, amount: 1200, currency: "INR", merchant: "Indian Oil", category: "fuel", confidence: 0.92, notes: "Petrol refill", timestamp: "2025-01-20T08:00:00.000Z" },
  { is_expense: true, amount: 15000, currency: "INR", merchant: "Landlord", category: "rent", confidence: 1.0, notes: "Monthly rent", timestamp: "2025-02-01T09:00:00.000Z" },
  { is_expense: true, amount: 680, currency: "INR", merchant: "Zomato", category: "food", confidence: 0.96, notes: "Weekend lunch", timestamp: "2025-02-05T13:00:00.000Z" },
  { is_expense: true, amount: 350, currency: "INR", merchant: "Chai Point", category: "food", confidence: 0.88, notes: "Tea and snacks", timestamp: "2025-02-10T16:30:00.000Z" },
  { is_expense: true, amount: 2100, currency: "INR", merchant: "MSEDCL", category: "electricity", confidence: 0.94, notes: "Electricity bill", timestamp: "2025-02-15T10:30:00.000Z" },
  { is_expense: true, amount: 1500, currency: "INR", merchant: "HP Pump", category: "fuel", confidence: 0.91, notes: "Petrol refill", timestamp: "2025-02-18T09:00:00.000Z" },
  { is_expense: true, amount: 299, currency: "INR", merchant: "Netflix", category: "entertainment", confidence: 0.99, notes: "Subscription", timestamp: "2025-02-20T00:00:00.000Z" },
  { is_expense: true, amount: 15000, currency: "INR", merchant: "Landlord", category: "rent", confidence: 1.0, notes: "Monthly rent", timestamp: "2025-03-01T09:00:00.000Z" },
  { is_expense: true, amount: 520, currency: "INR", merchant: "Dominos", category: "food", confidence: 0.95, notes: "Pizza delivery", timestamp: "2025-03-08T19:30:00.000Z" },
  { is_expense: true, amount: 1800, currency: "INR", merchant: "Indian Oil", category: "fuel", confidence: 0.93, notes: "Petrol refill", timestamp: "2025-03-12T07:30:00.000Z" },
  { is_expense: true, amount: 2500, currency: "INR", merchant: "MSEDCL", category: "electricity", confidence: 0.94, notes: "Summer electricity bill", timestamp: "2025-03-15T10:30:00.000Z" },
  { is_expense: true, amount: 899, currency: "INR", merchant: "Amazon", category: "shopping", confidence: 0.90, notes: "Phone charger", timestamp: "2025-03-20T14:00:00.000Z" },
];

console.log("Seeding sample expenses...");
for (const s of samples) {
  store.addExpense(s);
  console.log(`  + ₹${s.amount} ${s.category} (${s.merchant})`);
}
console.log(`Done. ${samples.length} expenses added.`);
