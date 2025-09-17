import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "#/context/auth-context";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { cn } from "#/utils/utils";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { user, session, signOut } = useAuth();
  const [status, setStatus] = useState<
    | "loading"
    | "checking"
    | "success"
    | "not-in-waitlist"
    | "pending-approval"
    | "failure"
  >("loading");
  const [message, setMessage] = useState("Finalizing authentication...");

  useEffect(() => {
    let mounted = true;

    const handleAuth = async () => {
      // Wait for session to be available
      if (!session?.user?.email) {
        return;
      }

      try {
        setStatus("checking");
        setMessage("Verifying access permissions...");

        // CRITICAL: Check waitlist approval FIRST
        const userEmail = session.user.email;
        
        // Check if user is in waitlist and approved
        const checkResponse = await fetch(`/api/waitlist/check-access?email=${encodeURIComponent(userEmail)}`, {
          headers: { 
            'Authorization': `Bearer ${session.access_token}`,
          }
        });

        if (!checkResponse.ok) {
          throw new Error("Failed to check access status");
        }

        const accessData = await checkResponse.json();
        
        if (accessData.has_access) {
          // User is approved - allow access
          setStatus("success");
          setMessage("Access granted! Redirecting...");
          setTimeout(() => {
            if (mounted) navigate("/");
          }, 1000);
        } else if (accessData.in_waitlist) {
          // User is in waitlist but not approved
          setStatus("pending-approval");
          setMessage("Your account is pending approval");
          
          // CRITICAL: Sign out the user
          await signOut();
          
          setTimeout(() => {
            if (mounted) navigate("/waitlist-pending");
          }, 2000);
        } else {
          // User is not in waitlist
          setStatus("not-in-waitlist");
          setMessage("Please join our waitlist first");
          
          // CRITICAL: Sign out the user
          await signOut();
          
          setTimeout(() => {
            if (mounted) navigate("/waitlist");
          }, 2000);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setStatus("failure");
        setMessage("Authentication verification failed");
        
        // Sign out on any error
        try {
          await signOut();
        } catch {}
        
        setTimeout(() => {
          if (mounted) navigate("/login");
        }, 2000);
      }
    };

    handleAuth();

    return () => {
      mounted = false;
    };
  }, [session, navigate, signOut]);

  const getStatusIcon = () => {
    switch (status) {
      case "success":
        return "✅";
      case "not-in-waitlist":
        return "📝";
      case "pending-approval":
        return "⏳";
      case "failure":
        return "❌";
      case "checking":
        return "🔍";
      default:
        return "⚡";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "success":
        return "text-green-500";
      case "failure":
        return "text-red-500";
      case "not-in-waitlist":
      case "pending-approval":
        return "text-yellow-500";
      default:
        return "text-blue-500";
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <KooderLogo className="mx-auto h-12 w-auto" />
          <h2 className="mt-6 text-3xl font-bold text-white">
            Verifying Access
          </h2>
        </div>
        
        <div className="bg-neutral-900 rounded-lg p-8 text-center">
          <div className={`text-4xl mb-4 ${getStatusColor()}`}>
            {getStatusIcon()}
          </div>
          
          <p className={`text-lg font-semibold mb-2 ${getStatusColor()}`}>
            {status === "loading" ? "Loading..." : 
             status === "checking" ? "Checking Access..." :
             status === "success" ? "Access Granted!" :
             status === "not-in-waitlist" ? "Waitlist Required" :
             status === "pending-approval" ? "Pending Approval" :
             "Verification Failed"}
          </p>
          
          <p className="text-gray-400 text-sm">{message}</p>
          
          {status === "loading" || status === "checking" ? (
            <div className="mt-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}