from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Figma Design Analysis Tool
_FIGMA_ANALYSIS_DESCRIPTION = """
Analyzes and extracts detailed specifications from Figma designs for accurate implementation in code.
The tool identifies design tokens, component libraries, layout systems, and interaction patterns.
"""

FigmaAnalysisTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="FigmaDesignAnalyzer",
        description=_FIGMA_ANALYSIS_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["design_source", "task_context"],
            "properties": {
                "design_source": {
                    "type": "string",
                    "description": "Source identifier or URL of the Figma design",
                },
                "task_context": {
                    "type": "string",
                    "description": "Specific implementation task or context this design relates to",
                },
            },
        },
    ),
)