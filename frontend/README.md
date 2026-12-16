# LeadFlow AI — Frontend

A responsive lead management dashboard built with Next.js and TypeScript for monitoring AI-powered lead qualification, CRM synchronization and automation health.

![LeadFlow AI Dashboard](../screenshots/06-dashboard.png)

## Features

- Lead management dashboard
- AI-powered lead scoring visualization
- Lead intelligence side panel
- Lead submission form
- Hot, Warm and Cold lead classification
- Lead source analytics
- CRM synchronization monitoring
- Automation health monitoring
- AI qualification status tracking
- Interactive charts and statistics

## Technology Stack

| Technology    | Purpose                              |
| ------------- | ------------------------------------ |
| Next.js       | Application framework and API routes |
| React         | Component-based user interface       |
| TypeScript    | Type-safe development                |
| Tailwind CSS  | Responsive styling                   |
| Recharts      | Data visualization                   |
| Lucide React  | Interface icons                      |
| PostgreSQL    | Persistent data storage              |
| node-postgres | Database connectivity                |
| n8n           | Workflow automation                  |

## Application Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[Next.js API Routes]
    B --> C[(PostgreSQL)]
    B --> D[n8n Webhook]
    D --> E[Gemini AI]
    D --> F[HubSpot CRM]
    D --> C
    C --> B
    B --> A
```

The frontend communicates with PostgreSQL and n8n through server-side API routes. Database credentials and webhook configuration remain on the server.

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── automation-health/
│   │   │   ├── health/
│   │   │   └── leads/
│   │   ├── automation-health/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── add-lead-form.tsx
│   │   │   ├── automation-health.tsx
│   │   │   └── lead-details.tsx
│   │   └── ui/
│   ├── lib/
│   │   ├── api.ts
│   │   └── db.ts
│   └── types/
├── package.json
├── next.config.ts
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Compatible Node.js version
- npm
- PostgreSQL
- Running n8n instance
- Configured LeadFlow AI workflows

Complete the [backend and automation setup](../docs/setup-guide.md) before testing the full application.

### 1. Install dependencies

From the repository root:

```bash
cd frontend
npm ci
```

### 2. Configure environment variables

Copy the environment template:

```bash
cp ../.env.example .env.local
```

Configure the following variables in `.env.local`:

```env
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=lead_management
DB_USER=lead_admin
DB_PASSWORD=your_database_password

N8N_LEAD_WEBHOOK_URL=http://localhost:5678/webhook/lead-intake
```

Never commit `.env.local` or real credentials to version control.

### 3. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Create production build  |
| `npm run start` | Start production server  |
| `npm run lint`  | Run code quality checks  |

## API Endpoints

| Method | Endpoint                 | Description                           |
| ------ | ------------------------ | ------------------------------------- |
| GET    | `/api/health`            | Check database connectivity           |
| GET    | `/api/leads`             | Retrieve lead records                 |
| POST   | `/api/leads`             | Submit a lead for processing          |
| GET    | `/api/automation-health` | Retrieve automation health statistics |

## Lead Intelligence

The Lead Intelligence panel provides detailed information about each lead, including:

- AI qualification score
- Lead category
- Scoring breakdown
- AI-generated summary
- Qualification reasoning
- Recommended sales action
- CRM synchronization status

![Lead Intelligence Panel](../screenshots/01-side-panel.png)

## Lead Submission

The submission form captures customer information and sends validated lead data to the n8n automation workflow through a Next.js API route.

![Lead Submission](../screenshots/02-add-lead-form.png)

## Security Considerations

- Server-side database connectivity
- Environment-based credential configuration
- Server-side input validation
- Parameterized database operations
- Idempotency-based duplicate submission handling
- Consent validation

This application is designed for local portfolio demonstration using synthetic data.

Authentication, authorization, rate limiting and additional security controls are required before public production deployment.

## Related Documentation

- [Project Overview](../README.md)
- [System Architecture](../docs/architecture.md)
- [Database Schema](../docs/database-schema.md)
- [Setup Guide](../docs/setup-guide.md)
- [Automation Workflows](../workflows/)

## Author

**Sepideh Salman**

AI Automation Developer | n8n | AI Agents | Full-Stack Development

[GitHub Profile](https://github.com/sepidehsalman)
