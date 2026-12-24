
import { useState, useEffect } from "react";
import { getOrders, getPlan, getIngredients } from "../api.js";
import { getRole } from "../auth.js";
import "./Dashboard.css";

const colors = ["#e74f88", "#b59bfe", "#7fd5b0", "#fec389"];

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [plan, setPlan] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        // Tomorrow's plan and stock are extras: if they fail, the rest still shows
        const [data, planData, stock] = await Promise.all([
          getOrders(),
          getPlan().catch(() => null),
          getIngredients().catch(() => []),
        ]);
        setOrders(data);
        setPlan(planData);
        setIngredients(stock);
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(
          err.response?.data?.error ||
          err.message ||
          "Could not load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;

  // Today's orders
  const today = new Date();
  const todayStart = new Date(today);
  todayStart.setHours(0, 0, 0, 0);

  const tomorrow = new Date(todayStart);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayOrders = orders.filter((o) => {
    const date = new Date(o.deliveryTime);
    return date >= todayStart && date < tomorrow;
  });

  // Orders waiting for approval
  const drafts = orders.filter((o) => o.status === "draft");

  // Approved orders that are not fully paid yet
  const unpaid = orders.filter(
    (o) => ["confirmed", "advance_received", "ready", "balance_due"].includes(o.status) &&
      o.total > (o.advancePaid || 0)
  );

  // Orders completed in the last 7 days. A completed order cannot be edited,
  // so its last update is when it was completed (delivery may be later).
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const completed = orders.filter(
    (o) => o.status === "completed" && new Date(o.updatedAt) >= weekAgo
  );

  // Group completed orders by cake name
  const cakeSales = {};

  completed.forEach((order) => {
    order.items?.forEach((item) => {
      const name = item.name || "Other";
      cakeSales[name] = (cakeSales[name] || 0) + (item.price || 0);
    });
  });

  const sales = Object.entries(cakeSales).map(([name, amount]) => ({
    name,
    amount,
  }));

  const maxSales = Math.max(1, ...sales.map((s) => s.amount));

  // Tomorrow's baking and capacity
  const usedKg = plan?.usedKg ?? 0;
  const maxKg = plan?.maxKg || 20;
  const percent = Math.round((usedKg / maxKg) * 100);
  const meterColor = percent > 100 ? "#d64545" : percent >= 70 ? "#f0a93b" : "#4cb88a";
  const bakeList = (plan?.orders || []).slice(0, 5);

  // Ingredients at or below their alert level
  const lowStock = ingredients.filter((i) => i.stock <= i.lowStockLevel);

  return (
    <>
      <h1>Good morning, {getRole() === "baker" ? "Baker" : "Owner"}</h1>
      <p className="note">Live information from your bakery orders</p>

      <div className="stats">
        {[
          ["Today's orders", todayOrders.length, "#f9d9dc"],
          ["Waiting for approval", drafts.length, "#e6d9fd"],
          ["Unpaid balances", unpaid.length, "#fdd8c6"],
          ["Completed this week", completed.length, "#cdefdf"],
        ].map(([label, value, color]) => (
          <div key={label} className="stat" style={{ background: color }}>
            {label}
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Completed sales by cake (last 7 days)</h2>

          {sales.length === 0 ? (
            <p>No completed sales this week yet.</p>
          ) : (
            <div className="bars">
              {sales.map((item, index) => (
                <div key={item.name}>
                  <div className="bar-area">
                    <div
                      className="bar"
                      style={{
                        height: `${Math.max(10, (item.amount / maxSales) * 180)}px`,
                        background: colors[index % colors.length],
                      }}
                    />
                  </div>
                  <span className="bar-label">{item.name}</span>
                  <p>Rs {item.amount.toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <h2>Needs attention</h2>

          <div className="alert" style={{ background: "#e6d9fd" }}>
            {drafts.length} draft orders need approval
          </div>

          <div className="alert" style={{ background: "#fef0b7" }}>
            {unpaid.length} orders have balances due
          </div>
        </section>
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Tomorrow's baking</h2>

          <div className="meter" role="img"
            aria-label={usedKg + " kg of " + maxKg + " kg booked"}>
            <div className="meter-fill" style={{ width: Math.min(100, percent) + "%", background: meterColor }} />
          </div>
          <p className="meter-text">
            <b>{usedKg} kg</b> of {maxKg} kg booked ({percent}%)
          </p>

          {(plan?.warnings || []).map((w) => (
            <div key={w} className="dash-warning">{w}</div>
          ))}

          {bakeList.length === 0 ? (
            <p className="dash-empty">No orders to bake tomorrow.</p>
          ) : (
            bakeList.map((o) => (
              <div key={o._id} className="bake-row">
                <span>
                  {new Date(o.deliveryTime).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  {" · "}
                  {o.customer?.name || "Customer"}
                </span>
                <b>{(o.items || []).map((i) => (i.name || "Cake") + " " + i.weightKg + " kg").join(", ")}</b>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <h2>Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="dash-empty">All ingredients are above their alert level.</p>
          ) : (
            lowStock.map((i) => (
              <div key={i._id} className="stock-row">
                <span>{i.name}</span>
                <b>{i.stock} {i.unit} left</b>
                <small>alert at {i.lowStockLevel} {i.unit}</small>
              </div>
            ))
          )}
        </section>
      </div>
    </>
  );
}
