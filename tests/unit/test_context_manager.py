#!/usr/bin/env python3
"""
Test script for the function-based context manager using pytest.

This script follows the testing patterns used in the OpenHands project.
"""

import os
import sys
from pathlib import Path
from io import StringIO
import logging

import pytest

# Mock the logger since we might not have the full openhands setup
class MockLogger:
    def info(self, msg):
        print(f"INFO: {msg}")
    
    def warning(self, msg):
        print(f"WARNING: {msg}")
    
    def error(self, msg):
        print(f"ERROR: {msg}")


@pytest.fixture
def mock_logger(monkeypatch):
    """Mock the openhands logger for testing."""
    import types
    mock_logger_module = types.ModuleType('openhands.core.logger')
    mock_logger_module.openhands_logger = MockLogger()
    monkeypatch.setitem(sys.modules, 'openhands.core.logger', mock_logger_module)
    return mock_logger_module.openhands_logger


@pytest.fixture
def guidelines_dir(tmp_path):
    """Create a temporary guidelines directory with sample context files."""
    guidelines_path = tmp_path / 'agenthub' / 'guidelines'
    guidelines_path.mkdir(parents=True)
    
    # Create sample context files
    sample_files = {
        'guidelines.md': """# General Guidelines

## Best Practices
- Always follow coding standards
- Write clear, maintainable code
- Test your implementations thoroughly
- Document your functions and classes

## Code Quality
- Use meaningful variable names
- Keep functions small and focused
- Handle errors gracefully
- Follow the DRY principle""",
        
        'run_apps.md': """# Application Running Guidelines

## Pre-flight Checks
- Verify all dependencies are installed
- Check environment variables are set
- Ensure database connections are working
- Confirm port availability

## Running Different Applications
- **React**: `npm start` or `yarn start`
- **Python Flask**: `python app.py` or `flask run`
- **Django**: `python manage.py runserver`
- **Node.js**: `node server.js`

## Monitoring
- Watch console output for errors
- Monitor memory and CPU usage
- Check network requests
- Verify API endpoints are responding""",
        
        'debugging.md': """# Debugging Guidelines

## Debugging Strategy
1. **Reproduce** the issue consistently
2. **Isolate** the problem area
3. **Investigate** with appropriate tools
4. **Fix** the root cause
5. **Verify** the solution works

## Common Tools
- **Python**: pdb, logging, print statements
- **JavaScript**: console.log, debugger, browser dev tools
- **System**: htop, ps, netstat, tail -f logs
- **Network**: curl, wget, ping

## Best Practices
- Start with the error message
- Check recent changes first  
- Use binary search to isolate issues
- Keep detailed notes of what you try""",
        
        'testing.md': """# Testing Guidelines

## Testing Pyramid
- **Unit Tests**: Test individual functions/methods
- **Integration Tests**: Test component interactions
- **End-to-End Tests**: Test complete user workflows

## Writing Good Tests
- Test one thing at a time
- Use descriptive test names
- Include positive and negative test cases
- Mock external dependencies
- Keep tests fast and reliable""",
    }
    
    for filename, content in sample_files.items():
        (guidelines_path / filename).write_text(content)
    
    return guidelines_path


@pytest.fixture
def context_manager_module(mock_logger, guidelines_dir, monkeypatch):
    """Import and setup the context manager module with mocked dependencies."""
    # Mock the path resolution to use our test guidelines directory
    original_file_path = guidelines_dir.parent.parent / 'memory' / 'context_manager.py'
    
    # Add the test directory to Python path
    monkeypatch.syspath_prepend(str(guidelines_dir.parent.parent))
    
    # Mock the path resolution in the context manager
    def mock_get_guidelines_path():
        return guidelines_dir
    
    # Import the context manager module
    try:
        from memory.context_manager import (
            load_context_file,
            load_context_for_triggers,
            validate_context_files,
            list_available_contexts,
            format_contexts,
            load_task_guidelines
        )
        
        # Monkey patch the path function if it exists
        if hasattr(sys.modules['memory.context_manager'], 'get_guidelines_path'):
            monkeypatch.setattr('memory.context_manager.get_guidelines_path', mock_get_guidelines_path)
        
        return {
            'load_context_file': load_context_file,
            'load_context_for_triggers': load_context_for_triggers,
            'validate_context_files': validate_context_files,
            'list_available_contexts': list_available_contexts,
            'format_contexts': format_contexts,
            'load_task_guidelines': load_task_guidelines
        }
    except ImportError as e:
        pytest.skip(f"Could not import context_manager module: {e}")


