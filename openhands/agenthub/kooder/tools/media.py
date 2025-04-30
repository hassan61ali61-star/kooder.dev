from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore


# ------------------------------------------------------------------
# 5️⃣  MediaDescriber Tool
# ------------------------------------------------------------------
_MEDIA_DESCRIBER_DESCRIPTION = """
Analyzes and describes user-provided images, videos, or Figma designs so that downstream agents can reason about them.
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
