import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from 'axios';
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useSettings } from "#/hooks/query/use-settings";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import { Settings } from "#/services/settings";

interface VercelTokenValidationResponse {
  valid: boolean;
  message: string;
  user_info?: {
    username?: string;
    email?: string;
    name?: string;
  };
}

// Provider Card Component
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
    relative bg-neutral-900 border border-neutral-800 rounded-xl p-5
    transition-all duration-300 hover:border-neutral-700
    ${comingSoon ? 'opacity-50' : ''}
    ${isConfigured ? 'border-green-900/50 bg-green-950/10' : ''}
  `}>
    {comingSoon && (
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] rounded-xl flex items-center justify-center">
        <span className="text-xs font-medium text-neutral-400 bg-neutral-900/90 px-3 py-1.5 rounded-full border border-neutral-700">
          Coming Soon
        </span>
      </div>
    )}
    
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-neutral-800 flex items-center justify-center">
          {logo}
        </div>
        <div>
          <h3 className="text-sm font-medium text-white">{name}</h3>
          {status && (
            <p className="text-xs text-neutral-400 mt-0.5">{status}</p>
          )}
        </div>
      </div>
      
      {!comingSoon && (
        <button
          onClick={onConfigure}
          disabled={isLoading}
          className={`
            px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
            ${isConfigured 
              ? 'bg-green-900/20 text-green-400 hover:bg-green-900/30 border border-green-900/50' 
              : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {isLoading ? (
            <LoadingSpinner size="small" />
          ) : (
            isConfigured ? 'Configured' : 'Configure'
          )}
        </button>
      )}
    </div>
  </div>
);

// Modal Component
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
      <div className="relative z-10 bg-neutral-900 rounded-xl border border-neutral-800 p-6 max-w-lg w-full mx-4 shadow-2xl">
        {children}
      </div>
    </div>
  );
};

// Helper to check if an error is an AxiosError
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

  const [vercelToken, setVercelToken] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const currentSettings: Settings = settings || {};
  const existingVercelToken = currentSettings.deployment_tokens?.vercel;
  const hasExistingToken = !!(existingVercelToken && existingVercelToken.length > 0);
  
  const isFetching = isLoadingSettings || isFetchingSettings;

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
        // Optimistically update the cache without refetching
        queryClient.setQueryData(['settings'], (oldData: any) => ({
          ...oldData,
          deployment_tokens: {
            ...oldData?.deployment_tokens,
            vercel: "**********" // Show masked token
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
        // Optimistically update the cache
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

  // Provider logos
  const VercelLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L2 19.7778H22L12 2Z" fill="white"/>
    </svg>
  );

  const NetlifyLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0L24 12L12 24L0 12L12 0Z" fill="#00D9FF"/>
    </svg>
  );

  const SupabaseLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.5 1.5C5.8 1.5 0.5 6.8 0.5 13.5C0.5 17.2 2.3 20.4 5.1 22.3C5.1 22.3 5.7 22.7 6 21.9L12.3 8.1C12.5 7.6 13.3 7.6 13.5 8.1L19.8 21.9C20.1 22.7 20.7 22.3 20.7 22.3C23.5 20.4 25.3 17.2 25.3 13.5C25.3 6.8 20 1.5 13.3 1.5H12.5Z" fill="#3ECF8E"/>
    </svg>
  );

  const NeonLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <rect width="24" height="24" rx="4" fill="#00E599"/>
      <path d="M12 6L18 18H6L12 6Z" fill="black"/>
    </svg>
  );

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div>
        <h2 className="text-lg font-semibold text-white">Deployment Settings</h2>
        <p className="text-xs text-neutral-400 mt-1">
          Configure deployment services for your projects
        </p>
      </div>

      {/* Provider Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <ProviderCard
          name="Vercel"
          logo={<VercelLogo />}
          status={hasExistingToken ? "API token configured" : "Not configured"}
          isConfigured={hasExistingToken}
          onConfigure={() => setIsModalOpen(true)}
          isLoading={isSaving}
        />
        
        <ProviderCard
          name="Netlify"
          logo={<NetlifyLogo />}
          status="Deploy static sites"
          comingSoon
        />
        
        <ProviderCard
          name="Supabase"
          logo={<SupabaseLogo />}
          status="Database & Auth"
          comingSoon
        />
        
        <ProviderCard
          name="Neon"
          logo={<NeonLogo />}
          status="Serverless Postgres"
          comingSoon
        />
      </div>

      {/* Vercel Configuration Modal */}
      <Modal isOpen={isModalOpen} onClose={() => !isSaving && setIsModalOpen(false)}>
        <div className="space-y-4">
          {/* Modal Header */}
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

          {/* Current Status */}
          {hasExistingToken && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-950/20 border border-green-900/30 rounded-lg">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
              <span className="text-xs text-green-400">Token configured</span>
            </div>
          )}

          {/* Token Input */}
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

          {/* Quick Help */}
          <div className="text-xs text-neutral-400 space-y-1">
            <p>Get your token from <a href="https://vercel.com/account/tokens" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">vercel.com/account/tokens</a></p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={handleSaveToken}
              disabled={!vercelToken.trim() || isSaving}
              className="flex-1 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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