import { useState } from "react";
import "./Approvals.css";

// Sample data for now. Later this comes from Eman's API.
const drafts = [
  {
    id: 1,
    message: "Bhai, 2 kg chocolate cake chahiye kal 5 baje",
    tags: ["Chocolate", "2 kg", "Tomorrow 5pm", "Address missing"],
    price: "Rs 5,000",
  },
  {
    id: 2,
    message: "Red velvet 3 kg Sunday 2pm DHA Lahore, message Happy Birthday Ali",
    tags: ["Red velvet", "3 kg", "Sunday 2pm"],
    price: "Rs 8,400",
  },
];

// Tag colours, in order: cake, weight, time, missing info
const tagColors = ["#f9d9dc", "#e6d9fd", "#cdefdf", "#fef0b7"];

export default function Approvals() {
  // Remembers which button was clicked (resets when the page reloads)
  const [decisions, setDecisions] = useState({});

  function decide(id, result) {
    setDecisions({ ...decisions, [id]: result });
  }

  return (
    <>
      <h1>Approval queue</h1>

      <div className="queue">
        {drafts.map((d) => (
          <section key={d.id} className="draft">
            <div>
              <p className="bubble">{d.message}</p>
              <div className="tags">
                {d.tags.map((tag, i) => (
                  <span key={tag} style={{ background: tagColors[i] }}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="quote">
              <small>Price calculated by code</small>
              <strong>{d.price}</strong>
              {decisions[d.id] ? (
                <p className="decision">{decisions[d.id]}</p>
              ) : (
                <div className="actions">
                  <button className="reject" onClick={() => decide(d.id, "Rejected")}>Reject</button>
                  <button className="approve" onClick={() => decide(d.id, "Approved")}>Approve</button>
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="handover">
          Complaint passed to a human: "Cake was late yesterday". Open in inbox.
        </div>
      </div>
    </>
  );
}

