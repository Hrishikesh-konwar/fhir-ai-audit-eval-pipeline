import { z } from "zod";

export const AuditActionEnum = z.enum(["C", "R", "U", "D", "E"]);
export const AuditOutcomeEnum = z.enum(["0", "4", "8", "12"]);

export const FhirAuditExtractionSchema = z.object({
  resourceType: z.literal("AuditEvent").default("AuditEvent"),
  action: AuditActionEnum.describe(
    "FHIR AuditEvent action code: C=Create, R=Read, U=Update, D=Delete, E=Execute"
  ),
  outcome: AuditOutcomeEnum.describe(
    "FHIR outcome code: 0=Success, 4=Minor failure, 8=Serious failure, 12=Major failure"
  ),
  actorRole: z
    .string()
    .describe("Sanitized clinical or system role (no raw names)"),
  targetResource: z
    .string()
    .describe("Accessed FHIR resource type (e.g., Patient, Observation, MedicationRequest)"),
  isAnomalous: z
    .boolean()
    .describe("True if access pattern violates standard clinical workflow"),
  anomalyReason: z
    .string()
    .nullable()
    .describe("Concise explanation if anomalous, otherwise null"),
  confidenceScore: z.number().min(0).max(1),
});

export const ExtractionRequestSchema = z.object({
  rawLogText: z.string().min(10).max(10000),
  correlationId: z.string().min(3).max(128),
});
