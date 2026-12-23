import { useEffect, useState } from "react";
import { getMessages, generateMessages, sendMessage, skipMessage } from "../api.js";
import "./Messages.css";

const typeStyle = {
  advance_due: ["Advance due", "#fef0b7"],
  balance_due: ["Balance due", "#fdd8c6"],
};

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMessages()
      .then(setMessages)
      .catch((err) => setError(err.response?.data?.error || "Could not load messages"))
      .finally(() => setLoading(false));
  }, []);

  async function check() {
    setError("");
    setInfo("");
    try {
      const result = await generateMessages();
      setMessages(await getMessages());
      setInfo(result.created ? `${result.created} new reminder(s) drafted.` : "No new reminders needed.");
    } catch (err) {
      setError(err.response?.data?.error || "Could not check for reminders");
    }
  }

  async function handle(id, action, label) {
    setError("");
    try {
      await action(id);
      setMessages(messages.filter((m) => m._id !== id));
      setInfo(label);
    } catch (err) {
      setError(err.response?.data?.error || "That did not work");
    }
  }

  return (
    <>
      <div className="msg-head">
        <h1>Messages</h1>
        <button className="msg-check" onClick={check}>Check for reminders</button>
      </div>
      <p className="note">
        Drafted payment reminders wait here for your approval. Press Send once you have
        sent the reminder to the customer, or Skip to ignore it.
      </p>

      {loading && <p className="note">Loading messages...</p>}
      {error && <p className="note" style={{ color: "#b00020" }}>{error}</p>}
      {info && <p className="note">{info}</p>}

      <div className="msg-list">
        {!loading && messages.length === 0 && <p className="note">No messages waiting.</p>}

        {messages.map((m) => {
          const [label, color] = typeStyle[m.type] || [m.type, "#eeeeee"];
          return (
            <section key={m._id} className="msg-card">
              <div className="msg-body">
                <div className="msg-top">
                  <b>{m.customerName}</b>
                  <span className="msg-pill" style={{ background: color }}>{label}</span>
                  <span className="msg-amount">Rs {(m.amount ?? 0).toLocaleString()}</span>
                </div>
                <p className="msg-text">{m.text}</p>
              </div>
              <div className="msg-actions">
                <button className="skip" onClick={() => handle(m._id, skipMessage, "Message skipped.")}>Skip</button>
                <button className="send" onClick={() => handle(m._id, sendMessage, "Marked as sent.")}>Send</button>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
