import { useNavigate } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react";

export default function WaitlistPending() {
  const navigate = useNavigate();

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
        
        <div className="space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full py-2 px-4 bg-neutral-800 text-white rounded hover:bg-neutral-700 transition-colors"
          >
            Return to Home
          </button>
          
          <p className="text-xs text-gray-500 mt-4">
            You've been signed out for security. Once approved, you can sign in normally.
          </p>
        </div>
      </div>
    </div>
  );
}