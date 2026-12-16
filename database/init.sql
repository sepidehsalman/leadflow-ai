
-- ============================================
-- LEADFLOW AI
-- AI Lead Management & CRM Automation
-- PostgreSQL 17 Database Schema
-- ============================================

-- 1. LEADS TABLE

CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Contact information
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    phone VARCHAR(50),

    -- Lead acquisition
    source VARCHAR(100) DEFAULT 'unknown',
    message TEXT,
    consent BOOLEAN NOT NULL DEFAULT FALSE,

    -- Duplicate prevention
    idempotency_key TEXT,

    -- AI qualification
    lead_score INTEGER CHECK (
        lead_score IS NULL OR
        (lead_score >= 0 AND lead_score <= 100)
    ),
    lead_category VARCHAR(50),
    score_breakdown JSONB,
    ai_summary TEXT,
    ai_reasoning TEXT,
    recommended_action TEXT,

    -- AI processing and recovery
    ai_qualification_status TEXT NOT NULL DEFAULT 'pending',
    ai_qualification_error TEXT,
    ai_qualification_attempts INTEGER NOT NULL DEFAULT 0,
    ai_last_attempt_at TIMESTAMPTZ,

    -- HubSpot CRM synchronization
    hubspot_contact_id VARCHAR(255),
    hubspot_sync_status VARCHAR(50) DEFAULT 'pending',
    hubspot_sync_attempts INTEGER NOT NULL DEFAULT 0,
    hubspot_last_attempt_at TIMESTAMPTZ,
    hubspot_sync_error TEXT,

    -- Lead lifecycle
    status VARCHAR(50) NOT NULL DEFAULT 'new'
        CHECK (status IN (
            'new',
            'qualified',
            'contacted',
            'converted',
            'disqualified'
        )),

    -- Timestamps
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. AUTOMATION LOGS TABLE

-- Reserved for future event-level logging.
-- Current dashboard monitoring uses lead status fields.

CREATE TABLE IF NOT EXISTS automation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    lead_id UUID REFERENCES leads(id)
        ON DELETE SET NULL,

    workflow_name VARCHAR(255) NOT NULL,
    event VARCHAR(255) NOT NULL,

    status VARCHAR(50) NOT NULL
        CHECK (status IN (
            'started',
            'success',
            'failed'
        )),

    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. INDEXES

CREATE INDEX IF NOT EXISTS idx_leads_email
    ON leads(email);

CREATE INDEX IF NOT EXISTS idx_leads_status
    ON leads(status);

CREATE INDEX IF NOT EXISTS idx_leads_score
    ON leads(lead_score);

CREATE INDEX IF NOT EXISTS idx_leads_created_at
    ON leads(created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_idempotency_key
    ON leads(idempotency_key)
    WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_automation_logs_lead_id
    ON automation_logs(lead_id);

CREATE INDEX IF NOT EXISTS idx_automation_logs_created_at
    ON automation_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_automation_logs_status
    ON automation_logs(status);


-- 4. AUTOMATIC UPDATED_AT TIMESTAMP

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_leads_updated_at ON leads;

CREATE TRIGGER trigger_leads_updated_at
BEFORE UPDATE ON leads
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();


-- 5. CONFIRMATION

SELECT 'LeadFlow AI database schema initialized successfully!'
    AS message;
