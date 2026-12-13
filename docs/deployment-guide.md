# Azure Deployment Guide

1. Provision Azure App Service and PostgreSQL flexible server.
2. Configure environment variables in App Service settings.
3. Set `CLIENT_URL` to the frontend domain.
4. Store secrets in Azure Key Vault and reference them via App Service settings.
5. Deploy backend using Node.js runtime.
6. Deploy frontend to Azure Static Web Apps or a static host.
7. Configure CORS, rate limiting, and managed Redis / Neo4j endpoints as needed.

For local testing, use docker-compose config in the repository root.
