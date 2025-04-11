import { OAuthButton } from "./OAuthButton";

export default function GoogleButton() {
  // Google SVG icon
  const googleIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 48 48"
    >
      <path
        fill="#4285F4"
        d="M24 9.5c3.14 0 5.68 1.07 7.77 2.83l5.73-5.72C33.82 3.55 29.27 1.5 24 1.5 14.81 1.5 7.25 7.55 4.7 15.75l6.91 5.32C13.26 14.41 18.18 9.5 24 9.5z"
      />
      <path
        fill="#34A853"
        d="M46.98 24.5c0-1.39-.12-2.73-.35-4H24v8h13.04c-.56 2.69-2.27 4.94-4.56 6.48l6.92 5.32c3.97-3.67 6.26-9.07 6.26-15.8z"
      />
      <path
        fill="#FBBC05"
        d="M10.65 28.67c-1.14-3.22-1.14-6.73 0-9.95l-6.91-5.32C2.33 16.9 1.5 20.35 1.5 24s.83 7.1 2.24 10.6l6.91-5.93z"
      />
      <path
        fill="#EA4335"
        d="M24 46.5c5.27 0 9.82-1.86 13.12-4.98l-6.92-5.32c-1.89 1.27-4.18 2.01-6.2 2.01-5.82 0-10.74-4.91-11.38-10.8l-6.91 5.32C7.25 40.45 14.81 46.5 24 46.5z"
      />
    </svg>
  );

  return (
    <OAuthButton
      provider="google"
      label="Continue with Google"
      icon={googleIcon}
    />
  );
}
