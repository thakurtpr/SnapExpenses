# SnapExpenses

Mobile-first expense tracker that processes payment screenshots using OCR text and Claude AI. Built for Indian users, all amounts in INR.

## What it does

- Paste OCR text from any payment screenshot (UPI, bills, receipts)
- AI extracts amount, merchant name, and validates the expense
- Track spending with category tags
- View interactive charts - pie, monthly bars, category trends

## Quick Start

```bash
npm install
npm start
```

Open `http://localhost:3000` on your phone (same wifi) or browser.

To load sample data first:
```bash
npm run demo
```

## AI Processing

Set your Anthropic API key:
```bash
export ANTHROPIC_API_KEY=your_key
```

The "Scan" tab sends OCR text to Claude which returns structured data:

```json
{
  "is_expense": true,
  "amount": 2340,
  "currency": "INR",
  "merchant": "MSEDCL",
  "category": "electricity",
  "confidence": 0.93,
  "notes": "Monthly electricity bill"
}
```

## Features

- **Add** - manually log expenses with category tags
- **Scan** - paste screenshot OCR text, AI extracts the data
- **Charts** - pie chart (category split), bar chart (monthly totals), line chart (trends)
- **PWA** - installable on phone, works offline for viewing

## Project Structure

```
src/
  server.js     - Express API server
  processor.js  - Claude AI integration
  store.js      - JSON file storage
  seed.js       - Sample data loader
public/
  index.html    - Mobile UI
  style.css     - Dark theme styles
  app.js        - Frontend logic + chart rendering
  sw.js         - Service worker for offline
  manifest.json - PWA manifest
```
