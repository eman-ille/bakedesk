
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMenu } from "../api.js";

export default function Menu() {
  const [cakes, setCakes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getMenu().then(setCakes).catch(() => setError("Could not load the menu"));
  }, []);

  return (
    <div className="min-h-screen bg-orange-50 p-6">
      <div className="mx-auto max-w-2xl">
        <Link to="/orders" className="text-sm underline">Back to orders</Link>
        <h1 className="mb-4 text-2xl font-bold text-orange-600">Menu</h1>
        {error && <p>{error}</p>}
        {cakes.map((c) => (
          <div key={c._id} className="mb-3 flex justify-between rounded-xl bg-white p-4 shadow">
            <p className="font-semibold">{c.name}</p>
            <p>Rs {c.basePricePerKg} / kg</p>
          </div>
        ))}
      </div>
    </ div>
  );
}
