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


