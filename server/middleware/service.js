
import { auth } from "./auth.js";

export function serviceOrAuth(req, res, next) {
  const key = process.env.SERVICE_API_KEY;
  if (key && req.headers["x-service-key"] === key) {
    req.user = { role: "service" };
    return next();
  }

  return auth(req, res, next);
}
