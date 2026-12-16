export type AutomationHealth =
  | "healthy"
  | "failed"
  | "stuck"
  | "processing"
  | "pending";

export type AIStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export type CRMStatus =
  | "pending"
  | "processing"
  | "synced"
  | "failed";

export interface Lead {
  id: string;
  idempotency_key: string | null;

  full_name: string;
  email: string;
  company: string | null;
  phone: string | null;
  source: string | null;
  message: string | null;

  status: string;
  lead_score: number | null;
  lead_category: string | null;

  ai_summary: string | null;
  ai_reasoning: string | null;
  recommended_action: string | null;

  score_breakdown: {
    buying_intent: number;
    budget_signals: number;
    business_fit: number;
    urgency: number;
    message_quality: number;
  } | null;

  ai_qualification_status: AIStatus;
  ai_qualification_attempts: number;
  ai_qualification_error: string | null;
  ai_last_attempt_at: string | null;

  hubspot_contact_id: string | null;
  hubspot_sync_status: CRMStatus;
  hubspot_sync_attempts: number;
  hubspot_sync_error: string | null;
  hubspot_last_attempt_at: string | null;

  automation_health: AutomationHealth;

  created_at: string;
  updated_at: string;
}

export interface AutomationStats {
  total_leads: number;
  healthy: number;
  failed: number;
  stuck: number;
  processing: number;
  pending: number;
  ai_failed: number;
  crm_failed: number;
  recoverable: number;
  ai_recoverable: number;
  crm_recoverable: number;
}

export interface LeadsResponse {
  success: boolean;
  total: number;
  leads: Lead[];
}

export interface AutomationHealthResponse {
  success: boolean;
  stats: AutomationStats;
  checked_at: string;
}