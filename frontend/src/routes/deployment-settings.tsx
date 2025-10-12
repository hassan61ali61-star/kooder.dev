import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { AxiosError } from 'axios';
import { openHands } from "#/api/open-hands-axios";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useSettings } from "#/hooks/query/use-settings";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import { Settings } from "#/services/settings";
import { ProviderCard as OAuthProviderCard, type ProviderStatus } from "#/components/features/deployment/ProviderCard";
import type { OAuthProvider } from "#/components/features/deployment/ProviderConnectButton";

interface VercelTokenValidationResponse {
  valid: boolean;
  message: string;
  user_info?: {
    username?: string;
    email?: string;
    name?: string;
  };
}

const ProviderCard = ({ 
  name, 
  logo, 
  status, 
  onConfigure,
  isConfigured = false,
  isLoading = false,
  comingSoon = false
}: {
  name: string;
  logo: React.ReactNode;
  status?: string;
  onConfigure?: () => void;
  isConfigured?: boolean;
  isLoading?: boolean;
  comingSoon?: boolean;
}) => (
  <div className={`
    relative bg-[#0f0f0f] border rounded-xl p-5
    transition-all duration-300
    ${comingSoon 
      ? 'opacity-70 border-[#151515] bg-[#0a0a0a] cursor-not-allowed' 
      : isConfigured 
        ? 'border-blue-500/15 hover:border-blue-500/25 cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#111111]' 
        : 'border-[#1a1a1a] hover:border-[#333] cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#111111]'
    }
  `}>
    {isConfigured && (
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.03] to-transparent rounded-xl pointer-events-none" />
    )}
    
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          comingSoon ? 'bg-[#151515]' : 'bg-black border border-[#1a1a1a]'
        }`}>
          {logo}
        </div>
        <div>
          <h3 className={`text-sm font-medium ${comingSoon ? 'text-neutral-600' : 'text-white'}`}>
            {name}
          </h3>
          {status && (
            <p className={`text-xs mt-0.5 ${
              isConfigured ? 'text-blue-400' : comingSoon ? 'text-neutral-700' : 'text-neutral-400'
            }`}>
              {status}
            </p>
          )}
        </div>
      </div>
      
      <button
        onClick={onConfigure}
        disabled={isLoading || comingSoon}
        className={`
          px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border
          ${comingSoon
            ? 'bg-[#0a0a0a] text-neutral-700 border-[#1a1a1a] cursor-not-allowed'
            : isConfigured 
              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/15 hover:border-blue-500/30' 
              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/15 hover:border-indigo-500/30'
          }
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        {isLoading ? (
          <LoadingSpinner size="small" />
        ) : (
          comingSoon ? 'Coming Soon' : (isConfigured ? 'Configured' : 'Configure')
        )}
      </button>
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, children }: { 
  isOpen: boolean; 
  onClose: () => void;
  children: React.ReactNode;
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 bg-[#0f0f0f] rounded-xl border border-[#1a1a1a] p-6 max-w-lg w-full mx-4 shadow-2xl">
        {children}
      </div>
    </div>
  );
};

function isAxiosError(error: unknown): error is AxiosError {
  return axios.isAxiosError(error);
}

function DeploymentSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isLoading: isLoadingSettings,
  } = useSettings();

  const { mutate: saveSettings } = useSaveSettings();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [vercelToken, setVercelToken] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const currentSettings: Settings = settings || {};
  const existingVercelToken = currentSettings.deployment_tokens?.vercel;
  const hasExistingToken = !!(existingVercelToken && existingVercelToken.length > 0);
  
  const isFetching = isLoadingSettings || isFetchingSettings;

  // Handle OAuth callback redirect
  useEffect(() => {
    const oauthSuccess = searchParams.get('oauth_success');
    const oauthError = searchParams.get('oauth_error');
    const provider = searchParams.get('provider');

    if (oauthSuccess === 'true' && provider) {
      displaySuccessToast(`Successfully connected ${provider}!`);
      // Refresh settings to show updated connection status
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      // Clean up URL params
      searchParams.delete('oauth_success');
      searchParams.delete('provider');
      setSearchParams(searchParams);
    } else if (oauthError && provider) {
      displayErrorToast(`Failed to connect ${provider}: ${oauthError}`);
      // Clean up URL params
      searchParams.delete('oauth_error');
      searchParams.delete('provider');
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams, queryClient]);

  const handleSaveToken = async () => {
    if (!vercelToken.trim()) {
      displayErrorToast("Please enter a Vercel token");
      return;
    }

    setIsSaving(true);
    
    const settingsToUpdate = {
      deployment_tokens: {
        vercel: vercelToken.trim()
      }
    };

    saveSettings(settingsToUpdate, {
      onSuccess: () => {
        queryClient.setQueryData(['settings'], (oldData: any) => ({
          ...oldData,
          deployment_tokens: {
            ...oldData?.deployment_tokens,
            vercel: "**********"
          }
        }));
        
        displaySuccessToast("Vercel token saved successfully");
        setVercelToken('');
        setIsModalOpen(false);
        setIsSaving(false);
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? retrieveAxiosErrorMessage(error)
          : "Failed to save token";
        displayErrorToast(message);
        setIsSaving(false);
      },
    });
  };

  const handleClearToken = () => {
    setIsSaving(true);
    
    const settingsToUpdate = {
      deployment_tokens: {
        vercel: ""
      }
    };

    saveSettings(settingsToUpdate, {
      onSuccess: () => {
        queryClient.setQueryData(['settings'], (oldData: any) => ({
          ...oldData,
          deployment_tokens: {
            ...oldData?.deployment_tokens,
            vercel: ""
          }
        }));
        
        displaySuccessToast("Vercel token cleared");
        setVercelToken('');
        setIsModalOpen(false);
        setIsSaving(false);
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? retrieveAxiosErrorMessage(error)
          : "Failed to clear token";
        displayErrorToast(message);
        setIsSaving(false);
      },
    });
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const VercelLogo = () => (
    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" aria-label="Vercel">
      <polygon points="12,2 22,20 2,20" fill="currentColor" />
    </svg>
  );

  const BrandMonogram = ({ letter, color }: { letter: string; color: string }) => (
    <div
      aria-hidden="true"
      className="w-5 h-5 rounded-[6px] flex items-center justify-center font-semibold text-[11px]"
      style={{ color: color, backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #1a1a1a' }}
    >
      {letter}
    </div>
  );

  const NetlifyLogo = () => <BrandMonogram letter="N" color="#00AD9F" />;
  const FigmaLogo = () => <BrandMonogram letter="F" color="#F24E1E" />;
  const StripeLogo = () => <BrandMonogram letter="S" color="#635BFF" />;
  const SupabaseLogo = () => <BrandMonogram letter="S" color="#3ECF8E" />;
  const NeonLogo = () => <BrandMonogram letter="N" color="#00E599" />;
  
  // Helper to get provider status from settings
  const getProviderStatus = (provider: string): ProviderStatus | undefined => {
    if (!currentSettings?.deployment_tokens?.[provider]) {
      return undefined;
    }
    
    // Provider is connected if it has a token
    return {
      connected: true,
      // You could fetch additional user info from provider_metadata if available
      username: currentSettings?.provider_metadata?.[provider]?.username,
      email: currentSettings?.provider_metadata?.[provider]?.email,
    };
  };

  const handleOAuthConnect = () => {
    // Refresh settings after OAuth connection
    queryClient.invalidateQueries({ queryKey: ["settings"] });
    displaySuccessToast("Successfully connected provider");
  };

  const handleOAuthDisconnect = async (provider: OAuthProvider) => {
    // Call disconnect endpoint using authenticated axios instance
    try {
      await openHands.post(`/api/oauth/disconnect/${provider}`, {});
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      displaySuccessToast(`Disconnected from ${provider}`);
    } catch (error) {
      const message = isAxiosError(error)
        ? retrieveAxiosErrorMessage(error)
        : "Failed to disconnect provider";
      displayErrorToast(message);
    }
  };

  const handleOAuthError = (error: Error) => {
    displayErrorToast(error.message || "Failed to connect provider");
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">Deployment Settings</h2>
        <p className="text-xs text-neutral-400 mt-1">
          Configure deployment services for your projects
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Vercel - Manual Token (existing) */}
        <ProviderCard
          name="Vercel"
          logo={<VercelLogo />}
          status={hasExistingToken ? "API token configured" : "Not configured"}
          isConfigured={hasExistingToken}
          onConfigure={() => setIsModalOpen(true)}
          isLoading={isSaving}
        />
        
        {/* Netlify - OAuth */}
        <OAuthProviderCard
          provider="netlify"
          name="Netlify"
          description="Deploy static sites with OAuth"
          icon={<NetlifyLogo />}
          status={getProviderStatus("netlify")}
          onConnect={handleOAuthConnect}
          onDisconnect={() => handleOAuthDisconnect("netlify")}
          onError={handleOAuthError}
        />
        
        {/* Figma - OAuth */}
        <OAuthProviderCard
          provider="figma"
          name="Figma"
          description="Access design files"
          icon={<FigmaLogo />}
          status={getProviderStatus("figma")}
          onConnect={handleOAuthConnect}
          onDisconnect={() => handleOAuthDisconnect("figma")}
          onError={handleOAuthError}
        />
        
        {/* Stripe - OAuth */}
        <OAuthProviderCard
          provider="stripe"
          name="Stripe"
          description="Payment processing"
          icon={<StripeLogo />}
          status={getProviderStatus("stripe")}
          onConnect={handleOAuthConnect}
          onDisconnect={() => handleOAuthDisconnect("stripe")}
          onError={handleOAuthError}
        />
        
        {/* Supabase - OAuth (uses personal access tokens) */}
        <OAuthProviderCard
          provider="supabase"
          name="Supabase"
          description="Database & backend services"
          icon={<SupabaseLogo />}
          status={getProviderStatus("supabase")}
          onConnect={handleOAuthConnect}
          onDisconnect={() => handleOAuthDisconnect("supabase")}
          onError={handleOAuthError}
        />
        
        {/* Neon - Coming Soon */}
        <ProviderCard
          name="Neon"
          logo={<NeonLogo />}
          status="Serverless Postgres"
          comingSoon
        />
      </div>

      <Modal isOpen={isModalOpen} onClose={() => !isSaving && setIsModalOpen(false)}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Configure Vercel</h3>
            <button
              onClick={() => !isSaving && setIsModalOpen(false)}
              disabled={isSaving}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {hasExistingToken && (
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-950/20 border border-blue-900/30 rounded-lg">
              <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
              <span className="text-xs text-blue-400">Token configured</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-300">API Token</label>
            <div className="relative">
              <input
                type={showToken ? "text" : "password"}
                placeholder={hasExistingToken ? "Enter new token to replace" : "Enter your Vercel API token"}
                value={vercelToken}
                onChange={(e) => setVercelToken(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-primary focus:outline-none pr-10"
                disabled={isSaving}
              />
              {vercelToken && (
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  {showToken ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="text-xs text-neutral-400 space-y-1">
            <p>Get your token from <a href="https://vercel.com/account/tokens" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">vercel.com/account/tokens</a></p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSaveToken}
              disabled={!vercelToken.trim() || isSaving}
              className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-white/10 disabled:bg-neutral-700 disabled:text-neutral-400 disabled:border-0 disabled:opacity-100 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <span className="flex items-center justify-center gap-2">
                  <LoadingSpinner size="small" />
                  Saving...
                </span>
              ) : (
                hasExistingToken ? 'Update Token' : 'Save Token'
              )}
            </button>
            
            {hasExistingToken && (
              <button
                onClick={handleClearToken}
                disabled={isSaving}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-red-900/50 text-red-400 hover:bg-red-950/20 transition-colors disabled:opacity-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default DeploymentSettings;