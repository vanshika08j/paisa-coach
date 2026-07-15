import { useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell,  ResponsiveContainer } from 'recharts';
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  Download,
  Sparkles
} from "lucide-react";
import {  useEffect } from 'react';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
const COLORS = ['#378ADD', '#1D9E75', '#EF9F27', '#D85A30', '#7F77DD', '#D4537E', '#639922'];
function LoadingScreen() {
  const messages = [
    "🔍 Reading bank statement...",
    "📊 Categorizing transactions...",
    "🤖 Generating insights...",
    "💰 Calculating savings opportunities..."
  ];

  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setStep(prev => (prev + 1) % messages.length);
    }, 2000);

    return () => clearInterval(t);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background:
          "linear-gradient(135deg,#0F172A 0%,#111827 50%,#1E293B 100%)",
        color: "white"
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          border: "6px solid rgba(255,255,255,.2)",
          borderTop: "6px solid white",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }}
      />

      <h2 style={{ marginTop: 30 }}>
        {messages[step]}
      </h2>

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}
function UploadScreen({ onAnalyze }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('statement', file);
      const res = await axios.post('/analyze', fd);
      onAnalyze(res.data.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Something went wrong. Try again.');
    }
    setLoading(false);
  }
if (loading) {
  return <LoadingScreen />;
}

  return (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
background:
"linear-gradient(135deg,#0F172A 0%,#111827 50%,#1E293B 100%)",      padding: 24,
      position: 'relative',
      overflow: 'hidden'
    }}
  >
    {/* Glow */}
    <div
      style={{
        position: 'absolute',
        width: 700,
        height: 700,
        background: '#7C3AED',
        filter: 'blur(220px)',
        opacity: 0.15,
        top: -250,
        left: '50%',
        transform: 'translateX(-50%)'
      }}
    />

    <div
      style={{
        width: '100%',
        maxWidth: 580,
        background: 'rgba(22,27,34,.85)',
        border: '1px solid #30363D',
        backdropFilter: 'blur(20px)',
        borderRadius: 24,
        padding: 40,
        position: 'relative',
        zIndex: 2
      }}
    >
      <div
        style={{
          textAlign: 'center',
          marginBottom: 40
        }}
      >
        <div
          style={{
            fontSize: 48,
            marginBottom: 12
          }}
        >
          💰
        </div>

        <h1
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: '#F0F6FC',
            margin: 0
          }}
        >
          Paisa Coach AI
        </h1>

        <p
          style={{
            color: '#8B949E',
            marginTop: 14,
            fontSize: 16,
            lineHeight: 1.7
          }}
        >
          Upload your bank statement and get
          AI-powered financial intelligence,
          spending insights and savings recommendations.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          setFile(e.dataTransfer.files[0]);
        }}
        onClick={() =>
          document.getElementById('fileInput').click()
        }
        style={{
          border: `2px dashed ${
            dragging ? '#58A6FF' : '#30363D'
          }`,
          borderRadius: 18,
          padding: '50px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging
            ? 'rgba(88,166,255,.08)'
            : 'rgba(13,17,23,.6)',
          transition: 'all .25s ease',
          marginBottom: 20
        }}
      >
        <input
          id="fileInput"
          type="file"
          accept=".csv,.pdf"
          style={{ display: 'none' }}
          onChange={(e) =>
            setFile(e.target.files[0])
          }
        />

        {file ? (
          <>
            <div style={{ fontSize: 42 }}>📄</div>

            <p
              style={{
                color: '#F0F6FC',
                fontWeight: 600,
                marginTop: 12
              }}
            >
              {file.name}
            </p>

            <p
              style={{
                color: '#8B949E',
                fontSize: 13
              }}
            >
              Click to choose another file
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: 42 }}>📂</div>

            <p
              style={{
                color: '#F0F6FC',
                fontWeight: 600,
                marginTop: 12
              }}
            >
              Drop your bank statement here
            </p>

            <p
              style={{
                color: '#8B949E',
                fontSize: 13
              }}
            >
              PDF or CSV • SBI • HDFC • ICICI • Axis
            </p>
          </>
        )}
      </div>

      {error && (
        <div
          style={{
            background: 'rgba(248,81,73,.12)',
            border: '1px solid rgba(248,81,73,.3)',
            color: '#FFA198',
            padding: '12px 16px',
            borderRadius: 12,
            marginBottom: 16
          }}
        >
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!file || loading}
        style={{
          width: '100%',
          padding: '16px',
          background:
            'linear-gradient(135deg,#2563EB,#7C3AED)',
          color: '#fff',
          border: 'none',
          borderRadius: 14,
          fontSize: 16,
          fontWeight: 700,
          cursor:
            file && !loading
              ? 'pointer'
              : 'not-allowed',
          opacity:
            file && !loading ? 1 : 0.5
        }}
      >
        {loading
          ? '⚡ Analyzing Statement...'
          : 'Analyze My Finances →'}
      </button>

      <p
        style={{
          textAlign: 'center',
          color: '#8B949E',
          fontSize: 12,
          marginTop: 18
        }}
      >
        Secure • Private • Not stored anywhere
      </p>
    </div>
  </div>
);
}

