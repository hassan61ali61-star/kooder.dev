"""Tools for the ReadOnlyAgent.

This module defines the read-only tools for the ReadOnlyAgent.
"""

from .glob import GlobTool
from .grep import GrepTool
from .view import ViewTool
from .finish import FinishTool
__all__ = [
    'ViewTool',
    'GrepTool',
    'GlobTool',
    'FinishTool',
]

# Define the list of read-only tools
READ_ONLY_TOOLS = [
    ViewTool,
    GrepTool,
    GlobTool,
    FinishTool,
]