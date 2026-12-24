---
applyTo: "backend-microservices/**/tests/**/*.cs,backend-microservices/**/*.Tests/**/*.cs,backend-microservices/**/*.Test/**/*.cs"
---

# Tests

- Follow the existing test framework and conventions; do not add/switch frameworks without approval.
- Test observable behavior and acceptance criteria, including relevant boundaries and failures.
- Keep unit tests deterministic and isolated; mock external service boundaries. Integration tests must provision isolated resources and clean them up.
- Never access checked-in or developer SQLite databases or uncontrolled external services.
- Do not delete, skip, or weaken assertions to make a test pass. Report exact commands and actual results.