def test_load_single_context_file_success(context_manager_module, guidelines_dir):
    """Test loading a single existing context file."""
    load_context_file = context_manager_module['load_context_file']
    
    content = load_context_file("guidelines.md", guidelines_dir)
    
    assert content is not None
    assert "General Guidelines" in content
    assert "Best Practices" in content
    assert len(content) > 100


def test_load_single_context_file_not_found(context_manager_module, guidelines_dir):
    """Test loading a non-existent context file."""
    load_context_file = context_manager_module['load_context_file']
    
    content = load_context_file("nonexistent.md", guidelines_dir)
    
    assert content is None


def test_load_multiple_context_flags_success(context_manager_module, guidelines_dir, monkeypatch):
    """Test loading multiple context files using flags."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    # Mock the get_guidelines_path function
    monkeypatch.setattr('memory.context_manager.get_guidelines_path', lambda: guidelines_dir)
    
    test_flags = ['guidelines', 'run_apps', 'debugging']
    context = load_context_for_triggers(test_flags, guidelines_dir)
    
    assert context
    assert "Additional Context:" in context
    assert "Guidelines Context" in context
    assert "Run_Apps Context" in context
    assert "Debugging Context" in context
    assert len(context) > 500


def test_load_multiple_context_flags_empty_list(context_manager_module):
    """Test loading context with empty flags list."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    context = load_context_for_triggers([])
    
    assert context == ""


