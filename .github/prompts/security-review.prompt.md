---
name: Security Review Backend
description: Coordinate a read-only security review of backend changes or endpoints.
---

Use `backend-security-orchestrator`.
Scope: ${input:scope:Endpoints, files, service, or feature}

Review relevant authentication/authorization, object-level access, validation, injection, sensitive data, secrets, logging, exception handling, dependencies, and outbound HTTP risks. Provide severity, evidence, realistic impact, remediation, and validation status. Do not modify code or policy and do not claim formal compliance from source review.
