// Who is logged in? The role is stored inside the login token.
export function getRole() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return "guest";
    if (token === "mock-token") return "owner"; // demo mode
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    return payload.role || "user";
  } catch {
    return "user";
  }
}

export const isOwner = () => getRole() === "owner";
