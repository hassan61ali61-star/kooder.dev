"""Tools for the ReadOnlyAgent.

This module defines the read-only tools for the ReadOnlyAgent.
"""

from .glob import GlobTool
from .grep import GrepTool
from .view import ViewTool
from .finish import FinishTool
from .tracking_editor import TrackingEditorTool
from .condensation_request import CondensationRequestTool
__all__ = [
    'ViewTool',
    'GrepTool',
    'GlobTool',
    'FinishTool',
    'TrackingEditorTool',
    'CondensationRequestTool',
]

# Define the list of read-only tools
READ_ONLY_TOOLS = [
    ViewTool,
    GrepTool,
    GlobTool,
    FinishTool,
    TrackingEditorTool,
    CondensationRequestTool,
]