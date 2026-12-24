// All talking to the backend happens in this one file.
import axios from "axios";
import { mockOrders, mockMenu } from "./mockData.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Adds your login token to every request
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

export async function login(email, password) {
  if (USE_MOCK) return "mock-token";
  const res = await http.post("/auth/login", { email, password });
  return res.data.token;
}

export async function getOrders() {
  if (USE_MOCK) return mockOrders;
  const res = await http.get("/orders");
  return res.data;
}

export async function getMenu() {
  if (USE_MOCK) return mockMenu;
  const res = await http.get("/menu");
  return res.data;
}



// Tomorrow's baking plan: orders, kg booked, ingredients and warnings
export async function getPlan() {
  if (USE_MOCK) {
    return {
      date: "2026-12-14",
      usedKg: 6.5,
      maxKg: 20,
      warnings: ["Low stock: Cocoa powder need 900, have 400"],
      orders: [
        { _id: "1", customer: { name: "Sara" }, deliveryTime: "2026-12-14T11:00:00+05:00", items: [{ name: "Vanilla Cake", weightKg: 1.5 }] },
        { _id: "2", customer: { name: "Ali" }, deliveryTime: "2026-12-14T14:00:00+05:00", items: [{ name: "Red Velvet", weightKg: 3 }] },
        { _id: "3", customer: { name: "Hina" }, deliveryTime: "2026-12-14T17:00:00+05:00", items: [{ name: "Chocolate Cake", weightKg: 2 }] },
      ],
      shopping: [
        { ingredient: "Flour", unit: "g", needed: 2600, available: 10000, shortage: 0 },
        { ingredient: "Cocoa powder", unit: "g", needed: 900, available: 400, shortage: 500 },
      ],
    };
  }
  const res = await http.get("/planning/tomorrow");
  return res.data;
}

// All ingredients with their stock levels
export async function getIngredients() {
  if (USE_MOCK) {
    return [
      { _id: "i1", name: "Flour", unit: "g", stock: 5000, lowStockLevel: 1000 },
      { _id: "i2", name: "Cocoa Powder", unit: "g", stock: 150, lowStockLevel: 200 },
    ];
  }
  const res = await http.get("/ingredients");
  return res.data;
}

// Adds a new cake to the menu (owner only)
export async function addCake(cake) {
  if (USE_MOCK) return { _id: String(Date.now()), ...cake };
  const res = await http.post("/menu", cake);
  return res.data;
}

// Sets an ingredient's stock to a new amount (owner only)
export async function updateStock(id, stock) {
  if (USE_MOCK) return { _id: id, stock };
  const res = await http.put("/ingredients/" + id, { stock });
  return res.data;
}

// Draft orders waiting for the owner to approve
export async function getDrafts() {
  if (USE_MOCK) return mockOrders.filter((o) => o.status === "draft");
  const res = await http.get("/orders", { params: { status: "draft" } });
  return res.data;
}

// Moves an order to a new status, e.g. "confirmed" or "cancelled"
export async function updateOrderStatus(id, status) {
  if (USE_MOCK) return { _id: id, status };
  const res = await http.patch("/orders/" + id + "/status", { status });
  return res.data;
}


export async function getOrdersBy(params = {}) {
  if (USE_MOCK) {
    return mockOrders.filter(
      (o) => !params.status || o.status === params.status
    );
  }

  return (await http.get("/orders", { params })).data;
}

export async function setOrderStatus(id, status) {
  if (USE_MOCK) {
    return { _id: id, status };
  }

  return (await http.patch(`/orders/${id}/status`, { status })).data;
}

export async function getTomorrowPlan() {
  return (await http.get("/planning/tomorrow")).data;
}

export async function getSummary() {
  return (await http.get("/dashboard/summary")).data;
}

export async function createMenuItem(data) {
  const res = await http.post("/menu", data);
  return res.data;
}

export async function updateMenuItem(id, data) {
  const res = await http.put(`/menu/${id}`, data);
  return res.data;
}

export async function deleteMenuItem(id) {
  const res = await http.delete(`/menu/${id}`);
  return res.data;
}


export async function createOrder(data) {
  const res = await http.post("/orders", data);
  return res.data;
}
// Drafted payment reminders waiting for the owner
export async function getMessages() {
  if (USE_MOCK) {
    return [
      { _id: "m1", customerName: "Ali", type: "advance_due", amount: 2500,
        text: "Assalam o alaikum Ali, your cake order is confirmed. Please send the advance of Rs 2,500 so we can start baking. Thank you!" },
    ];
  }
  const res = await http.get("/messages");
  return res.data;
}

// Asks the server to draft reminders for orders that need one
export async function generateMessages() {
  if (USE_MOCK) return { created: 0 };
  const res = await http.post("/messages/generate");
  return res.data;
}

export async function sendMessage(id) {
  if (USE_MOCK) return { _id: id, status: "sent" };
  const res = await http.post("/messages/" + id + "/send");
  return res.data;
}

export async function skipMessage(id) {
  if (USE_MOCK) return { _id: id, status: "skipped" };
  const res = await http.post("/messages/" + id + "/skip");
  return res.data;
}

// Ask the owner chatbot a question. Returns the answer text.
export async function askAssistant(question) {
  if (USE_MOCK) return "(Demo mode) Turn off VITE_USE_MOCK to get real answers.";
  const res = await http.post("/assistant", { question });
  return res.data.answer;
}


// ---- Staff (owner only) ----
export async function getUsers() {
  if (USE_MOCK) {
    return [
      { _id: "1", name: "BakeDesk Owner", email: "owner@bakedesk.local", role: "owner" },
      { _id: "2", name: "Sara", email: "sara@bakery.com", role: "baker" },
    ];
  }
  const res = await http.get("/users");
  return res.data;
}

export async function addStaff(user) {
  if (USE_MOCK) return { _id: String(Date.now()), ...user };
  const res = await http.post("/auth/register", user);
  return res.data;
}

export async function removeUser(id) {
  if (USE_MOCK) return { message: "Account removed" };
  const res = await http.delete("/users/" + id);
  return res.data;
}

export async function resetPassword(id, password) {
  if (USE_MOCK) return { message: "Password changed" };
  const res = await http.patch("/users/" + id + "/password", { password });
  return res.data;
}

// Uploads a cake photo (owner only) and returns its web address
export async function uploadImage(dataUrl) {
  if (USE_MOCK) return dataUrl;
  const res = await http.post("/uploads/image", { image: dataUrl });
  return res.data.url;
}

// Emails tomorrow's shopping list to the owner
export async function emailShoppingList() {
  if (USE_MOCK) return { sent: true };
  const res = await http.post("/planning/email-list");
  return res.data;
}

// The owner's own message to the customer of an order
export async function sendCustomMessage(orderId, text) {
  if (USE_MOCK) return { sent: true };
  return (await http.post("/messages/custom", { orderId, text })).data;
}

export async function recordPayment(orderId, amount) {
  if (USE_MOCK) return { _id: orderId };
  return (await http.post(`/orders/${orderId}/payments`, { amount })).data;
}

export async function editOrder(orderId, data) {
  if (USE_MOCK) return { _id: orderId, ...data };
  return (await http.patch(`/orders/${orderId}`, data)).data;
}
