/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/mutation/use-save-settings.ts
 * Action: REPLACE
 * Changes (MCP-focused):
 * - Merge with current settings before save (parity with author)
 * - PostHog event "mcp_config_updated" when MCP config changes
 * - Normalize MCP config (trim, drop empties) before POST
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import posthog from 'posthog-js';
import OpenHands from '#/api/open-hands';
import { PostSettings, PostApiSettings, MCPConfig, MCPSSEServer, MCPStdioServer } from '#/types/settings';
import { useSettings } from '../query/use-settings';

// ---------- helpers ----------
const normalizeSseEntry = (entry: string | MCPSSEServer): string | MCPSSEServer | null => {
  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    return trimmed ? trimmed : null;
  }
  const url = entry.url?.trim();
  const api_key = entry.api_key?.trim();
  if (!url) return null;
  return api_key ? { url, api_key } : { url };
};

const normalizeStdioEntry = (entry: MCPStdioServer): MCPStdioServer | null => {
  const name = entry.name?.trim();
  const command = entry.command?.trim();
  if (!name || !command) return null;

  const args = Array.isArray(entry.args)
    ? entry.args.map(a => (typeof a === 'string' ? a.trim() : a)).filter(Boolean) as string[]
    : undefined;

  const env = entry.env ?? undefined;
  return { name, command, args, env };
};

const normalizeMcpConfig = (cfg?: MCPConfig): MCPConfig | undefined => {
  if (!cfg) return undefined;
  const sse_servers = (cfg.sse_servers ?? [])
    .map(normalizeSseEntry)
    .filter(Boolean) as (string | MCPSSEServer)[];
  const stdio_servers = (cfg.stdio_servers ?? [])
    .map(normalizeStdioEntry)
    .filter(Boolean) as MCPStdioServer[];
  return { sse_servers, stdio_servers };
};

// Maps frontend (PascalCase) -> API (snake_case)
const mapFrontendToApi = (frontendSettings: Partial<PostSettings>): Partial<PostApiSettings> => {
  const llmApiKeyToSend =
    frontendSettings.LLM_API_KEY === ''
      ? '' // explicit clear on backend
      : frontendSettings.LLM_API_KEY?.trim()
        ? frontendSettings.LLM_API_KEY.trim()
        : undefined;

  const apiSettings: Partial<PostApiSettings> = {
    llm_model: frontendSettings.LLM_MODEL,
    llm_base_url: frontendSettings.LLM_BASE_URL,
    agent: frontendSettings.AGENT,
    language: frontendSettings.LANGUAGE,
    confirmation_mode: frontendSettings.CONFIRMATION_MODE,
    security_analyzer: frontendSettings.SECURITY_ANALYZER ?? undefined,
    llm_api_key: llmApiKeyToSend,
    remote_runtime_resource_factor: frontendSettings.REMOTE_RUNTIME_RESOURCE_FACTOR ?? undefined,
    enable_default_condenser: frontendSettings.ENABLE_DEFAULT_CONDENSER,
    enable_sound_notifications: frontendSettings.ENABLE_SOUND_NOTIFICATIONS,
    user_consents_to_analytics: frontendSettings.USER_CONSENTS_TO_ANALYTICS,
    mcp_config: normalizeMcpConfig(frontendSettings.mcp_config ?? frontendSettings.MCP_CONFIG),
  };

  // remove undefined to avoid overwriting with nulls server-side
  Object.keys(apiSettings).forEach((k) => {
    if ((apiSettings as any)[k] === undefined) delete (apiSettings as any)[k];
  });

  return apiSettings;
};

const saveSettingsMutationFnInternal = async (frontendSettings: Partial<PostSettings>) => {
  const apiPayload = mapFrontendToApi(frontendSettings);
  await OpenHands.saveSettings(apiPayload);
};

// ---------- hook ----------
export const useSaveSettings = () => {
  const queryClient = useQueryClient();
  const { data: currentSettings } = useSettings(); // parity with author: merge before save

  return useMutation({
    mutationFn: async (incoming: Partial<PostSettings>) => {
      // Merge with current settings to avoid dropping fields (including MCP)
      const merged: Partial<PostSettings> = { ...(currentSettings as any), ...incoming };

      // PostHog: fire event when MCP config actually changes
      const beforeCfg = (currentSettings as any)?.MCP_CONFIG ?? (currentSettings as any)?.mcp_config;
      const afterCfg = incoming.MCP_CONFIG ?? incoming.mcp_config;
      if (afterCfg && beforeCfg !== afterCfg) {
        posthog.capture('mcp_config_updated', {
          has_mcp_config: true,
          sse_servers_count: afterCfg.sse_servers?.length || 0,
          stdio_servers_count: afterCfg.stdio_servers?.length || 0,
        });
      }

      await saveSettingsMutationFnInternal(merged);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      // swallow toast per your meta settings elsewhere
      // console.error('Error saving settings (useSaveSettings hook):', error);
    },
    meta: { disableToast: true },
  });
};
