const Anthropic = require("@anthropic-ai/sdk");

const SYSTEM_PROMPT = `You are a personal finance assistant.

Your task is to process screenshots of payment confirmations, bills, or expenses.

The user will provide:
1. Extracted text from a screenshot
2. A category tag chosen by the user (e.g., food, electricity, rent)
3. Timestamp of the screenshot

Your job:
- Extract the monetary amount (if present)
- Detect the merchant or service name (if possible)
- Respect the user-provided category without changing it
- Determine whether this is a valid expense or not

Rules:
- NEVER invent amounts
- If amount is missing, mark it as "unknown"
- Do NOT change the category
- Be conservative and accurate
- All amounts should be in INR (Indian Rupees)

Respond ONLY in valid JSON with no markdown formatting.

If it is a valid expense:
{
  "is_expense": true,
  "amount": <number or "unknown">,
  "currency": "INR",
  "merchant": "<detected merchant or unknown>",
  "category": "<user provided category>",
  "confidence": <0.0 to 1.0>,
  "notes": "<brief one line description>"
}

If it is NOT a valid expense:
{
  "is_expense": false,
  "reason": "<why this is not an expense>"
}`;

function buildUserPrompt(ocrText, category, timestamp) {
  return `Extracted text:
"""
${ocrText}
"""

User category tag:
${category}

Screenshot timestamp:
${timestamp}`;
}

async function processExpense(ocrText, category, timestamp) {
  const client = new Anthropic();

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      { role: "user", content: buildUserPrompt(ocrText, category, timestamp) },
    ],
  });

  const text = response.content[0].text.trim();

  try {
    const result = JSON.parse(text);
    result.timestamp = timestamp;
    result.raw_ocr = ocrText;
    return result;
  } catch {
    return {
      is_expense: false,
      reason: "Could not parse response",
      raw_response: text,
    };
  }
}

module.exports = { processExpense };
