# Backend Agent Routing Matrix

The Intent Router classifies the requested outcome and selects the smallest suitable orchestrator. Orchestrators coordinate; specialists perform focused execution.

| Request outcome | Orchestrator | Typical specialists |
|---|---|---|
| Feature/API implementation | `backend-code-orchestrator` | `backend-code-specialist`, `database-specialist` only if approved persistence work is needed, `test-specialist`, `review-specialist`; add `security-specialist` if relevant |
| Test creation or test failure | `backend-test-orchestrator` | `test-specialist` |
| Correctness/quality review | `backend-review-orchestrator` | `review-specialist`; `security-specialist` only if warranted |
| Security assessment | `backend-security-orchestrator` | `security-specialist` |
| Behavior-preserving refactor | `backend-refactor-orchestrator` | `backend-code-specialist`, `test-specialist`, `review-specialist` |
| API/developer documentation | `backend-doc-orchestrator` | `documentation-specialist` |
| Requirement breakdown | `backend-pbi-planner-orchestrator` | `planning-specialist` |

## Routing rules

- Route by requested outcome, not a single keyword. Do not send all requests through every orchestrator.
- For combined implementation/tests/review, the code orchestrator sequences the specialists.
- "Review and fix" is ambiguous about write permission: review first and request approval before changing code.
- Ask a focused question when ambiguity changes behavior, scope, compatibility, or approval needs.
- Requirements are Markdown files under `requirements/`. There is no configured Azure DevOps connection or JSON story cache; request the requirement text if it is not in the repository.
- If delegation is unavailable, state which orchestrator the developer should select manually. Do not claim a delegate ran when it did not.
