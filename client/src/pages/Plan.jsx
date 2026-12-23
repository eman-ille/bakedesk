import { useEffect, useState } from "react";
import { getPlan, emailShoppingList } from "../api.js";
import "./Plan.css";

const slotColors = ["#f9d9dc", "#e6d9fd", "#cdefdf"];

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function Plan() {
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [mailError, setMailError] = useState("");

  async function sendList() {
    setSending(true);
    setMailError("");
    try {
      await emailShoppingList();
      setSent(true);
    } catch (err) {
      setMailError(err.response?.data?.error || "The email could not be sent");
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    getPlan()
      .then(setPlan)
      .catch((err) => setError(err.response?.data?.error || "Could not load the baking plan"));
  }, []);

  if (error) return <p className="note" style={{ color: "#b00020" }}>{error}</p>;
  if (!plan) return <p className="note">Loading baking plan...</p>;

  const needed = plan.shopping.filter((s) => s.needed > 0);
  const hasWarnings = plan.warnings.length > 0;

  return (
    <>
      <h1>Tomorrow's baking plan</h1>
      <p className="note">{plan.date}: {plan.usedKg} kg booked of {plan.maxKg} kg</p>

      <div className="warning" style={hasWarnings ? undefined : { background: "#cdefdf" }}>
        {hasWarnings ? "Warning: " + plan.warnings.join(". ") : "No warnings for tomorrow."}
      </div>

      <div className="plan-grid">
        <section className="panel">
          <h2>Orders by time</h2>
          {plan.orders.length === 0 && <p className="note">No orders tomorrow.</p>}
          {plan.orders.map((o, i) => (
            <div key={o._id} className="slot" style={{ background: slotColors[i % 3] }}>
              <b>{o.deliveryTime ? formatTime(o.deliveryTime) : "No time"}</b>{" "}
              {(o.items || []).map((it) => `${it.name || "Cake"} ${it.weightKg} kg`).join(", ")}
              {o.customer?.name ? ", " + o.customer.name : ""}
            </div>
          ))}
        </section>

        <section className="panel">
          <h2>Ingredients needed</h2>
          {needed.length === 0 && <p className="note">Nothing needed yet.</p>}
          {needed.map((s) => (
            <div key={s.ingredient} className={s.shortage > 0 ? "ing low" : "ing"}>
              <span>{s.ingredient}</span>
              <b>
                {s.shortage > 0
                  ? `Low stock: need ${s.needed.toLocaleString()}, have ${s.available.toLocaleString()} ${s.unit}`
                  : `${s.needed.toLocaleString()} ${s.unit}`}
              </b>
            </div>
          ))}
          {sent ? (
            <p className="sent">Shopping list emailed to you</p>
          ) : (
            <>
              <button className="send" onClick={sendList} disabled={sending}>
                {sending ? "Sending..." : "Email me the shopping list"}
              </button>
              {mailError && <p className="note" style={{ color: "#b00020" }}>{mailError}</p>}
            </>
          )}
        </section>
      </div>
    </>
  );
}
