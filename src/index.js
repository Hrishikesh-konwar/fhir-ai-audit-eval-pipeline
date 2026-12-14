import express from "express";
import { ExtractionRequestSchema } from "./schemas.js";
import { scrubPhi } from "./redactor.js";
import { extractAuditEvent } from "./extractor.js";

const app = express();
app.use(express.json({ limit: "256kb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "fhir-ai-audit-eval-pipeline" });
});

app.post("/v1/audit/extract", async (req, res) => {
  const parsedBody = ExtractionRequestSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Invalid request payload",
      details: parsedBody.error.flatten(),
    });
  }

  const { rawLogText, correlationId } = parsedBody.data;

  try {
    const sanitized = scrubPhi(rawLogText);
    const { event, latencyMs } = await extractAuditEvent(sanitized);

    console.log(
      JSON.stringify({
        level: "INFO",
        event: "audit_extracted",
        correlationId,
        action: event.action,
        isAnomalous: event.isAnomalous,
        latencyMs,
      })
    );

    return res.status(200).json({
      correlationId,
      redactedInputPreview: sanitized.slice(0, 120),
      extractedEvent: event,
      latencyMs,
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "ERROR",
        event: "audit_extraction_failed",
        correlationId,
        error: error instanceof Error ? error.message : "Unknown error",
      })
    );
    return res.status(502).json({
      code: "EXTRACTION_FAILED",
      message: "Unable to process audit event extraction",
      correlationId,
    });
  }
});

const PORT = Number(process.env.PORT) || 8080;
app.listen(PORT, () => {
  console.log(JSON.stringify({ level: "INFO", event: "server_started", port: PORT }));
});
