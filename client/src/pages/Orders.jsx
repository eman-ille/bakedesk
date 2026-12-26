
import { useState, useEffect } from "react";
import {
  getOrders,
  getMenu,
  createOrder,
  setOrderStatus,
  recordPayment,
  editOrder
} from "../api.js";
import { getRole } from "../auth.js";
import { cleanPkMobile, PHONE_ERROR } from "../phone.js";
import "./Orders.css";

const statuses = [
  "draft",
  "confirmed",
  "advance_received",
  "ready",
  "balance_due",
  "completed",
  "cancelled"
];

// Bakers cannot approve or cancel orders. Only the owner can.
const ownerOnlyStatuses = ["draft", "confirmed", "cancelled"];

const statusStyle = {
  draft: ["Draft", "#e6d9fd"],
  confirmed: ["Confirmed", "#cdefdf"],
  advance_received: ["Advance received", "#fef0b7"],
  ready: ["Ready", "#cdefdf"],
  balance_due: ["Balance due", "#fdd8c6"],
  completed: ["Completed", "#cdefdf"],
  cancelled: ["Cancelled", "#eeeeee"]
};

// The steps the server allows from each status
const nextSteps = {
  draft: ["confirmed", "cancelled"],
  confirmed: ["ready", "cancelled"],
  advance_received: ["ready", "cancelled"],
  ready: ["balance_due", "completed"],
  balance_due: ["completed"],
  completed: [],
  cancelled: []
};

