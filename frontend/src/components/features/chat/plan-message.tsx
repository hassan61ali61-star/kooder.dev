// frontend/src/components/features/chat/plan-message.tsx:
import { useState, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import ArrowUp from "#/icons/angle-up-solid.svg?react";
import ArrowDown from "#/icons/angle-down-solid.svg?react";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
import XCircle from "#/icons/x-circle-solid.svg?react";
import { cn } from "#/utils/utils";

interface Phase {
  phase_title: string;
  phase_details: string;
}

type PlanStatusType = 'pending' | 'confirmed' | 'rejected' | 'feedback';

interface PlanMessageProps {
  phases: Phase[];
  onConfirm: () => void;
  onReject: (feedback: string) => void;
  messageId?: string;
  initialPlanStatus?: PlanStatusType;
  initialPlanFeedback?: string;
}

export function PlanMessage({ 
  phases, 
  onConfirm, 
  onReject, 
  messageId, 
  initialPlanStatus,
  initialPlanFeedback 
}: PlanMessageProps) {
  const [status, setStatus] = useState<PlanStatusType>(initialPlanStatus || 'pending');
  const [feedback, setFeedback] = useState(initialPlanFeedback || '');
  const [expandedPhases, setExpandedPhases] = useState(new Set([0])); // First phase expanded

  useEffect(() => {
    if (initialPlanStatus) {
      setStatus(initialPlanStatus);
    }
  }, [initialPlanStatus]);

  useEffect(() => {
    // Also update local feedback if the initialPlanFeedback prop changes,
    // useful for displaying submitted feedback when status is 'rejected'.
    if (status === 'rejected' && initialPlanFeedback !== undefined) {
      setFeedback(initialPlanFeedback);
    } else if (status !== 'rejected') {
      // If status is not rejected, clear or reset local feedback input based on prop
      // or keep it if user is actively typing in 'feedback' mode.
      // This part ensures feedback text area is clean unless it's for display or active input.
      if (status !== 'feedback') { // if not actively in feedback mode
         setFeedback(initialPlanFeedback || ''); // then sync with prop
      }
    }
  }, [initialPlanFeedback, status]);


  const togglePhase = (index: number) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedPhases(newExpanded);
  };

  const handleConfirm = () => {
    setStatus('confirmed'); // Optimistic update for UI
    onConfirm();
  };

  const handleReject = () => {
    setStatus('feedback'); // Switch to feedback input mode
  };

  const handleFeedbackSubmit = () => {
    if (!feedback.trim()) return;
    // setStatus('rejected'); // Optimistic update, will be driven by prop change
    onReject(feedback);
  };

  const getStatusColors = () => {
    switch (status) {
      case 'confirmed': return 'border-green-500/50 bg-green-500/10';
      case 'rejected': return 'border-destructive/50 bg-destructive/10';
      case 'feedback': return 'border-yellow-500/50 bg-yellow-500/10';
      default: return 'border-primary/50 bg-primary/10';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-3 w-3 fill-green-500" />;
      case 'rejected': return <XCircle className="h-3 w-3 fill-destructive" />;
      case 'feedback': return <XCircle className="h-3 w-3 fill-yellow-500" />; // Kept yellow for feedback mode
      default: return <CheckCircle className="h-3 w-3 fill-primary" />; // Default to primary for pending
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'confirmed': return 'Plan Approved';
      case 'rejected': return 'Plan Rejected';
      case 'feedback': return 'Awaiting Feedback';
      default: return 'Plan Proposed';
    }
  };

  return (
    <div className="ml-10 max-w-2xl my-2">
      <div className={cn("border-l-4 border border-border rounded-md overflow-hidden bg-card shadow-sm", getStatusColors())}>
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 border-b border-border">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <div>
              <h3 className="text-xs font-semibold text-card-foreground">Development Plan</h3>
              <p className="text-[10px] text-muted-foreground">{getStatusText()}</p>
            </div>
          </div>
          <div className="text-[10px] text-muted-foreground">
            {phases.length} phases
          </div>
        </div>

        {/* Phases */}
        <div className="divide-y divide-border">
          {phases.map((phase, index) => (
            <div key={index}>
              <button
                onClick={() => togglePhase(index)}
                className="w-full flex items-center justify-between px-2 py-2 text-left hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-medium flex-shrink-0">
                    {index + 1}
                  </div>
                  <span className="text-xs font-medium text-card-foreground truncate">{phase.phase_title}</span>
                </div>
                {expandedPhases.has(index) ? 
                  <ArrowUp className="h-3 w-3 fill-muted-foreground flex-shrink-0" /> : 
                  <ArrowDown className="h-3 w-3 fill-muted-foreground flex-shrink-0" />
                }
              </button>
              
              {expandedPhases.has(index) && (
                <div className="px-2 pb-2 pl-8">
                  <div className="text-[11px] text-muted-foreground">
                    <Markdown
                      components={{
                        code,
                        ul,
                        ol,
                        p: ({ children }) => <p className="mb-1">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-card-foreground">{children}</strong>,
                      }}
                      remarkPlugins={[remarkGfm]}
                    >
                      {phase.phase_details}
                    </Markdown>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        {status === 'pending' && (
          <div className="px-2 py-2 bg-muted/20 border-t border-border flex gap-1.5">
            <button
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="h-3 w-3 fill-white" />
              Approve Plan
            </button>
            <button
              onClick={handleReject}
              className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 bg-destructive text-destructive-foreground text-xs font-medium rounded hover:bg-destructive/90 transition-colors"
            >
              <XCircle className="h-3 w-3 fill-white" />
              Request Changes
            </button>
          </div>
        )}

        {/* Feedback Section */}
        {status === 'feedback' && (
          <div className="px-2 py-2 bg-yellow-500/10 border-t border-yellow-500/30">
            <label className="block text-xs font-medium text-card-foreground mb-1">
              What changes would you like to see?
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-2 py-1.5 border border-border rounded text-xs bg-background text-foreground resize-none focus:ring-1 focus:ring-primary focus:border-primary"
              rows={3}
              placeholder="Please describe the changes you'd like to see in the plan..."
            />
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={handleFeedbackSubmit}
                disabled={!feedback.trim()}
                className="px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
              >
                Submit Feedback
              </button>
              <button
                onClick={() => setStatus(initialPlanStatus || 'pending')} // Revert to original pending or prop status
                className="px-3 py-1 bg-muted text-muted-foreground text-xs font-medium rounded hover:bg-muted/80 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {status === 'confirmed' && (
          <div className="px-2 py-2 bg-green-500/10 border-t border-green-500/30 text-center">
            <p className="text-xs text-green-400">✅ Plan approved! Proceeding with execution...</p>
          </div>
        )}

        {status === 'rejected' && (
          <div className="px-2 py-2 bg-destructive/10 border-t border-destructive/30">
            <p className="text-xs text-destructive mb-1">📝 Feedback submitted:</p>
            <p className="text-[11px] text-muted-foreground bg-background-subtle p-1.5 rounded italic border border-border">"{feedback}"</p>
            <p className="text-[10px] text-muted-foreground mt-1">The plan will be revised based on your feedback.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const isPlanMessagePending = (planStatus?: PlanStatusType) => {
  return planStatus === 'pending' || planStatus === 'feedback';
};