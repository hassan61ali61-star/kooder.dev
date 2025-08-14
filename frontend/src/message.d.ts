import { PayloadAction } from "@reduxjs/toolkit";
import { OpenHandsObservation } from "#/types/core/observations";
import { OpenHandsAction } from "#/types/core/actions";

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
  
  // API Values fields
  apiValuesData?: {
    instructions: string;
    requiredValues: string[];
  };
  apiValuesStatus?: 'pending' | 'submitted';
  apiValues?: Record<string, string>;
  
  // Action/Observation payloads for translation
  observation?: PayloadAction<OpenHandsObservation>;
  action?: PayloadAction<OpenHandsAction>;
};