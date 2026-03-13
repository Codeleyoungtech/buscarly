import type { JobListing, PortfolioItem, ProposalLength, ProposalTone, UserProfile } from "@prospectai/shared-types";

export interface ProposalInput {
  profile: UserProfile;
  job: JobListing;
  matchedPortfolio: PortfolioItem[];
  tone: ProposalTone;
  length: ProposalLength;
  customInstructions?: string;
}

export interface AIAdapterConfig {
  apiKey: string;
  model: string;
}

export interface AIAdapter {
  generateProposal(input: ProposalInput, config: AIAdapterConfig): Promise<string>;
  matchPortfolio(jobDesc: string, items: PortfolioItem[]): Promise<PortfolioItem[]>;
}

function buildSystemPrompt(input: ProposalInput): string {
  const profile = input.profile?.headline ?? "Full-stack developer focused on production SaaS delivery.";
  return [
    "You are an expert freelance proposal assistant.",
    `Tone: ${input.tone}.`,
    `Target length: ${input.length}.`,
    "Write human, specific, and non-generic proposals.",
    "Always include: opening hook, proof of relevant experience, value proposition, and a smart CTA question.",
    `Freelancer profile context: ${profile}`
  ].join(" ");
}

function buildUserPrompt(input: ProposalInput): string {
  return [
    `Job Title: ${input.job.title}`,
    `Budget: ${input.job.budget}`,
    `Description: ${input.job.description}`,
    "Return only proposal text."
  ].join("\n");
}

export class GroqAdapter implements AIAdapter {
  async generateProposal(input: ProposalInput, config: AIAdapterConfig): Promise<string> {
    if (!config.apiKey) throw new Error("GROQ_API_KEY not provided");
    
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model || "llama-3.3-70b-versatile",
        temperature: 0.4,
        messages: [
          { role: "system", content: buildSystemPrompt(input) },
          { role: "user", content: buildUserPrompt(input) }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API error ${response.status}: ${await response.text()}`);
    }

    const data = (await response.json()) as any;
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("Groq API returned empty proposal content");
    return content;
  }

  async matchPortfolio(_jobDesc: string, items: PortfolioItem[]): Promise<PortfolioItem[]> {
    return items.slice(0, 2);
  }
}

export class GeminiAdapter implements AIAdapter {
  async generateProposal(input: ProposalInput, config: AIAdapterConfig): Promise<string> {
    if (!config.apiKey) throw new Error("GEMINI_API_KEY not provided");

    const modelObj = config.model || "gemini-1.5-pro";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelObj}:generateContent?key=${config.apiKey}`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${buildSystemPrompt(input)}\n\n${buildUserPrompt(input)}` }]
          }
        ],
        generationConfig: {
          temperature: 0.4
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error ${response.status}: ${await response.text()}`);
    }

    const data = (await response.json()) as any;
    const content = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("").trim();
    if (!content) throw new Error("Gemini API returned empty proposal content");
    return content;
  }

  async matchPortfolio(_jobDesc: string, items: PortfolioItem[]): Promise<PortfolioItem[]> {
    return items.slice(0, 2);
  }
}
