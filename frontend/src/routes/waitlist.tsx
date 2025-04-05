/* FILE STATUS: NEW
 * Path: frontend/src/routes/waitlist.tsx
 * Action: CREATE
 */
import React from 'react';
import { useNavigate } from 'react-router';
import KooderLogo from '#/assets/branding/kooder.svg?react'; // Adjust path
import { BrandButton } from '#/components/features/settings/brand-button'; // Adjust path

// Basic styling (adapt to your project's styling solution)
const styles = {
  container: "flex min-h-screen items-center justify-center bg-black px-4 py-12 sm:px-6 lg:px-8",
  card: "w-full max-w-md space-y-6 rounded-xl bg-neutral-900/50 p-8 backdrop-blur-sm animate-fade-in shadow-2xl",
  header: "text-center",
  logoContainer: "mx-auto w-32 transition-transform hover:scale-105 cursor-pointer",
  title: "mt-6 text-3xl font-bold tracking-tight text-white",
  subtitle: "mt-2 text-sm text-gray-400",
  form: "space-y-4",
  inputLabel: "sr-only", // Hidden label, good for accessibility if input has placeholder
  input: "block w-full rounded-md border-neutral-700 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm",
  textarea: "block w-full rounded-md border-neutral-700 bg-neutral-800 px-3 py-2 text-white placeholder-neutral-500 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm min-h-[80px]",
  buttonContainer: "pt-2",
};

export default function WaitlistPage() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [useCase, setUseCase] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // TODO: Implement actual waitlist submission logic (e.g., API call)
    console.log('Waitlist submission:', { email, useCase });
    setSubmitted(true);
    // Optionally redirect or show success message
    // setTimeout(() => navigate('/'), 3000); // Example redirect after 3s
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoContainer} onClick={() => navigate('/')}>
            <KooderLogo />
          </div>
          <h2 className={styles.title}>
            {submitted ? "You're on the list!" : "Join the Waitlist"}
          </h2>
           <p className={styles.subtitle}>
            {submitted
              ? "We'll notify you when you can access the app."
              : "Get early access and help shape the future of AI-powered development."}
          </p>
        </div>

        {!submitted && (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div>
              <label htmlFor="email" className={styles.inputLabel}>Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={styles.input}
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="use-case" className={styles.inputLabel}>How would you use this?</label>
              <textarea
                id="use-case"
                name="use-case"
                rows={3}
                required
                className={styles.textarea}
                placeholder="How would you use this? (e.g., code generation, PR reviews...)"
                value={useCase}
                onChange={(e) => setUseCase(e.target.value)}
              />
            </div>
            <div className={styles.buttonContainer}>
              <BrandButton type="submit" variant="primary" className="w-full">
                Join Waitlist
              </BrandButton>
            </div>
          </form>
        )}

         {submitted && (
           <div className="mt-6 text-center">
             <BrandButton type="button" variant="secondary" onClick={() => navigate('/')}>
                Back to Home
             </BrandButton>
           </div>
         )}

         <div className="mt-6 text-center text-xs text-gray-500">
           We respect your privacy. No spam, guaranteed.
        </div>
      </div>
    </div>
  );
}