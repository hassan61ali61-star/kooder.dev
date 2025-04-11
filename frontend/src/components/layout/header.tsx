/* FILE STATUS: NEW
 * Path: frontend/src/components/layout/header.tsx
 * Action: CREATE
 */
import React from "react";
import { useNavigate } from "react-router-dom";
import KooderLogo from "#/assets/branding/kooder.svg?react"; // Adjust path if needed
import { BrandButton } from "#/components/features/settings/brand-button"; // Assuming path

export function Header() {
  const navigate = useNavigate();

  return (
    <header className="w-full bg-base-secondary border-b border-tertiary px-6 py-3 flex items-center justify-between shrink-0">
      <div
        className="flex items-center cursor-pointer"
        onClick={() => navigate("/")}
      >
        {/* Use your actual logo component */}
        <KooderLogo width={40} height={28} />
        <h1 className="ml-3 text-lg font-semibold text-white hidden sm:block">
          All Hands
        </h1>
      </div>

      <div className="flex gap-3">
        <BrandButton
          type="button"
          variant="secondary" // Style for secondary action
          onClick={() => navigate("/login")}
        >
          Sign In
        </BrandButton>

        {/* Decide if Waitlist button is always needed, or maybe changes to "Sign Up" on login page */}
        {/* <BrandButton
          type="button"
          variant="primary" // Style for primary action
          onClick={() => navigate("/login")} // Consider pointing Sign Up to login page as well
        >
          Sign Up
        </BrandButton> */}
        <BrandButton
          type="button"
          variant="primary"
          onClick={() => navigate("/waitlist")}
        >
          Join Waitlist
        </BrandButton>
      </div>
    </header>
  );
}
