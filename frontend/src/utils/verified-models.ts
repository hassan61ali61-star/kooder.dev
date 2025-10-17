// Path: frontend/src/utils/verified-models.ts
// Single source of truth for providers, model catalogs, and per-agent allowlists.
// Includes backward-compat shims: VERIFIED_PROVIDERS / VERIFIED_MODELS.

import type { AgentName } from "#/types/agent-config";

// -----------------------------
// Provider + Model primitives
// -----------------------------
export type ProviderId =
  | "anthropic"
  | "openai"
  | "vertixai"
  | "moonshot"
  // | "qwen"
  // | "mistral"
  // | "openhands"
  | "custom";

export interface ModelOption {
  id: string;
  name: string;
  info: string;
  recommended?: boolean;
}

// Labels for UI (keys must match ProviderId)
export const PROVIDER_LABELS: Record<ProviderId, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  vertixai: "VertixAI",
  moonshot: "Moonshot",
  // qwen: "Qwen",
  // mistral: "Mistral",
  // openhands: "OpenHands",
  custom: "Custom",
};

// A global catalog of models per provider.
// Keep this exhaustive; per-agent allowlists will filter it.
export const MODEL_CATALOG: Record<ProviderId, ModelOption[]> = {
  anthropic: [
    {
      id: "claude-opus-4-1-20250805",
      name: "claude-opus-4-1-20250805",
      info: "Highest capability",
    },
    {
      id: "claude-sonnet-4-20250514",
      name: "claude-sonnet-4-20250514",
      info: "Best balance",
    },
    {
      id: "claude-sonnet-4-5-20250929",
      name: "claude-sonnet-4-5-20250929",
      info: "Best at Coding",
      recommended: true,
    },
    {
      id: "claude-haiku-4-5-20251001",
      name: "claude-haiku-4-5-20251001",
      info: "Fast & Cost-effective",
    },
  ],
  openai: [
    {
      id: "gpt-5-codex",
      name: "gpt-5-codex",
      info: "Best OpenAI model for coding tasks",
      recommended: true,
    },
    {
      id: "gpt-5",
      name: "gpt-5",
      info: "Latest GPT-5 model",
    },
    // {
    //   id: "gpt-5-nano",
    //   name: "gpt-5-nano",
    //   info: "Smallest GPT-5 variant",
    // },
  ],
  // vertixai: [
  //   {
  //     id: "gemini/gemini-2.5-pro",
  //     name: "gemini-2.5-pro",
  //     info: "Latest Gemini Pro",
  //     recommended: true,
  //   },
  // ],
  // moonshot: [
  //   {
  //     id: "moonshot/kimi-k2-0711-preview",
  //     name: "kimi-k2-0711-preview",
  //     info: "Kimi preview",
  //     recommended: true,
  //   },
  //   {
  //     id: "moonshot/kimi-k2-instruct",
  //     name: "kimi-k2-instruct",
  //     info: "Kimi Instruct",
  //   },
  //   {
  //     id: "moonshot/kimi-k2-turbo-preview",
  //     name: "kimi-k2-turbo-preview",
  //     info: "smart, cheaper",
  //   },
  // ],
  // qwen: [
  //   {
  //     id: "dashscope/qwen3-coder-plus-2025-07-22",
  //     name: "qwen3-coder-plus-2025-07-22",
  //     info: "Great coder+cost",
  //     recommended: true,
  //   },
  //   { id: "qwen3-coder-480b", name: "qwen3-coder-480b", info: "Large coder" },
  // ],
  // mistral: [
  //   {
  //     id: "devstral-small-2507",
  //     name: "devstral-small-2507",
  //     info: "Small (July 2025)",
  //     recommended: true,
  //   },
  //   {
  //     id: "devstral-medium-2507",
  //     name: "devstral-medium-2507",
  //     info: "Medium (July 2025)",
  //   },
  //   {
  //     id: "devstral-small-2505",
  //     name: "devstral-small-2505",
  //     info: "Small (May 2025)",
  //   },
  // ],
  // openhands: [
  //   {
  //     id: "claude-sonnet-4-20250514",
  //     name: "claude-sonnet-4-20250514",
  //     info: "Anthropic via OpenHands",
  //   },
  //   {
  //     id: "claude-opus-4-20250514",
  //     name: "claude-opus-4-20250514",
  //     info: "Anthropic via OpenHands",
  //   },
  //   {
  //     id: "gemini/gemini-2.5-pro",
  //     name: "gemini-2.5-pro",
  //     info: "vertixai via OpenHands",
  //   },
  //   { id: "o3", name: "o3", info: "OpenAI via OpenHands" },
  //   { id: "o4-mini", name: "o4-mini", info: "OpenAI via OpenHands" },
  //   {
  //     id: "devstral-small-2507",
  //     name: "devstral-small-2507",
  //     info: "Mistral via OpenHands",
  //   },
  //   {
  //     id: "devstral-medium-2507",
  //     name: "devstral-medium-2507",
  //     info: "Mistral via OpenHands",
  //   },
  //   {
  //     id: "devstral-small-2505",
  //     name: "devstral-small-2505",
  //     info: "Mistral via OpenHands",
  //   },
  //   {
  //     id: "kimi-k2-0711-preview",
  //     name: "kimi-k2-0711-preview",
  //     info: "Moonshot via OpenHands",
  //   },
  //   {
  //     id: "qwen3-coder-480b",
  //     name: "qwen3-coder-480b",
  //     info: "Qwen via OpenHands",
  //   },
  // ],
  custom: [],
};

// For Unified mode dropdowns (only core providers)
export const UNIFIED_MODE_PROVIDER_IDS: ProviderId[] = ["anthropic", "openai"];

