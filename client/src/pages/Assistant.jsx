import { useEffect, useRef, useState } from "react";
import { askAssistant } from "../api";
import "./Assistant.css";

const start = [
  { from: "bot", text: "Hi! Ask me about tomorrow's baking, unpaid orders, low stock or orders waiting for approval." },
];

const ideas = ["What do I bake tomorrow?", "Who has not paid?", "What is running low?"];

export default function Assistant() {
  const [messages, setMessages] = useState(start);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef(null);

  // Scroll to the newest message
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);

  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    setMessages((m) => [...m, { from: "me", text: question }]);
    setText("");
    setBusy(true);
    try {
      const answer = await askAssistant(question);
      setMessages((m) => [...m, { from: "bot", text: answer }]);
    } catch (err) {
      const why = err.response?.data?.error || "Could not reach the server. Is it running?";
      setMessages((m) => [...m, { from: "bot", text: "Sorry, something went wrong: " + why }]);
    }
    setBusy(false);
  }

  function send(e) {
    e.preventDefault();
    ask(text);
  }

  return (
    <>
      <h1>Ask BakeDesk</h1>
      <div className="chat">
        <div className="messages">
          {messages.map((m, i) => (
            <div key={i} className={"msg " + m.from} style={{ whiteSpace: "pre-line" }}>{m.text}</div>
          ))}
          {busy && <div className="msg bot">Thinking...</div>}
          <div ref={bottom} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          {ideas.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} disabled={busy}
              style={{ border: "1px solid #e9bccb", background: "#fff", color: "#c2326f", borderRadius: 999,
                padding: "6px 12px", cursor: "pointer", font: "700 13px Nunito, sans-serif" }}>
              {q}
            </button>
          ))}
        </div>
        <form className="chat-form" onSubmit={send}>
          <input placeholder="Ask about orders, stock or payments"
            value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
          <button disabled={busy}>Send</button>
        </form>
      </div>
    </>
  );
}
