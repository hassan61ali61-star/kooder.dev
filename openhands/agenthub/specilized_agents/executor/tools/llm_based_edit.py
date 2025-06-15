from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk


_FILE_EDIT_DESCRIPTION = """Edit a file in plain-text format.
* The assistant MUST provide focused draft changes for most edits, NOT complete file content.
* Use complete file content ONLY for complete rewrites or new file creation.
* For any modification to existing files (adding/changing/removing parts), use targeted draft changes with structural markers.
* IMPORTANT: For large files (e.g., > 300 lines), specify the range of lines to edit using `start` and `end` (1-indexed, inclusive). The range should be smaller than 300 lines.
* To append to a file, set both `start` and `end` to `-1`.
* If the file doesn't exist, a new file will be created with the provided content.

**WHEN TO USE COMPLETE FILE CONTENT:**
- Creating entirely new files from scratch
- Complete architectural rewrites (changing fundamental structure)
- Converting between completely different patterns/frameworks
- Replacing entire file with different implementation

**WHEN TO USE FOCUSED DRAFT (most cases):**
- Adding new functions/methods/classes
- Modifying existing functions (even multiple ones)  
- Adding/removing imports
- Configuration updates
- Bug fixes and enhancements
- Refactoring within existing structure
- ANY modification that keeps existing file structure

**FOCUSED DRAFT APPROACH:**
Use structural markers for precise changes:
- `# ANCHOR: [description]` - Locate where changes belong
- `# KEEP: [description]` - Preserve existing code  
- `# MODIFY: [description]` - Change specific lines
- `# ADD: [description]` - Insert new code
- `# REMOVE: [description]` - Delete code

**Example 1: Small edit - changing one line in a method**
Given an existing file with a method that needs one line changed:

CORRECT approach:
path="/path/to/file.py" start=45 end=55
content=```
# ANCHOR: UserAuth.validate_token() method around line 48
def validate_token(self, token):
    # KEEP: Existing validation unchanged
    if not token:
        return False
    
    # MODIFY: Update verification method
    return self.verify_jwt_token(token)  # Was: verify_basic_token(token)
```

WRONG approach (don't do this for modifications):
path="/path/to/file.py" start=1 end=-1
content=```
import os
import jwt
from datetime import datetime

class UserAuth:
    def __init__(self):
        self.secret = "key"
    
    def validate_token(self, token):
        if not token:
            return False
        return self.verify_jwt_token(token)
    
    # ... rest of entire file
```

**Example 2: Adding multiple new methods - still use focused draft**
CORRECT focused approach:
path="/path/to/file.py" start=50 end=55
content=```
# ANCHOR: After existing methods in UserService class
class UserService:
    # KEEP: All existing methods unchanged
    
    # ADD: New methods
    def new_method_1(self):
        return "method1"
    
    def new_method_2(self):
        return "method2"
    
    def new_method_3(self):
        return "method3"
```

**Example 3: Complete rewrite - when full content is acceptable**
For complete architectural changes or new files:
path="/path/to/file.py" start=1 end=-1
content=```
# Complete new file structure when doing major refactoring
from new_framework import BaseClass

class RefactoredClass(BaseClass):
    # Completely new implementation
    def __init__(self):
        super().__init__()
    
    def new_approach(self):
        return "completely different"
```

**CRITICAL: Default to focused draft format. Use complete file content only for total rewrites or new file creation.**
"""

LLMBasedFileEditTool = ChatCompletionToolParam(
    type='function',
    function=ChatCompletionToolParamFunctionChunk(
        name='edit_file',
        description=_FILE_EDIT_DESCRIPTION,
        parameters={
            'type': 'object',
            'properties': {
                'path': {
                    'type': 'string',
                    'description': 'The absolute path to the file to be edited.',
                },
                'content': {
                    'type': 'string',
                    'description': 'A draft of the new content for the file being edited. Note that the assistant may skip unchanged lines.',
                },
                'start': {
                    'type': 'integer',
                    'description': 'The starting line number for the edit (1-indexed, inclusive). Default is 1.',
                },
                'end': {
                    'type': 'integer',
                    'description': 'The ending line number for the edit (1-indexed, inclusive). Default is -1 (end of file).',
                },
            },
            'required': ['path', 'content'],
        },
    ),
)
