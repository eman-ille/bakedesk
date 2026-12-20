import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api.js";
import { getRole } from "../auth.js";
import "./Login.css";

const roles = {
  owner: {
    label: "Owner",
    hint: "Approve orders, follow payments and run the bakery.",
    placeholder: "owner@bakery.com",
  },
  baker: {
    label: "Baker",
    hint: "See orders and tomorrow's baking plan. Your owner creates your account.",
    placeholder: "you@bakery.com",
  },
};

export default function Login() {
  const [chosen, setChosen] = useState("owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function choose(role) {
    setChosen(role);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const token = await login(email.trim(), password);
      localStorage.setItem("token", token);

      // The account decides the real role. The tabs only help people pick the right door.
      const actual = getRole();
      if (token !== "mock-token" && actual !== chosen) {
        localStorage.removeItem("token");
        setError(
          actual === "owner"
            ? "This is an owner account. Choose Owner above."
            : "This is a baker account. Choose Baker above."
        );
        return;
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Cannot reach the server");
    }
  }

  const role = roles[chosen];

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

          <div className="role-tabs" role="tablist" aria-label="Log in as">
            {Object.entries(roles).map(([key, r]) => (
              <button key={key} type="button" role="tab" aria-selected={chosen === key}
                className={chosen === key ? "active" : ""} onClick={() => choose(key)}>
                {r.label}
              </button>
            ))}
          </div>
          <p className="role-hint">{role.hint}</p>

          <label>
            Email
            <input type="email" placeholder={role.placeholder} required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Password
            <input type="password" placeholder="Your password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="login-error">{error}</p>}
          <button className="login-submit">Log in as {role.label}</button>
        </form>
      </main>
    </div>
  );
}
