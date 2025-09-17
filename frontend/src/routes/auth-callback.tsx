import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "#/context/auth-context";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { cn } from "#/utils/utils";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { user, session } = useAuth();
  const [status, setStatus] = useState<
    | "loading"
    | "linking"
    | "success"
    | "failure"
    | "timeout"
    | "waitlist"
    | "pending"
  >("loading");
  const [message, setMessage] = useState("Finalizing authentication...");

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleAuth = async () => {
      try {
        // Set timeout for the entire auth process
        timeoutId = setTimeout(() => {
          setStatus("timeout");
          setMessage("Authentication timeout");
        }, 30000);

        // Wait for auth to settle
        if (!session) {
          return;
        }

        if (!session.user) {
          setStatus("failure");
          setMessage("Failed to establish session");
          clearTimeout(timeoutId);
          return;
        }

        // Check for pending GitHub installation
        const pendingInstallation = sessionStorage.getItem("github_app_pending_installation");
        if (pendingInstallation) {
          setStatus("linking");
          setMessage("Linking GitHub installation...");
          
          const { installationId } = JSON.parse(pendingInstallation);
          
          try {
            const response = await fetch("/api/github/installation", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({ installation_id: installationId }),
            });

            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }

            sessionStorage.removeItem("github_app_pending_installation");
          } catch (error) {
            console.error("Failed to bind installation:", error);
            setMessage("Failed to bind installation: " + (error as Error).message);
          }
        }

        // Check access permissions
        setMessage("Checking access permissions...");
        try {
          const response = await fetch("/api/conversations", {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          
          if (response.ok) {
            // User has access, redirect to main app
            setStatus("success");
            setMessage("Success! Redirecting...");
            clearTimeout(timeoutId);
            setTimeout(() => navigate("/"), 1000);
            return;
          } else if (response.status === 403) {
            // User is authenticated but not approved
            const errorData = await response.json();
            console.log("User not approved:", errorData);
            
            // Check if user is already in waitlist
            try {
              const userEmail = session.user.email || user?.email || '';
              const statusResponse = await fetch(
                `/api/waitlist/status?email=${encodeURIComponent(userEmail)}`,
                { headers: { Authorization: `Bearer ${session.access_token}` }}
              );
              
              if (statusResponse.ok) {
                const statusData = await statusResponse.json();
                
                if (statusData.status === 'pending') {
                  // Already in waitlist and pending - go to pending page
                  setStatus("pending");
                  setMessage("Your account is pending approval");
                  clearTimeout(timeoutId);
                  setTimeout(() => navigate("/waitlist-pending"), 1000);
                  return;
                }
              } else if (statusResponse.status === 404) {
                // Not in waitlist yet - send to waitlist form
                setStatus("waitlist");
                setMessage("Please join our waitlist for access");
                clearTimeout(timeoutId);
                setTimeout(() => navigate("/waitlist?message=access"), 1000);
                return;
              }
            } catch (statusError) {
              console.error("Error checking waitlist status:", statusError);
              // If we can't check status, send to waitlist form
              setStatus("waitlist");
              setMessage("Please join our waitlist for access");
              clearTimeout(timeoutId);
              setTimeout(() => navigate("/waitlist?message=access"), 1000);
              return;
            }
          } else {
            // Other error - assume needs waitlist
            console.error("Unexpected response status:", response.status);
            setStatus("waitlist");
            setMessage("Please join our waitlist for access");
            clearTimeout(timeoutId);
            setTimeout(() => navigate("/waitlist?message=access"), 1000);
            return;
          }
        } catch (error) {
          console.error("Error checking access:", error);
          setStatus("waitlist");
          setMessage("Please join our waitlist for access");
          clearTimeout(timeoutId);
          setTimeout(() => navigate("/waitlist?message=access"), 1000);
        }

      } catch (error) {
        console.error("Auth callback error:", error);
        setStatus("failure");
        setMessage("Authentication failed: " + (error as Error).message);
        clearTimeout(timeoutId);
      }
    };

    if (user && session) {
      handleAuth();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [user, session, navigate]);

  const getStatusColor = () => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "failure":
      case "timeout":
        return "text-red-600";
      case "waitlist":
      case "pending":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const renderStatusContent = () => {
    switch (status) {
      case "success":
        return (
          <div className="text-center space-y-4">
            <div className="text-green-600 text-lg font-semibold">✅ Success!</div>
            <p>Redirecting to your dashboard...</p>
          </div>
        );
      
      case "waitlist":
        return (
          <div className="text-center space-y-4">
            <div className="text-blue-600 text-lg font-semibold">📝 Join Waitlist</div>
            <p>Thanks for signing up! Please join our waitlist to get access.</p>
            <p className="text-sm text-gray-400">Redirecting to waitlist form...</p>
          </div>
        );

      case "pending":
        return (
          <div className="text-center space-y-4">
            <div className="text-blue-600 text-lg font-semibold">⏳ Pending Approval</div>
            <p>Your account is pending approval. We'll notify you once approved.</p>
            <p className="text-sm text-gray-400">Redirecting to pending page...</p>
          </div>
        );

      case "failure":
        return (
          <div className="text-center space-y-4">
            <div className="text-red-600 text-lg font-semibold">❌ Authentication Failed</div>
            <p>{message}</p>
            <Link 
              to="/login" 
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Try Again
            </Link>
          </div>
        );

      case "timeout":
        return (
          <div className="text-center space-y-4">
            <div className="text-red-600 text-lg font-semibold">⏰ Timeout</div>
            <p>Authentication took too long. Please try again.</p>
            <Link 
              to="/login" 
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Back to Login
            </Link>
          </div>
        );

      default:
        return (
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            <p>{message}</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <KooderLogo className="mx-auto h-12 w-auto text-white" />
          <h2 className="mt-6 text-3xl font-extrabold text-white">
            Authentication
          </h2>
        </div>
        <div className={cn("bg-gray-800 rounded-lg p-6 text-white", getStatusColor())}>
          {renderStatusContent()}
        </div>
      </div>
    </div>
  );
}