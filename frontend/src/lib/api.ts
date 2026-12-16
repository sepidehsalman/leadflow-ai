import type {
  LeadsResponse,
  AutomationHealthResponse,
} from "../types/automation";

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const response = await fetch(endpoint, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status}`
    );
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(
      data.message || "API request failed"
    );
  }

  return data as T;
}

export function getLeads() {
  return fetchAPI<LeadsResponse>("/api/leads");
}

export function getAutomationHealth() {
  return fetchAPI<AutomationHealthResponse>(
    "/api/automation-health"
  );
}