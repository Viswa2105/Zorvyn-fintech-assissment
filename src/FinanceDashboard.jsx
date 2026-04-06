import {
  useState,
  useMemo,
  createContext,
  useContext,
  useEffect,
  useRef,
} from "react";
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Search,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  DollarSign,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Edit2,
  Trash2,
  X,
  Sun,
  Moon,
  Download,
  Filter,
  Eye,
  Shield,
  BarChart2,
  Wallet,
  PiggyBank,
  Activity,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Zap,
  Target,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";

// ─── Mock Data ───
const CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Salary",
  "Freelance",
  "Investments",
  "Other Income",
];
const EXPENSE_CATEGORIES = CATEGORIES.slice(0, 8);
const INCOME_CATEGORIES = CATEGORIES.slice(8);

const CAT_EMOJI = {
  "Food & Dining": "🍽",
  Transportation: "🚗",
  Shopping: "🛍",
  Entertainment: "🎬",
  "Bills & Utilities": "⚡",
  Healthcare: "💊",
  Education: "📚",
  Travel: "✈️",
  Salary: "💰",
  Freelance: "💻",
  Investments: "📈",
  "Other Income": "🎁",
};

function generateTransactions() {
  const txns = [];
  const names = {
    "Food & Dining": ["Starbucks", "Uber Eats", "Whole Foods", "Chipotle", "Local Bistro"],
    Transportation: ["Uber Ride", "Shell Gas", "Metro Card", "Parking Fee", "Lyft"],
    Shopping: ["Amazon", "Target", "Nike Store", "IKEA", "Best Buy"],
    Entertainment: ["Netflix", "Spotify", "Movie Tickets", "Concert Tix", "Steam Games"],
    "Bills & Utilities": ["Electric Bill", "Internet", "Water Bill", "Phone Bill", "Insurance"],
    Healthcare: ["CVS Pharmacy", "Dr. Johnson", "Gym Monthly", "Dentist Visit", "Lab Tests"],
    Education: ["Udemy Course", "O'Reilly Books", "Workshop Fee", "Skillshare", "Coursera"],
    Travel: ["Delta Flight", "Marriott Hotel", "Airbnb Stay", "Travel Ins.", "Hertz Rental"],
    Salary: ["Monthly Salary", "Bonus Payment", "Overtime Pay"],
    Freelance: ["Client Project", "Consulting Fee", "Design Work", "Writing Gig"],
    Investments: ["Stock Dividend", "Interest Income", "Rental Income"],
    "Other Income": ["Gift Received", "Tax Refund", "Cashback", "Side Hustle"],
  };
  for (let m = 0; m < 6; m++) {
    const month = 10 + m > 12 ? 10 + m - 12 : 10 + m;
    const year = 10 + m > 12 ? 2026 : 2025;
    const ms = String(month).padStart(2, "0");
    txns.push({
      id: `inc-${m}-1`,
      date: `${year}-${ms}-01`,
      description: "Monthly Salary",
      amount: 5200 + Math.floor(Math.random() * 800),
      category: "Salary",
      type: "income",
    });
    if (Math.random() > 0.4)
      txns.push({
        id: `inc-${m}-2`,
        date: `${year}-${ms}-${String(10 + Math.floor(Math.random() * 15)).padStart(2, "0")}`,
        description: names["Freelance"][Math.floor(Math.random() * 4)],
        amount: 500 + Math.floor(Math.random() * 1500),
        category: "Freelance",
        type: "income",
      });
    if (Math.random() > 0.7)
      txns.push({
        id: `inc-${m}-3`,
        date: `${year}-${ms}-${String(5 + Math.floor(Math.random() * 20)).padStart(2, "0")}`,
        description: names["Investments"][Math.floor(Math.random() * 3)],
        amount: 100 + Math.floor(Math.random() * 400),
        category: "Investments",
        type: "income",
      });
    const expCount = 8 + Math.floor(Math.random() * 7);
    for (let e = 0; e < expCount; e++) {
      const cat = EXPENSE_CATEGORIES[Math.floor(Math.random() * EXPENSE_CATEGORIES.length)];
      const desc = names[cat][Math.floor(Math.random() * names[cat].length)];
      const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, "0");
      const amounts = {
        "Food & Dining": [8, 80],
        Transportation: [5, 60],
        Shopping: [15, 300],
        Entertainment: [10, 100],
        "Bills & Utilities": [30, 200],
        Healthcare: [20, 250],
        Education: [15, 200],
        Travel: [50, 500],
      };
      const [min, max] = amounts[cat];
      txns.push({
        id: `exp-${m}-${e}`,
        date: `${year}-${ms}-${day}`,
        description: desc,
        amount: min + Math.floor(Math.random() * (max - min)),
        category: cat,
        type: "expense",
      });
    }
  }
  return txns.sort((a, b) => b.date.localeCompare(a.date));
}

