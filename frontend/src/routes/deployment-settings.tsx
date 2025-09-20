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
    relative bg-[#0f0f0f] border rounded-xl p-5
    transition-all duration-300
    ${comingSoon 
      ? 'opacity-70 border-[#151515] bg-[#0a0a0a] cursor-not-allowed' 
      : isConfigured 
        ? 'border-emerald-500/15 hover:border-emerald-500/25 cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#111111]' 
        : 'border-[#1a1a1a] hover:border-[#333] cursor-pointer hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:bg-[#111111]'
    }
  `}>
    {isConfigured && (
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] to-transparent rounded-xl pointer-events-none" />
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
              isConfigured ? 'text-emerald-500' : comingSoon ? 'text-neutral-700' : 'text-neutral-400'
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
              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/15 hover:border-emerald-500/30' 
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
      <div className="relative z-10 bg-[#0f0f0f] rounded-xl border border-[#1a1a1a] p-6 max-w-lg w-full mx-4 shadow-2xl">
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
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#00D9FF" opacity="0.4">
      <path d="M16.964 12.772L12 2.05L7.036 12.757L12.015 10.506L16.964 12.772ZM12.015 13.478L7.036 15.729L12 21.95L16.964 15.743L12.015 13.478Z"/>
    </svg>
  );

  const SupabaseLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#3ECF8E" opacity="0.4">
      <path d="M13.276 1C13.0639 1.00025 12.8579 1.06936 12.6878 1.19702C12.5177 1.32468 12.3923 1.50436 12.33 1.71L7.257 18.316C7.14328 18.6917 7.23668 19.0985 7.50039 19.3866C7.7641 19.6748 8.16015 19.8026 8.545 19.721L22.351 16.716C22.6191 16.6582 22.857 16.5069 23.0232 16.2895C23.1894 16.0721 23.2734 15.8026 23.261 15.529C23.1894 13.9123 22.74 12.3384 21.951 10.937C19.1344 5.88168 13.5187 3.42613 8.263 5.508L9.857 3.423C9.98846 3.24963 10.0609 3.03842 10.0638 2.82063C10.0668 2.60284 10 2.38973 9.87259 2.21286C9.74518 2.036 9.56374 1.90431 9.35408 1.83753C9.14441 1.77074 8.91722 1.77249 8.70852 1.84258C8.49982 1.91268 8.32025 2.04746 8.196 2.227L4.936 6.877C4.85517 6.99338 4.80161 7.1264 4.77919 7.26624C4.75678 7.40608 4.76607 7.54919 4.80663 7.68495C4.84719 7.8207 4.91798 7.94545 5.01368 8.04977C5.10939 8.1541 5.22756 8.23523 5.359 8.287L10.701 10.287C10.8994 10.3632 11.1165 10.3698 11.3189 10.3057C11.5213 10.2416 11.6973 10.1103 11.8193 9.93232C11.9413 9.75433 12.0025 9.53949 11.9935 9.32089C11.9845 9.10229 11.9058 8.89153 11.769 8.719L10.769 7.506C14.2089 6.43143 17.894 7.84354 19.628 10.937C20.2026 11.9417 20.5414 13.0634 20.619 14.217L13.716 15.719L17.716 2.105C17.7508 1.98438 17.7614 1.85771 17.7472 1.73262C17.7331 1.60754 17.6945 1.48654 17.6338 1.37651C17.5731 1.26648 17.4914 1.16958 17.3936 1.09129C17.2958 1.013 17.1838 0.954874 17.064 0.920001C16.5344 0.769394 15.9898 0.676859 15.44 0.643999C14.726 0.599427 14.0091 0.63779 13.302 0.758999L13.276 1Z"/>
    </svg>
  );

  const NeonLogo = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#00E599" strokeWidth="2" opacity="0.4"/>
      <circle cx="12" cy="12" r="3" fill="#00E599" opacity="0.4"/>
      <path d="M12 2 L12 8 M12 16 L12 22 M2 12 L8 12 M16 12 L22 12" stroke="#00E599" strokeWidth="1.5" strokeLinecap="round" opacity="0.3"/>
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