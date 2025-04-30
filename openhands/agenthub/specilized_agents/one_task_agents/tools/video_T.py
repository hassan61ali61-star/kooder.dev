from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

# Video Analysis Tool
_VIDEO_ANALYSIS_DESCRIPTION = """
Analyzes and extracts detailed information from user-uploaded videos for software development purposes.
The tool focuses on UI interactions, user flows, animations, and interface behaviors.
"""

VideoAnalysisTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="VideoAnalyzer",
        description=_VIDEO_ANALYSIS_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["video_source", "task_context"],
            "properties": {
                "video_source": {
                    "type": "string",
                    "description": "Source identifier or URL of the video file",
                },
                "task_context": {
                    "type": "string",
                    "description": "Specific development task or context this video relates to",
                },
            },
        },
    ),
)