import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function JoinWaitlistComponent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const userEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(userEmail);
  const [useCase, setUseCase] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !useCase.trim()) return;

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          use_case: useCase.trim(),
        }),
      });

      if (response.ok) {
        // Success - redirect to pending approval
        navigate(`/pending-approval?email=${encodeURIComponent(email)}&message=${encodeURIComponent('Thank you for joining the waitlist! Your request is being reviewed.')}`);
      } else {
        const errorData = await response.json();
        setMessage(errorData.message || 'Failed to join waitlist. Please try again.');
      }
    } catch (error) {
      console.error('Error joining waitlist:', error);
      setMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-4">
              <svg
                className="h-8 w-8 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Join the Waitlist</h1>
            <p className="text-gray-600 mt-2">
              Get early access to our platform by joining the waitlist
            </p>
          </div>

          {/* Error message */}
          {message && (
            <div className="mb-6 p-4 border border-red-200 bg-red-50 rounded-lg text-red-800 text-sm">
              {message}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your email address"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label htmlFor="use_case" className="block text-sm font-medium text-gray-700 mb-2">
                What will you use this for? *
              </label>
              <textarea
                id="use_case"
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Brief description of your intended use case..."
                disabled={isSubmitting}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">
                {useCase.length}/500 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !email.trim() || !useCase.trim()}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSubmitting ? 'Submitting...' : 'Join Waitlist'}
            </button>
          </form>

          {/* Alternative actions */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={handleSignUp}
                className="text-blue-600 hover:underline font-medium"
              >
                Sign In
              </button>
            </p>
          </div>

          {/* Info */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              We'll review your request and send you access instructions.
              <br />
              Questions? Contact{" "}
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