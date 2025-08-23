from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 5️⃣  MediaDescriber Tool
# ------------------------------------------------------------------
_MEDIA_DESCRIBER_DESCRIPTION = """
Analyzes and describes user-provided images, videos, or Figma designs for downstream processing.

WHEN TO USE:
- Figma designs requiring UI/UX analysis
- Videos needing content extraction or timeline analysis
- Images containing UI mockups, architecture diagrams, or visual specifications
- NOT for code screenshots or text documents (analyze directly)

USAGE GUIDELINES:
- For Figma: Always set media_type="figma_design" and analysis_focus="ui_design"
- For Videos: Provide detailed task_context to guide analysis
- For Images: Choose appropriate analysis_focus (ui_design)

OUTPUT:
- Structured description of visual elements
- Extracted text and annotations
- Component hierarchy and relationships
- Design patterns and interactions identified

WORKFLOW INTEGRATION:
- Call BEFORE creating implementation plans for visual designs
- Results feed into DesignAssistant or executor agents
- Store extracted requirements for phase planning
"""

ForMediaDescriberTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="MediaDescriber",
        description=_MEDIA_DESCRIBER_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["media_source", "media_type"],
            "properties": {
                "media_source": {
                    "type": "string",
                    "description": "Source identifier or URL of the media file",
                },
                "media_type": {
                    "type": "string",
                    "enum": ["image", "video", "figma_design"],
                },
                "analysis_focus": {
                    "type": "string",
                    "description": "Focus area for analysis (primarily for images)",
                    "enum": ["ui_design", "code", "architecture", "error", "general"],
                },
                "task_context": {
                    "type": "string",
                    "description": "Specific task context to guide the description process",
                },
            },
        },
    ),
)
