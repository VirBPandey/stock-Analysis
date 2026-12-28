---
applyTo: "backend-microservices/**/*DbContext*.cs,backend-microservices/**/*Repository*.cs,backend-microservices/**/Data/**/*.cs,backend-microservices/**/Migrations/**/*.cs"
---

# Persistence

- Verify the target service's DbContext, database provider, schema initialization, and ownership boundaries first. Current services own separate SQLite databases; do not assume SQL Server or cross-service database access.
- Follow existing EF Core patterns. Use parameterized queries and consider query shape, indexes, N+1, tracking, transactions, and concurrency.
- Keep persistence concerns within their service; preserve APIs and data compatibility.
- Do not create, edit, or apply migrations; alter schemas; or change production data without explicit approval. Stop before such changes if approval is absent.
- Never hardcode connection strings or credentials, or use checked-in local databases in tests.
