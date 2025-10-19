import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAuth } from "#/context/auth-context";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { HiCreditCard, HiKey, HiCheck, HiX, HiClock } from "react-icons/hi";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";

interface CardState {
  status: "idle" | "loading" | "success" | "error";
  errorMessage?: string;
  successMessage?: string;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [searchParams] = useSearchParams();
  const { data: config } = useConfig();
  const billingEnabled = config?.FEATURE_FLAGS.ENABLE_BILLING ?? false;
  
  const [creditsCardState, setCreditsCardState] = useState<CardState>({ status: "idle" });
  const [apiKeyCardState, setApiKeyCardState] = useState<CardState>({ status: "idle" });

  const checkoutError = searchParams.get("checkout");

  const handleBuyCredits = async () => {
    // Check if billing is enabled
    if (!billingEnabled) {
      setCreditsCardState({
        status: "error",
        errorMessage: "Billing is not available yet. Please use your own API key for now.",
      });
      return;
    }

    if (!session?.access_token) {
      setCreditsCardState({
        status: "error",
        errorMessage: "Authentication required. Please log in again.",
      });
      return;
    }

    setCreditsCardState({ status: "loading" });

    try {
      const response = await fetch("/api/onboarding/select-credits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      setCreditsCardState({
        status: "success",
        successMessage: "Redirecting to checkout...",
      });

      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      }
    } catch (error) {
      console.error("Failed to create checkout session:", error);
      setCreditsCardState({
        status: "error",
        errorMessage: "Failed to create checkout session. Please try again.",
      });
    }
  };

  const handleConfigureAPIKey = async () => {
    if (!session?.access_token) {
      setApiKeyCardState({
        status: "error",
        errorMessage: "Authentication required. Please log in again.",
      });
      return;
    }

    setApiKeyCardState({ status: "loading" });

    try {
      const response = await fetch("/api/onboarding/select-api-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      setApiKeyCardState({
        status: "success",
        successMessage: "Redirecting to API key configuration...",
      });

      // Redirect to settings
      setTimeout(() => {
        navigate(data.redirect_url);
      }, 1000);
    } catch (error) {
      console.error("Failed to select API key option:", error);
      setApiKeyCardState({
        status: "error",
        errorMessage: "An error occurred. Please try again.",
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-5xl space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <KooderLogo className="mx-auto h-32 w-32 text-white" aria-label="Kooder" />
          <h1 className="text-3xl font-bold text-foreground">
            Get Started with Kooder
          </h1>
          <p className="text-muted-foreground">
            Choose your preferred payment method to start using Kooder
          </p>
        </div>

        {/* Checkout cancel/error message */}
        {checkoutError === "cancel" && (
          <div className="bg-secondary border border-border rounded-md p-4 text-center">
            <p className="text-foreground">
              Payment was cancelled. You can try again below.
            </p>
          </div>
        )}

        {/* Payment Options Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Calculate if any card is loading to prevent race conditions */}
          {(() => {
            const isAnyLoading = creditsCardState.status === 'loading' || apiKeyCardState.status === 'loading';
            
            return (
              <>
                {/* Pay as you go Card */}
                <PaymentOptionCard
                  variant="payg"
                  icon={billingEnabled ? HiCreditCard : HiClock}
                  title="Pay as you go"
                  description={
                    billingEnabled 
                      ? "Purchase credits powered by Agent Compute Units. Includes LLM tokens and infrastructure costs in one simple unit."
                      : "Credit-based billing will be available soon. For now, please use your own API key."
                  }
                  features={[
                    "Full access to all features",
                    "Credits never expire",
                    "No recurring charges",
                  ]}
                  buttonLabel={billingEnabled ? "Buy $10 credits" : "Coming Soon"}
                  buttonVariant="primary"
                  onAction={handleBuyCredits}
                  cardState={creditsCardState}
                  isAnyLoading={isAnyLoading}
                  badge={billingEnabled ? "No subscription" : "Coming Soon"}
                  badgeColor={billingEnabled ? "green" : "yellow"}
                  isDisabledByFlag={!billingEnabled}
                />

                {/* API Key Card */}
                <PaymentOptionCard
                  variant="api-key"
                  icon={HiKey}
                  title="Use your own API key"
                  description="Connect your own API keys from OpenAI, Anthropic, or other providers. You control your usage and billing directly."
                  features={[
                    "Full access to all features",
                    "Direct billing with providers",
                    "Complete usage control",
                  ]}
                  buttonLabel="Configure API Key"
                  buttonVariant="secondary"
                  onAction={handleConfigureAPIKey}
                  cardState={apiKeyCardState}
                  isAnyLoading={isAnyLoading}
                />
              </>
            );
          })()}
        </div>

        {/* Footer */}
        <div className="text-center space-y-2 mt-8">
          <p className="text-sm text-muted-foreground">
            You can change your payment method anytime in settings
          </p>
          <p className="text-sm text-muted-foreground">
            Need help?{" "}
            <a
              href="mailto:support@kooder.dev"
              className="text-foreground hover:underline focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
            >
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

interface PaymentOptionCardProps {
  variant: "payg" | "api-key";
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  features: string[];
  buttonLabel: string;
  buttonVariant: "primary" | "secondary";
  onAction: () => void;
  cardState: CardState;
  isAnyLoading: boolean;
  badge?: string;
  badgeColor?: "green" | "yellow";
  isDisabledByFlag?: boolean;
}

function PaymentOptionCard({
  icon: Icon,
  title,
  description,
  features,
  buttonLabel,
  buttonVariant,
  onAction,
  cardState,
  isAnyLoading,
  badge,
  badgeColor = "green",
  isDisabledByFlag = false,
}: PaymentOptionCardProps) {
  const isDisabled = isAnyLoading || cardState.status === "success" || isDisabledByFlag;

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg p-8 space-y-6",
        "transition-all duration-200",
        "hover:border-[hsl(240,5%,25%)] hover:shadow-lg",
        "animate-in fade-in slide-in-from-bottom-4 duration-300",
        isDisabledByFlag && "opacity-60 cursor-not-allowed"
      )}
    >
      {/* Icon and Badge */}
      <div className="flex items-start justify-between">
        <div className="bg-secondary rounded-lg p-3 w-fit">
          <Icon className="w-6 h-6 text-foreground" />
        </div>
        {badge && (
          <span className={cn(
            "inline-block px-3 py-1 rounded-full text-xs font-medium",
            badgeColor === "green" 
              ? "bg-green-500/20 text-green-400" 
              : "bg-yellow-500/20 text-yellow-400"
          )}>
            {badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>

        {/* Features */}
        <ul className="space-y-3">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <HiCheck className="w-5 h-5 text-foreground flex-shrink-0 mt-0.5" />
              <span className="text-sm text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Button */}
      <div className="space-y-3">
        <button
          onClick={onAction}
          disabled={isDisabled}
          className={cn(
            "w-full py-3 px-4 rounded-lg font-medium transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-offset-2",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            buttonVariant === "primary"
              ? "bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary"
              : "bg-transparent border border-border text-foreground hover:bg-secondary hover:border-secondary focus:ring-foreground",
            !isDisabled && "hover:-translate-y-0.5",
            cardState.status === "loading" && "cursor-wait"
          )}
          aria-busy={cardState.status === "loading"}
          aria-disabled={isDisabled}
        >
          {cardState.status === "loading" && (
            <div className="flex items-center justify-center gap-2">
              <LoadingSpinner />
              <span>Processing...</span>
            </div>
          )}
          {cardState.status === "success" && (
            <div className="flex items-center justify-center gap-2">
              <HiCheck className="w-4 h-4 animate-in zoom-in duration-400" />
              <span>{cardState.successMessage}</span>
            </div>
          )}
          {(cardState.status === "idle" || cardState.status === "error") && (
            <span>{buttonLabel}</span>
          )}
        </button>

        {/* Error Message */}
        {cardState.status === "error" && cardState.errorMessage && (
          <div
            role="alert"
            className="bg-secondary border border-border rounded-md p-3 flex items-start gap-2 animate-in slide-in-from-top-2 duration-300"
          >
            <HiX className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-foreground">{cardState.errorMessage}</span>
          </div>
        )}

        {/* Success Message (if shown inline) */}
        {cardState.status === "success" && cardState.successMessage && (
          <div
            role="alert"
            className="bg-secondary border border-border rounded-md p-3 flex items-start gap-2 animate-in slide-in-from-top-2 duration-300"
          >
            <HiCheck className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-foreground">{cardState.successMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
