
import { useState } from "react";
import Navbar from "./Navbar";
import "./upload.css";

const categories = [
  "Groceries & Inventory (Stock Purchase)",
  "Rent",
  "Supplies",
  "Electricity",
  "Transport",
  "Other",
];

const payModes = ["UPI / GPay", "Cash", "Udhaar / Credit", "NetBanking"];

const emptyForm = {
  total: "",
  date: "",
  invoiceNo: "",
  vendor: "",
  category: categories[0],
  payMode: "UPI / GPay",
  notes: "",
};

function Upload() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
    setError("");
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!form.vendor.trim() || !form.total || !form.date) {
      setError("Please fill in the vendor, date and total amount");
      return;
    }

    if (Number(form.total) <= 0) {
      setError("Please enter a valid bill amount");
      return;
    }

    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      setError("Please login first.");
      return;
    }

    setLoading(true);
    setError("");
    setSaved(false);

    try {
      const response = await fetch("/api/bills", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          total: Number(form.total),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save bill");
      }

      setSaved(true);
      setForm(emptyForm);

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(emptyForm);
    setError("");
    setSaved(false);
  }

  return (
    <div className="upload-page">
      <Navbar active="Upload Bill" />

      <div>
        <p className="up-note">DIGITAL LEDGER // MODULE 04</p>
        <h1 className="up-title">Add New Bill or Invoice</h1>
        <p className="up-note">
          Enter your purchase and expense details manually
          to maintain your digital ledger.
        </p>
      </div>

      <div className="up-columns">

        {/* LEFT: Information panel */}
        <div className="up-left">
          <div className="up-card">
            <div className="up-cloud">🧾</div>
            <h3>Manual Bill Entry</h3>
            <p className="up-note">
              Record your business expenses by entering
              the bill details in the form.
            </p>
          </div>

          <div className="up-card">
            <b>💡 Keep Your Records Updated</b>
            <p className="up-note">
              Enter accurate vendor names, invoice numbers
              and payment details to keep your business
              ledger organised.
            </p>
          </div>
        </div>

        {/* RIGHT: Bill details form */}
        <form className="up-card up-form" onSubmit={handleSave}>

          <div className="form-top">
            <div>
              <h2>Bill Details</h2>
              <p className="up-note">
                Enter the details of your purchase
              </p>
            </div>

            <button
              type="button"
              className="small-btn"
              onClick={handleReset}
            >
              Reset Fields
            </button>
          </div>

          <div className="total-box">
            <p className="up-note">TOTAL BILL PAYABLE</p>
            <h2 className="total-number">
              ₹ {form.total || "0"}
            </h2>
          </div>

          <label>Total Amount (₹)</label>
          <input
            name="total"
            type="number"
            min="1"
            value={form.total}
            onChange={handleChange}
            required
          />

          <div className="two-cols">
            <div>
              <label>Bill / Invoice Date</label>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Invoice / Bill No.</label>
              <input
                name="invoiceNo"
                value={form.invoiceNo}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Supplier / Vendor Name</label>
          <input
            name="vendor"
            value={form.vendor}
            onChange={handleChange}
            required
          />

          <label>Expense / Purchase Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <label>Payment Mode</label>

          <div className="pay-row">
            {payModes.map((mode) => (
              <button
                key={mode}
                type="button"
                className={
                  form.payMode === mode ? "pay active" : "pay"
                }
                onClick={() => {
                  setForm({ ...form, payMode: mode });
                  setSaved(false);
                }}
              >
                {mode}
              </button>
            ))}
          </div>

          <label>Optional Notes / Vyapaari Remarks</label>
          <textarea
            name="notes"
            rows="3"
            value={form.notes}
            onChange={handleChange}
          />

          {error && (
            <p className="error-text">{error}</p>
          )}

          {saved && (
            <p className="success">
              ✔ Bill saved successfully to BillBox!
            </p>
          )}

          <button
            type="submit"
            className="save-btn"
            disabled={loading}
          >
            {loading ? "Saving..." : "✓ Save Bill to BillBox"}
          </button>

          <button
            type="button"
            className="cancel-btn"
            onClick={handleReset}
          >
            Cancel
          </button>

        </form>
      </div>
    </div>
  );
}

export default Upload;
