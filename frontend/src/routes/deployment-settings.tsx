import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from 'axios';
import { BrandButton } from "#/components/features/settings/brand-button";
import { SettingsInput } from "#/components/features/settings/settings-input";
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

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<Record<string, unknown>>;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-base-secondary border border-tertiary rounded-xl p-6 hover:border-tertiary-light transition-all duration-200 ${className}`}>
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-tertiary-alt mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ status, text }: { status: 'success' | 'error' | 'info' | 'warning'; text: string }) => {
  const colors = {
    success: 'bg-success/20 text-success border-success/30',
    error: 'bg-red-500/20 text-red-400 border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Deployment Icon
const DeploymentIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.03v.568c0 .334.148.65.405.864l1.068.89c.442.369.535 1.01.216 1.49l-.51.766a2.25 2.25 0 01-1.161.886l-.143.048a1.107 1.107 0 00-.57 1.664c.369.555.169 1.307-.427 1.605L9 13.125l.423 1.059a.956.956 0 01-1.652.928L6.75 13.5l-1.423 2.844A1.5 1.5 0 002.97 15H1.5A1.5 1.5 0 000 13.5V12c0-.828.672-1.5 1.5-1.5h1.092c.694 0 1.32-.47 1.497-1.126l.532-1.97A2.25 2.25 0 016.75 6h2.5c.414 0 .75-.336.75-.75V3.75c0-.414.336-.75.75-.75h1.5c.414 0 .75.336.75.75v.53z" />
  </svg>
);

function DeploymentSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isLoading: isLoadingSettings,
  } = useSettings();

  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const queryClient = useQueryClient();

  const [vercelToken, setVercelToken] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<VercelTokenValidationResponse | null>(null);
  const [showToken, setShowToken] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const currentSettings: Settings = settings || {};
  const existingVercelToken = currentSettings.deployment_tokens?.vercel;
  
  // Debug: Log the exact token value received
  console.log('🔍 FRONTEND TOKEN DEBUG:');
  console.log('existingVercelToken:', JSON.stringify(existingVercelToken));
  console.log('typeof existingVercelToken:', typeof existingVercelToken);
  console.log('existingVercelToken length:', existingVercelToken?.length);
  
  // Check if we have a masked token (indicates existing token) or actual token value
  const isMaskedToken = existingVercelToken === "**********";
  const hasExistingToken = !!(existingVercelToken && (existingVercelToken.length > 0 || isMaskedToken));
  
  console.log('isMaskedToken:', isMaskedToken);
  console.log('hasExistingToken:', hasExistingToken);
  
  const isFetching = isLoadingSettings || isFetchingSettings;

  // Validate Vercel token
  const validateToken = async (token: string): Promise<VercelTokenValidationResponse> => {
    const response = await axios.post('/api/settings/validate-vercel-token', {
      token: token.trim()
    });
    return response.data;
  };

  const validateTokenMutation = useMutation({
    mutationFn: validateToken,
    onSuccess: (data) => {
      setValidationResult(data);
      if (data.valid) {
        displaySuccessToast("Token is valid!");
      } else {
        displayErrorToast(data.message);
      }
    },
    onError: (error) => {
      const message = isAxiosError(error) 
        ? retrieveAxiosErrorMessage(error)
        : "Failed to validate token";
      setValidationResult({
        valid: false,
        message: message || "Validation failed"
      });
      displayErrorToast(message || "Failed to validate token");
    }
  });

  const handleValidateToken = () => {
    if (!vercelToken.trim()) {
      displayErrorToast("Please enter a token to validate");
      return;
    }
    validateTokenMutation.mutate(vercelToken.trim());
  };

  const handleSaveToken = () => {
    console.log('=== FRONTEND DEBUG: handleSaveToken called ===');
    console.log('vercelToken value:', vercelToken);
    console.log('vercelToken.trim():', vercelToken.trim());
    console.log('vercelToken length:', vercelToken.length);
    
    if (!vercelToken.trim()) {
      console.log('ERROR: No token provided');
      displayErrorToast("Please enter a Vercel token");
      return;
    }

    const settingsToUpdate = {
      deployment_tokens: {
        vercel: vercelToken.trim()
      }
    };
    
    console.log('settingsToUpdate payload:', JSON.stringify(settingsToUpdate, null, 2));
    console.log('About to call saveSettings...');

    saveSettings(settingsToUpdate, {
      onSuccess: () => {
        console.log('saveSettings SUCCESS callback triggered');
        displaySuccessToast("Vercel token saved successfully");
        setVercelToken('');
        setValidationResult(null);
        // Refresh settings to show masked token
        queryClient.invalidateQueries({ queryKey: ['settings'] });
      },
      onError: (error) => {
        console.log('saveSettings ERROR callback triggered:', error);
        const message = isAxiosError(error)
          ? retrieveAxiosErrorMessage(error)
          : (error instanceof Error ? error.message : "An unknown error occurred");
        displayErrorToast(message || "Failed to save token");
      },
    });
    console.log('saveSettings called, waiting for response...');
  };

  const handleClearToken = () => {
    const settingsToUpdate = {
      deployment_tokens: {
        vercel: ""
      }
    };

    saveSettings(settingsToUpdate, {
      onSuccess: () => {
        displaySuccessToast("Vercel token cleared");
        setVercelToken('');
        setValidationResult(null);
        queryClient.invalidateQueries({ queryKey: ['settings'] });
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? retrieveAxiosErrorMessage(error)
          : (error instanceof Error ? error.message : "An unknown error occurred");
        displayErrorToast(message || "Failed to clear token");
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-white mb-2">Deployment Settings</h2>
        <p className="text-sm text-gray-400">
          Configure tokens for deployment services. These tokens are stored securely and persist across sessions.
        </p>
      </div>

      {/* Vercel Configuration Card */}
      <SettingsCard
        icon={DeploymentIcon}
        title="Vercel Deployment"
        description="Configure Vercel API token for automated deployments"
        className="max-w-4xl"
      >
        <form ref={formRef} className="space-y-4">
          {/* Current Status */}
          {hasExistingToken && (
            <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status="success" text="Token Configured" />
                {validationResult?.user_info && (
                  <StatusBadge status="info" text={`Connected as ${validationResult.user_info.username || 'User'}`} />
                )}
              </div>
              <p className="text-sm text-gray-300">
                Your Vercel token is configured and ready for deployments.
              </p>
            </div>
          )}

          {/* Token Input */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-200">Vercel API Token</label>
              {hasExistingToken && (
                <>
                  <span className="text-xs bg-green-600/20 text-green-400 px-2 py-1 rounded border border-green-600/30">
                    ✓ Saved
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="text-xs text-blue-400 hover:text-blue-300 underline"
                  >
                    {showToken ? 'Hide' : 'Show'} current token
                  </button>
                </>
              )}
            </div>

            {/* Always show input, but also show current token if requested */}
            {hasExistingToken && showToken && (
              <div className="p-3 bg-neutral-800 rounded-lg border border-neutral-600 mb-3">
                <p className="text-sm font-mono text-gray-300 break-all">
                  Current: {isMaskedToken ? "••••••••••" : existingVercelToken}
                  {isMaskedToken && <span className="text-xs text-green-400 ml-2">(Token saved securely)</span>}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <div className="flex-1 relative">
                <div className="relative">
                  <input
                    name="vercel-token"
                    placeholder={hasExistingToken ? 
                      (isMaskedToken ? "Enter new Vercel API token to replace saved token" : "Enter new Vercel API token to replace existing one") : 
                      "Enter your Vercel API token (e.g., vercel_1a2b3c4d...)"
                    }
                    value={vercelToken}
                    onChange={(e) => {
                      setVercelToken(e.target.value);
                      setValidationResult(null);
                    }}
                    type={showToken && vercelToken ? "text" : "password"}
                    className="bg-tertiary border border-[#717888] h-10 w-full rounded p-2 placeholder:italic placeholder:text-tertiary-alt font-mono pr-12"
                  />
                  {vercelToken && (
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                      title={showToken ? "Hide token" : "Show token"}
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
            </div>
          </div>

          {/* Validation Result */}
          {validationResult && (
            <div className={`p-3 rounded-lg border ${
              validationResult.valid 
                ? 'bg-success/10 border-success/20 text-success' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              <div className="flex items-center gap-2 mb-1">
                {validationResult.valid ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" />
                  </svg>
                )}
                <span className="text-sm font-medium">{validationResult.message}</span>
              </div>
              {validationResult.user_info && (
                <p className="text-xs opacity-90">
                  Connected to {validationResult.user_info.username} ({validationResult.user_info.email})
                </p>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            {/* Save Button - Always show if token is entered */}
            <BrandButton
              type="button"
              onClick={handleSaveToken}
              disabled={!vercelToken.trim() || isSavingSettings}
              className="bg-primary hover:bg-primary/80 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {isSavingSettings ? (
                <>
                  <LoadingSpinner size="small" />
                  <span className="ml-2">Saving...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  {hasExistingToken ? 'Update Token' : 'Save Token'}
                </>
              )}
            </BrandButton>

            {/* Optional Validate Button */}
            {vercelToken.trim() && (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleValidateToken}
                disabled={validateTokenMutation.isPending || isSavingSettings}
                className="px-4"
              >
                {validateTokenMutation.isPending ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span className="ml-2">Validating...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Validate
                  </>
                )}
              </BrandButton>
            )}
            
            {/* Clear Button - Only show if token exists */}
            {hasExistingToken && (
              <BrandButton
                type="button"
                variant="secondary"
                onClick={handleClearToken}
                disabled={isSavingSettings}
                className="border-red-600 text-red-400 hover:bg-red-600/10"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Token
              </BrandButton>
            )}
          </div>
        </form>

        {/* Help Section */}
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <h4 className="text-sm font-medium text-blue-400 mb-2">How to get your Vercel API token:</h4>
          <ol className="text-xs text-blue-300 space-y-1 list-decimal list-inside">
            <li>Go to <a href="https://vercel.com/account/tokens" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-200">vercel.com/account/tokens</a></li>
            <li>Click "Create" to create a new token</li>
            <li>Give it a name (e.g., "OpenHands Integration")</li>
            <li>Choose an expiration (recommended: No expiration for continuous use)</li>
            <li>Select your scope (Team scope if deploying for a team)</li>
            <li>Copy the generated token and paste it above</li>
          </ol>
        </div>
      </SettingsCard>

      {/* Future Services Placeholder */}
      <SettingsCard
        title="Additional Deployment Services"
        description="More deployment services will be added here in the future"
        className="max-w-4xl opacity-60"
      >
        <div className="p-4 bg-neutral-800/50 rounded-lg border border-neutral-600/50 text-center">
          <p className="text-sm text-gray-400">
            Support for AWS, Netlify, and other deployment services coming soon...
          </p>
        </div>
      </SettingsCard>
    </div>
  );
}

export default DeploymentSettings;