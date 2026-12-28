# Backend Microservices Architecture Context

This document records verified starting context for Copilot agents. Source code, project files, and the applicable approved requirement take precedence; agents must inspect current code before a significant change.

## Identity and scope

- Initial target: `backend-microservices/StockAnalysisMicroservices.sln`.
- Runtime baseline: .NET 8 / ASP.NET Core.
- Separate project: `backend/` is not part of this target unless a requirement explicitly names it.
- The target is a service-oriented solution, not a Clean Architecture solution with separate Domain, Application, and Infrastructure projects.

## Projects and responsibilities

| Project | Current responsibility | Data/communication |
|---|---|---|
| AuthService | Login, seeded users, JWT issuance | Own SQLite database |
| StockService | Stock fundamentals and CRUD | Own SQLite database |
| PortfolioService | Transactions, target prices, analysis, sold shares, P&L | Own SQLite database; calls StockService through an HTTP client |
| Gateway | YARP routing and CORS | Routes client requests to services |
| Shared | Shared authentication and JSON helpers | Referenced by services |
| `tests/Shared.Tests` | Shared-library automated tests | xUnit; isolated test data |

Verify project files, actual registrations, database setup, route config, and tests before relying on this summary.

## Verified technology choices

| Concern | Current baseline |
|---|---|
| API | ASP.NET Core controllers |
| Framework | .NET 8 |
| Persistence | EF Core with service-owned SQLite databases |
| Service communication | HTTP client; PortfolioService calls StockService |
| Gateway | YARP |
| Tests | xUnit in `backend-microservices/tests/Shared.Tests` |
| Local build/test | `dotnet build StockAnalysisMicroservices.sln`; `dotnet test StockAnalysisMicroservices.sln` from `backend-microservices/` |
| Cloud/IaC | No AWS/IaC target established by the current solution; do not assume one |

## Change boundaries

- Keep service ownership and existing API contracts stable unless the requirement explicitly changes them.
- Shared changes can affect multiple services; inspect all call sites and build/test the solution.
- Schema, migration, API compatibility, authentication/authorization, production dependencies, infrastructure, deployment, and destructive data changes require explicit approval.
- There is no configured ADO MCP integration or JSON Story Cache. Requirements are Markdown files under `requirements/`.

## Unknowns

Do not infer architecture goals, cloud provider, deployment model, SLOs, security classifications, or business rules absent from code or an approved requirement. Ask when an unknown materially affects the design.
