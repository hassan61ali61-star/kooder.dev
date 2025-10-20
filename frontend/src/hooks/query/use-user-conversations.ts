/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-user-conversations.ts
 * Action: UPDATE
 * Changes: [Removed import from deleted file][Added useAuth import][Updated authentication check]
 */

import { useQuery } from "@tanstack/react-query";
import OpenHands from "#/api/open-hands";
import { useAuth } from "#/context/auth-context";

export const useUserConversations = () => {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  return useQuery({
    queryKey: ["user", "conversations"],
    queryFn: () => OpenHands.getUserConversations(),
    enabled: isAuthenticated,
  });
};
