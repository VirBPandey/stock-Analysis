---
name: Refactor Backend Code
description: Plan and coordinate a small behavior-preserving backend refactor.
---

Use `backend-refactor-orchestrator`.
Target: ${input:target:Service, class, or component}
Reason: ${input:reason:Why refactor?}

Inspect callers and tests. Define behavior-preservation constraints and a small plan before editing. After approval, implement only the requested scope, add/run focused regression tests, and request read-only review. Do not combine unrelated features or change contracts, schema, migrations, auth policy, dependencies, framework, or infrastructure without approval.
