from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Image Analysis Tool
_IMAGE_ANALYSIS_DESCRIPTION = """
Analyzes and extracts detailed information from user-uploaded images for software development purposes.
The tool can analyze UI mockups, code screenshots, architectural diagrams, error screenshots, or general images.
"""

ImageAnalysisTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="ImageAnalyzer",
        description=_IMAGE_ANALYSIS_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["image_source", "analysis_focus", "task_context"],
            "properties": {
                "image_source": {
                    "type": "string",
                    "description": "Source identifier or URL of the image file",
                },
                "analysis_focus": {
                    "type": "string", 
                    "description": "The primary focus for the image analysis",
                    "enum": ["ui_design", "code", "architecture", "error", "general"],
                },
                "task_context": {
                    "type": "string",
                    "description": "Specific development task or context this image relates to",
                },
            },
        },
    ),
)