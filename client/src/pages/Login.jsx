import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api.js";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      localStorage.setItem("token", await login(email.trim(), password));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Cannot reach the server");
    }
  }

  return (
    <div className="login">
      <section className="login-brand">
        <h1>BakeDesk</h1>
        <p>Every cake order, in one cozy inbox. You approve, we bake.</p>
        <div className="login-chips">
          <span style={{ background: "#cdefdf" }}>WhatsApp</span>
          <span style={{ background: "#e6d9fd" }}>Website chat</span>
          <span style={{ background: "#fcd9c9" }}>Baking plan</span>
        </div>
      </section>

      <main className="login-side">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Welcome back</h2>
          <label>
            Email
            <input type="email" placeholder="name@bakery.com" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" placeholder="Your password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="login-error">{error}</p>}
          <button>Log in</button>
        </form>
      </main>
    </div>
  );
}
