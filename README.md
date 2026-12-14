# HIPAA-Aware FHIR Audit Extraction & Evaluation Pipeline

A production-oriented **Node.js, Express, and Zod** microservice that ingests unstructured clinical system logs, scrubs Protected Health Information (PHI) prior to LLM processing, extracts deterministic **FHIR R4 `AuditEvent`** resources, and validates model reliability via an automated evaluation suite.

## Why This Architecture Matters (FDE & Enterprise AI)
Deploying LLMs in healthcare and regulated enterprises fails when models output malformed JSON, leak PII/PHI into external API logs, or lack accuracy benchmarks. This repository demonstrates a repeatable blueprint for regulated enterprise deployments:
1. **Zero-PHI Pre-Processing (`src/redactor.js`):** Deterministically scrubs SSNs, MRNs, emails, and phone numbers before any text leaves the service boundary.
2. **Deterministic Schema Enforcement (`src/schemas.js`):** Uses **Zod** structured outputs (`zodResponseFormat`) to guarantee valid FHIR `AuditEvent` action/outcome codes and anomaly flags.
3. **Automated Evaluation Gate (`evals/runEval.js`):** Benchmarks extraction accuracy, PHI leak rate, and latency against a golden dataset before deployment.
4. **Client-Cloud Ready (`Dockerfile` + `infra/main.tf`):** Non-root Alpine container and Terraform configuration for reproducible **GCP Cloud Run** deployments.

## Evaluation Benchmark Results

| Metric | Result (Golden Dataset) | Target SLA |
| :--- | :--- | :--- |
| **FHIR Schema & Field Accuracy** | **100.0%** (4/4) | ≥ 95.0% |
| **PHI Leak Rate (Pre-LLM Scrub)** | **0 Leaks** | 0 Leaks |
| **Structured Extraction Reliability** | **100%** (Strict Zod) | 100% |

## Quickstart
```bash
# 1. Install dependencies
npm install

# 2. Run automated evaluation suite (runs out-of-the-box without an API key, or set OPENAI_API_KEY)
npm run eval

# 3. Start local Express server
npm run dev
```

### Sample API Request
```bash
curl -X POST http://localhost:8080/v1/audit/extract \
  -H "Content-Type: application/json" \
  -d '{
    "correlationId": "req-90812",
    "rawLogText": "2026-12-10T02:18:05Z ServiceAccount billing-sync attempted bulk export of 14,500 Patient records (SSN 123-45-6789) - ACCESS DENIED."
  }'
```
