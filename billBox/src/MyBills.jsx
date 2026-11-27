
import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import "./MyBills.css";

function StatBox({ label, value, note }) {
  return (
    <div className="mb-card mb-stat">
      <p className="mb-note">{label}</p>
      <h2 className="mb-big">{value}</h2>
      <p className="mb-note">{note}</p>
    </div>
  );
}

function rupees(number) {
  return "₹" + Number(number || 0).toLocaleString("en-IN");
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function MyBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [supplier, setSupplier] = useState("All");

  // Fetch bills belonging to the logged-in user
  async function fetchBills() {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      setError("Please login first.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/bills", {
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
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBills();
  }, []);

  // Create filter options from actual database records
  const categoryList = [
    ...new Set(bills.map((bill) => bill.category).filter(Boolean)),
  ];

  const supplierList = [
    ...new Set(bills.map((bill) => bill.vendor).filter(Boolean)),
  ];

  // Apply search and filters
  const shownBills = bills.filter((bill) => {
    const text = search.toLowerCase();

    const matchesSearch =
      (bill.vendor || "").toLowerCase().includes(text) ||
      (bill.invoiceNo || "").toLowerCase().includes(text);

    const matchesCategory =
      category === "All" || bill.category === category;

    const matchesSupplier =
      supplier === "All" || bill.vendor === supplier;

    return matchesSearch && matchesCategory && matchesSupplier;
  });

  // Calculate statistics from actual bills
  const total = shownBills.reduce(
    (sum, bill) => sum + Number(bill.total || 0),
    0
  );

  const average = shownBills.length
    ? total / shownBills.length
    : 0;

  const currentDate = new Date();

  const thisMonthBills = bills.filter((bill) => {
    const billDate = new Date(bill.date);

    return (
      billDate.getMonth() === currentDate.getMonth() &&
      billDate.getFullYear() === currentDate.getFullYear()
    );
  });

  const thisMonthTotal = thisMonthBills.reduce(
    (sum, bill) => sum + Number(bill.total || 0),
    0
  );

  // Download bill attachment from AWS S3
  async function handleDownload(billId) {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    try {
      setError("");

      const response = await fetch(
        `/api/upload/download/${billId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Download failed");
      }

      if (!data.url) {
        throw new Error("Download URL was not received.");
      }

      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err.message || "Could not download bill");
    }
  }

  // Delete bill from backend
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this bill?"
    );

    if (!confirmed) return;

    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    try {
      const response = await fetch(
        `/api/bills/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete bill");
      }

      setBills((previousBills) =>
        previousBills.filter((bill) => bill._id !== id)
      );
    } catch (err) {
      setError(err.message || "Failed to delete bill");
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("All");
    setSupplier("All");
  }

  return (
    <div className="mb-page">
      <Navbar active="My Bills" />

      {/* Heading */}
      <div className="mb-heading">
        <div>
          <span className="mb-tag">DIGITAL EXPENSE LEDGER</span>
          <h1>My Bills & Invoices</h1>
          <p className="mb-note">
            Browse, search and manage all your stored business expenses.
          </p>
        </div>

        <div className="mb-buttons">
          <button className="mb-outline" onClick={fetchBills}>
            ↻ Refresh Bills
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-row">
        <StatBox
          label="CURRENT VIEW TOTAL"
          value={rupees(total)}
          note={`${shownBills.length} bills shown`}
        />

        <StatBox
          label="TOTAL NUMBER OF BILLS"
          value={bills.length}
          note="All stored bills"
        />

        <StatBox
          label="AVERAGE BILL VALUE"
          value={rupees(average)}
          note="Based on current filters"
        />

        <StatBox
          label="THIS MONTH'S EXPENSES"
          value={rupees(thisMonthTotal)}
          note={`${thisMonthBills.length} bills this month`}
        />
      </div>

      {/* Search and filters */}
      <div className="mb-card">
        <div className="mb-search-row">
          <input
            className="mb-input mb-search"
            placeholder="Search by supplier or invoice number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <span className="mb-note">
            Showing {shownBills.length} of {bills.length} bills
          </span>

          <button className="mb-clear" onClick={clearFilters}>
            ✕ Clear Filters
          </button>
        </div>

        <div className="mb-filters">
          <div>
            <label>Category</label>
            <select
              className="mb-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>

              {categoryList.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Supplier</label>
            <select
              className="mb-input"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            >
              <option value="All">All Suppliers</option>

              {supplierList.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bills table */}
      <div className="mb-card">
        {loading ? (
          <p className="mb-note">Loading your bills...</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>SUPPLIER</th>
                  <th>CATEGORY</th>
                  <th>BILL NUMBER</th>
                  <th>AMOUNT (₹)</th>
                  <th>PAYMENT MODE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {shownBills.map((bill) => (
                  <tr key={bill._id}>
                    <td>{formatDate(bill.date)}</td>

                    <td>
                      <b>{bill.vendor}</b>
                    </td>

                    <td>
                      <span className="mb-chip">
                        {bill.category || "Other"}
                      </span>
                    </td>

                    <td>{bill.invoiceNo || "-"}</td>

                    <td>
                      <b>{rupees(bill.total)}</b>
                    </td>

                    <td>{bill.payMode || "-"}</td>

                    <td>
                      {bill.fileKey && (
                        <button
                          className="mb-icon"
                          title="Download bill"
                          onClick={() => handleDownload(bill._id)}
                        >
                          ⬇️
                        </button>
                      )}

                      <button
                        className="mb-icon"
                        title="Delete bill"
                        onClick={() => handleDelete(bill._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {shownBills.length === 0 && (
              <p className="mb-note">
                No bills found. Try changing your filters or add a new bill.
              </p>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <p className="mb-note mb-footer">
        © 2026 BillBox. Built for Bharat MSMEs.
      </p>
    </div>
  );
}

export default MyBills;
