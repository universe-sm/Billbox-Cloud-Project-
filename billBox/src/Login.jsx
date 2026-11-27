
import { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";

function FeatureCard({ icon, title, text }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

const features = [
  { icon: "🛡️", title: "100% Encrypted", text: "GST Safe & tamper-proof vaults" },
  { icon: "🏪", title: "For Vyapaaris", text: "Built for Kiranas & Retail MSMEs" },
  { icon: "🧾", title: "One-Click Sync", text: "Easy Tally & Excel Export" },
];

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [shopName, setShopName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (mode === "register" && shopName.trim() === "") {
      setError("Please enter your shop name");
      return;
    }

    if (identifier.trim() === "" || password === "") {
      setError("Please fill in all the fields");
      return;
    }

    setLoading(true);

    try {
      const endpoint =
        mode === "login"
          ? "/api/users/login"
          : "/api/users/register";

      const body =
        mode === "login"
          ? { email: identifier, password }
          : { name: shopName, email: identifier, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (mode === "login") {
        // Store JWT token
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem("token", data.token);
        storage.setItem("user", JSON.stringify(data.user));

        navigate("/dashboard");
      } else {
        setMode("login");
        setShopName("");
        setIdentifier("");
        setPassword("");
        setError("");
        alert("Registration successful! Please login.");
      }

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="brand">
        <div className="logo-box">📃</div>
        <h1>BillBox</h1>
        <p>Digital Bill & Invoice Storage for Indian Vyapaaris</p>
        <span className="badge">• GST COMPLIANT CLOUD LEDGER •</span>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="tabs">
          <button
            type="button"
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => { setMode("login"); setError(""); }}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => { setMode("register"); setError(""); }}
          >
            Register Business
          </button>
        </div>

        {mode === "register" && (
          <>
            <div className="label-row">
              <label>Shop Name</label>
            </div>
            <div className="input-box">
              <span>🏪</span>
              <input
                type="text"
                placeholder="e.g. Sharma General Store"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="label-row">
          <label>Email</label>
          <span className="small-tag">VYAPAARI ID</span>
        </div>

        <div className="input-box">
          <span>🏪</span>
          <input
            type="email"
            placeholder="store@vyapaar.in"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
        </div>

        <div className="label-row">
          <label>Password</label>
          <span className="pink-link">Using Counter PIN?</span>
        </div>

        <div className="input-box">
          <span>🔒</span>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            className="eye"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        <div className="label-row">
          <label className="remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Keep me logged in on this counter PC
          </label>
          <span className="pink-link">Forgot Password?</span>
        </div>

        {error && <div className="error">{error}</div>}

        <button type="submit" className="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Login to BillBox →"
            : "Register your shop →"}
        </button>

        <div className="bottom-text">
          {mode === "login" ? "New to BillBox? " : "Already registered? "}
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Register your shop here" : "Login here"}
          </button>
        </div>
      </form>

      <div className="features">
        {features.map((f) => (
          <FeatureCard
            key={f.title}
            icon={f.icon}
            title={f.title}
            text={f.text}
          />
        ))}
      </div>

      <div className="footer">
        <p>Need help? Call Toll-Free: <b>1800-BILL-BOX</b></p>
        <p className="footer-small">v4.2 PROD-IN • 🔒 Server Online</p>
      </div>
    </div>
  );
}

export default Login;
