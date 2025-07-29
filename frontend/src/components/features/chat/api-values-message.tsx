// frontend/src/components/features/chat/api-values-message.tsx
// Alternative version with fallback icons if specific icons don't exist
import { useState, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { code } from "../markdown/code";
import { ol, ul } from "../markdown/list";
import CheckCircle from "#/icons/check-circle-solid.svg?react";
// Try to import these, but provide fallbacks if they don't exist
import ArrowDown from "#/icons/angle-down-solid.svg?react"; // Use existing arrow icon
import ArrowUp from "#/icons/angle-up-solid.svg?react";     // Use existing arrow icon
import { cn } from "#/utils/utils";

type APIValuesStatusType = 'pending' | 'submitted';

interface APIValue {
  key: string;
  value: string;
}

interface APIValuesMessageProps {
  instructions: string;
  requiredValues: string[];
  onSubmit: (values: Record<string, string>) => void;
  messageId?: string;
  initialStatus?: APIValuesStatusType;
  initialValues?: Record<string, string>;
}

// Fallback icon components if imports don't exist
const PlusIcon = () => (
  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const TrashIcon = () => (
  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export function APIValuesMessage({ 
  instructions,
  requiredValues,
  onSubmit,
  messageId,
  initialStatus,
  initialValues
}: APIValuesMessageProps) {
  const [status, setStatus] = useState<APIValuesStatusType>(initialStatus || 'pending');
  const [isExpanded, setIsExpanded] = useState<boolean>(status === 'pending');
  const [apiValues, setApiValues] = useState<APIValue[]>([]);

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
      setIsExpanded(initialStatus === 'pending'); // Auto-collapse when submitted
    }
  }, [initialStatus]);

  useEffect(() => {
    // Initialize with required values and any existing values
    const initialApiValues: APIValue[] = [];
    
    // Add required values first
    requiredValues.forEach(key => {
      initialApiValues.push({
        key,
        value: initialValues?.[key] || ''
      });
    });
    
    // Add any additional values that aren't in required values
    if (initialValues) {
      Object.entries(initialValues).forEach(([key, value]) => {
        if (!requiredValues.includes(key)) {
          initialApiValues.push({ key, value });
        }
      });
    }

    setApiValues(initialApiValues);
  }, [requiredValues, initialValues]);

  const handleValueChange = (index: number, field: 'key' | 'value', newValue: string) => {
    setApiValues(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: newValue } : item
    ));
  };

  const handleAddVariable = () => {
    setApiValues(prev => [...prev, { key: '', value: '' }]);
  };

  const handleRemoveVariable = (index: number) => {
    setApiValues(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    // Convert to Record<string, string> and filter out empty entries
    const values: Record<string, string> = {};
    apiValues.forEach(({ key, value }) => {
      if (key.trim() && value.trim()) {
        values[key.trim()] = value.trim();
      }
    });

    // Check if all required values are present
    const missingRequired = requiredValues.filter(key => !values[key]);
    if (missingRequired.length > 0) {
      return; // Don't submit if required values are missing
    }
    
    setStatus('submitted');
    setIsExpanded(false); // Collapse after submission
    onSubmit(values);
  };

  const canSubmit = () => {
    // All required values must be filled
    const currentValues = apiValues.reduce((acc, { key, value }) => {
      if (key.trim() && value.trim()) {
        acc[key.trim()] = value.trim();
      }
      return acc;
    }, {} as Record<string, string>);

    return requiredValues.every(key => currentValues[key]);
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'submitted': return <CheckCircle className="h-4 w-4 fill-green-500" />;
      default: return <span className="text-blue-500 text-sm">🔑</span>;
    }
  };

  const getHeaderText = () => {
    switch (status) {
      case 'submitted': return 'API Configuration Saved';
      default: return 'API Configuration Available'; // Changed from "Required" to "Available"
    }
  };

  return (
    <div className="ml-10 max-w-2xl my-2">
      {/* Collapsed Header */}
      <div 
        className={cn(
          "flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-all",
          status === 'submitted' 
            ? "bg-green-500/10 border-green-500/20 hover:bg-green-500/15" 
            : "bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/15",
          isExpanded && "rounded-b-none"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {getStatusIcon()}
        <span className="text-sm font-medium text-foreground flex-1">
          {getHeaderText()}
        </span>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {status === 'submitted' ? (
            <span>✅ {Object.keys(initialValues || {}).length} values configured</span>
          ) : (
            <span className="flex items-center gap-1">
              <span>{requiredValues.length} values available</span>
              <span className="text-blue-500">• Optional</span> {/* Added indicator */}
            </span>
          )}
          {isExpanded ? (
            <ArrowUp className="h-4 w-4 fill-current" />
          ) : (
            <ArrowDown className="h-4 w-4 fill-current" />
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className={cn(
          "border border-t-0 rounded-b-lg overflow-hidden",
          status === 'submitted' 
            ? "border-green-500/20 bg-green-500/5" 
            : "border-blue-500/20 bg-blue-500/5"
        )}>
          {/* Instructions */}
          <div className="px-3 py-2 border-b border-border/20">
            <div className="text-xs text-muted-foreground">
              <Markdown
                components={{
                  code,
                  ul,
                  ol,
                  p: ({ children }) => <p className="mb-1">{children}</p>,
                  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                }}
                remarkPlugins={[remarkGfm]}
              >
                {instructions}
              </Markdown>
              {/* Added helpful note */}
              <div className="mt-2 p-2 bg-blue-500/10 rounded text-blue-600 border border-blue-500/20">
                <p className="text-[10px]">
                  💡 <strong>Optional:</strong> You can continue chatting while configuring these values. 
                  Save them when ready, or ask questions about where to find them.
                </p>
              </div>
            </div>
          </div>

          {/* API Values List */}
          {status === 'pending' && (
            <div className="p-3 space-y-2">
              {apiValues.map((apiValue, index) => {
                const isRequired = requiredValues.includes(apiValue.key);
                return (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={apiValue.key}
                      onChange={(e) => handleValueChange(index, 'key', e.target.value)}
                      placeholder="Variable name"
                      disabled={isRequired} // Don't allow editing required variable names
                      className={cn(
                        "flex-1 px-2 py-1.5 text-xs border rounded bg-background",
                        isRequired 
                          ? "border-blue-500/30 bg-blue-500/5 text-blue-600 font-medium cursor-not-allowed" // Changed from orange to blue
                          : "border-border focus:ring-1 focus:ring-primary focus:border-primary"
                      )}
                    />
                    <input
                      type={apiValue.key.toLowerCase().includes('secret') || 
                            apiValue.key.toLowerCase().includes('key') || 
                            apiValue.key.toLowerCase().includes('password') 
                            ? 'password' : 'text'}
                      value={apiValue.value}
                      onChange={(e) => handleValueChange(index, 'value', e.target.value)}
                      placeholder="Enter value (optional)"  // Made it clear it's optional
                      className="flex-1 px-2 py-1.5 text-xs border border-border rounded bg-background focus:ring-1 focus:ring-primary focus:border-primary"
                    />
                    {!isRequired && (
                      <button
                        onClick={() => handleRemoveVariable(index)}
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <TrashIcon />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Add Variable Button */}
              <button
                onClick={handleAddVariable}
                className="flex items-center gap-1 px-2 py-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <PlusIcon />
                Add Variable
              </button>
            </div>
          )}

          {/* Action Buttons */}
          {status === 'pending' && (
            <div className="flex justify-between items-center p-3 border-t border-border/20 bg-background/50">
              <span className="text-[10px] text-muted-foreground">
                You can continue chatting and save these later
              </span>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle className="h-3 w-3 fill-white" />
                Save Configuration
              </button>
            </div>
          )}

          {/* Success Message */}
          {status === 'submitted' && (
            <div className="p-3 text-center">
              <p className="text-xs text-green-600">✅ API configuration saved successfully!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const isAPIValuesMessagePending = (apiValuesStatus?: APIValuesStatusType) => {
  return apiValuesStatus === 'pending';
};