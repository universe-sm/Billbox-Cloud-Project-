
import { useState, useEffect } from "react";
import "./Dashboard.css";
import Navbar from "./Navbar";
import { useNavigate } from "react-router-dom";

function StatCard({ label, value, note }) {
  return (
    <div className="card stat-card">
      <p className="label">{label}</p>
      <h2 className="big-number">{value}</h2>
      <p className="note">{note}</p>
    </div>
  );
}

const chartColors = [
  "#dda1d3",
  "#b875ac",
  "#92518b",
  "#743b70",
  "#542b51",
  "#38303c",
  "#a78bb0",
  "#c5a4c9",
];

function normalizeCategory(category) {
  const value = (category || "Other").trim();

  if (
    value.toLowerCase() === "groceries" ||
    value.toLowerCase() ===
      "groceries & inventory (stock purchase)"
  ) {
    return "Groceries & Inventory";
  }

  return value;
}

function Dashboard() {
  const navigate = useNavigate();

  const [bills, setBills] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user") ||
    sessionStorage.getItem("user") ||
    "null"
  );

  // Fetch bills from backend
  useEffect(() => {
    const fetchBills = async () => {
      try {
        const token =
          localStorage.getItem("token") ||
          sessionStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        const response = await fetch("/api/bills", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch bills");
        }

        setBills(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBills();
  }, [navigate]);

  // Currency formatter
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Date formatter
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const now = new Date();

  // Current month's bills
  const monthlyBills = bills.filter((bill) => {
    const date = new Date(bill.date);

    return (
      !isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  // Total spent this month
  const totalSpent = monthlyBills.reduce(
    (sum, bill) => sum + Number(bill.total || 0),
    0
  );

  // Total spent across all bills
  const overallTotal = bills.reduce(
    (sum, bill) => sum + Number(bill.total || 0),
    0
  );

  // Average bill value across all bills
  const averageBill = bills.length
    ? overallTotal / bills.length
    : 0;

  // Last 6 months expense trend
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    );

    const amount = bills
      .filter((bill) => {
        const billDate = new Date(bill.date);

        return (
          !isNaN(billDate.getTime()) &&
          billDate.getMonth() === date.getMonth() &&
          billDate.getFullYear() === date.getFullYear()
        );
      })
      .reduce(
        (sum, bill) => sum + Number(bill.total || 0),
        0
      );

    return {
      name: date.toLocaleString("en-IN", { month: "short" }),
      amount,
    };
  });

  const maxAmount = Math.max(...months.map((m) => m.amount), 1);

  // Spending by normalized category
  const categoryTotals = {};

  bills.forEach((bill) => {
    const category = normalizeCategory(bill.category);

    categoryTotals[category] =
      (categoryTotals[category] || 0) +
      Number(bill.total || 0);
  });

  const grandCategoryTotal = Object.values(categoryTotals).reduce(
    (sum, amount) => sum + amount,
    0
  );

  const categories = Object.entries(categoryTotals)
    .map(([name, amount], index) => ({
      name,
      amount,
      percent:
        grandCategoryTotal > 0
          ? (amount / grandCategoryTotal) * 100
          : 0,
      color: chartColors[index % chartColors.length],
    }))
    .sort((a, b) => b.amount - a.amount);

  // Build dynamic donut chart
  let currentAngle = 0;

  const donutSegments = categories.map((category) => {
    const start = currentAngle;
    currentAngle += category.percent * 3.6;

    return `${category.color} ${start}deg ${currentAngle}deg`;
  });

  const donutBackground =
    categories.length > 0 && grandCategoryTotal > 0
      ? `conic-gradient(${donutSegments.join(", ")})`
      : "#38303c";

  // Category filters
  const shownBills =
    filter === "All"
      ? bills
      : bills.filter(
          (bill) => normalizeCategory(bill.category) === filter
        );

  // Latest bills first
  const recentBills = [...shownBills]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="dashboard">

      <Navbar active="Dashboard" />

      {/* Heading */}
      <div className="heading">
        <span className="tag">DASHBOARD</span>

        <h1>
          Namaste {user?.name || "there"}! Here's your business bill overview.
        </h1>

        <p className="note">
          Your personal BillBox expense overview
        </p>
      </div>

      {loading ? (
        <p className="note">Loading your dashboard...</p>
      ) : error ? (
        <div className="error">
          {error}
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="row">

            <StatCard
              label="TOTAL SPENT THIS MONTH"
              value={formatCurrency(totalSpent)}
              note="Based on your bills this month"
            />

            <StatCard
              label="NUMBER OF BILLS"
              value={`${bills.length} Bills`}
              note={`Average Bill Value: ${formatCurrency(averageBill)}`}
            />

            <StatCard
              label="BILLS THIS MONTH"
              value={`${monthlyBills.length} Bills`}
              note="Recorded during the current month"
            />

          </div>

          {/* Charts */}
          <div className="row">

            {/* Monthly Expense Trend */}
            <div className="card chart-card">
              <h3>Monthly Expense Trend</h3>
              <p className="note">Last 6 months operating outflow</p>

              <div className="bars">
                {months.map((m) => (
                  <div className="bar-column" key={m.name}>
                    <span className="note">
                      {formatCurrency(m.amount)}
                    </span>

                    <div
                      className="bar"
                      style={{
                        height:
                          m.amount > 0
                            ? `${(m.amount / maxAmount) * 160}px`
                            : "0px",
                      }}
                    />

                    <span className="note">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Spending by Category */}
            <div className="card category-card">
              <h3>Spending by Category</h3>
              <p className="note">
                Distribution across operational heads
              </p>

              <div className="donut-row">

                <div
                  className="donut"
                  style={{
                    background: donutBackground,
                  }}
                />

                <div className="category-list">
                  {categories.map((c) => (
                    <div className="category-item" key={c.name}>
                      <span>
                        <span
                          style={{
                            display: "inline-block",
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            backgroundColor: c.color,
                            marginRight: "8px",
                          }}
                        />
                        {c.name}
                      </span>

                      <span>
                        {formatCurrency(c.amount)} (
                        {c.percent.toFixed(1)}%)
                      </span>
                    </div>
                  ))}

                  {categories.length === 0 && (
                    <p className="note">
                      No category data available.
                    </p>
                  )}
                </div>

              </div>
            </div>

          </div>

          {/* Recent Bills */}
          <div className="card">

            <div className="table-top">
              <h3>Recent Bills</h3>

              <div className="filters">
                {["All", ...categories.map((c) => c.name)].map((name) => (
                  <button
                    key={name}
                    className={
                      filter === name ? "filter active" : "filter"
                    }
                    onClick={() => setFilter(name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>VENDOR / BILL NAME</th>
                  <th>CATEGORY</th>
                  <th>AMOUNT</th>
                  <th>INVOICE NO.</th>
                </tr>
              </thead>

              <tbody>
                {recentBills.map((bill) => (
                  <tr key={bill._id}>
                    <td>{formatDate(bill.date)}</td>

                    <td>
                      <b>{bill.vendor}</b>
                      <div className="note">{bill.notes}</div>
                    </td>

                    <td>{normalizeCategory(bill.category)}</td>

                    <td>{formatCurrency(bill.total)}</td>

                    <td>{bill.invoiceNo || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {recentBills.length === 0 && (
              <p className="note">
                No bills found. Add your first bill!
              </p>
            )}

          </div>

          {/* WhatsApp */}
          <div className="card whatsapp">
            <div>
              <b>WhatsApp Auto-Archiver</b>
              <p className="note">
                WhatsApp invoice integration coming soon.
              </p>
            </div>

            <button className="pink-btn" disabled>
              Coming Soon
            </button>
          </div>
        </>
      )}

      <p className="note footer">
        © 2026 BillBox. Built for Bharat MSMEs.
      </p>

    </div>
  );
}

export default Dashboard;
