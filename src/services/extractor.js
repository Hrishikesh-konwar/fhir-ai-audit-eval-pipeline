import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { FhirAuditExtractionSchema } from "../schemas/schemas.js";

const SYSTEM_PROMPT = `
You are a HIPAA Healthcare Compliance & FHIR R4 Audit Specialist.
Extract structured FHIR AuditEvent attributes from raw, unstructured clinical system logs.
Flag anomalous behavior such as bulk Patient exports outside clinical hours, unauthorized role access, or repeated failed lookups.
`.trim();

export async function extractAuditEvent(sanitizedText) {
  const start = performance.now();
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    const lower = sanitizedText.toLowerCase();
    const isAnomalous = ["bulk", "unauthorized", "denied", "02:00", "export"].some((kw) =>
      lower.includes(kw)
    );

    const event = {
      resourceType: "AuditEvent",
      action: lower.includes("read") || lower.includes("viewed") ? "R" : "E",
      outcome: lower.includes("denied") || lower.includes("unauthorized") ? "8" : "0",
      actorRole: lower.includes("dr.") || lower.includes("nurse") ? "Clinician" : "SystemService",
      targetResource: lower.includes("observation") ? "Observation" : "Patient",
      isAnomalous,
      anomalyReason: isAnomalous ? "Unusual access pattern or denied authorization detected" : null,
      confidenceScore: 0.95,
    };

    return { event, latencyMs: Number((performance.now() - start).toFixed(2)) };
  }

  const client = new OpenAI({ apiKey });
  const completion = await client.beta.chat.completions.parse({
    model: process.env.LLM_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: sanitizedText },
    ],
    response_format: zodResponseFormat(FhirAuditExtractionSchema, "fhir_audit_event"),
    temperature: 0,
  });

  const parsed = completion.choices[0]?.message?.parsed;
  if (!parsed) {
    throw new Error("Failed to parse structured FHIR AuditEvent from LLM response");
  }

  return { event: parsed, latencyMs: Number((performance.now() - start).toFixed(2)) };
}
