
import { useState, useEffect } from "react";
import { getOrders } from "../api.js";
import "./Orders.css";

const statusStyle = {
  draft: ["Draft", "#e6d9fd"],
  confirmed: ["Confirmed", "#cdefdf"],
  advance_received: ["Advance received", "#fef0b7"],
  ready: ["Ready", "#cdefdf"],
  balance_due: ["Balance due", "#fdd8c6"],
  completed: ["Completed", "#cdefdf"],
  cancelled: ["Cancelled", "#eeeeee"],
};

const tabs = [
  ["All", null],
  ["Draft", "draft"],
  ["Confirmed", "confirmed"],
  ["Balance due", "balance_due"],
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getOrders();
        setOrders(data);
      } catch (err) {
        setError(err.response?.data?.error || "Could not load orders");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  const shown = filter
    ? orders.filter((o) => o.status === filter)
    : orders;

  return (
    <>
      <h1>Orders</h1>

      <div className="tabs">
        {tabs.map(([label, value]) => (
          <button
            key={label}
            className={filter === value ? "on" : ""}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <p>Loading orders...</p>}
      {error && <p className="login-error">{error}</p>}

      {!loading && !error && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Cake</th>
                <th>Delivery</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {shown.map((o) => {
                const cake = (o.items || [])
                  .map((item) =>
                    `${item.name || item.flavour || "Cake"}, ${item.weightKg} kg`
                  )
                  .join(", ");

                const status = statusStyle[o.status] || [
                  o.status,
                  "#eeeeee",
                ];

                return (
                  <tr key={o._id}>
                    <td>{o.customer?.name || "Unknown"}</td>
                    <td>{cake || "—"}</td>
                    <td>
                      {o.deliveryTime
                        ? new Date(o.deliveryTime).toLocaleString()
                        : "—"}
                    </td>
                    <td>Rs {o.total ?? 0}</td>
                    <td>
                      <span
                        className="pill"
                        style={{ background: status[1] }}
                      >
                        {status[0]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {shown.length === 0 && (
            <p className="empty">No orders here yet.</p>
          )}
        </div>
      )}
    </>
  );
}
