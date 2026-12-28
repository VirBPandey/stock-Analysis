# Backend requirements

This folder is the lightweight, version-controlled backlog for `backend-microservices`; it does not depend on Azure DevOps.

## Create a requirement

1. Copy `REQUIREMENT_TEMPLATE.md`.
2. Save it as `REQ-NNN-short-title.md`, using the next unused number.
3. Describe the goal and expected behavior in plain language. The acceptance criteria should be observable and testable.
4. Leave unknown behavior as an open question. Do not mark the requirement `Ready` until those questions are resolved.
5. Commit the requirement alongside the implementation when appropriate so the decision and its code remain traceable.

You can draft rough notes first and use the **Capture Backend Requirement** prompt to structure them. The agent must preserve your intent and surface ambiguity rather than inventing requirements.

## Status values

- `Draft`: still being clarified
- `Ready`: acceptance criteria and scope are clear enough to implement
- `In Progress`: implementation has started
- `Done`: implementation and required verification are complete

## Implementation workflow

Use **Implement Backend Requirement** with a `Ready` requirement. The orchestrator plans and coordinates; implementation, test, and review agents have separate roles. Review the diff yourself before accepting it. Instructions and agent profiles guide behavior but do not replace tool permissions, CI, or human review.
