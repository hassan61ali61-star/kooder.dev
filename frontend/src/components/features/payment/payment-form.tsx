import React from "react";
import { useCreateStripeCheckoutSession } from "#/hooks/mutation/stripe/use-create-stripe-checkout-session";
import { useBalance } from "#/hooks/query/use-balance";
import { cn } from "#/utils/utils";
import MoneyIcon from "#/icons/money.svg?react";
import { SettingsInput } from "../settings/settings-input";
import { BrandButton } from "../settings/brand-button";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { amountIsValid } from "#/utils/amount-is-valid";

// Settings Card Component matching the main settings design
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<any>;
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

export function PaymentForm() {
  const { data: balance, isLoading } = useBalance();
  const { mutate: addBalance, isPending } = useCreateStripeCheckoutSession();

  const [buttonIsDisabled, setButtonIsDisabled] = React.useState(true);

  const billingFormAction = async (formData: FormData) => {
    const amount = formData.get("top-up-input")?.toString();

    if (amount?.trim()) {
      if (!amountIsValid(amount)) return;

      const intValue = parseInt(amount, 10);
      addBalance({ amount: intValue });
    }

    setButtonIsDisabled(true);
  };

  const handleTopUpInputChange = (value: string) => {
    setButtonIsDisabled(!amountIsValid(value));
  };

  return (
    <div className="space-y-6">
      {/* Balance Card */}
      <SettingsCard
        icon={MoneyIcon}
        title="Current Balance"
        description="Your available credits for AI operations"
        className="bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 border-yellow-600/30"
      >
        <div className="flex items-center justify-between p-4 bg-yellow-800/20 rounded-lg border border-yellow-600/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <MoneyIcon className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">Available Credits</p>
              <p className="text-sm text-yellow-200/80">Current account balance</p>
            </div>
          </div>
          <div className="text-right">
            {!isLoading ? (
              <div className="text-2xl font-bold text-yellow-400" data-testid="user-balance">
                ${Number(balance).toFixed(2)}
              </div>
            ) : (
              <LoadingSpinner size="small" />
            )}
          </div>
        </div>
      </SettingsCard>

      {/* Add Credits Card */}
      <SettingsCard
        title="Add Credits"
        description="Purchase additional credits to continue using AI features"
      >
        <form
          action={billingFormAction}
          data-testid="billing-settings"
          className="space-y-4"
        >
          <div className="space-y-4">
            <SettingsInput
              testId="top-up-input"
              name="top-up-input"
              onChange={handleTopUpInputChange}
              type="number"
              label="Amount (USD)"
              placeholder="Enter amount (minimum $5.00)"
              className="w-full"
              min={10}
              max={25000}
              step={1}
            />

            <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <p className="text-sm text-primary font-medium mb-1">Credit Information</p>
              <div className="text-xs text-tertiary-alt space-y-1">
                <p>• Minimum purchase: $5.00</p>
                <p>• Credits never expire</p>
                <p>• Secure payment via Stripe</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <BrandButton
                variant="primary"
                type="submit"
                isDisabled={isPending || buttonIsDisabled}
                className="flex-1"
              >
                {isPending ? "Processing..." : "Add Credits"}
              </BrandButton>
              {isPending && <LoadingSpinner size="small" />}
            </div>
          </div>
        </form>
      </SettingsCard>

      {/* Payment Methods Card */}
      <SettingsCard
        title="Payment Methods"
        description="Manage your payment options and billing history"
      >
        <div className="space-y-4">
          <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-200">Payment Provider</span>
              <span className="px-3 py-1 text-xs font-medium bg-primary/20 text-primary border border-primary/30 rounded-full">
                Stripe
              </span>
            </div>
            <p className="text-xs text-tertiary-alt">
              Secure payments powered by Stripe. We accept all major credit cards and digital wallets.
            </p>
          </div>

          <div className="text-xs text-tertiary-alt">
            <p>Need help with billing? <a href="mailto:support@all-hands.dev" className="text-primary hover:text-primary/80 underline">Contact Support</a></p>
          </div>
        </div>
      </SettingsCard>
    </div>
  );
}