export type Message = {
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  imageUrls?: string[];
  type?: "thought" | "error" | "action" | "plan";
  success?: boolean;
  pending?: boolean;
  translationID?: string;
  eventID?: number;
  
  // Plan-specific fields
  planData?: {
    phases: Array<{
      phase_title: string;
      phase_details: string;
    }>;
  };
  planStatus?: 'pending' | 'confirmed' | 'rejected' | 'feedback';
  planFeedback?: string;
  
  // NEW: Add observation and action fields
  observation?: any;
  action?: any;
};