import express from "express";
import { config } from "./config/env.js";
import { securityHeaders, corsPolicy, apiRateLimiter } from "./middleware/security.js";
import routes from "./routes/index.js";
import { notFoundHandler, globalErrorHandler } from "./middleware/errorHandler.js";

const app = express();

// Trust proxy headers when deployed behind GCP Cloud Run / Load Balancers
app.set("trust proxy", 1);

app.use(securityHeaders);
app.use(corsPolicy);
app.use(express.json({ limit: "256kb" }));
app.use("/v1", apiRateLimiter);

app.use(routes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

const server = app.listen(config.port, () => {
  console.log(JSON.stringify({ level: "INFO", event: "server_started", port: config.port }));
});

process.on("SIGTERM", () => {
  console.log(JSON.stringify({ level: "INFO", event: "sigterm_received_shutting_down" }));
  server.close(() => process.exit(0));
});
