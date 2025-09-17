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

          <div className="mt-4 p-4 bg-green-900/30 border border-green-700 rounded-lg">
            <p className="text-green-300 text-sm">
              ✓ Your account has been created. Once approved, you'll be able to access all features.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/')}
          className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          Go to Home
        </button>
      </div>
    </div>
  );
}