function Dashboard({ data, onReset }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [asking, setAsking] = useState(false);
function downloadReport() {
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.text("Paisa Coach Financial Report", 20, 20);

  doc.setFontSize(12);

  doc.text(
    `Total Spent: ₹${summary?.totalSpent || 0}`,
    20,
    40
  );

  doc.text(
    `Total Income: ₹${summary?.totalIncome || 0}`,
    20,
    50
  );

  doc.text(
    `Top Category: ${summary?.topCategory || "-"}`,
    20,
    60
  );

  doc.text(
    `Savings Rate: ${summary?.savingsRate || "0%"}`,
    20,
    70
  );

  autoTable(doc, {
    startY: 90,
    head: [["Key Insights"]],
    body: insights.map((item) => [item])
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10,
    head: [["Savings Tips"]],
    body: savingsTips.map((item) => [item])
  });

  doc.save("PaisaCoachReport.pdf");
}
  async function askAI() {
    if (!question.trim()) return;
    setAsking(true);
    try {
      const res = await axios.post('/ask', { question, context: data });
      setAnswer(res.data.answer);
    } catch (e) {
      setAnswer('Sorry, could not get an answer. Try again.');
    }
    setAsking(false);
  }

const {
  summary,
  categories,
  insights,
  anomalies,
  savingsTips,
  aiMessage,
  transactions = [],
  monthlyTrends = [],
  alerts = [],
  financialHealth = {}
} = data;  return ( 
    <div style={{ minHeight: '100vh', background:
'linear-gradient(135deg, #0F172A 0%, #111827 50%, #1E293B 100%)', padding: '24px 16px' }}>
<div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
<div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    flexWrap: "wrap",
    gap: 12
  }}
>
  <div>
    <h1
      style={{
        fontSize: 28,
        fontWeight: 800,
        color: "#fff",
        margin: 0
      }}
    >
      💰 Paisa Coach AI
    </h1>

    <p
      style={{
        color: "#94A3B8",
        fontSize: 14,
        marginTop: 6
      }}
    >
      AI-powered financial intelligence
    </p>
  </div>

  <div
    style={{
      display: "flex",
      gap: 10
    }}
  >
    <button
      onClick={downloadReport}
      style={{
        padding: "10px 16px",
        borderRadius: 12,
        border: "none",
        background:
          "linear-gradient(135deg,#2563EB,#7C3AED)",
        color: "white",
        cursor: "pointer",
        fontWeight: 600
      }}
    >
      📥 Download Report
    </button>

    <button
      onClick={onReset}
      style={{
        padding: "10px 16px",
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,.15)",
        background: "rgba(255,255,255,.08)",
        color: "white",
        cursor: "pointer",
        backdropFilter: "blur(20px)"
      }}
    >
      New Statement
    </button>
  </div>
</div>

        {/* AI Message card */}
        <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
          <p style={{ fontSize: 13, color: '#1E40AF', fontWeight: 600, margin: '0 0 4px' }}>🤖 Paisa Coach says</p>
          <p style={{ fontSize: 15, color: '#1E3A8A', margin: 0, lineHeight: 1.6 }}>{aiMessage}</p>
        </div>
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  style={{
    background:
      "linear-gradient(135deg,#2563EB,#7C3AED)",
    padding: "28px",
    borderRadius: "24px",
    color: "white",
    marginBottom: "24px"
  }}
