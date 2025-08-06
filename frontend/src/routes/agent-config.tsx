// Path: frontend/src/routes/agent-config.tsx
// Renamed route file for agent configuration page

import React from 'react';
import { useAgentConfig, useUpdateAgentConfig } from '#/hooks/query/use-agent-config';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { AgentConfiguration } from '#/components/features/agent-config/agent-configuration';
import { useAuth } from '#/context/auth-context';

function AgentConfigRoute() {
  const { user } = useAuth();
  const { data: config, isLoading, error } = useAgentConfig();
  const { mutate: updateConfig, isPending } = useUpdateAgentConfig();

  // Check authentication
  if (!user) {
    return (
      <div className="flex justify-center items-center py-12">
        <p className="text-gray-400">Please log in to configure agent models</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Error loading agent configuration</p>
        <p className="text-gray-400 text-sm mt-2">{error.message}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <AgentConfiguration 
      config={config}
      onSave={updateConfig}
      isSaving={isPending}
    />
  );
}

export default AgentConfigRoute;