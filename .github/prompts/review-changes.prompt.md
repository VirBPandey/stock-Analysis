---
name: Review Backend Changes
description: Perform a read-only review of backend microservices changes.
---

Use `backend-review-orchestrator`.
Scope: ${input:scope:Diff, files, service, or feature}
Requirement: ${input:requirementPath:Optional requirement file}

Review correctness, service boundaries, API compatibility, validation, security where relevant, persistence, performance, observability, and tests. Provide severity, evidence, file/line where verified, impact, and remediation. Do not edit files or claim unrun checks passed; distinguish confirmed defects from questions and suggestions.