>
  <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
    <Sparkles size={28}/>
    <h2>Your Financial Health Report</h2>
  </div>

  <p style={{opacity:.9}}>
    AI-powered spending analysis and savings recommendations.
  </p>
</motion.div>
        {/* Summary stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 20 }}>
{[
  {
    label: 'Total Spent',
    value: `₹${summary?.totalSpent?.toLocaleString('en-IN') || 0}`,
    color: '#DC2626'
  },
  {
    label: 'Total Income',
    value: `₹${summary?.totalIncome?.toLocaleString('en-IN') || 0}`,
    color: '#059669'
  },
  {
    label: 'Top Category',
    value: summary?.topCategory || '—',
    color: '#7C3AED'
  },
  {
    label: 'Savings Rate',
    value: summary?.savingsRate || '0%',
    color: '#1A56DB'
  },
].map((s) => (
  <div
    key={s.label}
    style={{
      background: '#fff',
      borderRadius: 10,
      padding: '14px 16px',
      border: '1px solid #E5E7EB'
    }}
  >
    <p
      style={{
        fontSize: 11,
        color: '#6B7280',
        margin: '0 0 4px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}
    >
      {s.label}
    </p>

    <p
      style={{
        fontSize: 18,
        fontWeight: 700,
        color: s.color,
        margin: 0
      }}
    >
      {s.value}
    </p>
  </div>
))}
        </div>

        {/* Spending chart + categories */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #E5E7EB' }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', margin: '0 0 12px' }}>Spending Breakdown</p>
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={monthlyTrends}>
    <CartesianGrid strokeDasharray="3 3" />

    <XAxis
      dataKey="month"
      stroke="#CBD5E1"
    />

    <YAxis
      stroke="#CBD5E1"
    />

    <Tooltip />

    <Line
      type="monotone"
      dataKey="amount"
      stroke="#60A5FA"
      strokeWidth={3}
    />
  </LineChart>
</ResponsiveContainer>
          </div>

          <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #E5E7EB' }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', margin: '0 0 12px' }}>Categories</p>
            {categories.slice(0, 5).map((c, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 16 }}>{c.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#374151' }}>{c.name}</span>
                    <span style={{ color: '#111827', fontWeight: 600 }}>₹{c.amount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ background: '#F3F4F6', borderRadius: 4, height: 4, marginTop: 3 }}>
                    <div style={{ background: COLORS[i % COLORS.length], width: `${c.percentage}%`, height: 4, borderRadius: 4 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #E5E7EB', marginBottom: 16 }}>
          <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', margin: '0 0 12px' }}>💡 Key Insights</p>
          {insights.map((ins, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <span style={{ color: '#1A56DB', fontWeight: 700, fontSize: 13, minWidth: 20 }}>{i + 1}.</span>
              <p style={{ fontSize: 13, color: '#374151', margin: 0, lineHeight: 1.6 }}>{ins}</p>
            </div>
          ))}
        </div>
<div
  style={{
    background: "linear-gradient(135deg,#10B981,#059669)",
    borderRadius: 20,
    padding: 24,
    color: "white",
    marginBottom: 20
  }}
>
  <div style={{ fontSize: 13, opacity: .9 }}>
    Financial Health Score
  </div>

  <div
    style={{
      fontSize: 42,
      fontWeight: 800
    }}
  >
    {financialHealth?.score || 0}/100
  </div>

  <div>
    {financialHealth?.status || "Unknown"}
  </div>
</div>
        {/* Anomalies */}
        {anomalies?.length > 0 && anomalies[0] && (
          <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: '#92400E', margin: '0 0 12px' }}>⚠️ Unusual Activity</p>
            {anomalies.map((a, i) => <p key={i} style={{ fontSize: 13, color: '#92400E', margin: '0 0 6px', lineHeight: 1.6 }}>{a}</p>)}
          </div>
        )}
{alerts.length > 0 && (
  <div
    style={{
      background: "#FEF3C7",
      border: "1px solid #FCD34D",
      borderRadius: 12,
      padding: 20,
      marginBottom: 16
    }}
  >
    <p
      style={{
        fontWeight: 700,
        marginBottom: 10,
        color: "#92400E"
      }}
    >
      🚨 Smart Alerts
    </p>

    {alerts.map((alert, i) => (
      <p
        key={i}
        style={{
          color: "#92400E",
          marginBottom: 8
        }}
      >
        • {alert}
      </p>
    ))}
  </div>
)}
        {/* Savings tips */}
        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: 20, marginBottom: 16 }}>
          <p style={{ fontWeight: 600, fontSize: 14, color: '#14532D', margin: '0 0 12px' }}>🎯 Savings Tips</p>
          {savingsTips.map((tip, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <span style={{ color: '#16A34A', fontSize: 13 }}>✓</span>
              <p style={{ fontSize: 13, color: '#166534', margin: 0, lineHeight: 1.6 }}>{tip}</p>
            </div>
          ))}
        </div>
        {/* Transaction History */}