// ─── Context ───
const AppContext = createContext();
function AppProvider({ children }) {
  const [transactions, setTransactions] = useState(generateTransactions);
  const [role, setRole] = useState("admin");
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    type: "all",
    dateFrom: "",
    dateTo: "",
  });
  const [sortConfig, setSortConfig] = useState({ key: "date", direction: "desc" });
  const [editingTxn, setEditingTxn] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  const addTransaction = (txn) => {
    setTransactions((p) => [{ ...txn, id: `txn-${Date.now()}` }, ...p]);
    showToast("Transaction added");
  };
  const updateTransaction = (txn) => {
    setTransactions((p) => p.map((t) => (t.id === txn.id ? txn : t)));
    showToast("Transaction updated");
  };
  const deleteTransaction = (id) => {
    setTransactions((p) => p.filter((t) => t.id !== id));
    showToast("Transaction deleted");
  };
  const filteredTransactions = useMemo(() => {
    let r = [...transactions];
    if (filters.search) {
      const s = filters.search.toLowerCase();
      r = r.filter(
        (t) => t.description.toLowerCase().includes(s) || t.category.toLowerCase().includes(s),
      );
    }
    if (filters.category !== "all") r = r.filter((t) => t.category === filters.category);
    if (filters.type !== "all") r = r.filter((t) => t.type === filters.type);
    if (filters.dateFrom) r = r.filter((t) => t.date >= filters.dateFrom);
    if (filters.dateTo) r = r.filter((t) => t.date <= filters.dateTo);
    r.sort((a, b) => {
      let c = 0;
      if (sortConfig.key === "date") c = a.date.localeCompare(b.date);
      else if (sortConfig.key === "amount") c = a.amount - b.amount;
      else if (sortConfig.key === "category") c = a.category.localeCompare(b.category);
      return sortConfig.direction === "desc" ? -c : c;
    });
    return r;
  }, [transactions, filters, sortConfig]);
  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);
  return (
    <AppContext.Provider
      value={{
        transactions,
        filteredTransactions,
        role,
        setRole,
        darkMode,
        setDarkMode,
        activeTab,
        setActiveTab,
        filters,
        setFilters,
        sortConfig,
        setSortConfig,
        summary,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        editingTxn,
        setEditingTxn,
        showAddModal,
        setShowAddModal,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
const useApp = () => useContext(AppContext);

// ─── Helpers ───
const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
const fmtFull = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
const COLORS = ["#a78bfa", "#34d399", "#fbbf24", "#f87171", "#60a5fa", "#f472b6", "#2dd4bf", "#fb923c"];

// ─── Animated Number ───
function AnimNum({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const start = ref.current || 0;
    const diff = value - start;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + diff * eased);
      if (progress < 1) requestAnimationFrame(tick);
      else {
        setDisplay(value);
        ref.current = value;
      }
    };
    requestAnimationFrame(tick);
  }, [value, duration]);
  return <>{fmt(Math.round(display))}</>;
}

// ─── Sparkline ───
function Sparkline({ data, color, height = 40, width = 120 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map(
      (v, i) =>
        `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height * 0.8 - height * 0.1}`,
    )
    .join(" ");
  const uid = `sp-${color.replace("#", "")}-${Math.random().toString(36).slice(2, 6)}`;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points={`${width},${height} 0,${height} ${points}`} fill={`url(#${uid})`} />
    </svg>
  );
}

// ─── Glass Card ───
function GlassCard({ children, style = {}, hover = true, delay = 0, ...props }) {
  const { darkMode } = useApp();
  const base = {
    background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.7)",
    backdropFilter: "blur(20px) saturate(180%)",
    WebkitBackdropFilter: "blur(20px) saturate(180%)",
    border: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
    borderRadius: 20,
    transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
    animation: `revealUp 0.7s cubic-bezier(0.16,1,0.3,1) ${delay}s both`,
    ...style,
  };
  return (
    <div
      style={base}
      onMouseEnter={
        hover
          ? (e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = darkMode
                ? "0 20px 60px rgba(167,139,250,0.08)"
                : "0 20px 60px rgba(0,0,0,0.08)";
              e.currentTarget.style.borderColor = darkMode
                ? "rgba(167,139,250,0.2)"
                : "rgba(99,102,241,0.2)";
            }
          : undefined
      }
      onMouseLeave={
        hover
          ? (e) => {
              e.currentTarget.style.transform = "";
              e.currentTarget.style.boxShadow = "";
              e.currentTarget.style.borderColor = darkMode
                ? "rgba(255,255,255,0.06)"
                : "rgba(0,0,0,0.06)";
            }
          : undefined
      }
      {...props}
    >
      {children}
    </div>
  );
}

// ─── Components ───

function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div
      style={{
        position: "fixed",
        bottom: 32,
        right: 32,
        zIndex: 9999,
        background: toast.type === "success" ? "rgba(52,211,153,0.95)" : "rgba(248,113,113,0.95)",
        color: "#fff",
        padding: "14px 24px",
        borderRadius: 16,
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
        backdropFilter: "blur(12px)",
        animation: "slideUp 0.4s cubic-bezier(0.16,1,0.3,1)",
        letterSpacing: "-0.2px",
      }}
    >
      <CheckCircle size={18} />
      {toast.msg}
    </div>
  );
}

