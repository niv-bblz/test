# Test Monorepo

Mixed-ecosystem monorepo for testing Code Tracker's monorepo detection.

## Services

| Service | Ecosystem | Path | Description |
|---------|-----------|------|-------------|
| auth-api | C# / ASP.NET | `auth-api/` | Authentication service — exposes `POST /api/auth/login`, `GET /api/auth/users/{id}` |
| billing-service | Python / FastAPI | `billing-service/` | Billing service — calls auth-api for user validation, exposes `POST /api/billing/charge` |
| gateway | TypeScript / Express | `gateway/` | API gateway — calls both auth-api and billing-service, exposes public routes |

## Cross-service dependencies

```
gateway ──HTTP──► auth-api
gateway ──HTTP──► billing-service
billing-service ──HTTP──► auth-api
```
