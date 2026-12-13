import { useEffect, useState } from "react";
import { getDrafts, updateOrderStatus } from "../api.js";
import "./Approvals.css";

// Tag colours, in order: cake, weight, time, missing info
const tagColors = ["#f9d9dc", "#e6d9fd", "#cdefdf", "#fef0b7"];

// Turns one order from the API into the words and tags shown on the card
function describe(order) {
  const item = order.items?.[0];
  const tags = [];
  if (item) {
    tags.push(item.name || item.flavour || "Cake");
    tags.push(item.weightKg + " kg");
  }
  if (order.deliveryTime) {
    tags.push(
      new Date(order.deliveryTime).toLocaleString([], {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    );
  }
  if (!order.address) tags.push("Address missing");
  return tags;
}

export default function Approvals() {
  const [drafts, setDrafts] = useState([]);
  const [decisions, setDecisions] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDrafts()
      .then(setDrafts)
      .catch((err) => setError(err.response?.data?.error || "Could not load drafts"))
      .finally(() => setLoading(false));
  }, []);

  async function decide(id, status, label) {
    setError("");
    try {
      await updateOrderStatus(id, status);
      setDecisions({ ...decisions, [id]: label });
    } catch (err) {
      setError(err.response?.data?.error || "Could not save your decision");
    }
  }

  return (
    <>
      <h1>Approval queue</h1>

      {loading && <p className="note">Loading drafts...</p>}
      {error && <p className="note" style={{ color: "#b00020" }}>{error}</p>}

      <div className="queue">
        {!loading && !error && drafts.length === 0 && (
          <p className="note">No drafts waiting for approval.</p>
        )}

        {drafts.map((d) => (
          <section key={d._id} className="draft">
            <div>
              <p className="bubble">
                {d.rawMessage || "Order for " + (d.customer?.name || "a customer")}
              </p>
              <div className="tags">
                {describe(d).map((tag, i) => (
                  <span key={tag} style={{ background: tagColors[i] }}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="quote">
              <small>Price calculated by code</small>
              <strong>Rs {(d.total ?? 0).toLocaleString()}</strong>
              {decisions[d._id] ? (
                <p className="decision">{decisions[d._id]}</p>
              ) : (
                <div className="actions">
                  <button className="reject" onClick={() => decide(d._id, "cancelled", "Rejected")}>Reject</button>
                  <button className="approve" onClick={() => decide(d._id, "confirmed", "Approved")}>Approve</button>
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="handover">
          Complaint passed to a human: "Cake was late yesterday". Open in inbox. (Sample, not connected yet)
        </div>
      </div>
    </>
  );
}
