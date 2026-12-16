# LeadFlow AI — Lead Qualification & HubSpot Automation

LeadFlow AI helps a sales team decide **who to contact first, why a lead scored highly, and which inquiries still need attention**. The dashboard brings Gemini’s assessment and HubSpot sync status together for each inquiry.

**Next.js · TypeScript · n8n · Google Gemini · PostgreSQL · HubSpot**

![LeadFlow AI dashboard showing lead volume, qualification progress, CRM sync status and lead sources](screenshots/06-dashboard.png)

_Demo snapshot with synthetic data._ Of 24 inquiries, 23 received an AI score, 19 were classified as Hot, and 12 synced to HubSpot. The dashboard flags 12 leads for investigation. Qualification and CRM sync are tracked separately so a team can see where processing stopped.

## From inquiry to follow-up

### 1. Capture the inquiry

A marketing agency managing more than 40 clients wants to qualify leads automatically and sync them to HubSpot. It has an approved $25,000 budget and a 30-day timeline. In this sample submission, Gemini scored the lead **95/100**, and the dashboard reported a successful HubSpot sync.

![Lead submission form showing a Hot lead scored 95 out of 100 with completed qualification and HubSpot sync](screenshots/02-add-lead-form.png)

### 2. Understand the score

Open a lead to review the inquiry, score breakdown, AI summary and recommended follow-up. The panel below shows a separate **90/100** example. A salesperson can review the reasoning before deciding how to respond.

![Lead Intelligence side panel showing a 90 out of 100 score and the five scoring criteria](screenshots/01-side-panel.png)

| Scoring criterion | Maximum points |
| ----------------- | -------------: |
| Buying intent     |             30 |
| Budget signals    |             25 |
| Business fit      |             20 |
| Urgency           |             15 |
| Message quality   |             10 |
| **Total**         |        **100** |

**Hot** 75–100 · **Warm** 40–74 · **Cold** 0–39

The qualification workflow checks that the total is an integer from 0 to 100, the category matches the score, and the five components add up to the total. The score is a prioritization aid, not a predicted conversion probability.

### 3. Track the handoff to HubSpot

The workflow stores the assessment in PostgreSQL before syncing contact details and the AI lead score to HubSpot. If a step fails, the dashboard can show which stage needs attention. The recovery workflow can retry an eligible CRM sync using the saved qualification.

## How the workflows connect

```mermaid
flowchart TD
    A[Next.js dashboard or API] --> B[WF-01 Validate and save lead]
    B --> C[(PostgreSQL)]
    B -->|New submission| D[WF-02 Qualify lead]
    D --> E[Gemini]
    E --> F[Validate score and category]
    F --> C
    F --> G[Sync HubSpot contact]
    G --> C
    C --> H[Dashboard and automation health]
    C --> I[WF-03 Manual recovery]
    I -->|Retry qualification| D
    I -->|Retry CRM sync| G
```

<details>
<summary><strong>WF-01 · Lead intake and duplicate prevention</strong></summary>

The intake webhook validates and normalizes the request. A unique idempotency key lets repeated submissions return the existing lead without starting a second qualification run.

![n8n lead intake workflow with validation, database insert and duplicate handling](screenshots/03-workflow-lead-intake.png)

[Open the intake workflow](workflows/01-lead-intake.json)

</details>

<details>
<summary><strong>WF-02 · AI qualification and HubSpot sync</strong></summary>

Gemini returns structured scoring data, a summary, reasoning and a recommended next action. The workflow validates the result and tracks AI and CRM outcomes independently.

![n8n workflow covering Gemini qualification, validation, PostgreSQL updates and HubSpot sync](screenshots/04-workflow-ai-qualification.png)

[Open the qualification workflow](workflows/02-ai-lead-qualification.json)

</details>

<details>
<summary><strong>WF-03 · Manual recovery and retry</strong></summary>

The operator starts recovery manually. The workflow checks consent, processing status, attempt limits and cooldowns. The exported query targets the demo key `lead-test-024`. To test recovery, choose a matching synthetic record in **Find Recoverable Leads**. The sample payload uses a different key.

![n8n recovery workflow showing separate branches for qualification and CRM retries](screenshots/05-workflow-lead-recovery.png)

[Open the recovery workflow](workflows/03-lead-recovery.json)

</details>

## Run locally

Start with the [setup guide](docs/setup-guide.md) for Docker networking, PostgreSQL, n8n and credentials.

1. Initialize the PostgreSQL database with [database/init.sql](database/init.sql).
2. Import WF-02 first, then WF-01 and WF-03. Select your PostgreSQL, Gemini and HubSpot credentials. Reconnect both sub-workflow calls to your imported WF-02.
3. Create a numeric HubSpot contact property with the internal name `ai_lead_score`. Verify the mapping in both HubSpot nodes.
4. Publish WF-02 and WF-01. Keep WF-03 manual.
5. From the repository root, install the frontend dependencies and create a local configuration for a fresh checkout.

```bash
cd frontend
npm ci
cp -n ../.env.example .env.local
```

Set the database credentials and `N8N_LEAD_WEBHOOK_URL` in `frontend/.env.local`. Then run `npm run dev` from the frontend folder and open [http://localhost:3000](http://localhost:3000).

### Try a sample lead

Use a test HubSpot account. This request can create or update a contact. Run it from the repository root in a second terminal.

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  --data-binary @tests/sample-lead.json
```

Run the same request again with the same idempotency key to check duplicate handling. Use a new key for a separate submission. AI scores can vary between runs.

| Method | Endpoint                 | Purpose                                     |
| ------ | ------------------------ | ------------------------------------------- |
| GET    | `/api/health`            | Check database connectivity                 |
| POST   | `/api/leads`             | Submit a lead                               |
| GET    | `/api/leads`             | Retrieve lead records and processing status |
| GET    | `/api/automation-health` | Inspect automation statistics               |

## Scope and documentation

This independent portfolio project uses synthetic leads. Keep the demo local until authentication, access controls and appropriate handling of personal data are in place. Keep credentials and local environment files out of Git.

[Architecture](docs/architecture.md) · [Database schema](docs/database-schema.md) · [Setup guide](docs/setup-guide.md) · [Sample payload](tests/sample-lead.json)

Built by [Sepideh Salman](https://github.com/sepidehsalman).
