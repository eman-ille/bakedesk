// Fake orders, shaped like the Order model in the guide
export const mockOrders = [
  { _id: "1", customer: { name: "Ali" }, items: [{ name: "Chocolate Cake", weightKg: 2 }],
    deliveryTime: "2026-12-06T17:00:00", status: "draft", total: 5000 },
  { _id: "2", customer: { name: "Sara" }, items: [{ name: "Red Velvet", weightKg: 3 }],
    deliveryTime: "2026-12-07T14:00:00", status: "confirmed", total: 8400 },
  { _id: "3", customer: { name: "Hina" }, items: [{ name: "Vanilla Cake", weightKg: 1.5 }],
    deliveryTime: "2026-12-08T18:00:00", status: "ready", total: 3300 },
];
export const mockMenu = [
  { _id: "1", name: "Chocolate Cake", basePricePerKg: 2500, flavours: ["chocolate"] },
  { _id: "2", name: "Vanilla Cake", basePricePerKg: 2200, flavours: ["vanilla"] },
  { _id: "3", name: "Red Velvet", basePricePerKg: 2800, flavours: ["red velvet"] },
];