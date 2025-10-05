// frontend/src/components/features/chat/plan-message.tsx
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
  const [expandedPhases, setExpandedPhases] = useState(new Set<number>());

  useEffect(() => {
    if (initialPlanStatus) {
      setStatus(initialPlanStatus);
    }
  }, [initialPlanStatus]);

  useEffect(() => {
    if (status === 'rejected' && initialPlanFeedback !== undefined) {
      setFeedback(initialPlanFeedback);
    } else if (status !== 'rejected') {
      if (status !== 'feedback') {
         setFeedback(initialPlanFeedback || '');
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
    setStatus('confirmed');
    onConfirm();
  };

  const handleReject = () => {
    setStatus('feedback');
  };

  const handleFeedbackSubmit = () => {
    if (!feedback.trim()) return;
    onReject(feedback);
  };

  const getStatusColors = () => {
    switch (status) {
      case 'confirmed': return 'border-green-500/20';
      case 'rejected': return 'border-destructive/20';
      case 'feedback': return 'border-yellow-500/20';
      default: return 'border-border';
    }
  };

  const getHeaderColors = () => {
    switch (status) {
      case 'confirmed': return 'bg-green-500/10';
      case 'rejected': return 'bg-destructive/10';
      case 'feedback': return 'bg-yellow-500/10';
      default: return 'bg-muted/30';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-4 w-4 fill-green-400" />;
      case 'rejected': return <XCircle className="h-4 w-4 fill-destructive" />;
      case 'feedback': return <XCircle className="h-4 w-4 fill-yellow-500" />;
      default: return <CheckCircle className="h-4 w-4 fill-primary" />;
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
    <div className="ml-10 my-2">
      {/* Main Content */}
      <div className={cn(
        "border rounded-lg overflow-hidden bg-background shadow-sm transition-colors",
        getStatusColors()
      )}>
        {/* Status Header */}
        <div className={cn(
          "flex items-center justify-between px-3 py-2 border-b border-border transition-colors",
          getHeaderColors()
        )}>
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <div>
              <p className="text-xs font-medium text-white">{getStatusText()}</p>
              {status === 'pending' && (
                <p className="text-[10px] text-gray-400">Review and approve to continue</p>
              )}
            </div>
          </div>
          <div className="text-[10px] text-gray-400">
            {phases.length} {phases.length === 1 ? 'phase' : 'phases'}
          </div>
        </div>

        {/* Phases List */}
        <div className="divide-y divide-border">
          {phases.map((phase, index) => (
            <div key={index} className="transition-colors hover:bg-muted/10">
              <button
                onClick={() => togglePhase(index)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left group"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-semibold flex-shrink-0 group-hover:bg-primary/30 transition-colors">
                    {index + 1}
                  </div>
                  <span className="text-xs font-medium text-white truncate">{phase.phase_title}</span>
                </div>
                <div className="flex-shrink-0 ml-2">
                  {expandedPhases.has(index) ? 
                    <ArrowUp className="h-3.5 w-3.5 fill-gray-400 group-hover:fill-gray-300 transition-colors" /> : 
                    <ArrowDown className="h-3.5 w-3.5 fill-gray-400 group-hover:fill-gray-300 transition-colors" />
                  }
                </div>
              </button>
              
              {expandedPhases.has(index) && (
                <div className="px-3 pb-2.5 pl-11 bg-background-subtle">
                  <div className="text-xs text-gray-300 space-y-1.5">
                    <Markdown
                      components={{
                        code,
                        ul,
                        ol,
                        p: ({ children }) => <p className="mb-1.5 leading-relaxed">{children}</p>,
                        strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                        li: ({ children }) => <li className="mb-0.5">{children}</li>,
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

        {/* Action Buttons - Pending State */}
        {status === 'pending' && (
          <div className="px-3 py-2.5 bg-muted/20 border-t border-border flex gap-2">
            <button
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-600/90 text-white text-xs font-medium rounded-md hover:bg-green-600 transition-all hover:shadow-md"
            >
              <CheckCircle className="h-3.5 w-3.5 fill-white" />
              Approve Plan
            </button>
            <button
              onClick={handleReject}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-destructive/90 text-white text-xs font-medium rounded-md hover:bg-destructive transition-all hover:shadow-md"
            >
              <XCircle className="h-3.5 w-3.5 fill-white" />
              Request Changes
            </button>
          </div>
        )}

        {/* Feedback Section */}
        {status === 'feedback' && (
          <div className="px-3 py-2.5 bg-yellow-500/10 border-t border-yellow-500/20">
            <label className="block text-xs font-medium text-white mb-1.5">
              What changes would you like to see?
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-2.5 py-2 border border-border rounded-md text-xs bg-background text-white resize-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow custom-scrollbar"
              rows={3}
              placeholder="Describe the changes you'd like to see in the plan..."
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleFeedbackSubmit}
                disabled={!feedback.trim()}
                className="px-3 py-1.5 bg-primary text-primary-foreground text-xs font-medium rounded-md hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-all"
              >
                Submit Feedback
              </button>
              <button
                onClick={() => setStatus(initialPlanStatus || 'pending')}
                className="px-3 py-1.5 bg-muted text-foreground text-xs font-medium rounded-md hover:bg-muted/80 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {status === 'confirmed' && (
          <div className="px-3 py-2.5 bg-green-500/10 border-t border-green-500/20">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 fill-green-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-green-400">Plan approved successfully</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Proceeding with execution...</p>
              </div>
            </div>
          </div>
        )}

        {status === 'rejected' && (
          <div className="px-3 py-2.5 bg-destructive/10 border-t border-destructive/20">
            <div className="flex items-start gap-2 mb-2">
              <XCircle className="h-4 w-4 fill-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-destructive">Feedback submitted</p>
                <p className="text-[10px] text-gray-400 mt-0.5">The plan will be revised based on your feedback</p>
              </div>
            </div>
            <div className="mt-2 p-2.5 bg-background rounded-md border border-border">
              <p className="text-[10px] text-gray-400 mb-1">Your feedback:</p>
              <p className="text-xs text-gray-300 italic leading-relaxed">"{feedback}"</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const isPlanMessagePending = (planStatus?: PlanStatusType) => {
  return planStatus === 'pending' || planStatus === 'feedback';
};