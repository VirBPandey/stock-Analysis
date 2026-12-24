---
name: Implement Backend Requirement
description: Plan and coordinate an approved backend feature using the specialist workflow.
---

Use `intent-router`, or select `backend-code-orchestrator` if delegation is unavailable.
Requirement file: ${input:requirementPath:Path under requirements/}
Task/context: ${input:context:Optional details}

Inspect the requirement and actual repository architecture. Map acceptance criteria, delegate the approved implementation, tests, and independent review. Use `database-specialist` only when approved persistence work is necessary. Do not change migrations, schema/data, secrets, auth policy, public compatibility, dependencies, framework, or infrastructure without explicit approval. Report changed files, commands actually run, results, assumptions, risks, and approvals.
