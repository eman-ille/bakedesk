import jwt from "jsonwebtoken";

export function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
}

export const onlyOwner = (req, res, next) =>
  req.user.role === "owner" ? next() : res.status(403).json({ error: "Owner only" });