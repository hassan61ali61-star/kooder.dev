import { useEffect, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";

interface PendingApprovalProps {
  userEmail?: string;
  message?: string;
}

export const Route = createFileRoute("/pending-approval")({
  component: PendingApprovalComponent,
  beforeLoad: ({ search }) => {
    // Get email and message from URL search params if available
    return {
      userEmail: (search as any)?.email || null,
      message: (search as any)?.message || "Your account is pending approval.",
    };
  },
});

function PendingApprovalComponent() {
  const router = useRouter();
  const { userEmail, message } = Route.useLoaderData();
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    // Auto-refresh countdown
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Refresh the page to check approval status
          window.location.reload();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleSignOut = async () => {
    try {
      // Sign out through Supabase auth
      const response = await fetch("/api/auth/signout", { method: "POST" });
      if (response.ok) {
        router.navigate({ to: "/" });
      }
    } catch (error) {
      console.error("Error signing out:", error);
      // Fallback: navigate to home
      router.navigate({ to: "/" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 mb-6">
            <svg
              className="h-8 w-8 text-yellow-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0l-5.898 8.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Account Pending Approval
          </h1>

          {/* Message */}
          <p className="text-gray-600 mb-6">
            {message || "Your account is authenticated but waiting for admin approval."}
          </p>

          {/* User email if available */}
          {userEmail && (
            <div className="bg-gray-100 rounded-lg p-3 mb-6">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Account:</span> {userEmail}
              </p>
            </div>
          )}

          {/* Status info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-blue-800 text-sm">
                Auto-refreshing in {countdown} seconds
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleRefresh}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Check Status Now
            </button>
            
            <button
              onClick={handleSignOut}
              className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Sign Out
            </button>
          </div>

          {/* Contact info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Need help? Contact support at{" "}
              <a 
                href="mailto:support@kooder.dev" 
                className="text-blue-600 hover:underline"
              >
                support@kooder.dev
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PendingApprovalComponent;