// For Unified mode dropdowns (all providers)
export const ALL_PROVIDER_IDS = Object.keys(PROVIDER_LABELS) as ProviderId[];

// -----------------------------
// Back-compat shims (used by old UI pieces)
// -----------------------------
export const VERIFIED_PROVIDERS = Object.keys(MODEL_CATALOG);
export const VERIFIED_MODELS = Array.from(
  new Set(
    Object.values(MODEL_CATALOG)
      .flat()
      .map((m) => m.id),
  ),
);

// For normalizing LiteLLM responses missing provider prefix
export const VERIFIED_OPENAI_MODELS = [
  "gpt-5",
  // "gpt-5-mini",
  // "gpt-5-nano",
  // "gpt-4o",
  // "gpt-4o-mini",
  // "gpt-4.1",
  // "gpt-4.1-2025-04-14",
  // "o3",
  // "o3-2025-04-16",
  // "o4-mini",
  // "o4-mini-2025-04-16",
  // "codex-mini-latest",
];

export const VERIFIED_ANTHROPIC_MODELS = [
  "claude-3-5-sonnet-20240620",
  "claude-3-5-sonnet-20241022",
  "claude-3-5-haiku-20241022",
  "claude-3-7-sonnet-20250219",
  "claude-sonnet-4-20250514",
  "claude-sonnet-4-5-20250929",
  "claude-haiku-4-5-20251001",
  "claude-opus-4-1-20250805",
];

// export const VERIFIED_MISTRAL_MODELS = [
//   "devstral-small-2507",
//   "devstral-medium-2507",
//   "devstral-small-2505",
// ];

// export const VERIFIED_OPENHANDS_MODELS = [
//   "claude-sonnet-4-20250514",
//   "claude-opus-4-20250514",
//   "gemini/gemini-2.5-pro", // Fixed: use full ID
//   "o3",
//   "o4-mini",
//   "devstral-small-2507",
//   "devstral-medium-2507",
//   "devstral-small-2505",
//   "kimi-k2-0711-preview",
//   "qwen3-coder-480b",
// ];

// Default model for OpenHands provider
// export const DEFAULT_OPENHANDS_MODEL = "openhands/claude-sonnet-4-20250514";

// -----------------------------
// Per-agent allowlists
// -----------------------------
export const AGENT_MODEL_ALLOWLIST: Record<
  AgentName,
  {
    providers: ProviderId[];
    // If omitted for a provider, agent can use any model from MODEL_CATALOG[provider]
    modelsByProvider?: Partial<Record<ProviderId, string[]>>;
  }
> = {
  Kooder: {
    providers: ["openai", "anthropic"], // Removed moonshot
    modelsByProvider: {
      openai: ["gpt-5-codex","gpt-5"],
      anthropic: ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001", "claude-sonnet-4-20250514", "claude-opus-4-1-20250805"], // Fixed typo
      // moonshot: ["moonshot/kimi-k2-0711-preview", "moonshot/kimi-k2-instruct"],
    },
  },
  Executor: {
    providers: ["anthropic", "openai"], // Removed moonshot
    modelsByProvider: {
      openai: ["gpt-5-codex","gpt-5"],
      anthropic: ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001", "claude-sonnet-4-20250514", "claude-opus-4-1-20250805"],
      // moonshot: ["moonshot/kimi-k2-0711-preview", "moonshot/kimi-k2-instruct"],
    },
  },
  Designer: {
    providers: ["anthropic"], // Removed qwen
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001", "claude-sonnet-4-20250514"],
      // vertixai: ["gemini/gemini-2.5-flash", "gemini/gemini-2.5-flash-lite"],
      // qwen: ["dashscope/qwen3-coder-plus-2025-07-22"],
    },
  },
  CodeSeeker: {
    providers: ["anthropic", "openai","vertixai", "moonshot"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001", "claude-sonnet-4-20250514", "claude-opus-4-1-20250805"],
      openai: ["gpt-5-codex","gpt-5"],
      moonshot: ["moonshot/kimi-k2-0711-preview", "moonshot/kimi-k2-instruct"],
      vertixai: ["gemini/gemini-2.5-flash", "gemini/gemini-2.5-flash-lite"],
    },
  },
  // Add this:
  Reviewer: {
    providers: ["anthropic", "openai"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-5-20250929", "claude-haiku-4-5-20251001", "claude-sonnet-4-20250514", "claude-opus-4-1-20250805"],
      openai: ["gpt-5-codex","gpt-5"],
    },
  },
};

// -----------------------------
// Helper functions
// -----------------------------
export function getProvidersForAgent(agent: AgentName): ProviderId[] {
  return (
    AGENT_MODEL_ALLOWLIST[agent]?.providers ??
    (Object.keys(PROVIDER_LABELS) as ProviderId[])
  );
}

export function getModelsForAgentProvider(
  agent: AgentName,
  provider: ProviderId,
): ModelOption[] {
  const catalog = MODEL_CATALOG[provider] ?? [];
  const allow = AGENT_MODEL_ALLOWLIST[agent]?.modelsByProvider?.[provider];

  if (!allow || allow.length === 0) return catalog;
  const set = new Set(allow);
  const filtered = catalog.filter((m) => set.has(m.id));
  // Include custom/missing ids if present in allowlist
  const missing = allow
    .filter((id) => !filtered.some((m) => m.id === id))
    .map((id) => ({ id, name: id, info: "Custom/External" }) as ModelOption);
  return [...filtered, ...missing];
}

export function getDefaultModelForAgentProvider(
  agent: AgentName,
  provider: ProviderId,
): string {
  const options = getModelsForAgentProvider(agent, provider);
  const preferred = options.find((m) => m.recommended);
  return (preferred ?? options[0] ?? { id: "" }).id || "";
}
