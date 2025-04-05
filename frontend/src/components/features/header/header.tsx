/* FILE STATUS: NEW
 * Path: frontend/src/components/layout/header.tsx
 * Action: CREATE
 */
import React from "react";
import { useNavigate } from "react-router"; // Use react-router-dom
import { BrandButton } from "#/components/features/settings/brand-button"; // Adjust path
import KooderLogo from '#/assets/branding/kooder.svg?react'; // Adjust path

// Basic styling (adapt to your project's styling solution)
const styles = {
  header: "w-full bg-base-secondary border-b border-tertiary px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-50 h-[65px]", // Fixed height
  logoContainer: "flex items-center cursor-pointer",
  logo: "", // KooderLogo handles its own size via props
  title: "ml-3 text-lg font-semibold text-white hidden sm:block", // Hide title on small screens
  buttonContainer: "flex gap-2 sm:gap-4",
};

export function Header() {
  const navigate = useNavigate();

  return (
    <header className={styles.header} data-testid="app-header-unauthenticated">
      <div className={styles.logoContainer} onClick={() => navigate('/')}>
        <KooderLogo width={40} height={27} className={styles.logo} />
        <h1 className={styles.title}>All Hands</h1>
      </div>

      <div className={styles.buttonContainer}>
        <BrandButton
          type="button"
          variant="secondary"
          onClick={() => navigate("/login")}
          testId="header-signin-button"
        >
          Sign In
        </BrandButton>

        <BrandButton
          type="button"
          variant="primary"
          onClick={() => navigate("/waitlist")} // Link to the new waitlist page
          testId="header-waitlist-button"
        >
          Join Waitlist
        </BrandButton>
      </div>
    </header>
  );
}