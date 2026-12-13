
import { auth } from "./auth.js";

export function serviceOrAuth(req, res, next) {
  if (
    req.headers["x-service-key"] === process.env.SERVICE_API_KEY
  ) {
    req.user = { role: "service" };
    return next();
  }

  return auth(req, res, next);
}
