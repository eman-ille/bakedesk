import { useEffect, useRef, useState } from "react";
import "./Assistant.css";

// Sample conversation. Later the answers come from Eman's chatbot API.
const start = [
  { from: "me", text: "What do I bake tomorrow?" },
  { from: "bot", text: "Three orders: Vanilla 1.5 kg at 11 am, Red velvet 3 kg at 2 pm, Chocolate 2 kg at 5 pm. Cocoa powder is running low." },
  { from: "me", text: "Who has not paid?" },
  { from: "bot", text: "Omar has a balance due on today's order." },
];

export default function Assistant() {
  const [messages, setMessages] = useState(start);
  const [text, setText] = useState("");
  const bottom = useRef(null);

  // Scroll to the newest message
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  function send(e) {
    e.preventDefault();
    const question = text.trim();
    if (!question) return;
    setMessages([
      ...messages,
      { from: "me", text: question },
      { from: "bot", text: "I am not connected yet. Soon I will answer from your real orders." },
    ]);
    setText("");
  }

  return (
    <>
      <h1>Ask BakeDesk</h1>
      <div className="chat">
        <div className="messages">
          {messages.map((m, i) => (
            <div key={i} className={"msg " + m.from}>{m.text}</div>
          ))}
          <div ref={bottom} />
        </div>
        <form className="chat-form" onSubmit={send}>
          <input placeholder="Ask about orders, stock or payments"
            value={text} onChange={(e) => setText(e.target.value)} />
          <button>Send</button>
        </form>
      </div>
    </>
  );
}
