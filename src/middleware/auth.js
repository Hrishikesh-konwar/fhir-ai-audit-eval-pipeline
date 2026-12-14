import { config } from "../config/env.js";

export function requireApiKey(req, res, next) {
  // Allow unauthenticated local testing if SERVICE_API_KEY is not configured
  if (!config.apiKey) {
    return next();
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || token !== config.apiKey) {
    return res.status(401).json({
      code: "UNAUTHORIZED",
      message: "Missing or invalid Bearer API token",
    });
  }

  return next();
}
