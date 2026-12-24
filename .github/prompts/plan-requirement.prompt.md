---
name: Plan Backend Requirement
description: Analyze a Markdown requirement and produce a repository-grounded plan without changing code.
---

Use `backend-pbi-planner-orchestrator`.
Requirement file: ${input:requirementPath:Path under requirements/}
Context: ${input:context:Optional details}

Inspect the actual solution and produce a requirement summary, criteria-to-task mapping, impacted services/projects, dependencies, sequence, test strategy, stated non-functional requirements, risks, approvals, assumptions, and questions. Do not implement, invent missing criteria, assume ADO/MCP or a Story Cache, or mark unknown design decisions as approved.
