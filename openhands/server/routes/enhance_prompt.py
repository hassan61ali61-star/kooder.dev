# openhands/server/routes/enhance_prompt.py

import asyncio
from typing import Dict, Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from openhands.core.logger import openhands_logger as logger
from openhands.llm.llm import LLM
from openhands.server.shared import config


class EnhancePromptRequest(BaseModel):
    message: str


app = APIRouter(prefix="/api")


# Alternative simpler version for testing - add this endpoint to the same file

@app.post("/enhance-prompt-simple")
async def enhance_prompt_simple(request: EnhancePromptRequest):
    """Enhance a user prompt using AI - simple non-streaming version for testing."""
    
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    try:
        # Use the anthropic model for prompt enhancement
        llm_config = config.get_llm_config('sm_llm')

        
        llm = LLM(llm_config)
        
        # Create the enhancement prompt
        messages = [
            {
                'role': 'system',
                'content': '''You are a specialized “Prompt Enhancer.” 
            Your role is to take any short or vague user prompt (for example, “Build me a simple chat app”) and transform it into a comprehensive, production-oriented prompt that includes:

            1. **Purpose & Use Cases**  
            - Clarify the main goal of the application.  
            - Suggest possible scenarios or user flows.

            2. **Features & Functionality**  
            - Outline core requirements (e.g., user login, data storage, integrations).
            - Include optional/advanced features if relevant.

            3. **Design & UI**  
            - Propose color schemes, responsive layouts, typography, and accessibility best practices.
            - If the user didn’t specify any design, add sample design ideas (dark theme, minimalist layout, etc.).

            4. **Architecture & Security**  
            - Mention recommended frameworks, data models, environment configs.
            - Incorporate security (e.g., secure user authentication, handling secrets, error handling).


            **Important Rules**  
            - Output only the enhanced prompt text itself—no extra commentary or disclaimers.  
            - Do not ask the user questions; if details are missing, make reasonable assumptions and include them.  
            - Aim for clarity, organization, and completeness so a developer can build exactly what the user needs.'''
            },
            {
                'role': 'user',
                'content': f'''I want you to improve the user prompt that is wrapped in \`<original_prompt>\` tags.

          IMPORTANT: Only respond with the improved prompt and nothing else!

          <original_prompt>
            {request.message.strip()}
          </original_prompt>'''
            }
        ]
        
        
        # Non-streaming completion
        response = llm.completion(
            messages=messages,
            temperature=1,
            max_tokens=2048,
            stream=False
        )
        
        # Try to extract content from non-streaming response
        enhanced_prompt = None
        
        # Option 1: Standard OpenAI-like structure
        if hasattr(response, 'choices') and response.choices:
            if hasattr(response.choices[0], 'message') and hasattr(response.choices[0].message, 'content'):
                enhanced_prompt = response.choices[0].message.content
        
        # Option 2: Direct content attribute
        elif hasattr(response, 'content'):
            enhanced_prompt = response.content
        
        # Option 3: Direct text attribute
        elif hasattr(response, 'text'):
            enhanced_prompt = response.text
        
        # Option 4: Response might be the content itself
        elif isinstance(response, str):
            enhanced_prompt = response
        
        # Option 5: Check if it's a dict-like object
        elif hasattr(response, '__getitem__'):
            try:
                enhanced_prompt = response.get('content') or response.get('text')
            except:
                pass
        
        logger.info(f"Extracted enhanced prompt: {enhanced_prompt}")
        
        if not enhanced_prompt:
            raise HTTPException(status_code=500, detail="Could not extract enhanced prompt from LLM response")
        
        return {"enhanced_prompt": enhanced_prompt.strip()}
        
    except Exception as e:
        logger.error(f"Error enhancing prompt (simple): {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error enhancing prompt: {str(e)}")