function SummaryCards() {
  const { summary, transactions, darkMode } = useApp();
  const monthlyData = useMemo(() => {
    const map = {};
    MONTHS.forEach((m) => {
      map[m] = { i: 0, e: 0, b: 0 };
    });
    transactions.forEach((t) => {
      const m = new Date(t.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" });
      if (map[m]) {
        if (t.type === "income") map[m].i += t.amount;
        else map[m].e += t.amount;
      }
    });
    let bal = 0;
    return MONTHS.map((m) => {
      bal += map[m].i - map[m].e;
      map[m].b = bal;
      return map[m];
    });
  }, [transactions]);

  const cards = [
    {
      label: "Total Balance",
      value: summary.balance,
      icon: <Wallet size={22} />,
      color: "#a78bfa",
      sparkData: monthlyData.map((d) => d.b),
      change: "+12.5%",
      up: true,
    },
    {
      label: "Total Income",
      value: summary.income,
      icon: <TrendingUp size={22} />,
      color: "#34d399",
      sparkData: monthlyData.map((d) => d.i),
      change: "+8.2%",
      up: true,
    },
    {
      label: "Total Expenses",
      value: summary.expenses,
      icon: <CreditCard size={22} />,
      color: "#f87171",
      sparkData: monthlyData.map((d) => d.e),
      change: "-3.1%",
      up: false,
    },
    {
      label: "Savings Rate",
      value: summary.income > 0 ? ((summary.balance / summary.income) * 100).toFixed(1) + "%" : "0%",
      icon: <PiggyBank size={22} />,
      color: "#fbbf24",
      sparkData: monthlyData.map(() => 20 + Math.random() * 15),
      noFmt: true,
      change: "+2.4%",
      up: true,
    },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
      {cards.map((c, i) => (
        <GlassCard key={i} delay={i * 0.08} style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "24px 24px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    fontWeight: 600,
                    color: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.45)",
                    textTransform: "uppercase",
                    letterSpacing: "1.5px",
                  }}
                >
                  {c.label}
                </p>
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: 32,
                    fontWeight: 800,
                    letterSpacing: "-1.5px",
                    color: darkMode ? "#fff" : "#0f0f1a",
                    lineHeight: 1,
                  }}
                >
                  {c.noFmt ? c.value : <AnimNum value={c.value} />}
                </p>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: `linear-gradient(135deg, ${c.color}22, ${c.color}11)`,
                  border: `1px solid ${c.color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: c.color,
                }}
              >
                {c.icon}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    padding: "4px 10px",
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 700,
                    background: c.up ? `${c.color}15` : "rgba(248,113,113,0.1)",
                    color: c.up ? c.color : "#f87171",
                  }}
                >
                  {c.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {c.change}
                </span>
                <span style={{ fontSize: 11, color: darkMode ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.35)" }}>
                  vs last month
                </span>
              </div>
              <Sparkline data={c.sparkData} color={c.color} height={32} width={80} />
            </div>
          </div>
          <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${c.color}60, transparent)` }} />
        </GlassCard>
      ))}
    </div>
  );
}

