// Path: frontend/src/utils/verified-models.ts
// Single source of truth for providers, model catalogs, and per-agent allowlists.

import type { AgentName } from "#/types/agent-config";

// -----------------------------
// Provider + Model primitives
// -----------------------------
export type ProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "moonshot"
  | "qwen"
  | "mistral"
  | "openhands"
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
  google: "Google",
  moonshot: "Moonshot",
  qwen: "Qwen",
  mistral: "Mistral",
  openhands: "OpenHands",
  custom: "Custom",
};

// A global catalog of models per provider.
// Keep this exhaustive; per-agent allowlists will filter it.
export const MODEL_CATALOG: Record<ProviderId, ModelOption[]> = {
  anthropic: [
    { id: "claude-opus-4-1-20250805", name: "claude-opus-4-1-20250805", info: "Highest capability" },
    { id: "claude-sonnet-4-20250514", name: "claude-sonnet-4-20250514", info: "Best balance", recommended: true },
  ],
  openai: [
    { id: "gpt-5", name: "gpt-5", info: "Most capable OpenAI model", recommended: true},
    { id: "o3-2025-04-16", name: "o3-2025-04-16", info: "Great instruction following"},
    { id: "o4-mini-2025-04-16", name: "o4-mini-2025-04-16", info: "Smaller, cheaper"},
    { id: "o3", name: "o3", info: "General reasoning" },
  ],
  google: [
    { id: "gemini-2.5-pro", name: "gemini-2.5-pro", info: "Latest Gemini Pro", recommended: true },
  ],
  moonshot: [
    { id: "moonshot/kimi-k2-0711-preview", name: "kimi-k2-0711-preview", info: "Kimi preview", recommended: true },
  ],
  // qwen: [
  //   { id: "qwen3-coder-480b", name: "qwen3-coder-480b", info: "Large coder" },
  // ],
  custom: [],
};

// For normalizing LiteLLM responses missing provider prefix
export const VERIFIED_OPENAI_MODELS = [
  "gpt-4o",
  "gpt-4o-mini",
  "gpt-4.1",
  "gpt-4.1-2025-04-14",
  "o3",
  "o3-2025-04-16",
  "o4-mini",
  "o4-mini-2025-04-16",
  "codex-mini-latest",
];

export const VERIFIED_ANTHROPIC_MODELS = [
  "claude-3-5-sonnet-20240620",
  "claude-3-5-sonnet-20241022",
  "claude-3-5-haiku-20241022",
  "claude-3-7-sonnet-20250219",
  "claude-sonnet-4-20250514",
  "claude-opus-4-20250514",
];

export const VERIFIED_MISTRAL_MODELS = [
  "devstral-small-2507",
  "devstral-medium-2507",
  "devstral-small-2505",
];

export const VERIFIED_OPENHANDS_MODELS = [
  "claude-sonnet-4-20250514",
  "claude-opus-4-20250514",
  "gemini-2.5-pro",
  "o3",
  "o4-mini",
  "devstral-small-2507",
  "devstral-medium-2507",
  "devstral-small-2505",
  "kimi-k2-0711-preview",
  "qwen3-coder-480b",
];

export const DEFAULT_OPENHANDS_MODEL = "openhands/claude-sonnet-4-20250514";

// -----------------------------
// Per-agent allowlists
// -----------------------------
// You can adjust providers and optionally restrict models per provider
// to enforce tighter behavior per agent.
export const AGENT_MODEL_ALLOWLIST: Record<
  AgentName,
  {
    providers: ProviderId[];
    // If omitted for a provider, agent can use any model from MODEL_CATALOG[provider]
    modelsByProvider?: Partial<Record<ProviderId, string[]>>;
  }
> = {
  Kooder: {
    providers: ["openai", "anthropic", "google", "mistral", "qwen"],
    modelsByProvider: {
      openai: ["o3-2025-04-16", "o3", "o4-mini-2025-04-16", "o4-mini"],
      anthropic: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219"],
      google: ["gemini-2.5-pro"],
      mistral: ["devstral-medium-2507", "devstral-small-2507"],
      qwen: ["dashscope/qwen3-coder-plus-2025-07-22", "qwen3-coder-480b"],
    },
  },
  Executor: {
    providers: ["anthropic", "mistral", "openai"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-20250514", "claude-3-5-haiku-20241022"],
      mistral: ["devstral-medium-2507", "devstral-small-2507"],
      openai: ["o4-mini-2025-04-16", "o4-mini"],
    },
  },
  Designer: {
    providers: ["anthropic", "openai", "google", "qwen"],
    modelsByProvider: {
      anthropic: ["claude-sonnet-4-20250514"],
      openai: ["gpt-5"],
      // google: ["gemini-2.5-pro"],
      qwen: ["dashscope/qwen3-coder-plus-2025-07-22"],
    },
  },
  General_Executor: {
    providers: ["anthropic", "openai", "mistral", "qwen"],
    modelsByProvider: {
      anthropic: [
        "claude-sonnet-4-20250514",
        "claude-opus-4-1-20250805",
        "claude-3-5-haiku-20241022",
      ],
      openai: ["o4-mini", "gpt-5"],
      mistral: ["devstral-small-2507"],
      qwen: ["dashscope/qwen3-coder-plus-2025-07-22"],
    },
  },
};

// -----------------------------
// Helper functions
// -----------------------------
export function getProvidersForAgent(agent: AgentName): ProviderId[] {
  return AGENT_MODEL_ALLOWLIST[agent]?.providers ?? (Object.keys(PROVIDER_LABELS) as ProviderId[]);
}

export function getModelsForAgentProvider(
  agent: AgentName,
  provider: ProviderId
): ModelOption[] {
  const catalog = MODEL_CATALOG[provider] ?? [];
  const allow = AGENT_MODEL_ALLOWLIST[agent]?.modelsByProvider?.[provider];

  if (!allow || allow.length === 0) return catalog;
  const set = new Set(allow);
  const filtered = catalog.filter((m) => set.has(m.id));
  // In case allowlist contains a model not present in catalog (custom), append it
  const missing = allow
    .filter((id) => !filtered.some((m) => m.id === id))
    .map((id) => ({ id, name: id, info: "Custom/External" } as ModelOption));
  return [...filtered, ...missing];
}

export function getDefaultModelForAgentProvider(
  agent: AgentName,
  provider: ProviderId
): string {
  const options = getModelsForAgentProvider(agent, provider);
  const preferred = options.find((m) => m.recommended);
  return (preferred ?? options[0] ?? { id: "" }).id || "";
}

// For Unified mode dropdowns (all providers)
export const ALL_PROVIDER_IDS = Object.keys(PROVIDER_LABELS) as ProviderId[];
