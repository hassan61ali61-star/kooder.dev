import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import OpenHands from '#/api/open-hands';
import { LoadingSpinner } from '#/components/shared/loading-spinner';

const GitHubAppCallback: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const inst = params.get('installation_id');
      const account_login = params.get('account_login') || undefined;
      if (!inst) {
        setErr('Missing installation_id in callback URL');
        setTimeout(() => navigate('/', { replace: true }), 2000);
        return;
      }
      try {
        await OpenHands.bindGitHubInstallation(Number(inst), account_login);
        navigate('/', { replace: true });
      } catch (e: any) {
        setErr(e?.message || 'Failed to bind GitHub installation');
        setTimeout(() => navigate('/', { replace: true }), 2500);
      }
    })();
  }, [params, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <LoadingSpinner size="large" />
      <p className="mt-4 text-lg">Finalizing GitHub App installation…</p>
      {err && <p className="mt-2 text-red-400">{err}</p>}
    </div>
  );
};
export default GitHubAppCallback;
