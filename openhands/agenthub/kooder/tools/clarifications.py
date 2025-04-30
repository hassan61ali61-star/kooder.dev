from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk # type: ignore

# ------------------------------------------------------------------
# 1️⃣  For_clarifications Tool
# ------------------------------------------------------------------
_FOR_CLARIFICATIONS_DESCRIPTION = """
Asks the user for additional information when requirements are unclear, ambiguous, or incomplete.

Use this tool whenever:
- The user's request lacks enough detail for safe execution
- Multiple interpretations of the requirement exist
"""

ForClarificationsTool = ChatCompletionToolParam(
    type="function",
    function=ChatCompletionToolParamFunctionChunk(
        name="For_clarifications",
        description=_FOR_CLARIFICATIONS_DESCRIPTION,
        parameters={
            "type": "object",
            "required": ["questions"],
            "properties": {
                # List of questions to present
                "questions": {
                    "type": "array",
                    "description": "List of questions to ask the user",
                    "items": {
                        "type": "object",
                        "required": ["id", "prompt", "input_type"],
                        "properties": {
                            "id": {
                                "type": "string",
                                "description": "Unique identifier for the question",
                            },
                            "prompt": {
                                "type": "string",
                                "description": "The question text to display to the user",
                            },
                            "input_type": {
                                "type": "string",
                                "description": "Type of input expected from the user",
                                "enum": ["text", "card", "input", "env"],
                            },
                            # Extra card / env-specific metadata
                            "options": {
                                "type": "array",
                                "description": "List of options for card-type inputs",
                                "items": {
                                    "type": "object",
                                    "required": ["label", "value"],
                                    "properties": {
                                        "label": {
                                            "type": "string",
                                            "description": "Display text for the option",
                                        },
                                        "value": {
                                            "type": "string",
                                            "description": "Value associated with the option",
                                        },
                                    },
                                },
                            },
                            "allow_other": {
                                "type": "boolean",
                                "description": "Whether to allow custom input for card-type questions",
                            },
                            "fields": {
                                "type": "array",
                                "description": "Environment-variable fields for `env` input_type",
                                "items": {
                                    "type": "object",
                                    "required": ["name", "label", "required"],
                                    "properties": {
                                        "name": {
                                            "type": "string",
                                            "description": "Name of the environment variable",
                                        },
                                        "label": {
                                            "type": "string",
                                            "description": "Display label for the field",
                                        },
                                        "required": {
                                            "type": "boolean",
                                            "description": "Whether the field is required",
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                "context": {
                    "type": "string",
                    "description": "Extra context explaining *why* these clarifications are needed",
                },
            },
        },
    ),
)