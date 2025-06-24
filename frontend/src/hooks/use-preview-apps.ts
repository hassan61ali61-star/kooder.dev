// hooks/use-preview-apps.ts
import { useState, useEffect, useCallback } from 'react';
import { useWsClient } from "#/context/ws-client-provider";

export interface PreviewInfo {
  port: number;
  ready: boolean;
  baseUrl: string;
  process?: string;
  pid?: number;
}

interface UsePreviewAppsReturn {
  apps: PreviewInfo[];
  loading: boolean;
  error: string | null;
  refreshApps: () => void;
  previewInitialized: boolean;
}

export const usePreviewApps = (): UsePreviewAppsReturn => {
  const [apps, setApps] = useState<PreviewInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [previewInitialized, setPreviewInitialized] = useState(false);
  
  const { events } = useWsClient();

  // Fetch running apps from the backend
  const fetchRunningApps = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get the current conversation ID from the URL or context
      const pathParts = window.location.pathname.split('/');
      const conversationId = pathParts[pathParts.indexOf('app') + 1];
      
      if (!conversationId) {
        throw new Error('No conversation ID found');
      }

      const response = await fetch(`/api/conversations/${conversationId}/web-hosts`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Transform the response to match PreviewInfo interface
      const transformedApps: PreviewInfo[] = data.hosts?.map((host: string, index: number) => {
        try {
          const url = new URL(host);
          return {
            port: parseInt(url.port) || (url.protocol === 'https:' ? 443 : 80),
            ready: true,
            baseUrl: host,
            process: `App ${index + 1}`,
            pid: 1000 + index
          };
        } catch (err) {
          console.warn('Failed to parse host URL:', host, err);
          return {
            port: 3000 + index,
            ready: true,
            baseUrl: host,
            process: `App ${index + 1}`,
            pid: 1000 + index
          };
        }
      }) || [];

      setApps(transformedApps);
      setPreviewInitialized(true);
      
    } catch (err: any) {
      console.error('Failed to fetch running applications:', err);
      
      if (err.message.includes('404')) {
        setError("Preview endpoint not found. The preview feature may not be available yet.");
      } else if (err.message.includes('No conversation ID')) {
        setError("Invalid conversation context.");
      } else {
        setError(`Failed to load running applications: ${err.message}`);
      }
      
      // For development, set some mock data
      if (process.env.NODE_ENV === 'development') {
        const mockApps: PreviewInfo[] = [
          {
            port: 3000,
            ready: true,
            baseUrl: 'http://localhost:3000',
            process: 'React Dev Server',
            pid: 1001
          },
          {
            port: 8080,
            ready: true,
            baseUrl: 'http://localhost:8080',
            process: 'Express Server',
            pid: 1002
          }
        ];
        setApps(mockApps);
        setPreviewInitialized(true);
        setError(null); // Clear error for mock data
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Listen for WebSocket events that might indicate app changes
  useEffect(() => {
    if (events.length === 0) return;
    
    const lastEvent = events[events.length - 1];
    
    if (lastEvent && typeof lastEvent === 'object') {
      // Check for command execution events that might start/stop servers
      if ('observation' in lastEvent && lastEvent.observation === 'run') {
        // Command execution completed, check if it might have started/stopped a server
        const content = (lastEvent as any).content || '';
        
        // Look for common server startup patterns
        const serverPatterns = [
          /server.*running.*port\s*(\d+)/i,
          /listening.*port\s*(\d+)/i,
          /started.*localhost:(\d+)/i,
          /serving.*:(\d+)/i,
          /local:\s*http:\/\/.*:(\d+)/i,
        ];
        
        const hasServerPattern = serverPatterns.some(pattern => pattern.test(content));
        
        if (hasServerPattern) {
          console.log('Detected potential server start/stop, refreshing apps...');
          // Delay the refresh slightly to allow server to fully start
          setTimeout(fetchRunningApps, 2000);
        }
      }
      
      // Check for specific WebSocket events related to app lifecycle
      if ('type' in lastEvent) {
        const eventType = (lastEvent as any).type;
        if (['app_started', 'app_stopped', 'server_started', 'server_stopped'].includes(eventType)) {
          console.log(`Detected ${eventType} event, refreshing apps...`);
          fetchRunningApps();
        }
      }
    }
  }, [events, fetchRunningApps]);

  // Initial fetch when hook is first used
  useEffect(() => {
    fetchRunningApps();
  }, [fetchRunningApps]);

  return {
    apps,
    loading,
    error,
    refreshApps: fetchRunningApps,
    previewInitialized,
  };
};