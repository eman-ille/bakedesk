import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getOrders } from "../api.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const navigate = useNavigate();

  useEffect(() => {
    getOrders()
      .then((data) => {
        setOrders(data);
        setMessage(data.length ? "" : "No orders yet");
      })
      .catch(() => setMessage("Could not load orders. Try logging in again."));
  }, []);

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-orange-50 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-orange-600">Orders</h1>
          <div className="flex gap-4">
  <Link to="/menu" className="text-sm underline">Menu</Link>
  <button onClick={logout} className="text-sm underline">Log out</button>
</div>
        </div>
        {message && <p>{message}</p>}
        {orders.map((o) => (
          <div key={o._id} className="mb-3 flex justify-between rounded-xl bg-white p-4 shadow">
            <div>
              <p className="font-semibold">{o.customer?.name}</p>
              <p className="text-sm text-gray-600">
                {o.items?.map((i) => `${i.name} ${i.weightKg} kg`).join(", ")}
              </p>
              <p className="text-sm text-gray-500">{new Date(o.deliveryTime).toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">Rs {o.total}</p>
              <p className="text-sm text-orange-600">{o.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
