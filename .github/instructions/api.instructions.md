---
applyTo: "backend-microservices/**/*Controller.cs,backend-microservices/**/Dtos/**/*.cs"
---

# ASP.NET Core API

- Follow the existing controller and route conventions; do not introduce a different endpoint style without need.
- Keep controller actions focused and use existing service/client seams where appropriate; do not assume an Application layer exists.
- Use explicit request/response contracts and avoid exposing persistence entities unless that is an established contract.
- Validate input at boundaries, preserve existing error response behavior, and use correct HTTP status semantics.
- Do not weaken authentication/authorization. Flag breaking API changes for explicit approval.
- Consider pagination and payload limits for collection endpoints when relevant; do not invent new contracts or behavior.
