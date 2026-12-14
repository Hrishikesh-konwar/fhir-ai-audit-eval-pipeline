import { Router } from "express";
import { z } from "zod";
import { ExtractionRequestSchema } from "../schemas.js";
import { scrubPhi } from "../redactor.js";
import { extractAuditEvent } from "../extractor.js";
import { requireApiKey } from "../middleware/auth.js";

const router = Router();

const BatchExtractionSchema = z.object({
  items: z.array(ExtractionRequestSchema).min(1).max(25),
});

router.post("/extract", requireApiKey, async (req, res, next) => {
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
    return next(error);
  }
});

router.post("/batch", requireApiKey, async (req, res, next) => {
  const parsedBatch = BatchExtractionSchema.safeParse(req.body);
  if (!parsedBatch.success) {
    return res.status(400).json({
      code: "VALIDATION_ERROR",
      message: "Invalid batch payload (1-25 items allowed)",
      details: parsedBatch.error.flatten(),
    });
  }

  try {
    const results = await Promise.all(
      parsedBatch.data.items.map(async ({ rawLogText, correlationId }) => {
        const sanitized = scrubPhi(rawLogText);
        const { event, latencyMs } = await extractAuditEvent(sanitized);
        return { correlationId, extractedEvent: event, latencyMs };
      })
    );

    return res.status(200).json({ count: results.length, results });
  } catch (error) {
    return next(error);
  }
});

export default router;
