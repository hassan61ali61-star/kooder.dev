import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

const GithubAppCallback: React.FC = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [msg, setMsg] = useState("Processing GitHub installation…");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const installation_id = params.get("installation_id");

      if (!installation_id) {
        setErr("Missing installation_id in callback URL.");
        return;
      }

      // Wait for auth to settle; we must be signed in to bind
      if (isLoading) return;
      if (!user) {
        // stash and ask user to login
        sessionStorage.setItem("pending_installation_id", installation_id);
        navigate("/login", { replace: true });
        return;
      }

      try {
        setMsg("Linking installation to your account…");
        await OpenHands.bindGitHubInstallation({
          installation_id: Number(installation_id),
          // optionally pass account_login/account_type if you have them
        });
        setMsg("Linked! Redirecting…");
        // Optional: clear pending if it existed
        sessionStorage.removeItem("pending_installation_id");
        navigate("/", { replace: true });
      } catch (e: any) {
        setErr(e?.message || "Failed to bind installation.");
      }
    };
    run();
  }, [isLoading, user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="rounded-lg bg-neutral-900/70 p-6">
        <p className="text-lg">{err ? "Error" : msg}</p>
        {err && <p className="mt-2 text-red-400">{err}</p>}
      </div>
    </div>
  );
};

export default GithubAppCallback;
