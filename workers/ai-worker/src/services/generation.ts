import { AIAdapter, AIAdapterConfig, GeminiAdapter, GroqAdapter, ProposalInput } from "@prospectai/ai-adapters";
import { Env, AIQueueMessage } from "../index";

export async function generateProposalText(
  env: Env,
  message: AIQueueMessage,
  input: ProposalInput
): Promise<{ content: string; modelUsed: string }> {
  let adapter: AIAdapter;
  let config: AIAdapterConfig;
  let modelUsed: string;

  if (env.GEMINI_API_KEY) {
    adapter = new GeminiAdapter();
    modelUsed = env.GEMINI_MODEL ?? "gemini-1.5-pro";
    config = { apiKey: env.GEMINI_API_KEY, model: modelUsed };
  } else if (env.GROQ_API_KEY) {
    adapter = new GroqAdapter();
    modelUsed = env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
    config = { apiKey: env.GROQ_API_KEY, model: modelUsed };
  } else {
    throw new Error("No AI provider credentials configured (need GEMINI_API_KEY or GROQ_API_KEY)");
  }

  const content = await adapter.generateProposal(input, config);
  return { content, modelUsed };
}
