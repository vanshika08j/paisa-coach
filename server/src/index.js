import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import pdf from 'pdf-parse';
import dotenv from 'dotenv';
import fs from 'fs';
import Groq from 'groq-sdk';
import Tesseract from 'tesseract.js';
dotenv.config();

const app = express();
const upload = multer({ dest: 'uploads/' });

if (!process.env.GROQ_API_KEY) {
  console.error('❌ GROQ_API_KEY not found in .env');
  process.exit(1);
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

console.log(
  '✅ Groq key loaded:',
  process.env.GROQ_API_KEY.slice(0, 12) + '...'
);

app.use(cors());
app.use(express.json());

async function extractTransactions(file) {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    const content = fs.readFileSync(file.path, 'utf8');

    const rows = parse(content, {
      columns: true,
      skip_empty_lines: true,
    });

    return rows.map(row => Object.values(row).join(' | ')).join('\n');
  }

if (file.mimetype === 'application/pdf') {
  const dataBuffer = fs.readFileSync(file.path);

  const data = await pdf(dataBuffer);

  let text = data.text
    .replace(/\r/g, '')
    .replace(/\t/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // If pdf-parse successfully extracted text, use it
  if (text.length > 100) {
    console.log("✅ Text PDF detected");
    return text;
  }

  // Otherwise use OCR
  console.log("⚠ Scanned PDF detected. Running OCR...");

  const {
    data: { text: ocrText }
  } = await Tesseract.recognize(
    file.path,
    "eng"
  );

  console.log("OCR extracted", ocrText.length, "characters");

  return ocrText;
}
  throw new Error('Unsupported file type. Please upload CSV or PDF.');
}

async function analyzeWithAI(transactionText) {
  const prompt = `
You are Paisa Coach, an AI financial advisor for Indian users.

Analyze these bank transactions and return ONLY valid JSON.
Your FIRST task is to identify transaction rows.

Transaction rows usually contain:

- Date
- Description
- Debit/Credit
- Amount

Extract these rows first.

Then generate categories and insights.

If transaction rows are found,
transactions array MUST NOT be empty.
TRANSACTIONS:
${transactionText.slice(0, 8000)}

Return ONLY valid JSON:

{
  "summary": {
    "totalSpent": 0,
    "totalIncome": 0,
    "topCategory": "",
    "savingsRate": ""
  },

  "categories": [
    {
      "name": "",
      "amount": 0,
      "percentage": 0,
      "emoji": ""
    }
  ],

  "transactions": [
    {
      "date": "",
      "description": "",
      "amount": 0,
      "category": ""
    }
  ],

  "insights": [
    ""
  ],

  "anomalies": [
    ""
  ],

  "savingsTips": [
    ""
  ],

"monthlyTrends": [
  {
    "month": "",
    "amount": 0
  }
],

"financialHealth": {
  "score": 0,
  "status": ""
},"alerts": [
  ""
],

"aiMessage": ""
}

IMPORTANT:
Extract up to 25 real transactions from the statement.

For every transaction return:

{
  "date": "01 Jun",
  "description": "Swiggy",
  "amount": 450,
  "category": "Food"
}

Categories must be one of:
Food,
Shopping,
Travel,
Bills,
Entertainment,
Income,
Investment,
Other.

If the statement is a PDF and transaction extraction is difficult,
still try to extract the most likely transaction rows.

Do NOT leave transactions empty unless absolutely no transaction data exists.

Also generate:

financialHealth:
- score from 0-100
- status: Excellent, Good, Fair, Poor

monthlyTrends:
- estimate monthly spending trend

alerts:
- up to 3 important warnings

Examples:
- Food spending unusually high
- Shopping spending increased
- Savings rate below recommended level

Categorize each transaction into:
Food,
Shopping,
Travel,
Bills,
Entertainment,
Income,
Investment,
Other.

For transactions:
- Use positive amounts only.
- Keep dates short.
- Keep descriptions readable.`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const raw = completion.choices[0].message.content.trim();

  const cleaned = raw
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error('Failed to parse JSON:', raw);
return {
  summary: {
    totalSpent: 0,
    totalIncome: 0,
    topCategory: "Unknown",
    savingsRate: "0%"
  },

  categories: [],

transactions: [
  {
    date: "",
    description: "",
    amount: 0,
    category: ""
  }
],
  insights: [
    "Unable to analyze transactions."
  ],

  anomalies: [],

  savingsTips: [],
monthlyTrends: [
  {
    month: "Jan",
    amount: 0
  }
],

financialHealth: {
  score: 0,
  status: "Unknown"
},

alerts: [],  aiMessage: "Analysis failed."
};
  }
}

async function askAI(question, context) {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,

    messages: [
      {
        role: "system",
        content: `
You are Paisa Coach, a friendly Indian financial advisor.

If the user asks:
- Can I afford an iPhone?
- Can I afford a Goa trip?
- Can I afford a ₹20,000 EMI?
- Can I afford a MacBook?

Then analyze:

1. Total Income
2. Total Spending
3. Savings Rate
4. Categories
5. Transaction History

Return:

Recommendation:
Yes / Maybe / No

Reason:
Explain based on spending and savings.

Risk Level:
Low / Medium / High

Keep responses under 120 words.
Use rupee amounts wherever possible.
Sound like a smart CA friend.
`
      },
      {
        role: "user",
        content: `
Financial Data:

${JSON.stringify(context)}

Question:

${question}
`
      }
    ]
  });

  return completion.choices[0].message.content;
}

app.post('/analyze', upload.single('statement'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'No file uploaded',
    });
  }

  try {
const transactionText = await extractTransactions(req.file);

console.log("\n========== PDF TEXT ==========");
console.log(transactionText.slice(0, 3000));
console.log("\n========== END ==========\n");

const insights = await analyzeWithAI(transactionText);





    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      data: insights,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message || 'Analysis failed',
    });
  }
});

app.post('/ask', async (req, res) => {
  const { question, context } = req.body;

  if (!question || !context) {
    return res.status(400).json({
      error: 'Missing question or context',
    });
  }

  try {
    const answer = await askAI(question, context);

    res.json({ answer });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

app.get('/health', (_, res) => {
  res.json({
    status: 'Paisa Coach running on Groq',
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Paisa Coach server on http://localhost:${PORT}`);
});