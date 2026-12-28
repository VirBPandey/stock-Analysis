---
applyTo: "backend-microservices/**/*.cs,backend-microservices/**/*.csproj,backend-microservices/**/*.sln,backend-microservices/**/*.slnx"
---

# .NET and C#

- Verify target framework, nullable settings, packages, and project references from the actual project files; current solution baseline is .NET 8. Do not upgrade it without approval.
- Follow existing namespaces, DI, serialization, API, and error-handling conventions.
- Keep methods focused and abstractions useful; avoid speculative layers, global mutable state, and unrelated rewrites.
- Use async/await for I/O, avoid `.Result`/`.Wait()`, and propagate cancellation when supported by the existing call chain.
- Dispose owned resources correctly, handle exceptions at appropriate boundaries, and use structured logging without secrets or sensitive data.
- Preserve public API/JSON compatibility and avoid unnecessary dependencies.
