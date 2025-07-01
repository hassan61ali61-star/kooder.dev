import { useState } from "react";

export interface UsePromptEnhancerReturn {
  enhancingPrompt: boolean;
  promptEnhanced: boolean;
  originalPrompt: string | null;
  enhancePrompt: (
    input: string,
    setInput: (value: string) => void,
  ) => Promise<void>;
  undoEnhancement: (setInput: (value: string) => void) => void;
  resetEnhancer: () => void;
}

export function usePromptEnhancer(): UsePromptEnhancerReturn {
  const [enhancingPrompt, setEnhancingPrompt] = useState(false);
  const [promptEnhanced, setPromptEnhanced] = useState(false);
  const [originalPrompt, setOriginalPrompt] = useState<string | null>(null);

  const resetEnhancer = () => {
    setEnhancingPrompt(false);
    setPromptEnhanced(false);
    setOriginalPrompt(null);
  };

  const undoEnhancement = (setInput: (value: string) => void) => {
    if (originalPrompt) {
      setInput(originalPrompt);
      setPromptEnhanced(false);
      setOriginalPrompt(null);
    }
  };

  const enhancePrompt = async (
    input: string,
    setInput: (value: string) => void,
  ) => {
    if (!input.trim()) {
      return;
    }

    // Store the original prompt for undo functionality
    setOriginalPrompt(input);
    setEnhancingPrompt(true);
    setPromptEnhanced(false);

    try {
      // Try the simple non-streaming version first for debugging
      const response = await fetch("/api/enhance-prompt-simple", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        // console.error('Enhancement API error:', errorText);
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`,
        );
      }

      const result = await response.json();
      // console.log('Enhancement result:', result);

      if (result.enhanced_prompt) {
        setInput(result.enhanced_prompt);
        setPromptEnhanced(true);
      } else {
        throw new Error("No enhanced prompt in response");
      }
    } catch (error) {
      // console.error('Error enhancing prompt:', error);
      setInput(input); // Restore original input on error
      setOriginalPrompt(null); // Clear stored original since we're reverting

      // Show user-friendly error message with proper error typing
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      // Use console.error instead of alert for better UX
      console.error(`Failed to enhance prompt: ${errorMessage}`);
    } finally {
      setEnhancingPrompt(false);
    }
  };

  return {
    enhancingPrompt,
    promptEnhanced,
    originalPrompt,
    enhancePrompt,
    undoEnhancement,
    resetEnhancer,
  };
}
