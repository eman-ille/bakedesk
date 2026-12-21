import { useEffect, useState } from "react";
import { getMenu, getIngredients, addCake, updateStock, updateMenuItem, uploadImage } from "../api.js";
import { fileToDataUrl } from "../image.js";
import { isOwner } from "../auth.js";
import "./Menu.css";

export default function Menu() {
  const owner = isOwner();
  const [cakes, setCakes] = useState([]);
  const [stock, setStock] = useState([]);
  const [edits, setEdits] = useState({});
  const [form, setForm] = useState({ name: "", price: "", flavours: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([getMenu(), getIngredients()])
      .then(([menu, ingredients]) => {
        setCakes(menu);
        setStock(ingredients);
      })
      .catch((err) => setError(err.response?.data?.error || "Could not load the menu"))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const imageUrl = photo ? await uploadImage(photo) : undefined;
      const cake = await addCake({
        name: form.name.trim(),
        basePricePerKg: Number(form.price),
        flavours: form.flavours.split(",").map((f) => f.trim()).filter(Boolean),
        ...(imageUrl ? { imageUrl } : {}),
      });
      setCakes([...cakes, cake]);
      setForm({ name: "", price: "", flavours: "" });
      setPhoto(null);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Could not add the cake");
    } finally {
      setBusy(false);
    }
  }

  async function pickPhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      setPhoto(await fileToDataUrl(file));
    } catch (err) {
      setError(err.message);
    }
  }

  async function changePhoto(id, e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const imageUrl = await uploadImage(await fileToDataUrl(file));
      await updateMenuItem(id, { imageUrl });
      setCakes(cakes.map((c) => (c._id === id ? { ...c, imageUrl } : c)));
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Could not change the photo");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(id) {
    setError("");
    const value = Number(edits[id]);
    if (Number.isNaN(value) || value < 0) return;
    try {
      await updateStock(id, value);
      setStock(stock.map((s) => (s._id === id ? { ...s, stock: value } : s)));
      setEdits({ ...edits, [id]: "" });
    } catch (err) {
      setError(err.response?.data?.error || "Could not update the stock");
    }
  }

  if (loading) return <p className="note">Loading menu...</p>;

  return (
    <>
      <h1>Menu and stock</h1>
      {!owner && <p className="note">You can view the menu and stock. Only the owner can change them.</p>}
      {error && <p className="note" style={{ color: "#b00020" }}>{error}</p>}

      <div className="panels">
        <section className="panel">
          <h2>Cakes</h2>
          {cakes.length === 0 && <p className="note">No cakes yet.</p>}
          {cakes.map((c) => (
            <div key={c._id} className="m-row">
              {c.imageUrl
                ? <img className="m-thumb" src={c.imageUrl} alt={c.name} />
                : <div className="m-thumb m-nophoto">No photo</div>}
              <div className="m-info">
                <b>{c.name}</b>
                <small>{(c.flavours || []).join(", ")}</small>
                {owner && (
                  <label className="m-photo-btn">
                    {c.imageUrl ? "Change photo" : "Add photo"}
                    <input type="file" accept="image/*" hidden disabled={busy}
                      onChange={(e) => changePhoto(c._id, e)} />
                  </label>
                )}
              </div>
              <span className="m-price">Rs {c.basePricePerKg} / kg</span>
            </div>
          ))}

          {owner && (
          <form className="m-form" onSubmit={handleAdd}>
            <h3>Add a cake</h3>
            <input placeholder="Name" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Price per kg" type="number" min="1" required value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input placeholder="Flavours, separated by commas" value={form.flavours}
              onChange={(e) => setForm({ ...form, flavours: e.target.value })} />
            <label className="m-photo-pick">
              {photo ? "Change photo" : "Choose a photo (optional)"}
              <input type="file" accept="image/*" hidden onChange={pickPhoto} />
            </label>
            {photo && <img className="m-preview" src={photo} alt="Preview" />}
            <button disabled={busy}>{busy ? "Saving..." : "Add cake"}</button>
          </form>
          )}
        </section>

        <section className="panel">
          <h2>Ingredient stock</h2>
          {stock.length === 0 && <p className="note">No ingredients yet.</p>}
          {stock.map((s) => {
            const low = s.stock <= (s.lowStockLevel || 0);
            return (
              <div key={s._id} className={low ? "m-row m-low" : "m-row"}>
                <div>
                  <b>{s.name}</b>
                  <small>{low ? "Low stock" : "In stock"}</small>
                </div>
                <div className="m-stock">
                  <span>{s.stock.toLocaleString()} {s.unit}</span>
                  {owner && (
                    <>
                      <input type="number" min="0" placeholder="New" value={edits[s._id] || ""}
                        onChange={(e) => setEdits({ ...edits, [s._id]: e.target.value })} />
                      <button type="button" onClick={() => handleSave(s._id)}>Save</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
