# Backend AI-Assisted Change Definition of Done

## Requirement

- [ ] Requirement file or explicit user request identified.
- [ ] Acceptance criteria and scope understood; unknown behavior called out, not invented.
- [ ] Relevant repository architecture and service patterns inspected.

## Implementation

- [ ] Change is limited to the requested service(s) and behavior.
- [ ] Existing service boundaries, API behavior, and compatibility are preserved unless explicitly changed.
- [ ] Validation, errors, authorization, async/cancellation, logging, and persistence implications were considered where relevant.
- [ ] No unapproved migration/schema/data, breaking contract, auth-policy, dependency, framework, infrastructure, deployment, or destructive change.

## Tests and review

- [ ] Focused tests cover introduced or fixed behavior.
- [ ] Tests use isolated data and do not touch developer databases or uncontrolled services.
- [ ] Relevant tests/build were run when available; exact commands and actual outcomes are reported.
- [ ] Independent review findings are addressed or listed for the developer.

## Delivery and approval

- [ ] Changed files, requirement coverage, assumptions, risks, approvals, and outstanding checks are summarized.
- [ ] Developer inspected the full diff and approves it; CI and branch protection are satisfied before merge.

An agent's instruction is not an enforcement mechanism. Tool permissions, CI, branch protection, and human approval remain necessary.
