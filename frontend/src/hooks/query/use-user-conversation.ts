// FILE STATUS: Needs Fix
// Path: frontend/src/hooks/query/use-user-conversation.ts
// Action: UPDATE
// Changes: [Make query enabled state dependent on auth state]

import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context"; // Import useAuth

export const useUserConversation = (cid: string | null) => {
  const { session, isLoading: isAuthLoading } = useAuth(); // Get auth state

  return useQuery({
    queryKey: ["user", "conversation", cid],
    queryFn: () => OpenHands.getConversation(cid!),
    // Ensure query only runs when cid exists AND auth is ready AND session exists
    enabled: !!cid && !isAuthLoading && !!session,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
  });
}