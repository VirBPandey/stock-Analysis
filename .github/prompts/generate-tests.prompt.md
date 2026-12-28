---
name: Generate Backend Tests
description: Create or improve focused isolated tests for existing backend behavior.
---

Use `backend-test-orchestrator`.
Target: ${input:target:Class, endpoint, service, or feature}
Criteria/context: ${input:criteria:Requirement acceptance criteria or behavior}

Inspect the existing test project and conventions. Cover relevant success, validation, boundary, error, and authorization behavior. Do not change production code, weaken assertions, or use checked-in/developer SQLite databases or uncontrolled external services. Run tests if possible and report exact commands/results; do not claim unrun tests passed.
