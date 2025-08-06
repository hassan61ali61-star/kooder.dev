// Path: frontend/src/hooks/query/use-agent-config.ts
// React Query hooks for agent configuration

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentConfigService } from '#/services/agent-config';
import { MultiAgentConfig } from '#/types/agent-config';
import { displaySuccessToast, displayErrorToast } from '#/utils/custom-toast-handlers';

/**
 * Hook to fetch agent configuration
 */
export const useAgentConfig = () => {
  return useQuery<MultiAgentConfig, Error>({
    queryKey: ['agent-config'],
    queryFn: () => agentConfigService.getAgentConfig(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
  });
};

/**
 * Hook to update agent configuration
 */
export const useUpdateAgentConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation<void, Error, Partial<MultiAgentConfig>>({
    mutationFn: (config) => agentConfigService.updateAgentConfig(config),
    onSuccess: () => {
      // Invalidate and refetch agent config
      queryClient.invalidateQueries({ queryKey: ['agent-config'] });
      // Also invalidate settings query as they're related
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      displaySuccessToast('Agent configuration saved successfully');
    },
    onError: (error) => {
      console.error('Error updating agent configuration:', error);
      displayErrorToast('Failed to save agent configuration');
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
