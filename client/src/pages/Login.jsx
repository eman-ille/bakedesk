import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      localStorage.setItem("token", await login(email, password));
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.error || "Cannot reach the server");
    }
  }

  const input = "w-full rounded border border-gray-300 p-2";

  return (
    <div className="flex min-h-screen items-center justify-center bg-orange-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold text-orange-600">BakeDesk</h1>
        <input className={input} type="email" placeholder="Email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" required
          value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded bg-orange-500 p-2 font-semibold text-white hover:bg-orange-600">
          Log in
        </button>
      </form>
    </div>
  );
}
