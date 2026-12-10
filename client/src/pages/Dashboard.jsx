
import { useState, useEffect } from "react";
import { getOrders } from "../api.js";

const colors = ["#e74f88", "#b59bfe", "#7fd5b0", "#fec389"];

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await getOrders();
        setOrders(data);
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

  // Orders with unpaid balances
  const unpaid = orders.filter((o) => o.status === "balance_due");

  // Completed orders in the last 7 days
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const completed = orders.filter((o) => {
    const date = new Date(o.deliveryTime);
    return o.status === "completed" && date >= weekAgo && date <= today;
  });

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

  return (
    <>
      <h1>Good morning, Owner</h1>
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
    </>
  );
}
