import { useNavigate } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react";
import { useAuth } from "#/context/auth-context";

export default function WaitlistPending() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      // Sign out the user first to clear session
      await signOut();
      // Then navigate to home
      navigate('/');
    } catch (error) {
      console.error("Error signing out:", error);
      // Even if signout fails, navigate to home
      navigate('/');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-lg space-y-8 rounded-xl bg-neutral-900/50 p-10 text-center">
        <KooderLogo className="mx-auto h-12 w-auto" />
        
        <h2 className="text-3xl font-bold text-white">
          Thank You for Joining!
        </h2>
        
        <div className="space-y-4 text-gray-300">
          <p>Your request has been received and is pending approval.</p>
          <p>We'll email you once your account is approved.</p>
          
          <div className="mt-8 p-4 bg-blue-900/30 border border-blue-700 rounded-lg">
            <p className="text-blue-300">
              ⏳ Approval typically takes 24-48 hours
            </p>
          </div>
        </div>
        
        <button
          onClick={handleSignOut}
          className="mt-6 text-sm text-gray-400 hover:text-white transition-colors"
        >
          Sign Out and Return Home
        </button>
      </div>
    </div>
  );
}