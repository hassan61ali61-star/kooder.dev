// Path: frontend/src/hooks/query/use-agent-config.ts
// React Query hooks for agent configuration

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentConfigService } from '#/services/agent-config';
import { MultiAgentConfig } from '#/types/agent-config';
import { displaySuccessToast, displayErrorToast } from '#/utils/custom-toast-handlers';

// Helpers to read status / retry-after from thrown errors (works with most fetch/Axios wrappers)
const getStatus = (err: unknown): number | undefined => {
  const anyErr = err as any;
  return anyErr?.status ?? anyErr?.response?.status ?? anyErr?.cause?.status;
};
const getRetryAfterMs = (err: unknown): number | undefined => {
  const anyErr = err as any;
  const hdr = anyErr?.response?.headers?.get?.('Retry-After');
  const hinted = anyErr?.retryAfterMs;
  const v = Number(hdr ?? hinted);
  return Number.isFinite(v) ? v * 1000 : undefined;
};

/**
 * Hook to fetch agent configuration
 */
export const useAgentConfig = () => {
  return useQuery<MultiAgentConfig, Error>({
    queryKey: ['agent-config'],
    queryFn: () => agentConfigService.getAgentConfig(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    // Smarter retry: don't retry on 401/403/404; do retry up to 3x on 503 or network-ish failures
    retry: (failureCount, error) => {
      const status = getStatus(error);
      if (status === 401 || status === 403 || status === 404) return false;
      if (status === 503) return failureCount < 3;
      // Default small retry budget for transient issues
      return failureCount < 2;
    },
    // Respect Retry-After if present, else exponential backoff 500ms → 2000ms
    retryDelay: (failureCount, error: any) => {
      const hinted = getRetryAfterMs(error);
      if (hinted !== undefined) return hinted;
      return [500, 1000, 2000][Math.min(failureCount - 1, 2)];
    },
  });
};

/**
 * Hook to update agent configuration
 */
export const useUpdateAgentConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation<void, Error, Partial<MultiAgentConfig>>({
    mutationFn: (config) => agentConfigService.updateAgentConfig(config),
    // Retry writes only on retryable 503s (up to 3x)
    retry: (failureCount, error) => {
      const status = getStatus(error);
      return status === 503 && failureCount < 3;
    },
    retryDelay: (failureCount, error: any) => {
      const hinted = getRetryAfterMs(error);
      if (hinted !== undefined) return hinted;
      return [500, 1000, 2000][Math.min(failureCount - 1, 2)];
    },
    onSuccess: () => {
      // Invalidate and refetch agent config
      queryClient.invalidateQueries({ queryKey: ['agent-config'] });
      // Also invalidate settings query as they're related
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      displaySuccessToast('Agent configuration saved successfully');
    },
    onError: (error) => {
      console.error('Error updating agent configuration:', error);
      const status = getStatus(error);
      if (status === 503) {
        displayErrorToast('Save is temporarily unavailable (auth service). Please try again.');
      } else {
        displayErrorToast('Failed to save agent configuration');
      }
    },
  });
};

/**
 * Hook to fetch agent metadata
 */
export const useAgentMetadata = () => {
  return useQuery({
    queryKey: ['agent-metadata'],
    queryFn: () => agentConfigService.getAgentMetadata(),
    staleTime: 1000 * 60 * 60, // 1 hour (metadata doesn't change often)
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });
};
