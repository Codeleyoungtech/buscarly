type Settings = {
  userId: string;
  skills: string[];
  minBudget: number;
  tonePreference: string;
  dailyConnectBudget: number;
};

type Proposal = {
  id: string;
  job_id: string;
  title: string | null;
  match_score: number | null;
  budget: number | null;
  content: string;
  ai_model: string;
  status: string;
};

type DashboardSummary = {
  jobsScanned: number;
  proposalsPending: number;
  proposalsSent: number;
};

const API_BASE = (window as Window & { PROSPECTAI_API_BASE?: string }).PROSPECTAI_API_BASE ?? "";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: ${path}`);
  }
  return (await response.json()) as T;
}

function createCard(title: string): HTMLDivElement {
  const card = document.createElement("div");
  card.style.background = "#ffffff";
  card.style.border = "1px solid #d1d9e6";
  card.style.borderRadius = "12px";
  card.style.padding = "16px";
  card.style.marginBottom = "14px";
  const h2 = document.createElement("h2");
  h2.textContent = title;
  h2.style.margin = "0 0 12px";
  h2.style.fontSize = "18px";
  card.appendChild(h2);
  return card;
}

async function loadSummary(container: HTMLElement): Promise<void> {
  const card = createCard("Dashboard");
  container.appendChild(card);
  const summary = await api<DashboardSummary>("/dashboard/summary");
  const row = document.createElement("div");
  row.textContent = `Scanned: ${summary.jobsScanned} | Pending: ${summary.proposalsPending} | Sent: ${summary.proposalsSent}`;
  card.appendChild(row);
}

async function loadSettings(container: HTMLElement): Promise<void> {
  const card = createCard("Settings");
  container.appendChild(card);
  const settings = await api<Settings>("/settings");

  const skillsInput = document.createElement("input");
  skillsInput.value = settings.skills.join(", ");
  skillsInput.style.width = "100%";
  skillsInput.style.marginBottom = "8px";

  const minBudgetInput = document.createElement("input");
  minBudgetInput.type = "number";
  minBudgetInput.value = String(settings.minBudget);
  minBudgetInput.style.width = "100%";
  minBudgetInput.style.marginBottom = "8px";

  const toneInput = document.createElement("input");
  toneInput.value = settings.tonePreference;
  toneInput.style.width = "100%";
  toneInput.style.marginBottom = "8px";

  const connectInput = document.createElement("input");
  connectInput.type = "number";
  connectInput.value = String(settings.dailyConnectBudget);
  connectInput.style.width = "100%";
  connectInput.style.marginBottom = "8px";

  const saveButton = document.createElement("button");
  saveButton.textContent = "Save Settings";
  saveButton.onclick = async () => {
    await api("/settings", {
      method: "PUT",
      body: JSON.stringify({
        skills: skillsInput.value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        minBudget: Number(minBudgetInput.value),
        tonePreference: toneInput.value.trim() || "conversational",
        dailyConnectBudget: Number(connectInput.value)
      })
    });
    saveButton.textContent = "Saved";
    setTimeout(() => {
      saveButton.textContent = "Save Settings";
    }, 1200);
  };

  card.append("Skills (comma separated):", skillsInput);
  card.append("Minimum Budget:", minBudgetInput);
  card.append("Tone:", toneInput);
  card.append("Daily Connect Budget:", connectInput);
  card.append(saveButton);
}

async function loadProposals(container: HTMLElement): Promise<void> {
  const card = createCard("Pending Proposals");
  container.appendChild(card);
  const data = await api<{ proposals: Proposal[] }>("/proposals?status=pending");

  if (!data.proposals.length) {
    const empty = document.createElement("p");
    empty.textContent = "No pending proposals yet.";
    card.appendChild(empty);
    return;
  }

  for (const proposal of data.proposals) {
    const item = document.createElement("div");
    item.style.borderTop = "1px solid #e3e8f2";
    item.style.padding = "10px 0";

    const title = document.createElement("strong");
    title.textContent = `${proposal.title ?? proposal.job_id} (Score: ${proposal.match_score ?? 0})`;

    const meta = document.createElement("div");
    meta.textContent = `Budget: ${proposal.budget ?? 0} | Model: ${proposal.ai_model}`;
    meta.style.fontSize = "12px";
    meta.style.color = "#49566b";

    const content = document.createElement("pre");
    content.textContent = proposal.content;
    content.style.whiteSpace = "pre-wrap";
    content.style.background = "#f6f8fb";
    content.style.padding = "10px";
    content.style.borderRadius = "8px";

    const sendBtn = document.createElement("button");
    sendBtn.textContent = "Send";
    sendBtn.style.marginRight = "8px";
    sendBtn.onclick = async () => {
      await api(`/proposals/${proposal.id}/send`, { method: "POST" });
      item.remove();
    };

    const dismissBtn = document.createElement("button");
    dismissBtn.textContent = "Dismiss";
    dismissBtn.onclick = async () => {
      await api(`/proposals/${proposal.id}/dismiss`, { method: "POST" });
      item.remove();
    };

    item.append(title, meta, content, sendBtn, dismissBtn);
    card.appendChild(item);
  }
}

async function bootWebApp(): Promise<void> {
  const root = document.getElementById("app");
  if (!root) return;

  root.innerHTML = "";
  root.style.maxWidth = "900px";
  root.style.margin = "24px auto";
  root.style.fontFamily = "ui-sans-serif, system-ui, sans-serif";
  root.style.padding = "0 12px 24px";

  const title = document.createElement("h1");
  title.textContent = "ProspectAI Console";
  title.style.marginBottom = "8px";

  const subtitle = document.createElement("p");
  subtitle.textContent = "Review proposals, manage settings, and monitor summary metrics.";
  subtitle.style.marginTop = "0";
  subtitle.style.color = "#4f5d75";

  root.append(title, subtitle);

  try {
    await loadSummary(root);
    await loadSettings(root);
    await loadProposals(root);
  } catch (error) {
    const err = document.createElement("pre");
    err.textContent = `Failed loading app: ${String(error)}`;
    err.style.color = "#a71d2a";
    root.appendChild(err);
  }
}

void bootWebApp();
