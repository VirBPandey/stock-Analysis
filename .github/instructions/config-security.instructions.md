---
applyTo: "backend-microservices/**/appsettings*.json,backend-microservices/**/*.yml,backend-microservices/**/*.yaml,backend-microservices/**/Dockerfile,backend-microservices/**/*.tf"
---

# Configuration and security

- Never add credentials, tokens, private keys, or production secrets.
- Preserve existing configuration and secret handling; do not change authentication, authorization, CORS, network exposure, deployment, or security policy without explicit approval.
- Treat checked-in development configuration as code, not as permission to expose or repeat secrets.
- Avoid logging sensitive values and explain operational impact of configuration changes.
