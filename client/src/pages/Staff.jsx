import { useEffect, useState } from "react";
import { getUsers, addStaff, removeUser, resetPassword } from "../api.js";
import "./Staff.css";

const empty = { name: "", email: "", password: "" };

export default function Staff() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setUsers(await getUsers());
    } catch (err) {
      setError(err.response?.data?.error || "Could not load the staff list");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await addStaff({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: "baker",
      });
      setMessage(`Account created for ${form.name.trim()}. Give them the email and password in person or in a private message.`);
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not create the account");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset(user) {
    setError("");
    setMessage("");
    const password = window.prompt(`New password for ${user.name} (at least 8 characters):`);
    if (password === null) return;
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    try {
      await resetPassword(user._id, password);
      setMessage(`Password changed for ${user.name}.`);
    } catch (err) {
      setError(err.response?.data?.error || "Could not change the password");
    }
  }

  async function handleRemove(user) {
    setError("");
    setMessage("");
    if (!window.confirm(`Remove ${user.name}? They will no longer be able to log in.`)) return;
    try {
      await removeUser(user._id);
      setUsers(users.filter((u) => u._id !== user._id));
      setMessage(`${user.name} was removed.`);
    } catch (err) {
      setError(err.response?.data?.error || "Could not remove the account");
    }
  }

  if (loading) return <p className="note">Loading staff...</p>;

  return (
    <>
      <h1>Staff</h1>
      {error && <p className="note" style={{ color: "#b00020" }}>{error}</p>}
      {message && <p className="note" style={{ color: "#1f7a4d" }}>{message}</p>}

      <div className="panels">
        <section className="panel">
          <h2>Team</h2>
          {users.map((u) => (
            <div key={u._id} className="s-row">
              <div>
                <b>{u.name}</b>
                <small>{u.email}</small>
              </div>
              <div className="s-actions">
                <span className={"s-role " + u.role}>{u.role === "owner" ? "Owner" : "Baker"}</span>
                {u.role === "baker" && (
                  <>
                    <button type="button" onClick={() => handleReset(u)}>Change password</button>
                    <button type="button" className="s-danger" onClick={() => handleRemove(u)}>Remove</button>
                  </>
                )}
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="note">No staff yet.</p>}
        </section>

        <section className="panel">
          <h2>Add a baker</h2>
          <form className="s-form" onSubmit={handleAdd}>
            <input placeholder="Name" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input placeholder="Password (at least 8 characters)" type="password" required minLength={8}
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button disabled={saving}>{saving ? "Adding..." : "Add baker"}</button>
          </form>

          <h3 className="s-sub">What a baker can do</h3>
          <ul className="s-list">
            <li>See orders, the baking plan, the menu and stock</li>
            <li>Create orders and mark them ready or completed</li>
          </ul>
          <h3 className="s-sub">What only the owner can do</h3>
          <ul className="s-list">
            <li>Approve or cancel orders and record payments</li>
            <li>Change the menu and stock, send reminders, use the assistant, manage staff</li>
          </ul>
        </section>
      </div>
    </>
  );
}
