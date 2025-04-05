/* FILE STATUS: NEW
 * Path: frontend/src/routes/login.tsx
 * Action: CREATE
 */
import React from 'react';
import { useNavigate } from 'react-router-dom'; // Use react-router-dom for navigation
import { useAuth } from '#/context/auth-context'; // Adjust path if needed
import { GitHubButton } from '#/components/features/login/GitHubButton'; // Adjust path
import { GitLabButton } from '#/components/features/login/GitLabButton'; // Adjust path
import KooderLogo from '#/assets/branding/kooder.svg?react'; // Adjust path

// Basic styling (adapt to your project's styling solution)
const styles = {
  container: "flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8",
  card: "w-full max-w-md space-y-8 rounded-xl bg-neutral-900/50 p-8 backdrop-blur-sm animate-fade-in shadow-2xl",
  header: "text-center",
  logoContainer: "mx-auto w-32 transition-transform hover:scale-105 cursor-pointer",
  title: "mt-8 text-3xl font-bold tracking-tight text-white",
  subtitle: "mt-3 text-sm text-gray-400",
  buttonContainer: "mt-8 space-y-4",
};

export default function LoginPage() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  React.useEffect(() => {
    if (user && !isLoading) {
      navigate('/'); // Redirect to home or dashboard
    }
  }, [user, isLoading, navigate]);

  // Show loading indicator or null while checking auth state or redirecting
  if (isLoading || user) {
     return <div className={styles.container}><div className="text-white">Loading...</div></div>; // Or a proper loading component
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoContainer} onClick={() => navigate('/')}>
            <KooderLogo />
          </div>
          <h2 className={styles.title}>
            Sign In
          </h2>
          <p className={styles.subtitle}>
            Connect your account to continue
          </p>
        </div>

        <div className={styles.buttonContainer}>
          <GitHubButton />
          <GitLabButton />
          {/* Add more providers here if needed */}
        </div>
         <div className="mt-6 text-center text-xs text-gray-500">
           By signing in, you agree to our Terms of Service and Privacy Policy. {/* Add links */}
        </div>
      </div>
    </div>
  );
}