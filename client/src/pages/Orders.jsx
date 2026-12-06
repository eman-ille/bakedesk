import { useState } from "react";
import "./Orders.css";

// Sample data for now. Later this comes from Eman's API (GET /api/orders).
const orders = [
  { id: 1, customer: "Ali", cake: "Red velvet, 3 kg", delivery: "Sun 2:00 pm", total: "Rs 8,400", status: "draft" },
  { id: 2, customer: "Sara", cake: "Vanilla, 1.5 kg", delivery: "Fri 6:00 pm", total: "Rs 3,300", status: "confirmed" },
  { id: 3, customer: "Hina", cake: "Chocolate, 2 kg", delivery: "Tomorrow 5:00 pm", total: "Rs 5,000", status: "advance_received" },
  { id: 4, customer: "Omar", cake: "Chocolate, 4 kg", delivery: "Today 7:00 pm", total: "Rs 10,000", status: "balance_due" },
];

// How each status looks: label and pill colour
const statusStyle = {
  draft: ["Draft", "#e6d9fd"],
  confirmed: ["Confirmed", "#cdefdf"],
  advance_received: ["Advance received", "#fef0b7"],
  balance_due: ["Balance due", "#fdd8c6"],
};

// Filter tabs: label and which status they show (null = everything)
const tabs = [
  ["All", null],
  ["Draft", "draft"],
  ["Confirmed", "confirmed"],
  ["Balance due", "balance_due"],
];

export default function Orders() {
  const [filter, setFilter] = useState(null);
  const shown = filter ? orders.filter((o) => o.status === filter) : orders;

  return (
    <>
      <h1>Orders</h1>

      <div className="tabs">
        {tabs.map(([label, value]) => (
          <button key={label} className={filter === value ? "on" : ""} onClick={() => setFilter(value)}>
            {label}
          </button>
        ))}
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Customer</th><th>Cake</th><th>Delivery</th><th>Total</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id}>
                <td>{o.customer}</td>
                <td>{o.cake}</td>
                <td>{o.delivery}</td>
                <td>{o.total}</td>
                <td>
                  <span className="pill" style={{ background: statusStyle[o.status][1] }}>
                    {statusStyle[o.status][0]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="empty">No orders here yet.</p>}
      </div>
    </>
  );
}