<div
  style={{
    background: 'rgba(255,255,255,.08)',
    backdropFilter: 'blur(20px)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    border: '1px solid rgba(255,255,255,.1)',
    overflowX: 'auto'
  }}
>
  <h3
    style={{
      color: 'white',
      marginBottom: 20
    }}
  >
    📋 Transaction History
  </h3>

  <table
    style={{
      width: '100%',
      borderCollapse: 'collapse',
      color: 'white'
    }}
  >
    <thead>
      <tr>
        <th style={{ padding: 12, textAlign: 'left' }}>Date</th>
        <th style={{ padding: 12, textAlign: 'left' }}>Description</th>
        <th style={{ padding: 12, textAlign: 'left' }}>Amount</th>
        <th style={{ padding: 12, textAlign: 'left' }}>Category</th>
      </tr>
    </thead>

    <tbody>
      {transactions.length > 0 ? (
        transactions.map((t, i) => (
          <tr
            key={i}
            style={{
              borderTop: '1px solid rgba(255,255,255,.08)'
            }}
          >
            <td style={{ padding: 12 }}>{t.date}</td>
            <td style={{ padding: 12 }}>{t.description}</td>
            <td style={{ padding: 12 }}>
              ₹{t.amount?.toLocaleString('en-IN')}
            </td>
            <td style={{ padding: 12 }}>
              {t.category}
            </td>
          </tr>
        ))
      ) : (
        <tr>
          <td
            colSpan="4"
            style={{
              padding: 20,
              textAlign: 'center',
              color: '#94A3B8'
            }}
          >
            No transactions available yet
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>

        {/* Ask AI */}
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #E5E7EB' }}>
          <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', margin: '0 0 12px' }}>💬 Ask your finances anything</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && askAI()}
              placeholder='e.g. "How much did I spend on food?" or "Am I saving enough?"'
              style={{ flex: 1, padding: '10px 14px', border: '1px solid #D1D5DB', borderRadius: 8, fontSize: 13, outline: 'none' }}
            />
            <button
              onClick={askAI}
              disabled={asking || !question.trim()}
              style={{ padding: '10px 18px', background: '#1A56DB', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              {asking ? '...' : 'Ask'}
            </button>
          </div>
{answer && (
  <div
    style={{
      marginTop: 16,
      background:
        'linear-gradient(135deg,#2563EB,#7C3AED)',
      borderRadius: 16,
      padding: 20,
      color: 'white',
      lineHeight: 1.8
    }}
  >
    🤖 {answer}
  </div>
)}          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {[
  'Where am I overspending?',
  'How can I save ₹5000 next month?',
  'What is my biggest expense?',
  'Can I afford an iPhone?',
  'Can I afford a Goa trip?',
  'Can I afford a ₹20,000 EMI?'
].map(q => (
              <button key={q} onClick={() => setQuestion(q)} style={{ fontSize: 11, padding: '4px 10px', border: '1px solid #D1D5DB', borderRadius: 20, background: '#fff', cursor: 'pointer', color: '#374151' }}>{q}</button>
            ))}
          </div>
        </div>

      </div>
      
    </div>
    
  );
}

export default function App() {
  const [data, setData] = useState(null);
  return data ? <Dashboard data={data} onReset={() => setData(null)} /> : <UploadScreen onAnalyze={setData} />;
}
