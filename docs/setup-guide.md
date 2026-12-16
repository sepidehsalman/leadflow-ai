# Local Setup Guide

## Prerequisites

- Docker
- Node.js compatible with the frontend package
- npm
- Self-hosted n8n
- Google Gemini API credentials
- HubSpot CRM credentials

## 1. Docker Network

Create a shared network for PostgreSQL and n8n
if it does not already exist.

```bash
docker network create ai-automation-net
```

## 2. PostgreSQL

Start a new PostgreSQL container for a fresh installation.

```bash
docker run -d \
  --name lead-postgres \
  --network ai-automation-net \
  -e POSTGRES_DB=lead_management \
  -e POSTGRES_USER=lead_admin \
  -e POSTGRES_PASSWORD=your_database_password \
  -p 127.0.0.1:5433:5432 \
  -v lead-postgres-data:/var/lib/postgresql/data \
  postgres:17
```

Replace the example password with a secure password.

After PostgreSQL is ready, initialize the schema.

```bash
docker exec -i lead-postgres \
  psql -U lead_admin \
  -d lead_management \
  -v ON_ERROR_STOP=1 \
  < database/init.sql
```

## 3. n8n

Start a new local n8n instance.

```bash
docker run -d \
  --name n8n \
  --network ai-automation-net \
  -p 127.0.0.1:5678:5678 \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n:latest
```

Open http://localhost:5678.

For existing containers, reuse the existing installation
instead of creating duplicate containers.

## 4. Import Workflows

Import the three JSON files from the workflows directory.

- 01-lead-intake.json
- 02-ai-lead-qualification.json
- 03-lead-recovery.json

Configure PostgreSQL credentials:

| Setting  | Value                    |
| -------- | ------------------------ |
| Host     | lead-postgres            |
| Port     | 5432                     |
| Database | lead_management          |
| User     | lead_admin               |
| Password | Your configured password |

Configure Google Gemini authentication using your API key.

Configure HubSpot credentials with the necessary
contact read and write permissions.

Create a numeric custom contact property for AI Lead Score
and map it to the lead_score field in the HubSpot nodes.

Reassign imported credential references and select
the correct sub-workflow in the Execute Workflow nodes.

Publish WF-02 followed by WF-01.

WF-03 remains a manually triggered demonstration workflow.
Review its test-specific lead filter before execution.

| Property       | Value         |
| -------------- | ------------- |
| Object         | Contact       |
| Label          | AI Lead Score |
| Internal name  | ai_lead_score |
| Type           | Number        |
| Expected range | 0–100         |

## 5. Frontend

```bash
cd frontend
npm ci
cp ../.env.example .env.local
npm run dev
```

Configure the database password in .env.local.

Example environment configuration:

```env
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=lead_management
DB_USER=lead_admin
DB_PASSWORD=your_database_password
N8N_LEAD_WEBHOOK_URL=http://localhost:5678/webhook/lead-intake
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000.

## 6. Verify Database Connectivity

```bash
curl -s http://localhost:3000/api/health
```

## 7. Submit a Sample Lead

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "idempotency_key": "demo-lead-001",
    "full_name": "Alex Morgan",
    "email": "alex.morgan@example.com",
    "company": "Morgan Digital",
    "phone": "+15550109000",
    "source": "website",
    "message": "We need AI-powered lead qualification and HubSpot integration. Our approved budget is $12000 and we want to launch within 30 days.",
    "consent": true
  }'
```

The application should save the lead and attempt
AI qualification and CRM synchronization.

Successful external processing requires valid
Gemini and HubSpot credentials.

AI-generated scores may vary between executions.

## 8. Verify Lead Data

```bash
curl -s http://localhost:3000/api/leads
```

## 9. Verify Automation Health

```bash
curl -s http://localhost:3000/api/automation-health
```

## 10. Demonstration Scope

This setup is intended for local evaluation.

Use synthetic data only. Do not expose the unauthenticated
application or webhook to the public internet.

Production deployment requires additional security,
authentication, monitoring, and reliability controls.
