# Paisa Coach 💰
AI-powered financial coach for Indian users. Upload bank statement → get plain-English insights.

## Setup (5 minutes)

### 1. Get your Claude API key
Go to https://console.anthropic.com → API Keys → Create Key

### 2. Start the backend
```bash
cd server
npm install
# Open .env and replace: ANTHROPIC_API_KEY=your_actual_key_here
npm run dev
# Server runs on http://localhost:3001
```

### 3. Start the frontend
```bash
cd client
npm install
npm start
# App opens on http://localhost:3000
```

### 4. Test it
- Download a sample bank statement CSV from your bank app
- Or create a test CSV with columns: Date, Description, Amount, Type
- Upload it at http://localhost:3000

## Sample test CSV format
```
Date,Description,Amount,Type
2024-01-01,Swiggy Order,450,Debit
2024-01-02,Salary Credit,50000,Credit
2024-01-03,Amazon Shopping,2300,Debit
2024-01-04,Zomato,380,Debit
2024-01-05,Electricity Bill,1200,Debit
2024-01-06,Gym Membership,999,Debit
2024-01-07,Petrol,800,Debit
2024-01-08,Movie Tickets,600,Debit
2024-01-09,Grocery Store,2100,Debit
2024-01-10,Netflix,649,Debit
```

## Stack
- Frontend: React, Recharts, Axios
- Backend: Node.js, Express, Multer
- AI: Claude claude-sonnet-4-20250514 (Anthropic)
- Parsing: csv-parse, pdf-parse

## Day 2 additions (tomorrow)
- Natural language → SQL queries
- Anomaly detection alerts
- Monthly comparison charts

## Day 3 additions
- React Native mobile app
- Push notifications
- AWS deployment