def test_load_multiple_context_flags_mixed_existing(context_manager_module, guidelines_dir, monkeypatch):
    """Test loading context with mix of existing and non-existing files."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    # Mock the get_guidelines_path function
    monkeypatch.setattr('memory.context_manager.get_guidelines_path', lambda: guidelines_dir)
    
    mixed_flags = ['guidelines', 'nonexistent', 'debugging']
    context = load_context_for_triggers(mixed_flags, guidelines_dir)
    
    assert context
    assert "Guidelines Context" in context
    assert "Debugging Context" in context
    assert "Nonexistent Context" not in context  # Should be skipped


def test_validate_context_files_all_exist(context_manager_module, guidelines_dir):
    """Test validation with all existing files."""
    validate_context_files = context_manager_module['validate_context_files']
    
    existing_flags = ['guidelines', 'run_apps', 'debugging']
    results = validate_context_files(existing_flags, guidelines_dir)
    
    assert len(results) == 3
    for flag in existing_flags:
        assert results[flag] is True


def test_validate_context_files_mixed_existence(context_manager_module, guidelines_dir):
    """Test validation with mix of existing and non-existing files."""
    validate_context_files = context_manager_module['validate_context_files']
    
    mixed_flags = ['guidelines', 'nonexistent', 'debugging', 'also_missing']
    results = validate_context_files(mixed_flags, guidelines_dir)
    
    assert len(results) == 4
    assert results['guidelines'] is True
    assert results['nonexistent'] is False
    assert results['debugging'] is True
    assert results['also_missing'] is False


def test_list_available_contexts_success(context_manager_module, guidelines_dir):
    """Test listing available context files."""
    list_available_contexts = context_manager_module['list_available_contexts']
    
    available = list_available_contexts(guidelines_dir)
    
    assert len(available) == 4
    assert 'guidelines' in available
    assert 'run_apps' in available
    assert 'debugging' in available
    assert 'testing' in available
    assert available == sorted(available)  # Should be sorted


def test_list_available_contexts_empty_directory(context_manager_module, tmp_path):
    """Test listing contexts from empty directory."""
    list_available_contexts = context_manager_module['list_available_contexts']
    
    empty_dir = tmp_path / 'empty'
    empty_dir.mkdir()
    
    available = list_available_contexts(empty_dir)
    
    assert available == []


def test_list_available_contexts_nonexistent_directory(context_manager_module, tmp_path):
    """Test listing contexts from non-existent directory."""
    list_available_contexts = context_manager_module['list_available_contexts']
    
    nonexistent_dir = tmp_path / 'nonexistent'
    
    available = list_available_contexts(nonexistent_dir)
    
    assert available == []


def test_format_contexts_success(context_manager_module):
    """Test the context formatting function."""
    format_contexts = context_manager_module['format_contexts']
    
    sample_contexts = [
        {
            'flag': 'guidelines',
            'filename': 'guidelines.md',
            'content': '# Sample Guidelines\n\nThis is a sample guideline content.'
        },
        {
            'flag': 'debugging',
            'filename': 'debugging.md', 
            'content': '# Debugging Tips\n\n1. Check logs first\n2. Reproduce the issue'
        }
    ]
    
    formatted = format_contexts(sample_contexts)
    
    assert formatted
    assert "Additional Context:" in formatted
    assert "1. **Guidelines Context** (from guidelines.md):" in formatted
    assert "2. **Debugging Context** (from debugging.md):" in formatted
    assert "Sample Guidelines" in formatted
    assert "Debugging Tips" in formatted


def test_format_contexts_empty_list(context_manager_module):
    """Test formatting with empty context list."""
    format_contexts = context_manager_module['format_contexts']
    
    formatted = format_contexts([])
    
    assert formatted == ""


def test_load_task_guidelines_success(context_manager_module, guidelines_dir):
    """Test backward compatibility function with existing task type."""
    load_task_guidelines = context_manager_module['load_task_guidelines']
    
    guidelines = load_task_guidelines('debugging')
    
    assert guidelines
    assert guidelines.startswith('\n\n')  # Should have formatting prefix
    assert "Debugging Guidelines" in guidelines


def test_load_task_guidelines_nonexistent(context_manager_module):
    """Test backward compatibility function with non-existing task type."""
    load_task_guidelines = context_manager_module['load_task_guidelines']
    
    guidelines = load_task_guidelines('nonexistent')
    
    assert guidelines == ""


def test_load_task_guidelines_none_input(context_manager_module):
    """Test backward compatibility function with None input."""
    load_task_guidelines = context_manager_module['load_task_guidelines']
    
    guidelines = load_task_guidelines(None)
    
    assert guidelines == ""


def test_load_task_guidelines_empty_string(context_manager_module):
    """Test backward compatibility function with empty string input."""
    load_task_guidelines = context_manager_module['load_task_guidelines']
    
    guidelines = load_task_guidelines("")
    
    assert guidelines == ""


def test_case_sensitivity(context_manager_module, guidelines_dir, monkeypatch):
    """Test that context loading is case insensitive."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    # Mock the get_guidelines_path function
    monkeypatch.setattr('memory.context_manager.get_guidelines_path', lambda: guidelines_dir)
    
    result_lower = load_context_for_triggers(['guidelines'], guidelines_dir)
    result_upper = load_context_for_triggers(['GUIDELINES'], guidelines_dir)
    result_mixed = load_context_for_triggers(['GuIdElInEs'], guidelines_dir)
    
    assert result_lower == result_upper == result_mixed
    assert result_lower  # Should not be empty


