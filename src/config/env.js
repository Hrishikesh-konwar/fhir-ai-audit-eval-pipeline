export const config = {
  port: Number(process.env.PORT) || 8080,
  nodeEnv: process.env.NODE_ENV || "development",
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:3000").split(","),
  apiKey: process.env.SERVICE_API_KEY || "", // Leave empty in dev to bypass, set in prod
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX) || 100,
};