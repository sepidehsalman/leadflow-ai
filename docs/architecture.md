# System Architecture

## Overview

LeadFlow AI combines AI-powered lead qualification,
workflow automation, CRM integration, and a modern
web dashboard.

The system separates the presentation, application,
automation, intelligence, and persistence layers.

## Architecture Diagram

```mermaid
flowchart TD
    A[Marketing Lead / Manual Entry] --> B[Next.js Dashboard]
    B --> C[Next.js REST API]
    C --> D[WF-01 Lead Intake]
    D --> E[Validation and Duplicate Prevention]
    E --> F[(PostgreSQL)]
    E -->|New Lead| G[WF-02 AI Qualification]
    G --> H[Google Gemini]
    H --> I[Validate Structured AI Response]
    I --> F
    I --> J[HubSpot CRM]
    J --> F
    F --> C
    K[WF-03 Manual Recovery] --> F
    K -->|AI Retry| G
    K -->|CRM Retry| J
```

## Architecture Layers

| Layer          | Technology            | Responsibility                         |
| -------------- | --------------------- | -------------------------------------- |
| Presentation   | Next.js, Tailwind CSS | Dashboard and lead management          |
| Application    | Next.js REST API      | Validation and data access             |
| Automation     | n8n                   | Workflow orchestration                 |
| Intelligence   | Google Gemini         | Lead qualification and recommendations |
| CRM            | HubSpot               | Contact synchronization                |
| Persistence    | PostgreSQL            | Lead data and processing states        |
| Infrastructure | Docker                | Local service hosting                  |

## Lead Processing Flow

1. A lead is submitted through the dashboard or webhook.
2. The incoming data is normalized and validated.
3. PostgreSQL checks the submission idempotency key.
4. New leads are stored in the database.
5. Google Gemini analyzes the lead inquiry.
6. The AI response is parsed and validated.
7. Qualification results are stored in PostgreSQL.
8. The contact is synchronized with HubSpot.
9. The dashboard retrieves the latest lead information.

## Failure Handling

AI and CRM processing states are tracked separately.

If an external service fails, the lead remains stored
in PostgreSQL together with its processing status,
attempt count, and available error information.

WF-03 demonstrates controlled manual recovery
of eligible failed operations.

## Design Decisions

- Separate workflows for intake, qualification, and recovery.
- PostgreSQL as the primary source of application data.
- Structured AI responses instead of unstructured text.
- Idempotency keys for duplicate submission prevention.
- Independent AI and CRM processing states.
- Server-side integration with n8n.
- Credential management through n8n and environment variables.

## Security and Scope

This project is a local portfolio demonstration
using synthetic lead data.

Credentials are configured outside the source code.

Authentication, public deployment, production security,
scheduled recovery, and advanced concurrency controls
are outside the current demonstration scope.