def test_file_read_error_handling(context_manager_module, tmp_path, monkeypatch):
    """Test error handling when file cannot be read."""
    load_context_file = context_manager_module['load_context_file']
    
    # Create a file and then make it unreadable
    test_file = tmp_path / 'unreadable.md'
    test_file.write_text("content")
    
    # Mock open to raise an exception
    def mock_open(*args, **kwargs):
        raise PermissionError("Permission denied")
    
    monkeypatch.setattr('builtins.open', mock_open)
    
    content = load_context_file('unreadable.md', tmp_path)
    
    assert content is None


def test_integration_simulation(context_manager_module, guidelines_dir, monkeypatch):
    """Test integration scenario simulating real function_calling.py usage."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    # Mock the get_guidelines_path function
    monkeypatch.setattr('memory.context_manager.get_guidelines_path', lambda: guidelines_dir)
    
    # Simulate function_calling.py scenario
    mock_arguments = {
        'role': 'Executor',
        'task': 'Debug the React application startup issue',
        'context_flags': ['run_apps', 'debugging']
    }
    
    # Extract context flags and load context (like in function_calling.py)
    context_flags = mock_arguments.get('context_flags', [])
    context_content = load_context_for_triggers(context_flags, guidelines_dir)
    
    assert context_content
    
    # Simulate appending context to task
    original_task = mock_arguments.get('task', '')
    enhanced_task = f"{original_task}\n\n{context_content}"
    
    assert len(enhanced_task) > len(original_task)
    assert "Additional Context:" in enhanced_task
    assert "Run_Apps Context" in enhanced_task
    assert "Debugging Context" in enhanced_task
    assert original_task in enhanced_task


@pytest.mark.parametrize("context_flags,expected_count", [
    (['guidelines'], 1),
    (['guidelines', 'run_apps'], 2),
    (['guidelines', 'run_apps', 'debugging'], 3),
    (['nonexistent'], 0),
    ([], 0),
])
def test_context_loading_parametrized(context_manager_module, guidelines_dir, monkeypatch, context_flags, expected_count):
    """Parametrized test for different context flag combinations."""
    load_context_for_triggers = context_manager_module['load_context_for_triggers']
    
    # Mock the get_guidelines_path function
    monkeypatch.setattr('memory.context_manager.get_guidelines_path', lambda: guidelines_dir)
    
    context = load_context_for_triggers(context_flags, guidelines_dir)
    
    if expected_count == 0:
        assert context == "" or "Additional Context:" not in context
    else:
        assert "Additional Context:" in context
        # Count the number of context sections
        context_count = context.count("Context** (from")
        assert context_count == expected_count


def test_path_handling_edge_cases(context_manager_module, tmp_path):
    """Test edge cases in path handling."""
    load_context_file = context_manager_module['load_context_file']
    list_available_contexts = context_manager_module['list_available_contexts']
    
    # Test with Path object
    test_file = tmp_path / 'test.md'
    test_file.write_text("Test content")
    
    content = load_context_file('test.md', tmp_path)
    assert content == "Test content"
    
    # Test listing with Path object
    available = list_available_contexts(tmp_path)
    assert 'test' in available


def test_empty_file_handling(context_manager_module, tmp_path):
    """Test handling of empty context files."""
    load_context_file = context_manager_module['load_context_file']
    
    # Create empty file
    empty_file = tmp_path / 'empty.md'
    empty_file.write_text("")
    
    content = load_context_file('empty.md', tmp_path)
    
    assert content == ""  # Should return empty string, not None


def test_whitespace_handling(context_manager_module, tmp_path):
    """Test handling of files with only whitespace."""
    load_context_file = context_manager_module['load_context_file']
    
    # Create file with only whitespace
    whitespace_file = tmp_path / 'whitespace.md'
    whitespace_file.write_text("   \n  \t  \n  ")
    
    content = load_context_file('whitespace.md', tmp_path)
    
    assert content == ""  # Should be stripped to empty string


if __name__ == "__main__":
    # Run tests if executed directly
    pytest.main([__file__, "-v"])