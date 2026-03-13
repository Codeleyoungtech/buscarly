export type DashboardSummary = {
  jobsScanned: number;
  proposalsPending: number;
  proposalsSent: number;
};

export type Proposal = {
  id: string;
  job_id: string;
  title: string | null;
  match_score: number | null;
  budget: number | null;
  content: string;
  ai_model: string;
  status: string;
};

export type Settings = {
  userId: string;
  skills: string[];
  minBudget: number;
  tonePreference: string;
  dailyConnectBudget: number;
};

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    throw new Error(`API ${response.status} on ${path}`);
  }

  return (await response.json()) as T;
}

export function getSummary(): Promise<DashboardSummary> {
  return request<DashboardSummary>("/dashboard/summary");
}

export async function getPendingProposals(): Promise<Proposal[]> {
  const data = await request<{ proposals: Proposal[] }>("/proposals?status=pending");
  return data.proposals;
}

export async function getAllProposals(): Promise<Proposal[]> {
  const data = await request<{ proposals: Proposal[] }>("/proposals");
  return data.proposals;
}

export function sendProposal(proposalId: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/proposals/${proposalId}/send`, { method: "POST" });
}

export function dismissProposal(proposalId: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/proposals/${proposalId}/dismiss`, { method: "POST" });
}

export function getSettings(): Promise<Settings> {
  return request<Settings>("/settings");
}

export function updateSettings(payload: Partial<Settings>): Promise<Settings> {
  return request<Settings>("/settings", {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}
