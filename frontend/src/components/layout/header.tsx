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
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 py-2 bg-background">
      <div
        className="flex items-center cursor-pointer"
        onClick={() => navigate("/")}
      >
        <KooderLogo width={32} height={32} />
        <h1 className="ml-2 text-lg font-semibold text-foreground hidden sm:block">
          Kooder
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <BrandButton
          type="button"
          variant="secondary"
          onClick={() => navigate("/login")}
        >
          Sign In
        </BrandButton>
        {/* <BrandButton
          type="button"
          variant="primary"
          onClick={() => navigate("/waitlist")}
        >
          Join Waitlist
        </BrandButton> */}
        <BrandButton
          type="button"
          variant="primary"
          onClick={() => navigate("/login")}
        >
          Sign In
        </BrandButton>
      </div>
    </header>
  );
}