const tabs = [
  ["All", null],
  ["Draft", "draft"],
  ["Confirmed", "confirmed"],
  ["Advance received", "advance_received"],
  ["Ready", "ready"],
  ["Balance due", "balance_due"],
  ["Completed", "completed"]
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [cakes, setCakes] = useState([]);
  const [filter, setFilter] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [cakeId, setCakeId] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [address, setAddress] = useState("");

  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  async function loadData() {
    try {
      setError("");

      const [orderData, menuData] = await Promise.all([
        getOrders(),
        getMenu()
      ]);

      setOrders(orderData);
      setCakes(menuData);
    } catch (err) {
      setError(
        err.response?.data?.error || "Could not load orders"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateOrder(e) {
    e.preventDefault();
    setFormError("");

    if (!cleanPkMobile(phone)) {
      setFormError(PHONE_ERROR);
      return;
    }

    if (!cakeId) {
      setFormError("Please select a cake");
      return;
    }

    try {
      setSaving(true);

      await createOrder({
        customer: {
          name: customer,
          phone
        },
        items: [
          {
            menuItem: cakeId,
            weightKg: Number(weightKg)
          }
        ],
        deliveryTime,
        address
      });

      setCustomer("");
      setPhone("");
      setCakeId("");
      setWeightKg("");
      setDeliveryTime("");
      setAddress("");

      await loadData();

    } catch (err) {
      setFormError(
        err.response?.data?.error || "Could not create order"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setError("");

    try {
      const updatedOrder = await setOrderStatus(id, newStatus);

      setOrders(previous =>
        previous.map(order =>
          order._id === id ? updatedOrder : order
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.error || "Could not update order status"
      );
    }
  }

  async function handlePayment(order) {
    const left = order.total - (order.advancePaid || 0);
    const answer = window.prompt(`Amount received in Rs (remaining ${left})`);
    if (answer === null) return;
    setError("");
    try {
      await recordPayment(order._id, Number(answer));
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || "Could not record the payment. Enter a number.");
    }
  }

  function startEdit(order) {
    // datetime-local needs local time without a time zone
    const d = order.deliveryTime ? new Date(order.deliveryTime) : null;
    const time = d
      ? new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      : "";
    setError("");
    setEditing({ id: order._id, name: order.customer?.name, phone: order.customer?.phone || "", address: order.address || "", time });
  }

  async function saveEdit(e) {
    e.preventDefault();
    if (editing.phone && !cleanPkMobile(editing.phone)) {
      setError(PHONE_ERROR);
      return;
    }
    try {
      await editOrder(editing.id, {
        phone: editing.phone || undefined,
        address: editing.address || undefined,
        deliveryTime: editing.time ? new Date(editing.time).toISOString() : undefined
      });
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save. The address needs 3 or more characters.");
    }
  }

  const shown = filter
    ? orders.filter(order => order.status === filter)
    : orders;

  return (
    <>
      <h1>Orders</h1>

      {/* NEW ORDER FORM */}
      <div className="table-card" style={{ marginBottom: "25px", padding: "20px" }}>
        <h2>New Customer Order</h2>

        {formError && (
          <p className="login-error">{formError}</p>
        )}

        
      <form onSubmit={handleCreateOrder} className="order-form">

        <div className="form-field">
          <label>Customer name</label>
          <input
            value={customer}
            onChange={e => setCustomer(e.target.value)}
            placeholder="Customer name"
            required
          />
        </div>

        <div className="form-field">
          <label>Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="0300 1234567"
            required
          />
          {phone && !cleanPkMobile(phone) && (
            <small style={{ color: "#b00020" }}>{PHONE_ERROR}</small>
          )}
        </div>

        <div className="form-field">
          <label>Select cake</label>
          <select
            value={cakeId}
            onChange={e => setCakeId(e.target.value)}
            required
          >
            <option value="">Choose a cake</option>
            {cakes.map(cake => (
              <option key={cake._id} value={cake._id}>
                {cake.name} - Rs {cake.basePricePerKg}/kg
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Weight (kg)</label>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weightKg}
            onChange={e => setWeightKg(e.target.value)}
            placeholder="Example: 2"
            required
          />
        </div>

        <div className="form-field">
          <label>Delivery date and time</label>
          <input
            type="datetime-local"
            value={deliveryTime}
            onChange={e => setDeliveryTime(e.target.value)}
            required
          />
        </div>

        <div className="form-field full-width">
          <label>Delivery address</label>
          <textarea
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="Customer delivery address"
            required
          />
        </div>

        <button type="submit" disabled={saving} className="order-submit">
          {saving ? "Saving..." : "Create Order"}
        </button>

      </form>

      </div>

      {/* ORDER LIST */}
      <h2>All Orders</h2>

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

      {error && (
        <p className="login-error">{error}</p>
      )}

      {editing && (
        <form onSubmit={saveEdit} className="order-form table-card" style={{ padding: "20px", marginBottom: "15px" }}>
          <h2 className="full-width">Edit order: {editing.name}</h2>
          <div className="form-field">
            <label>Delivery date and time</label>
            <input type="datetime-local" value={editing.time}
              onChange={e => setEditing({ ...editing, time: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Phone</label>
            <input type="tel" value={editing.phone} placeholder="0300 1234567"
              onChange={e => setEditing({ ...editing, phone: e.target.value })} />
          </div>
          <div className="form-field full-width">
            <label>Delivery address</label>
            <textarea value={editing.address}
              onChange={e => setEditing({ ...editing, address: e.target.value })} />
          </div>
          <button type="submit" className="order-submit">Save</button>
          <button type="button" onClick={() => setEditing(null)}>Cancel</button>
        </form>
      )}

      {!loading && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Cake</th>
                <th>Delivery</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update status</th>
              </tr>
            </thead>

            <tbody>
              {shown.map(order => {
                const cake = (order.items || [])
                  .map(item =>
                    `${item.name || item.flavour || "Cake"}, ${item.weightKg} kg`
                  )
                  .join(", ");

                const status = statusStyle[order.status] || [
                  order.status,
                  "#eeeeee"
                ];

                return (
                  <tr key={order._id}>
                    <td>{order.customer?.name || "Unknown"}</td>
                    <td>{cake || "—"}</td>
                    <td>
                      {order.deliveryTime
                        ? new Date(order.deliveryTime).toLocaleString()
                        : "—"}
                    </td>
                    <td>
                      Rs {order.total ?? 0}
                      <br />
                      <small>Paid Rs {order.advancePaid || 0}</small>
                    </td>

                    <td>
                      <span
                        className="pill"
                        style={{ background: status[1] }}
                      >
                        {status[0]}
                      </span>
                    </td>

                    <td>
                      <select
                        value={order.status}
                        onChange={e =>
                          handleStatusChange(order._id, e.target.value)
                        }
                      >
                        {statuses
                          .filter(s => getRole() === "owner" || s === order.status || !ownerOnlyStatuses.includes(s))
                          .filter(s => s === order.status || nextSteps[order.status]?.includes(s))
                          .map(s => (
                            <option key={s} value={s}>
                              {statusStyle[s][0]}
                            </option>
                          ))}
                      </select>
                      {getRole() === "owner" && !["completed", "cancelled"].includes(order.status) && (
                        <button type="button" onClick={() => startEdit(order)}>Edit</button>
                      )}
                      {getRole() === "owner" &&
                        !["draft", "completed", "cancelled"].includes(order.status) &&
                        (order.advancePaid || 0) < order.total && (
                          <button type="button" onClick={() => handlePayment(order)}>
                            Record payment
                          </button>
                        )}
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
