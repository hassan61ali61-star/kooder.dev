import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "#/context/auth-context";

interface OnboardingGuardProps {
  children: React.ReactNode;
}

export function OnboardingGuard({ children }: OnboardingGuardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, user } = useAuth();
  const [isChecking, setIsChecking] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);

  useEffect(() => {
    // Skip during SSR (server-side rendering)
    if (typeof window === 'undefined') {
      setIsChecking(false);
      return;
    }

    const checkOnboardingStatus = async () => {
      // Only check onboarding for authenticated users
      if (!session?.access_token || !user) {
        setIsChecking(false);
        return;
      }

      // Don't check onboarding for public routes
      const publicRoutes = [
        "/login",
        "/waitlist",
        "/waitlist-pending",
        "/auth/callback",
        "/github-app/callback",
        "/oauth-success",
        "/oauth-error",
      ];

      if (publicRoutes.includes(location.pathname)) {
        setIsChecking(false);
        return;
      }

      try {
        const response = await fetch("/api/onboarding/status", {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        });

        if (response.ok) {
          const { onboarding_completed } = await response.json();
          setOnboardingComplete(onboarding_completed);

          // If on onboarding page but already completed, redirect to home
          if (onboarding_completed && location.pathname === "/onboarding") {
            navigate("/", { replace: true });
          }
          
          // If not completed and trying to access other routes, redirect to onboarding
          if (!onboarding_completed && location.pathname !== "/onboarding") {
            navigate("/onboarding", { replace: true });
          }
        }
      } catch (error) {
        console.error("Failed to check onboarding status:", error);
        // On error, allow access (fail open) to prevent locking out users
      } finally {
        setIsChecking(false);
      }
    };

    checkOnboardingStatus();
  }, [session, user, location.pathname, navigate]);

  // Show loading state while checking
  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
}
