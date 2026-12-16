"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  UserPlus,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface AddLeadFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface SubmissionResult {
  success: boolean;
  message: string;
  fully_processed?: boolean;
  status_unknown?: boolean;
  is_new?: boolean;
  errors?: string[];
  lead?: {
    id: string;
    full_name: string;
    lead_score: number | null;
    lead_category: string | null;
    ai_qualification_status: string;
    hubspot_sync_status: string;
  };
}

const initialForm = {
  full_name: "",
  email: "",
  company: "",
  phone: "",
  source: "manual",
  message: "",
  consent: false,
};

const inputClass =
  "w-full rounded-xl border border-slate-200 " +
  "bg-white px-3 py-2.5 text-sm text-slate-900 " +
  "outline-none transition placeholder:text-slate-400 " +
  "focus:border-violet-500 focus:ring-2 " +
  "focus:ring-violet-100 disabled:bg-slate-50";

export default function AddLeadForm({ onClose, onSuccess }: AddLeadFormProps) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const [uncertain, setUncertain] = useState(false);

  const submissionKey = useRef<string | null>(null);
  const submissionLock = useRef(false);

  const fieldsLocked = submitting || uncertain || result?.success === true;

  function updateField<K extends keyof typeof initialForm>(
    field: K,
    value: (typeof initialForm)[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (submissionLock.current || result?.success) {
      return;
    }

    setError("");

    if (!form.full_name.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.consent) {
      setError("Consent is required.");
      return;
    }

    if (!submissionKey.current) {
      submissionKey.current = `manual-${crypto.randomUUID()}`;
    }

    submissionLock.current = true;
    setSubmitting(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          idempotency_key: submissionKey.current,
        }),
      });

      const data: SubmissionResult = await response.json();

      if (!response.ok || !data.success) {
        setUncertain(data.status_unknown === true || response.status >= 500);

        setError(
          data.errors?.join(" ") || data.message || "Unable to submit lead.",
        );

        return;
      }

      setResult(data);
      setUncertain(false);
      onSuccess();
    } catch {
      setUncertain(true);

      setError(
        "Unable to confirm the submission. " +
          "The lead may already be saved. " +
          "Retry using the same submission.",
      );
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) return;

    if (
      uncertain &&
      !window.confirm(
        "The submission status is unknown. " +
          "Check the Leads page before creating " +
          "another submission. Close anyway?",
      )
    ) {
      return;
    }

    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center
        justify-center overflow-y-auto bg-slate-950/50
        p-4 backdrop-blur-sm"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-lead-title"
        className="max-h-[90vh] w-full max-w-2xl
          overflow-y-auto rounded-2xl bg-white
          shadow-2xl"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between
            border-b border-slate-100 p-6"
        >
          <div className="flex items-center gap-3">
            <div
              className="rounded-xl bg-violet-100
                p-3 text-violet-600"
            >
              <UserPlus size={24} />
            </div>

            <div>
              <h2
                id="add-lead-title"
                className="text-xl font-bold text-slate-900"
              >
                Add new lead
              </h2>

              <p className="text-sm text-slate-500">
                Capture, qualify and synchronize leads.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400
              hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-sm font-medium">Full name *</span>
              <input
                className={inputClass}
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                placeholder="Emma Thompson"
                maxLength={200}
                required
                disabled={fieldsLocked}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-sm font-medium">Email address *</span>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="emma@example.com"
                maxLength={254}
                required
                disabled={fieldsLocked}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-sm font-medium">Company</span>
              <input
                className={inputClass}
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="Company name"
                maxLength={200}
                disabled={fieldsLocked}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-sm font-medium">Phone</span>
              <input
                type="tel"
                className={inputClass}
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="+1 555 010 2300"
                maxLength={50}
                disabled={fieldsLocked}
              />
            </label>
          </div>

          <label className="mt-4 block space-y-1.5">
            <span className="text-sm font-medium">Lead source</span>

            <select
              className={inputClass}
              value={form.source}
              onChange={(e) => updateField("source", e.target.value)}
              disabled={fieldsLocked}
            >
              <option value="manual">Manual entry</option>
              <option value="website">Website</option>
              <option value="linkedin">LinkedIn</option>
              <option value="google_ads">Google Ads</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="referral">Referral</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label className="mt-4 block space-y-1.5">
            <span className="text-sm font-medium">Project requirements</span>

            <textarea
              rows={4}
              className={inputClass}
              value={form.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="Describe the project, budget and timeline..."
              maxLength={5000}
              disabled={fieldsLocked}
            />

            <span className="block text-right text-xs text-slate-400">
              {form.message.length}/5000
            </span>
          </label>

          <label className="mt-4 flex items-start gap-2">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => updateField("consent", e.target.checked)}
              required
              disabled={fieldsLocked}
              className="mt-1 h-4 w-4 accent-violet-600"
            />

            <span className="text-sm text-slate-600">
              Consent has been obtained to process this lead&apos;s
              information.{" "}
            </span>
          </label>

          <div
            className="mt-5 flex gap-3 rounded-xl
              bg-violet-50 p-4 text-violet-700"
          >
            <Sparkles size={20} className="shrink-0" />

            <div>
              <p className="text-sm font-semibold">AI-powered qualification</p>
              <p className="mt-1 text-xs">
                Gemini will evaluate the lead, generate insights and initiate
                CRM synchronization.
              </p>
            </div>
          </div>

          {/* Loading state */}
          {submitting && (
            <div
              role="status"
              className="mt-4 flex items-center gap-3
                rounded-xl bg-blue-50 p-4 text-blue-700"
            >
              <Loader2 size={20} className="shrink-0 animate-spin" />

              <div>
                <p className="text-sm font-semibold">Processing your lead...</p>
                <p className="text-xs">
                  Saving, qualifying and synchronizing. This may take up to a
                  minute.
                </p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="mt-4 flex gap-3 rounded-xl
                bg-red-50 p-4 text-red-700"
            >
              <AlertCircle size={20} className="shrink-0" />

              <div className="text-sm">
                {error}

                {uncertain && (
                  <p className="mt-2 text-xs">
                    Your submission key will be preserved to prevent duplicate
                    records when retrying.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Result state */}
          {result?.success && (
            <div
              role="status"
              className={`mt-4 rounded-xl border p-4 ${
                result.fully_processed
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              <div className="flex items-center gap-2">
                {result.fully_processed ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <AlertCircle size={20} />
                )}

                <p className="text-sm font-semibold">{result.message}</p>
              </div>

              {result.lead && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs opacity-70">AI Lead Score</p>
                    <p className="text-2xl font-bold">
                      {result.lead.lead_score ?? "—"}
                      <span className="text-sm font-normal">/100</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs opacity-70">Lead Category</p>
                    <p className="text-xl font-bold">
                      {result.lead.lead_category ?? "Pending"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs opacity-70">AI Qualification</p>
                    <p className="text-sm font-semibold capitalize">
                      {result.lead.ai_qualification_status}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs opacity-70">HubSpot Sync</p>
                    <p className="text-sm font-semibold capitalize">
                      {result.lead.hubspot_sync_status}
                    </p>
                  </div>
                </div>
              )}

              {!result.fully_processed && (
                <p className="mt-3 text-xs">
                  The lead has been saved. Review its status in Automation
                  Health for possible recovery.
                </p>
              )}
            </div>
          )}

          {/* Footer */}
          <div
            className="mt-6 flex justify-end gap-3
              border-t border-slate-100 pt-5"
          >
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200
                px-4 py-2.5 text-sm font-medium
                text-slate-600 hover:bg-slate-50
                disabled:opacity-50"
            >
              {result?.success ? "Done" : "Cancel"}
            </button>

            {!result?.success && (
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2
                  rounded-xl bg-violet-600 px-4 py-2.5
                  text-sm font-semibold text-white
                  hover:bg-violet-700 disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}

                {submitting
                  ? "Processing..."
                  : uncertain
                    ? "Retry submission"
                    : "Create & Qualify Lead"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