function BalanceTrend() {
  const { transactions, darkMode } = useApp();
  const data = useMemo(() => {
    const map = {};
    MONTHS.forEach((m) => {
      map[m] = { month: m, income: 0, expenses: 0 };
    });
    transactions.forEach((t) => {
      const m = new Date(t.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" });
      if (map[m]) {
        if (t.type === "income") map[m].income += t.amount;
        else map[m].expenses += t.amount;
      }
    });
    let bal = 0;
    return MONTHS.map((m) => {
      bal += map[m].income - map[m].expenses;
      return { ...map[m], balance: bal };
    });
  }, [transactions]);

  return (
    <GlassCard delay={0.3} style={{ padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
            Balance Trend
          </h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)" }}>
            6-month overview
          </p>
        </div>
        <div style={{ padding: "6px 14px", borderRadius: 10, background: "rgba(167,139,250,0.1)", fontSize: 12, fontWeight: 600, color: "#a78bfa", display: "flex", alignItems: "center", gap: 4 }}>
          <Zap size={12} />
          Live
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{
              background: darkMode ? "rgba(15,15,26,0.95)" : "rgba(255,255,255,0.95)",
              border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`,
              borderRadius: 14,
              boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
              fontSize: 13,
              backdropFilter: "blur(20px)",
              padding: "12px 16px",
            }}
            formatter={(v) => fmtFull(v)}
            cursor={{ stroke: darkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}
          />
          <Area type="monotone" dataKey="balance" stroke="#a78bfa" strokeWidth={3} fill="url(#balGrad)" dot={{ r: 4, fill: "#a78bfa", stroke: darkMode ? "#0f0f1a" : "#fff", strokeWidth: 2 }} activeDot={{ r: 6, fill: "#a78bfa", stroke: "#fff", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </GlassCard>
  );
}

function IncomeExpenseChart() {
  const { transactions, darkMode } = useApp();
  const data = useMemo(() => {
    const map = {};
    MONTHS.forEach((m) => {
      map[m] = { month: m, Income: 0, Expenses: 0 };
    });
    transactions.forEach((t) => {
      const m = new Date(t.date + "T00:00:00").toLocaleDateString("en-US", { month: "short" });
      if (map[m]) {
        if (t.type === "income") map[m].Income += t.amount;
        else map[m].Expenses += t.amount;
      }
    });
    return MONTHS.map((m) => map[m]);
  }, [transactions]);

  return (
    <GlassCard delay={0.4} style={{ padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
            Income vs Expenses
          </h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)" }}>
            Monthly comparison
          </p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} barGap={6} barSize={20}>
          <CartesianGrid stroke={darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
          <Tooltip contentStyle={{ background: darkMode ? "rgba(15,15,26,0.95)" : "rgba(255,255,255,0.95)", border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}`, borderRadius: 14, boxShadow: "0 12px 40px rgba(0,0,0,0.3)", fontSize: 13, backdropFilter: "blur(20px)", padding: "12px 16px" }} formatter={(v) => fmtFull(v)} />
          <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
          <Bar dataKey="Income" fill="#34d399" radius={[8, 8, 0, 0]} />
          <Bar dataKey="Expenses" fill="#f87171" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  );
}

function SpendingBreakdown() {
  const { transactions, darkMode } = useApp();
  const data = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);
  const total = data.reduce((s, d) => s + d.value, 0);
  const [activeIdx, setActiveIdx] = useState(null);

  return (
    <GlassCard delay={0.5} style={{ padding: 28 }}>
      <h3 style={{ margin: "0 0 24px", fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
        Spending Breakdown
      </h3>
      <div style={{ display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap" }}>
        <div style={{ width: 200, height: 200, flexShrink: 0, position: "relative" }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                strokeWidth={0}
                onMouseEnter={(_, i) => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
              >
                {data.map((_, i) => (
                  <Cell
                    key={i}
                    fill={COLORS[i % COLORS.length]}
                    opacity={activeIdx === null || activeIdx === i ? 1 : 0.3}
                    style={{ transition: "opacity 0.3s", cursor: "pointer" }}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: darkMode ? "rgba(15,15,26,0.95)" : "rgba(255,255,255,0.95)",
                  border: "none",
                  borderRadius: 14,
                  boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
                  fontSize: 13,
                  backdropFilter: "blur(20px)",
                }}
                formatter={(v) => fmtFull(v)}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 600, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)", textTransform: "uppercase", letterSpacing: "1px" }}>
              Total
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 18, fontWeight: 800, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
              {fmt(total)}
            </p>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          {data.map((d, i) => {
            const pct = ((d.value / total) * 100).toFixed(1);
            return (
              <div
                key={d.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 0",
                  borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
                  opacity: activeIdx === null || activeIdx === i ? 1 : 0.4,
                  transition: "opacity 0.3s",
                  cursor: "pointer",
                }}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
              >
                <span style={{ fontSize: 18 }}>{CAT_EMOJI[d.name] || "📌"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: darkMode ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.8)" }}>
                      {d.name}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: COLORS[i % COLORS.length] }}>{pct}%</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)" }}>
                    <div style={{ height: "100%", borderRadius: 2, width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[i % COLORS.length]}88)`, transition: "width 1s cubic-bezier(0.16,1,0.3,1)" }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
}

function RecentTransactions() {
  const { transactions, darkMode, setActiveTab } = useApp();
  const recent = transactions.slice(0, 6);
  return (
    <GlassCard delay={0.6} style={{ padding: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
          Recent Activity
        </h3>
        <button
          onClick={() => setActiveTab("transactions")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "6px 14px",
            borderRadius: 10,
            border: "none",
            background: "rgba(167,139,250,0.1)",
            color: "#a78bfa",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(167,139,250,0.2)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(167,139,250,0.1)")}
        >
          View all <ChevronRight size={14} />
        </button>
      </div>
      {recent.map((t, i) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 0",
            borderBottom: i < recent.length - 1 ? `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}` : "none",
            animation: `revealUp 0.5s cubic-bezier(0.16,1,0.3,1) ${0.7 + i * 0.05}s both`,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: t.type === "income" ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)",
              border: `1px solid ${t.type === "income" ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            {CAT_EMOJI[t.category] || "📌"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 600,
                color: darkMode ? "#fff" : "#0f0f1a",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {t.description}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)" }}>
              {t.category} · {fmtDate(t.date)}
            </p>
          </div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: t.type === "income" ? "#34d399" : "#f87171", flexShrink: 0, letterSpacing: "-0.3px" }}>
            {t.type === "income" ? "+" : "−"}
            {fmt(t.amount)}
          </p>
        </div>
      ))}
    </GlassCard>
  );
}

function TransactionModal() {
  const {
    editingTxn,
    setEditingTxn,
    showAddModal,
    setShowAddModal,
    addTransaction,
    updateTransaction,
    darkMode,
  } = useApp();
  const isOpen = showAddModal || editingTxn;
  const isEdit = !!editingTxn;
  const [form, setForm] = useState({ date: "", description: "", amount: "", category: "", type: "expense" });
  useEffect(() => {
    if (editingTxn) setForm({ ...editingTxn, amount: String(editingTxn.amount) });
    else if (showAddModal)
      setForm({
        date: new Date().toISOString().split("T")[0],
        description: "",
        amount: "",
        category: "Food & Dining",
        type: "expense",
      });
  }, [editingTxn, showAddModal]);
  if (!isOpen) return null;
  const close = () => {
    setEditingTxn(null);
    setShowAddModal(false);
  };
  const handleSubmit = () => {
    if (!form.date || !form.description || !form.amount || !form.category) return;
    const txn = { ...form, amount: parseFloat(form.amount) };
    if (isEdit) updateTransaction(txn);
    else addTransaction(txn);
    close();
  };
  const cats = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const inputStyle = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: 14,
    border: `1px solid ${darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)"}`,
    background: darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.02)",
    color: darkMode ? "#fff" : "#0f0f1a",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.3s",
    fontFamily: "inherit",
  };
  const labelStyle = {
    fontSize: 11,
    fontWeight: 700,
    color: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
    marginBottom: 8,
    display: "block",
    textTransform: "uppercase",
    letterSpacing: "1.5px",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(12px)",
        animation: "fadeIn 0.3s ease",
      }}
      onClick={close}
    >
      <div
        style={{
          background: darkMode ? "rgba(15,15,26,0.98)" : "rgba(255,255,255,0.98)",
          borderRadius: 24,
          padding: 36,
          width: "92%",
          maxWidth: 500,
          boxShadow: "0 32px 100px rgba(0,0,0,0.5)",
          border: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
          animation: "modalIn 0.4s cubic-bezier(0.16,1,0.3,1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(167,139,250,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a78bfa" }}>
              {isEdit ? <Edit2 size={18} /> : <Plus size={18} />}
            </div>
            <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
              {isEdit ? "Edit" : "New"} Transaction
            </h3>
          </div>
          <button
            onClick={close}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
              border: "none",
              color: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {["expense", "income"].map((t) => (
            <button
              key={t}
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  type: t,
                  category: t === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
                }))
              }
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 14,
                border: `2px solid ${form.type === t ? (t === "income" ? "#34d399" : "#f87171") : "transparent"}`,
                background:
                  form.type === t
                    ? t === "income"
                      ? "rgba(52,211,153,0.08)"
                      : "rgba(248,113,113,0.08)"
                    : darkMode
                      ? "rgba(255,255,255,0.03)"
                      : "rgba(0,0,0,0.02)",
                color:
                  form.type === t
                    ? t === "income"
                      ? "#34d399"
                      : "#f87171"
                    : darkMode
                      ? "rgba(255,255,255,0.4)"
                      : "rgba(0,0,0,0.4)",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                textTransform: "capitalize",
                transition: "all 0.3s",
                fontFamily: "inherit",
              }}
            >
              {t === "income" ? "💰" : "💳"} {t}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gap: 18 }}>
          <div>
            <label style={labelStyle}>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#a78bfa")}
              onBlur={(e) => (e.target.style.borderColor = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)")}
            />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g. Starbucks Coffee"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#a78bfa")}
              onBlur={(e) => (e.target.style.borderColor = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)")}
            />
          </div>
          <div>
            <label style={labelStyle}>Amount ($)</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              placeholder="0.00"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#a78bfa")}
              onBlur={(e) => (e.target.style.borderColor = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)")}
            />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} style={{ ...inputStyle, appearance: "auto" }}>
              {cats.map((c) => (
                <option key={c} value={c}>
                  {CAT_EMOJI[c]} {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleSubmit}
          style={{
            width: "100%",
            marginTop: 28,
            padding: "16px",
            borderRadius: 16,
            border: "none",
            background: "linear-gradient(135deg, #a78bfa, #6366f1)",
            color: "#fff",
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.3s",
            letterSpacing: "-0.3px",
            boxShadow: "0 8px 32px rgba(167,139,250,0.3)",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(167,139,250,0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(167,139,250,0.3)";
          }}
        >
          {isEdit ? "Save Changes" : "Add Transaction"}{" "}
          <ArrowRight size={16} style={{ display: "inline", verticalAlign: "middle", marginLeft: 6 }} />
        </button>
      </div>
    </div>
  );
}

function TransactionsTable() {
  const {
    filteredTransactions,
    filters,
    setFilters,
    sortConfig,
    setSortConfig,
    role,
    setEditingTxn,
    deleteTransaction,
    darkMode,
    setShowAddModal,
  } = useApp();
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const perPage = 10;
  const pageCount = Math.ceil(filteredTransactions.length / perPage);
  const paginated = filteredTransactions.slice(page * perPage, (page + 1) * perPage);
  useEffect(() => setPage(0), [filters]);
  const toggleSort = (key) => {
    setSortConfig((p) => ({
      key,
      direction: p.key === key && p.direction === "desc" ? "asc" : "desc",
    }));
  };
  const SortIcon = ({ k }) =>
    sortConfig.key === k ? (
      sortConfig.direction === "desc" ? (
        <ChevronDown size={14} />
      ) : (
        <ChevronUp size={14} />
      )
    ) : (
      <ChevronDown size={14} style={{ opacity: 0.2 }} />
    );

  const exportCSV = () => {
    const h = "Date,Description,Category,Type,Amount\n";
    const rows = filteredTransactions
      .map((t) => `${t.date},"${t.description}",${t.category},${t.type},${t.amount}`)
      .join("\n");
    const blob = new Blob([h + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "transactions.csv";
    a.click();
  };

  const thStyle = {
    padding: "14px 20px",
    textAlign: "left",
    fontSize: 11,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "1.2px",
    color: darkMode ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.35)",
    cursor: "pointer",
    userSelect: "none",
    borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
    transition: "color 0.2s",
  };
  const tdStyle = {
    padding: "16px 20px",
    fontSize: 14,
    borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
  };
  const btnStyle = {
    padding: "10px 18px",
    borderRadius: 12,
    border: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`,
    background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
    color: darkMode ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)",
    fontSize: 13,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontWeight: 600,
    transition: "all 0.2s",
    fontFamily: "inherit",
  };
  const selStyle = {
    padding: "10px 14px",
    borderRadius: 12,
    border: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`,
    background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.8)",
    color: darkMode ? "#fff" : "#0f0f1a",
    fontSize: 13,
    fontFamily: "inherit",
    outline: "none",
  };

  return (
    <GlassCard delay={0.1} hover={false} style={{ overflow: "hidden", padding: 0 }}>
      <div
        style={{
          padding: "24px 28px",
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
        }}
      >
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: darkMode ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.3)",
            }}
          />
          <input
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Search transactions..."
            style={{
              width: "100%",
              padding: "12px 16px 12px 40px",
              borderRadius: 14,
              border: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}`,
              background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
              color: darkMode ? "#fff" : "#0f0f1a",
              fontSize: 14,
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.3s",
              fontFamily: "inherit",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#a78bfa")}
            onBlur={(e) =>
              (e.target.style.borderColor = darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)")
            }
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          style={{
            ...btnStyle,
            background: showFilters ? "rgba(167,139,250,0.1)" : btnStyle.background,
            color: showFilters ? "#a78bfa" : btnStyle.color,
            borderColor: showFilters ? "rgba(167,139,250,0.2)" : btnStyle.borderColor,
          }}
        >
          <Filter size={15} />
          Filters
        </button>
        <button
          onClick={exportCSV}
          style={btnStyle}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#a78bfa")}
          onMouseLeave={(e) =>
            (e.currentTarget.style.borderColor = darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)")
          }
        >
          <Download size={15} />
          Export
        </button>
        {role === "admin" && (
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              padding: "10px 22px",
              borderRadius: 12,
              border: "none",
              background: "linear-gradient(135deg, #a78bfa, #6366f1)",
              color: "#fff",
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              fontWeight: 700,
              boxShadow: "0 4px 20px rgba(167,139,250,0.3)",
              transition: "all 0.3s",
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 8px 28px rgba(167,139,250,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "";
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(167,139,250,0.3)";
            }}
          >
            <Plus size={15} />
            Add New
          </button>
        )}
      </div>

      {showFilters && (
        <div
          style={{
            padding: "18px 28px",
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
            background: darkMode ? "rgba(255,255,255,0.015)" : "rgba(0,0,0,0.01)",
            animation: "revealUp 0.3s ease",
          }}
        >
          <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))} style={selStyle}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))} style={selStyle}>
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input type="date" value={filters.dateFrom} onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))} style={selStyle} />
          <input type="date" value={filters.dateTo} onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))} style={selStyle} />
          <button
            onClick={() => setFilters({ search: "", category: "all", type: "all", dateFrom: "", dateTo: "" })}
            style={{
              padding: "10px 18px",
              borderRadius: 12,
              border: "none",
              background: "rgba(248,113,113,0.1)",
              color: "#f87171",
              fontSize: 13,
              cursor: "pointer",
              fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Clear All
          </button>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle} onClick={() => toggleSort("date")}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Date <SortIcon k="date" />
                </span>
              </th>
              <th style={thStyle}>Description</th>
              <th style={thStyle} onClick={() => toggleSort("category")}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Category <SortIcon k="category" />
                </span>
              </th>
              <th style={thStyle}>Type</th>
              <th style={{ ...thStyle, textAlign: "right" }} onClick={() => toggleSort("amount")}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Amount <SortIcon k="amount" />
                </span>
              </th>
              {role === "admin" && <th style={{ ...thStyle, textAlign: "right" }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={role === "admin" ? 6 : 5} style={{ padding: 64, textAlign: "center" }}>
                  <AlertCircle
                    size={36}
                    style={{
                      color: darkMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)",
                      marginBottom: 16,
                    }}
                  />
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: darkMode ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.25)" }}>
                    No transactions found
                  </p>
                  <p style={{ margin: "6px 0 0", fontSize: 13, color: darkMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)" }}>
                    Try adjusting your filters
                  </p>
                </td>
              </tr>
            ) : (
              paginated.map((t) => (
                <tr
                  key={t.id}
                  style={{ transition: "background 0.2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = darkMode ? "rgba(167,139,250,0.03)" : "rgba(99,102,241,0.02)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ ...tdStyle, color: darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)", whiteSpace: "nowrap", fontWeight: 500 }}>
                    {fmtDate(t.date)}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: darkMode ? "#fff" : "#0f0f1a" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 16 }}>{CAT_EMOJI[t.category]}</span>
                      {t.description}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", color: darkMode ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)" }}>
                      {t.category}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ padding: "5px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700, background: t.type === "income" ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)", color: t.type === "income" ? "#34d399" : "#f87171", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      {t.type}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right", fontWeight: 700, fontSize: 15, color: t.type === "income" ? "#34d399" : "#f87171", letterSpacing: "-0.3px" }}>
                    {t.type === "income" ? "+" : "−"}
                    {fmt(t.amount)}
                  </td>
                  {role === "admin" && (
                    <td style={{ ...tdStyle, textAlign: "right" }}>
                      <button
                        onClick={() => setEditingTxn(t)}
                        style={{ background: "rgba(167,139,250,0.08)", border: "none", color: "#a78bfa", cursor: "pointer", padding: 8, borderRadius: 8, marginRight: 6, transition: "background 0.2s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(167,139,250,0.15)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(167,139,250,0.08)")}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        style={{ background: "rgba(248,113,113,0.08)", border: "none", color: "#f87171", cursor: "pointer", padding: 8, borderRadius: 8, transition: "background 0.2s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.15)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div
          style={{
            padding: "18px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `1px solid ${darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
          }}
        >
          <span style={{ fontSize: 13, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)", fontWeight: 500 }}>
            {page * perPage + 1}–{Math.min((page + 1) * perPage, filteredTransactions.length)} of {filteredTransactions.length}
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            {Array.from({ length: Math.min(pageCount, 7) }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  border: "none",
                  background: page === i ? "linear-gradient(135deg, #a78bfa, #6366f1)" : darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)",
                  color: page === i ? "#fff" : darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

function InsightsSection() {
  const { transactions, darkMode } = useApp();
  const insights = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === "expense");
    const catTotals = {};
    expenses.forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    });
    const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const highestCat = sorted[0] || ["N/A", 0];
    const totalExp = expenses.reduce((s, t) => s + t.amount, 0);
    const avgMonthly = totalExp / 6;
    const monthlyExp = {};
    expenses.forEach((t) => {
      const m = t.date.slice(0, 7);
      monthlyExp[m] = (monthlyExp[m] || 0) + t.amount;
    });
    const months = Object.keys(monthlyExp).sort();
    let trend = "stable";
    let trendPct = 0;
    if (months.length >= 2) {
      const last = monthlyExp[months[months.length - 1]];
      const prev = monthlyExp[months[months.length - 2]];
      trendPct = prev > 0 ? (((last - prev) / prev) * 100).toFixed(1) : 0;
      trend = last > prev ? "increasing" : last < prev ? "decreasing" : "stable";
    }
    const totalInc = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const savingsRate = totalInc > 0 ? (((totalInc - totalExp) / totalInc) * 100).toFixed(1) : 0;
    const monthlyData = months.map((m) => ({
      month: new Date(m + "-01T00:00:00").toLocaleDateString("en-US", { month: "short" }),
      amount: monthlyExp[m],
    }));
    return {
      highestCat,
      avgMonthly,
      trend,
      trendPct,
      savingsRate,
      topCategories: sorted.slice(0, 5),
      monthlyData,
    };
  }, [transactions]);

  const metricCard = (icon, label, value, subtitle, color, delay) => (
    <GlassCard delay={delay} style={{ padding: 28 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: `linear-gradient(135deg, ${color}20, ${color}08)`, border: `1px solid ${color}18`, display: "flex", alignItems: "center", justifyContent: "center", color }}>
          {icon}
        </div>
      </div>
      <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)", textTransform: "uppercase", letterSpacing: "1.2px" }}>
        {label}
      </p>
      <p style={{ margin: "10px 0 6px", fontSize: 28, fontWeight: 800, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-1px", lineHeight: 1 }}>
        {value}
      </p>
      <p style={{ margin: 0, fontSize: 13, color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)" }}>
        {subtitle}
      </p>
    </GlassCard>
  );

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
        {metricCard(<Target size={22} />, "Highest Spending", insights.highestCat[0], fmt(insights.highestCat[1]) + " total", "#f87171", 0.1)}
        {metricCard(<BarChart2 size={22} />, "Avg Monthly", fmt(insights.avgMonthly), "Over 6 months", "#60a5fa", 0.2)}
        {metricCard(
          <Activity size={22} />,
          "Spending Trend",
          insights.trend === "increasing"
            ? `↑ ${Math.abs(insights.trendPct)}%`
            : insights.trend === "decreasing"
              ? `↓ ${Math.abs(insights.trendPct)}%`
              : "Stable",
          "vs previous month",
          insights.trend === "increasing" ? "#f87171" : insights.trend === "decreasing" ? "#34d399" : "#fbbf24",
          0.3,
        )}
        {metricCard(
          <PiggyBank size={22} />,
          "Savings Rate",
          `${insights.savingsRate}%`,
          parseFloat(insights.savingsRate) > 20 ? "On track" : "Room to improve",
          "#a78bfa",
          0.4,
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>
        <GlassCard delay={0.5} style={{ padding: 28 }}>
          <h3 style={{ margin: "0 0 24px", fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
            Monthly Expenses
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={insights.monthlyData}>
              <defs>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f87171" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#f87171" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: darkMode ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: darkMode ? "rgba(15,15,26,0.95)" : "rgba(255,255,255,0.95)", border: "none", borderRadius: 14, boxShadow: "0 12px 40px rgba(0,0,0,0.3)", fontSize: 13 }} formatter={(v) => fmtFull(v)} />
              <Area type="monotone" dataKey="amount" stroke="#f87171" strokeWidth={2.5} fill="url(#expGrad)" dot={{ r: 4, fill: "#f87171", stroke: darkMode ? "#0f0f1a" : "#fff", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard delay={0.6} style={{ padding: 28 }}>
          <h3 style={{ margin: "0 0 24px", fontSize: 18, fontWeight: 700, color: darkMode ? "#fff" : "#0f0f1a", letterSpacing: "-0.5px" }}>
            Top Categories
          </h3>
          {insights.topCategories.map(([cat, val], i) => {
            const pct = insights.highestCat[1] > 0 ? (val / insights.highestCat[1]) * 100 : 0;
            return (
              <div key={cat} style={{ marginBottom: 20, animation: `revealUp 0.5s cubic-bezier(0.16,1,0.3,1) ${0.7 + i * 0.08}s both` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>{CAT_EMOJI[cat]}</span>
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: darkMode ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.8)" }}>{cat}</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: COLORS[i % COLORS.length], letterSpacing: "-0.3px" }}>{fmt(val)}</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)", overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 4, width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[i % COLORS.length]}66)`, transition: "width 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
                </div>
              </div>
            );
          })}
        </GlassCard>
      </div>
    </div>
  );
}

export default function FinanceDashboard() {
  return (
    <AppProvider>
      <link
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @keyframes revealUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes modalIn { from { opacity:0; transform:scale(0.95) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:0.4; } 50% { opacity:0.8; } }
        @keyframes orbMove { 0% { transform:translate(0,0); } 25% { transform:translate(30px,-40px); } 50% { transform:translate(-20px,-60px); } 75% { transform:translate(-40px,-20px); } 100% { transform:translate(0,0); } }
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:6px;height:6px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(167,139,250,0.25);border-radius:3px;}
        ::-webkit-scrollbar-thumb:hover{background:rgba(167,139,250,0.4);}
        select,input,button{font-family:'Outfit',sans-serif;}
        .recharts-legend-item-text{font-family:'Outfit',sans-serif !important;font-weight:600 !important;font-size:12px !important;}
      `}</style>
      <InnerApp />
    </AppProvider>
  );
}

function InnerApp() {
  const { darkMode, setDarkMode, role, setRole, activeTab, setActiveTab } = useApp();
  const bg = darkMode ? "#08081a" : "#f0f0f5";
  const text = darkMode ? "#fff" : "#0f0f1a";

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "transactions", label: "Transactions", icon: <CreditCard size={18} /> },
    { id: "insights", label: "Insights", icon: <Sparkles size={18} /> },
  ];

  return (
    <div
      style={{
        fontFamily: "'Outfit', sans-serif",
        background: bg,
        color: text,
        minHeight: "100vh",
        transition: "background 0.5s, color 0.5s",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: "-20%",
          right: "-10%",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: darkMode
            ? "radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbMove 30s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "-15%",
          left: "-5%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: darkMode
            ? "radial-gradient(circle, rgba(52,211,153,0.04) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(16,185,129,0.03) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbMove 25s ease-in-out infinite reverse",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "40%",
          left: "50%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: darkMode
            ? "radial-gradient(circle, rgba(251,191,36,0.03) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(251,191,36,0.02) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbMove 35s ease-in-out infinite 5s",
        }}
      />

      <TransactionModal />
      <Toast />

      <header
        style={{
          padding: "14px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          borderBottom: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"}`,
          background: darkMode ? "rgba(8,8,26,0.8)" : "rgba(240,240,245,0.8)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          position: "sticky",
          top: 0,
          zIndex: 100,
          animation: "revealUp 0.6s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: "linear-gradient(135deg, #a78bfa, #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 16px rgba(167,139,250,0.3)",
            }}
          >
            <DollarSign size={22} color="#fff" strokeWidth={2.5} />
          </div>
          <span
            style={{
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: "-1px",
              background: "linear-gradient(135deg, #a78bfa, #6366f1)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            FinTrack
          </span>
        </div>

        <nav
          style={{
            display: "flex",
            gap: 4,
            background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)",
            borderRadius: 14,
            padding: 4,
            border: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
          }}
        >
          {navItems.map((n) => (
            <button
              key={n.id}
              onClick={() => setActiveTab(n.id)}
              style={{
                padding: "10px 20px",
                borderRadius: 10,
                border: "none",
                background: activeTab === n.id ? (darkMode ? "rgba(167,139,250,0.15)" : "#fff") : "transparent",
                color: activeTab === n.id ? "#a78bfa" : darkMode ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
                boxShadow:
                  activeTab === n.id
                    ? darkMode
                      ? "0 2px 12px rgba(167,139,250,0.1)"
                      : "0 2px 12px rgba(0,0,0,0.06)"
                    : "none",
                fontFamily: "inherit",
                letterSpacing: "-0.2px",
              }}
            >
              {n.icon}
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 12,
              background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)",
              border: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"}`,
              transition: "all 0.3s",
            }}
          >
            {role === "admin" ? <Shield size={15} color="#a78bfa" /> : <Eye size={15} color="#fbbf24" />}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                color: darkMode ? "#fff" : "#0f0f1a",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                outline: "none",
                fontFamily: "inherit",
                letterSpacing: "-0.2px",
              }}
            >
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              border: `1px solid ${darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"}`,
              background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)",
              color: darkMode ? "#fbbf24" : "#6366f1",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.3s",
              fontSize: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)")}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div
        style={{
          padding: "10px 28px",
          background: role === "admin" ? "rgba(167,139,250,0.06)" : "rgba(251,191,36,0.06)",
          borderBottom: `1px solid ${
            role === "admin" ? "rgba(167,139,250,0.08)" : "rgba(251,191,36,0.08)"
          }`,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: "-0.2px",
          animation: "revealUp 0.5s cubic-bezier(0.16,1,0.3,1) 0.1s both",
        }}
      >
        <div style={{ width: 6, height: 6, borderRadius: 3, background: role === "admin" ? "#a78bfa" : "#fbbf24", animation: "pulse 2s ease-in-out infinite" }} />
        <span style={{ color: role === "admin" ? "#a78bfa" : "#fbbf24" }}>{role === "admin" ? "Admin" : "Viewer"}</span>
        <span style={{ color: darkMode ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)" }}>
          {role === "admin"
            ? "— Full access to add, edit, and delete transactions"
            : "— Read-only access. Switch to Admin for full control."}
        </span>
      </div>

      <main style={{ padding: "24px 28px 48px", maxWidth: 1360, margin: "0 auto", position: "relative", zIndex: 1 }}>
        {activeTab === "dashboard" && (
          <div style={{ display: "grid", gap: 20 }}>
            <SummaryCards />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(440px, 1fr))", gap: 16 }}>
              <BalanceTrend />
              <IncomeExpenseChart />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>
              <SpendingBreakdown />
              <RecentTransactions />
            </div>
          </div>
        )}
        {activeTab === "transactions" && <TransactionsTable />}
        {activeTab === "insights" && <InsightsSection />}
      </main>

      <footer
        style={{
          padding: "24px 28px",
          textAlign: "center",
          fontSize: 12,
          fontWeight: 500,
          color: darkMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.2)",
          borderTop: `1px solid ${darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)"}`,
          letterSpacing: "0.5px",
          position: "relative",
          zIndex: 1,
        }}
      >
        Built with React & Recharts · FinTrack {new Date().getFullYear()}
      </footer>
    </div>
  );
}

