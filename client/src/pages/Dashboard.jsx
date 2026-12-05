// Sample data for now. Later this comes from Eman's API.
const stats = [
  ["Today's orders", "6", "#f9d9dc"],
  ["Waiting for approval", "3", "#e6d9fd"],
  ["Capacity today", "14 / 20 kg", "#cdefdf"],
  ["Low stock", "2 items", "#fef0b7"],
];

// name, bar height in pixels, colour
const sales = [
  ["Chocolate", 180, "#e74f88"],
  ["Red velvet", 126, "#b59bfe"],
  ["Vanilla", 90, "#7fd5b0"],
  ["Custom", 63, "#fec389"],
];

const alerts = [
  ["Low stock: Cocoa powder, Butter", "#fdd8c6"],
  ["Unpaid balances: 2 orders", "#fef0b7"],
  ["3 drafts need your approval", "#e6d9fd"],
];

export default function Dashboard() {
  return (
    <>
      <h1>Good morning, Owner</h1>
      <p className="note">Sample data for the mockup</p>

      <div className="stats">
        {stats.map(([label, value, color]) => (
          <div key={label} className="stat" style={{ background: color }}>
            {label}
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Weekly sales by cake</h2>
          <div className="bars">
            {sales.map(([name, height, color]) => (
              <div key={name}>
                <div className="bar-area">
                  <div className="bar" style={{ height, background: color }} />
                </div>
                <span className="bar-label">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Needs attention</h2>
          {alerts.map(([text, color]) => (
            <div key={text} className="alert" style={{ background: color }}>{text}</div>
          ))}
        </section>
      </div>
    </>
  );
}
