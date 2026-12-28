# Stock Analysis Microservices

This folder contains a separate backend that does not modify the existing
`backend` project.

## Services

| Service | Port | Database | Responsibility |
| --- | --- | --- | --- |
| AuthService | 5101 | `auth.db` | Login, seeded users, JWT issuance |
| StockService | 5102 | `stocks.db` | Stock fundamentals and CRUD |
| PortfolioService | 5103 | `portfolio.db` | Transactions, target prices, portfolio analysis, sold shares, P&L |
| Gateway | 5120 | None | YARP API gateway and CORS |

The SQLite database files are created automatically by each service on startup.
They are local development databases and are ignored by Git.

## Run

Prerequisites:

- .NET 8 SDK
- Node.js for the existing React frontend

From this folder:

```powershell
dotnet restore
dotnet build StockAnalysisMicroservices.sln
dotnet test StockAnalysisMicroservices.sln
.\start-all.ps1
```

The script opens a separate terminal for each service. The YARP gateway is
available at `http://localhost:5120`.

The existing React frontend already defaults to
`http://localhost:5120/api`, so no frontend API URL change is required.

## Seeded Login

| Username | Password | Role |
| --- | --- | --- |
| `admin` | `admin` | `admin` |
| `user` | `password` | `user` |

The frontend requires the `admin` role for portfolio routes. Use `admin` to
test stock creation, portfolio transactions, sold shares, and portfolio
analysis.

## Gateway Routes

| Frontend path | Destination |
| --- | --- |
| `/api/auth/*` | AuthService |
| `/api/stocks/*` | StockService |
| `/api/portfolio/*` | PortfolioService |
| `/api/soldshares/*` | PortfolioService |

The gateway forwards the bearer token to the destination service.

## Main API Endpoints

Authentication:

- `POST /api/auth/mock-entra/token`
- `POST /api/auth/login`

Stock analysis:

- `GET /api/stocks`
- `GET /api/stocks/{id}`
- `POST /api/stocks`
- `PUT /api/stocks/{id}`
- `DELETE /api/stocks/{id}`

Portfolio:

- `GET /api/portfolio`
- `POST /api/portfolio`
- `GET /api/portfolio/analysis`
- `GET /api/portfolio/near-target`
- `GET /api/portfolio/triggers`
- `PUT /api/portfolio/stock/{stockId}/target`

Sold shares:

- `GET /api/soldshares`
- `POST /api/soldshares`
- `GET /api/soldshares/profit-loss`

Stock price update:

- `PATCH /api/stocks/{id}/current-price`

## Development Notes

- The JWT signing key, issuer, and audience are stored in each service's
  `appsettings.json` for local development. Replace these values with a secret
  manager before deployment.
- PortfolioService validates stock IDs through StockService using the same
  bearer token.
- PortfolioService stores only `StockId`; stock metadata is fetched from
  StockService when portfolio responses are returned.
- Portfolio entries have a `portfolioType` of `long_term` or `short_term`.
  The same stock can be held in both portfolios independently.
- Short-term entries can set `expectedReturnPercentage`. The trigger endpoint
  compares the latest stock price with the average purchase price plus that
  configured return.
- Portfolio analysis is calculated in PortfolioService, including invested
  amount, current value, unrealized P&L, realized P&L, and P&L percentage.
- Sold-share P&L is calculated when a sold-share record is created or updated.

## Tests

Automated tests are in `tests/`. Run all tests from this folder with:

```powershell
dotnet test StockAnalysisMicroservices.sln
```

Tests must use isolated test data and must not access the local development
SQLite databases. New service-specific test projects should be added under
`tests/` and included in `StockAnalysisMicroservices.sln`.

## Copilot backend workflow

Workspace custom agents and prompts are under `../.github/agents/` and
`../.github/prompts/`; backend-specific instructions are under
`../.github/instructions/`; shared AI architecture, routing, governance, and
definition-of-done guidance is under `../docs/ai/`. Use
`../requirements/REQUIREMENT_TEMPLATE.md` to create tracked requirements in
`../requirements/`. Start with a `Draft`, resolve open questions, and mark it
`Ready` before implementation.

Select **`intent-router`** in Copilot Chat to route a request to a focused
orchestrator. For implementation, use Backend Code Orchestrator; it coordinates
Backend Code Specialist, Test Specialist, and read-only review specialists.
Orchestrators coordinate only; implementation/test specialists can edit and
run commands, while review/security/planning roles are read-only. Instructions
guide behavior but do not enforce permissions: inspect tool activity and the
complete diff and approve changes yourself. There is no ADO integration or
Story Cache configured; requirements are Markdown files. The CI workflow
restores, builds, and tests this solution on relevant pull requests and pushes.
