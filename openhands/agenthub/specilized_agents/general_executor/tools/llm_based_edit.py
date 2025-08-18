from litellm import ChatCompletionToolParam, ChatCompletionToolParamFunctionChunk


_FILE_EDIT_DESCRIPTION = """Edit a file in plain-text format.
* The assistant MUST provide focused draft changes for most edits, NOT complete file content.
* Use complete file content ONLY for complete rewrites or new file creation.
* For modifications to existing files, use targeted draft changes with structural markers.
* For large files (> 300 lines), specify the range of lines to edit using `start` and `end` (1-indexed, inclusive).
* To append to a file, set both `start` and `end` to `-1`.
* If the file doesn't exist, a new file will be created with the provided content.

**WHEN TO USE COMPLETE FILE CONTENT:**
- Creating entirely new files from scratch
- Complete architectural rewrites (changing fundamental structure)
- Converting between completely different patterns/frameworks

**WHEN TO USE FOCUSED DRAFT (most cases):**
- Adding/modifying/removing functions, methods, classes, imports
- Configuration updates, bug fixes, enhancements, refactoring
- ANY modification that keeps existing file structure

**FOCUSED DRAFT APPROACH:**
Use structural markers for precise changes:
- `# ANCHOR: [description]` - Locate where changes belong
- `# KEEP: [description]` - Preserve existing code  
- `# MODIFY: [description]` - Change specific lines
- `# ADD: [description]` - Insert new code
- `# REMOVE: [description]` - Delete code

**Example 1: Small edit - changing one line in a method**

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
# Full file content for a simple one-line change
import os
# ... entire file just to change one line
```

**Example 2: Adding multiple new methods**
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
```

**Example 3: Complete rewrite - when full content is needed**
path="/path/to/file.py" start=1 end=-1
content=```
# Complete new file structure for major refactoring
from new_framework import BaseClass

class RefactoredClass(BaseClass):
    def __init__(self):
        super().__init__()
    
    def new_approach(self):
        return "completely different"
```

**Default to focused draft format. Use complete file content only for total rewrites or new file creation.**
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