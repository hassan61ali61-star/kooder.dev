import { useOutletContext } from 'react-router';

interface OutletContextType {
  requireAuth: () => boolean;
}

export function useRequireAuth() {
  const { requireAuth } = useOutletContext<OutletContextType>();
  return requireAuth;
}