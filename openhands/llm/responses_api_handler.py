
"""
Responses API Handler for OpenHands LLM

This module provides support for models that use the Responses API instead of 
the Chat Completions API (e.g., gpt-5-codex, o3-mini). It handles the conversion 
between Chat Completions format and Responses API format, including message 
conversion, tool format conversion, and response format conversion.
"""

import hashlib
import time
from typing import Any

from litellm import ChatCompletionMessageToolCall, PromptTokensDetails
from litellm import Message as LiteLLMMessage
from litellm.types.utils import ModelResponse, Usage

from openhands.core.exceptions import LLMResponseError
from openhands.core.logger import openhands_logger as logger


class ResponsesAPIHandler:
    """Handler for models that use the Responses API instead of Chat Completions API."""

    def handle(
        self, llm_instance, messages: list[dict], kwargs: dict, mock_function_calling: bool, args: tuple
    ) -> ModelResponse:
        """Handle Responses API calls for models like gpt-5-codex.
        
        Args:
            llm_instance: The LLM instance that owns this handler
            messages: List of message dictionaries
            kwargs: Additional keyword arguments for the API call
            mock_function_calling: Whether function calling is being mocked
            args: Additional positional arguments
            
        Returns:
            ModelResponse: Response converted to Chat Completions format
        """
        from openhands.io import json
        
        # Convert messages to structured format for Responses API (not string!)
        structured_input = self._convert_messages_to_input(messages)
        
        # Add cache key if caching is enabled
        if llm_instance.is_caching_prompt_active():
            cache_key = self._generate_cache_key(messages)
            if cache_key:
                kwargs['prompt_cache_key'] = cache_key
                logger.debug(f"Using prompt cache key: {cache_key}")
        
        # Convert tools format if present
        if 'tools' in kwargs:
            kwargs['tools'] = self._convert_tools_to_responses_format(kwargs['tools'])
        
        # Remove parameters not supported by Responses API
        kwargs.pop('messages', None)
        kwargs.pop('stop', None)
        kwargs.pop('tool_choice', None)
        kwargs.pop('extra_body', None)
        
        llm_instance.log_prompt(messages)
        
        import litellm
        litellm.modify_params = llm_instance.config.modify_params
        
        start_time = time.time()
        
        # Call Responses API with structured input
        resp = llm_instance._completion_unwrapped(input=structured_input, *args, **kwargs)
        
        # Convert response back to Chat Completions format
        resp = self._convert_responses_to_completion_format(resp, llm_instance.config.model)
        
        if not resp.get('choices') or len(resp['choices']) < 1:
            logger.error(f'LLM response has no choices. Response: {resp}')
            raise LLMResponseError('LLM response is empty or filtered.')
        
        latency = time.time() - start_time
        response_id = resp.get('id', 'unknown')
        llm_instance.metrics.add_response_latency(latency, response_id)
        
        message_back: str = resp['choices'][0]['message']['content'] or ''
        tool_calls: list[ChatCompletionMessageToolCall] = resp['choices'][0][
            'message'
        ].get('tool_calls', [])
        if tool_calls:
            for tool_call in tool_calls:
                fn_name = tool_call.function.name
                fn_args = tool_call.function.arguments
                message_back += f'\nFunction call: {fn_name}({fn_args})'
        
        llm_instance.log_response(message_back)
        cost = llm_instance._post_completion(resp)
        
        if llm_instance.config.log_completions:
            assert llm_instance.config.log_completions_folder is not None
            log_file = os.path.join(
                llm_instance.config.log_completions_folder,
                f'{llm_instance.metrics.model_name.replace("/", "__")}-{time.time()}.json',
            )
            _d = {
                'messages': messages,
                'response': resp,
                'args': args,
                'kwargs': {k: v for k, v in kwargs.items() if k not in ('messages', 'client', 'input')},
                'timestamp': time.time(),
                'cost': cost,
            }
            import os
            with open(log_file, 'w') as f:
                f.write(json.dumps(_d))
        
        return resp
    
    def _convert_messages_to_input(self, messages: list[dict]) -> list[dict]:
        """Convert Chat Completions messages to Responses API structured message format.
        
        Args:
            messages: List of message dictionaries in Chat Completions format
            
        Returns:
            list[dict]: Structured messages for Responses API with caching support
        """
        structured_messages = []
        for msg in messages:
            role = msg.get('role', 'user')
            content = msg.get('content', '')
            
            # Map to Responses API format
            if role == 'system':
                # GPT-5 uses 'developer' instead of 'system' for higher priority
                structured_msg = {
                    'type': 'message',
                    'role': 'developer',
                    'content': self._format_content(content, 'developer')
                }
            elif role in ['user', 'assistant']:
                structured_msg = {
                    'type': 'message',
                    'role': role,
                    'content': self._format_content(content, role)
                }
                # Handle tool calls in assistant messages
                if role == 'assistant' and 'tool_calls' in msg:
                    # Add tool calls as separate content or append to content
                    for tool_call in msg['tool_calls']:
                        fn_name = tool_call['function']['name']
                        fn_args = tool_call['function']['arguments']
                        # Append tool call info to content
                        if isinstance(structured_msg['content'], str):
                            structured_msg['content'] += f"\n\nTool call: {fn_name}({fn_args})"
            elif role == 'tool':
                # Tool results go back as user messages in Responses API
                tool_name = msg.get('name', 'unknown')
                structured_msg = {
                    'type': 'message',
                    'role': 'user',
                    'content': self._format_content(f"Tool result ({tool_name}): {content}", 'user')
                }
            else:
                # Fallback for unknown roles
                structured_msg = {
                    'type': 'message',
                    'role': 'user',
                    'content': self._format_content(content, 'user')
                }
            
            structured_messages.append(structured_msg)
        
        return structured_messages
    
    def _format_content(self, content: str | list, role: str) -> str | list:
        """Format content for Responses API.
        
        Converts Chat Completions content format to Responses API format.
        - User/Developer messages use 'input_text'
        - Assistant messages use 'output_text'
        Also removes 'cache_control' which is not supported by Responses API.
        
        Args:
            content: Content in string or list format
            role: Message role (user, assistant, developer) to determine content type
            
        Returns:
            Formatted content suitable for Responses API
        """
        if isinstance(content, list):
            # Convert content type from Chat Completions to Responses API format
            formatted_content = []
            for item in content:
                if isinstance(item, dict):
                    item_copy = item.copy()
                    
                    # Remove cache_control - Responses API doesn't support this
                    # Caching is automatic based on prompt length (>1024 tokens)
                    item_copy.pop('cache_control', None)
                    
                    # Map 'text' based on role
                    if item_copy.get('type') == 'text':
                        # Assistant messages use 'output_text', others use 'input_text'
                        item_copy['type'] = 'output_text' if role == 'assistant' else 'input_text'
                    # Map 'image_url' to 'input_image' for Responses API
                    elif item_copy.get('type') == 'image_url':
                        item_copy['type'] = 'input_image'
                        # Responses API expects 'source' instead of 'image_url'
                        if 'image_url' in item_copy:
                            image_data = item_copy.pop('image_url')
                            if isinstance(image_data, dict) and 'url' in image_data:
                                item_copy['source'] = {'url': image_data['url']}
                    formatted_content.append(item_copy)
                else:
                    formatted_content.append(item)
            return formatted_content
        return content  # Simple string format works for most cases
    
    def _generate_cache_key(self, messages: list[dict]) -> str | None:
        """Generate a cache key based on static message prefix.
        
        For optimal caching, use a key that represents the static portion
        of your prompts (e.g., system instructions that don't change).
        
        Args:
            messages: List of message dictionaries
            
        Returns:
            str | None: Cache key hash or None if no suitable content found
        """
        # Extract first system/developer message as cache key basis
        for msg in messages:
            if msg.get('role') in ['system', 'developer']:
                content = msg.get('content', '')
                if isinstance(content, str) and len(content) > 100:
                    # Use hash of system prompt as cache key
                    return hashlib.md5(content[:1000].encode()).hexdigest()
        return None
    
    def _convert_tools_to_responses_format(self, tools: list[dict]) -> list[dict]:
        """Convert Chat Completions tools to Responses API format for gpt-5-codex.
        
        Args:
            tools: List of tool dictionaries in Chat Completions format
            
        Returns:
            list[dict]: Tools in Responses API format
        """
        responses_tools = []
        for tool in tools:
            if tool.get('type') == 'function':
                function = tool.get('function', {})
                # Responses API expects the function properties at the top level
                responses_tool = {
                    'type': 'function',
                    'name': function.get('name', ''),
                    'description': function.get('description', ''),
                }
                # Add parameters if they exist
                if 'parameters' in function:
                    responses_tool['parameters'] = function['parameters']
                
                responses_tools.append(responses_tool)
        return responses_tools

    def _convert_responses_to_completion_format(self, resp: Any, model_name: str) -> ModelResponse:
        """Convert Responses API response to Chat Completions format.
        
        Args:
            resp: Response from Responses API
            model_name: Name of the model being used
            
        Returns:
            ModelResponse: Response in Chat Completions format
        """
        from openhands.io import json
        
        # Extract content from output - handle both dict and Pydantic objects
        output = getattr(resp, 'output', None) or resp.get('output', [])
        
        content_parts = []
        tool_calls = []
        
        for item in output:
            # Handle both dict and Pydantic object access
            item_type = getattr(item, 'type', None) or (item.get('type') if hasattr(item, 'get') else None)
            
            # Handle reasoning blocks (gpt-5-codex specific)
            if item_type == 'reasoning':
                # Get summary from reasoning
                summary = getattr(item, 'summary', None) or (item.get('summary', []) if hasattr(item, 'get') else [])
                for summary_item in summary:
                    if isinstance(summary_item, str):
                        content_parts.append(f"[Reasoning] {summary_item}")
                    elif hasattr(summary_item, 'get'):
                        text = summary_item.get('text', '')
                        if text:
                            content_parts.append(f"[Reasoning] {text}")
            
            # Handle message blocks
            elif item_type == 'message':
                # Get content from message item
                content = getattr(item, 'content', None) or (item.get('content', []) if hasattr(item, 'get') else [])
                
                for content_item in content:
                    # Check for BOTH 'text' and 'output_text' types (gpt-5-codex uses output_text)
                    content_type = getattr(content_item, 'type', None) or (content_item.get('type') if hasattr(content_item, 'get') else None)
                    
                    if content_type in ('text', 'output_text'):
                        text = getattr(content_item, 'text', None) or (content_item.get('text', '') if hasattr(content_item, 'get') else '')
                        if text:
                            content_parts.append(text)
            
            # Handle function calls (standard structured tool calls)
            elif item_type == 'function_call':
                # Standard function call with JSON arguments
                tool_id = getattr(item, 'call_id', None) or (item.get('call_id', f"call_{int(time.time())}") if hasattr(item, 'get') else f"call_{int(time.time())}")
                tool_name = getattr(item, 'name', None) or (item.get('name', '') if hasattr(item, 'get') else '')
                tool_args = getattr(item, 'arguments', None) or (item.get('arguments', {}) if hasattr(item, 'get') else {})
                
                tool_calls.append(ChatCompletionMessageToolCall(
                    id=tool_id,
                    type='function',
                    function={
                        'name': tool_name,
                        'arguments': json.dumps(tool_args) if isinstance(tool_args, dict) else tool_args,
                    }
                ))
            
            # Handle custom tool calls (free-form text, not used for standard OpenHands tools)
            elif item_type == 'custom_tool_call':
                # Custom tool call with raw text input
                tool_id = getattr(item, 'call_id', None) or (item.get('call_id', f"call_{int(time.time())}") if hasattr(item, 'get') else f"call_{int(time.time())}")
                tool_name = getattr(item, 'name', None) or (item.get('name', '') if hasattr(item, 'get') else '')
                tool_input = getattr(item, 'input', None) or (item.get('input', '') if hasattr(item, 'get') else '')
                
                # For custom tools, try to parse the input as JSON if possible
                try:
                    tool_args = json.loads(tool_input) if isinstance(tool_input, str) else tool_input
                except:
                    # If not JSON, wrap in a generic structure
                    tool_args = {'input': tool_input}
                
                tool_calls.append(ChatCompletionMessageToolCall(
                    id=tool_id,
                    type='function',
                    function={
                        'name': tool_name,
                        'arguments': json.dumps(tool_args) if isinstance(tool_args, dict) else tool_args,
                    }
                ))
        
        # Combine all content - use empty string as default, not None
        final_content = '\n'.join(content_parts) if content_parts else ''
        
        # Create message with proper content (empty string is valid, None can cause issues)
        message = LiteLLMMessage(
            role='assistant',
            content=final_content,  # Always pass string, even if empty
        )
        if tool_calls:
            message['tool_calls'] = tool_calls
        
        # Get response metadata - handle both dict and Pydantic
        resp_id = getattr(resp, 'id', None) or (resp.get('id', 'unknown') if hasattr(resp, 'get') else 'unknown')
        resp_model = getattr(resp, 'model', None) or (resp.get('model', model_name) if hasattr(resp, 'get') else model_name)
        resp_created = getattr(resp, 'created_at', None) or (resp.get('created_at', int(time.time())) if hasattr(resp, 'get') else int(time.time()))
        
        # Create a proper ModelResponse using litellm's structure
        completion_resp = ModelResponse(
            id=resp_id,
            choices=[{
                'index': 0,
                'message': message,
                'finish_reason': 'stop',
            }],
            created=resp_created,
            model=resp_model,
            object='chat.completion',
        )
        
        # Copy usage information if available - extract cached tokens properly
        usage = getattr(resp, 'usage', None) or (resp.get('usage') if hasattr(resp, 'get') else None)
        if usage:
            # Convert usage to proper format - Responses API uses input_tokens/output_tokens
            if isinstance(usage, dict):
                input_tokens = usage.get('input_tokens', 0)
                output_tokens = usage.get('output_tokens', 0)
                
                # Extract cached tokens from input_tokens_details
                input_tokens_details = usage.get('input_tokens_details', {})
                cached_tokens = input_tokens_details.get('cached_tokens', 0)
                
                completion_resp.usage = Usage(
                    prompt_tokens=input_tokens,
                    completion_tokens=output_tokens,
                    total_tokens=input_tokens + output_tokens,
                    prompt_tokens_details=PromptTokensDetails(
                        cached_tokens=cached_tokens
                    )
                )
                
                # Log cache hit if tokens were cached
                if cached_tokens > 0:
                    logger.info(f"Cache hit! Cached tokens: {cached_tokens}, Non-cached: {input_tokens - cached_tokens}")
            else:
                # Handle Pydantic usage object
                input_tokens = getattr(usage, 'input_tokens', 0)
                output_tokens = getattr(usage, 'output_tokens', 0)
                
                # Extract from input_tokens_details
                input_details = getattr(usage, 'input_tokens_details', None)
                cached_tokens = getattr(input_details, 'cached_tokens', 0) if input_details else 0
                
                completion_resp.usage = Usage(
                    prompt_tokens=input_tokens,
                    completion_tokens=output_tokens,
                    total_tokens=input_tokens + output_tokens,
                    prompt_tokens_details=PromptTokensDetails(
                        cached_tokens=cached_tokens
                    )
                )
                
                # Log cache hit if tokens were cached
                if cached_tokens > 0:
                    logger.info(f"Cache hit! Cached tokens: {cached_tokens}, Non-cached: {input_tokens - cached_tokens}")
        
        return completion_resp
