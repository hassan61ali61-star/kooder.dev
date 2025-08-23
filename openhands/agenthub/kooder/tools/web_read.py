from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk

_WEB_DESCRIPTION = """Extract text content from webpages in markdown format.

PREFER WEB_READ FOR:
- API documentation
- Technical articles
- Google searches
- README files
- Static content pages
- Quick information retrieval
- Competitor analysis (text)

USE BROWSER INSTEAD FOR:
- Login-required content
- Interactive elements
- JavaScript-rendered pages
- Visual verification needs
- PDF/image viewing
- Multi-step navigation
- Form submissions

GOOGLE SEARCH:
Use URL format: https://www.google.com/search?q=YOUR+QUERY+HERE

LIMITATIONS:
- Only retains most recent page (no history)
- Cannot handle authentication
- No JavaScript execution
- Text-only extraction

BEST PRACTICES:
- Extract all needed info before following links
- Use for research before implementation
- Combine with browser for complete analysis
- Store important findings for delegation
"""

WebReadTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='web_read',
        description=_WEB_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'url': {
                    'type': 'string',
                    'description': 'The URL of the webpage to read. You can also use a Google search query here (e.g., `https://www.google.com/search?q=YOUR_QUERY`).',
                }
            },
            'required': ['url'],
        },
    ),
)
