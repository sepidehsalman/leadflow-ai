# Database Schema

## Overview

LeadFlow AI uses PostgreSQL 17 for persistent lead
storage, AI qualification results, CRM synchronization
tracking, and recovery state management.

## Entity Relationship Diagram

```mermaid
erDiagram
    LEADS ||--o{ AUTOMATION_LOGS : has

    LEADS {
        uuid id PK
        text idempotency_key UK
        varchar full_name
        varchar email
        varchar company
        varchar phone
        varchar source
        text message
        boolean consent
        integer lead_score
        varchar lead_category
        jsonb score_breakdown
        text ai_summary
        text ai_reasoning
        text recommended_action
        text ai_qualification_status
        integer ai_qualification_attempts
        text ai_qualification_error
        timestamptz ai_last_attempt_at
        varchar hubspot_contact_id
        varchar hubspot_sync_status
        integer hubspot_sync_attempts
        timestamptz hubspot_last_attempt_at
        text hubspot_sync_error
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    AUTOMATION_LOGS {
        uuid id PK
        uuid lead_id FK
        varchar workflow_name
        varchar event
        varchar status
        text error_message
        jsonb metadata
        timestamptz created_at
    }
```

## Leads Table

The leads table is the primary data source for the
automation workflows and frontend dashboard.

### Data Groups

| Group               | Purpose                                   |
| ------------------- | ----------------------------------------- |
| Contact information | Lead identity and contact details         |
| Acquisition         | Marketing source, enquiry and consent     |
| AI qualification    | Score, category and AI insights           |
| AI processing       | Qualification status and retry tracking   |
| CRM integration     | HubSpot contact and synchronization state |
| Lifecycle           | Business-level lead status                |
| Timestamps          | Creation and last modification            |

## AI Score Breakdown

The score_breakdown column stores structured JSONB
data returned by the AI qualification workflow.

Example:

```json
{
  "buying_intent": 28,
  "budget_signals": 23,
  "business_fit": 20,
  "urgency": 10,
  "message_quality": 9
}
```

Total score: 90/100.

## AI Qualification States

- pending
- processing
- completed
- failed

## CRM Synchronization States

- pending
- processing
- synced
- failed

## Lead Lifecycle States

- new
- qualified
- contacted
- converted
- disqualified

## Duplicate Prevention

A partial unique index on idempotency_key prevents
multiple records from being created when the same
submission key is reused.

Different submission keys may represent separate
inquiries from the same email address.

## Automation Health

Automation health is calculated by the application
API using the stored AI and CRM processing states.

It is not a separate database column.

Supported health classifications:

- healthy
- pending
- processing
- failed
- stuck

## Recovery and Retry

The demonstration supports manually triggered
recovery of eligible failed or pending operations.

Recovery uses attempt counters, timestamps,
a 15-minute cooldown, and a maximum of three
workflow-level attempts per processing stage.

The exported recovery workflow contains a
test-specific filter for controlled demonstrations.

## Automation Logs

The automation_logs table provides a foundation
for future event-level workflow logging.

The current demonstration monitors automation
health directly through the leads table.

## Indexing

Indexes support lead lookup, status filtering,
score filtering, chronological queries, and
idempotency-based duplicate prevention.

## Timestamp Management

A PostgreSQL trigger automatically updates
updated_at whenever a lead record is modified.

## Initialization

The database/init.sql script creates the schema
for a fresh PostgreSQL database.

No customer records or credentials are included.
