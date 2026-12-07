import { useState } from "react";
import "./Plan.css";

// Sample data for now. Later this comes from Eman's API (GET /api/planning/tomorrow).
const warning = "Warning: 22 kg booked, capacity is 20 kg. Low stock: Cocoa powder.";

// time, what, colour
const slots = [
  ["11:00 am", "Vanilla 1.5 kg, Sara", "#f9d9dc"],
  ["2:00 pm", "Red velvet 3 kg, Ali", "#e6d9fd"],
  ["5:00 pm", "Chocolate 2 kg, Hina", "#cdefdf"],
];

// name, amount ("low" means low stock)
const ingredients = [
  ["Flour", "2,600 g"],
  ["Butter", "1,200 g"],
  ["Cocoa powder", "low"],
];

export default function Plan() {
  const [sent, setSent] = useState(false);

  return (
    <>
      <h1>Tomorrow's baking plan</h1>
      <div className="warning">{warning}</div>

      <div className="plan-grid">
        <section className="panel">
          <h2>Orders by time</h2>
          {slots.map(([time, what, color]) => (
            <div key={time} className="slot" style={{ background: color }}>
              <b>{time}</b> {what}
            </div>
          ))}
        </section>

        <section className="panel">
          <h2>Ingredients needed</h2>
          {ingredients.map(([name, amount]) => (
            <div key={name} className={amount === "low" ? "ing low" : "ing"}>
              <span>{name}</span>
              <b>{amount === "low" ? "Low stock" : amount}</b>
            </div>
          ))}
          {sent ? (
            <p className="sent">Sent (sample only)</p>
          ) : (
            <button className="send" onClick={() => setSent(true)}>
              Email list and supplier message
            </button>
          )}
        </section>
      </div>
    </>
  );
}
