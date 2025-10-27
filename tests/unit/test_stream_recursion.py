"""
Unit tests for EventStream._replace_secrets() recursion handling.

Tests cover:
- Deeply nested structures (MCP schemas)
- Circular references
- Secret replacement at various depths
- Performance with large data structures
"""

import pytest
from unittest.mock import MagicMock
from openhands.events.stream import EventStream


class TestReplaceSecretsRecursion:
    """Test suite for _replace_secrets with edge cases."""

    @pytest.fixture
    def event_stream(self):
        """Create EventStream with mock dependencies."""
        stream = EventStream(sid="test-sid", file_store=MagicMock(), user_id="test-user")
        stream.secrets = {
            "api_key": "sk-secret-key-12345",
            "token": "tok_sensitive_67890",
            "password": "mypassword123"
        }
        return stream

    def test_simple_secret_replacement(self, event_stream):
        """Test basic secret replacement in simple dict."""
        data = {
            "key": "sk-secret-key-12345",
            "nested": {"token": "tok_sensitive_67890"}
        }
        result = event_stream._replace_secrets(data)
        
        assert result["key"] == "<secret_hidden>"
        assert result["nested"]["token"] == "<secret_hidden>"

    def test_deeply_nested_structure(self, event_stream):
        """Test secret replacement in deeply nested structure (50 levels)."""
        # Create 50-level nested dict (similar to MCP schemas)
        data = {}
        current = data
        for i in range(50):
            current[f"level_{i}"] = {}
            if i < 49:
                current = current[f"level_{i}"]
        
        # Put secret at deepest level
        current[f"level_{49}"]["secret"] = "sk-secret-key-12345"
        
        result = event_stream._replace_secrets(data)
        
        # Navigate to deepest level
        current_result = result
        for i in range(50):
            current_result = current_result[f"level_{i}"]
        
        # Secret should be replaced even at depth 50
        assert current_result["secret"] == "<secret_hidden>"

    def test_very_deeply_nested_structure_100_levels(self, event_stream):
        """Test at MAX_DEPTH boundary (100 levels)."""
        # Create 100-level nested dict
        data = {}
        current = data
        for i in range(100):
            current[f"level_{i}"] = {}
            if i < 99:
                current = current[f"level_{i}"]
        
        current[f"level_{99}"]["secret"] = "sk-secret-key-12345"
        
        result = event_stream._replace_secrets(data)
        
        # Navigate to level 100
        current_result = result
        for i in range(100):
            current_result = current_result[f"level_{i}"]
        
        # Should still work at depth 100
        assert current_result["secret"] == "<secret_hidden>"

    def test_circular_reference_detection(self, event_stream):
        """Test cycle detection prevents infinite recursion."""
        data = {"a": None}
        data["a"] = {"b": data}  # Create circular reference
        
        # Should not raise RecursionError
        result = event_stream._replace_secrets(data)
        
        # Should handle gracefully
        assert "a" in result
        assert "b" in result["a"]

    def test_complex_circular_reference(self, event_stream):
        """Test complex circular reference with multiple cycles."""
        data = {
            "root": {
                "child1": None,
                "child2": None,
                "secret": "sk-secret-key-12345"
            }
        }
        data["root"]["child1"] = data["root"]  # Self-reference
        data["root"]["child2"] = data  # Parent reference
        
        result = event_stream._replace_secrets(data)
        
        # Secret should still be replaced despite cycles
        assert result["root"]["secret"] == "<secret_hidden>"

    def test_list_with_nested_secrets(self, event_stream):
        """Test secret replacement in nested lists."""
        data = {
            "items": [
                {"key": "sk-secret-key-12345"},
                [
                    {"token": "tok_sensitive_67890"},
                    {"password": "mypassword123"}
                ]
            ]
        }
        
        result = event_stream._replace_secrets(data)
        
        assert result["items"][0]["key"] == "<secret_hidden>"
        assert result["items"][1][0]["token"] == "<secret_hidden>"
        assert result["items"][1][1]["password"] == "<secret_hidden>"

    def test_mcp_schema_like_structure(self, event_stream):
        """Test with structure similar to real MCP tool schema."""
        # Simulate MCP tool schema structure
        data = {
            "tools": [
                {
                    "name": "notion-create-pages",
                    "description": "Create pages",
                    "inputSchema": {
                        "type": "object",
                        "properties": {
                            "pages": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "content": {
                                            "type": "string",
                                            "description": f"Content with secret: sk-secret-key-12345"
                                        },
                                        "properties": {
                                            "type": "object",
                                            "additionalProperties": {
                                                "oneOf": [
                                                    {"type": "string"},
                                                    {"type": "number"},
                                                    {"type": "null"}
                                                ]
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    "auth": {
                        "token": "tok_sensitive_67890"
                    }
                }
            ]
        }
        
        result = event_stream._replace_secrets(data)
        
        # Check nested secret in description
        assert "<secret_hidden>" in result["tools"][0]["inputSchema"]["properties"]["pages"]["items"]["properties"]["content"]["description"]
        # Check auth token
        assert result["tools"][0]["auth"]["token"] == "<secret_hidden>"

    def test_empty_data_structures(self, event_stream):
        """Test with empty dicts and lists."""
        data = {
            "empty_dict": {},
            "empty_list": [],
            "nested_empty": {
                "dict": {},
                "list": []
            }
        }
        
        result = event_stream._replace_secrets(data)
        
        assert result == data  # Should handle empty structures

    def test_non_string_values(self, event_stream):
        """Test with various non-string types."""
        data = {
            "int": 12345,
            "float": 3.14,
            "bool": True,
            "none": None,
            "secret": "sk-secret-key-12345"
        }
        
        result = event_stream._replace_secrets(data)
        
        assert result["int"] == 12345
        assert result["float"] == 3.14
        assert result["bool"] is True
        assert result["none"] is None
        assert result["secret"] == "<secret_hidden>"

    def test_partial_secret_match(self, event_stream):
        """Test secret replacement when secret is part of larger string."""
        data = {
            "message": f"API key is sk-secret-key-12345 and should be hidden",
            "url": f"https://api.example.com?token=tok_sensitive_67890&other=value"
        }
        
        result = event_stream._replace_secrets(data)
        
        assert "sk-secret-key-12345" not in result["message"]
        assert "<secret_hidden>" in result["message"]
        assert "tok_sensitive_67890" not in result["url"]
        assert "<secret_hidden>" in result["url"]

    def test_multiple_secrets_in_one_string(self, event_stream):
        """Test multiple secrets in same string."""
        data = {
            "config": f"key=sk-secret-key-12345,token=tok_sensitive_67890,pass=mypassword123"
        }
        
        result = event_stream._replace_secrets(data)
        
        assert "sk-secret-key-12345" not in result["config"]
        assert "tok_sensitive_67890" not in result["config"]
        assert "mypassword123" not in result["config"]
        assert result["config"].count("<secret_hidden>") == 3

    def test_no_secrets_present(self, event_stream):
        """Test with data containing no secrets."""
        data = {
            "safe": "This is safe data",
            "nested": {
                "also_safe": ["item1", "item2"],
                "number": 42
            }
        }
        
        result = event_stream._replace_secrets(data)
        
        assert result == data  # Should be unchanged

    def test_empty_secret_values(self, event_stream):
        """Test handling of empty/None secrets."""
        event_stream.secrets = {
            "empty": "",
            "none": None,
            "valid": "secret123"
        }
        
        data = {"text": "secret123 is here"}
        result = event_stream._replace_secrets(data)
        
        # Only valid secret should be replaced
        assert "secret123" not in result["text"]
        assert "<secret_hidden>" in result["text"]

    def test_performance_large_structure(self, event_stream):
        """Test performance with large data structure (1000 items)."""
        data = {
            "items": [
                {"id": i, "value": f"item_{i}", "secret": "sk-secret-key-12345" if i % 100 == 0 else f"value_{i}"}
                for i in range(1000)
            ]
        }
        
        import time
        start = time.time()
        result = event_stream._replace_secrets(data)
        duration = time.time() - start
        
        # Should complete in reasonable time (< 1 second)
        assert duration < 1.0
        
        # Verify secrets replaced
        secrets_found = sum(1 for item in result["items"] if "<secret_hidden>" in str(item.get("secret", "")))
        assert secrets_found == 10  # Every 100th item

    def test_unicode_and_special_characters(self, event_stream):
        """Test with unicode and special characters."""
        data = {
            "emoji": "🔑 Key: sk-secret-key-12345",
            "unicode": "密钥: tok_sensitive_67890",
            "special": "Secret: mypassword123 \n\t\r"
        }
        
        result = event_stream._replace_secrets(data)
        
        assert "sk-secret-key-12345" not in result["emoji"]
        assert "tok_sensitive_67890" not in result["unicode"]
        assert "mypassword123" not in result["special"]
        assert "<secret_hidden>" in result["emoji"]
        assert "<secret_hidden>" in result["unicode"]
        assert "<secret_hidden>" in result["special"]

    def test_mixed_depth_secrets(self, event_stream):
        """Test secrets at various nesting levels."""
        data = {
            "shallow": "sk-secret-key-12345",
            "level1": {
                "secret": "tok_sensitive_67890",
                "level2": {
                    "secret": "mypassword123",
                    "level3": {
                        "secret": "sk-secret-key-12345"
                    }
                }
            }
        }
        
        result = event_stream._replace_secrets(data)
        
        assert result["shallow"] == "<secret_hidden>"
        assert result["level1"]["secret"] == "<secret_hidden>"
        assert result["level1"]["level2"]["secret"] == "<secret_hidden>"
        assert result["level1"]["level2"]["level3"]["secret"] == "<secret_hidden>"


class TestReplaceSecretsEdgeCases:
    """Additional edge case tests."""

    @pytest.fixture
    def event_stream(self):
        stream = EventStream(sid="test-sid", file_store=MagicMock(), user_id="test-user")
        stream.secrets = {"secret": "SENSITIVE"}
        return stream

    def test_tuple_handling(self, event_stream):
        """Test with tuples (immutable)."""
        data = {
            "tuple": ("SENSITIVE", "data", "here"),
            "nested_tuple": [("SENSITIVE", "value")]
        }
        
        result = event_stream._replace_secrets(data)
        
        # Tuples are immutable, should be returned as-is or converted to list
        assert isinstance(result["tuple"], (tuple, list))

    def test_set_handling(self, event_stream):
        """Test with sets."""
        data = {
            "set": {"SENSITIVE", "value1", "value2"}
        }
        
        result = event_stream._replace_secrets(data)
        
        # Sets should be handled gracefully
        assert "set" in result

    def test_custom_object_handling(self, event_stream):
        """Test with custom objects."""
        class CustomObj:
            def __init__(self):
                self.secret = "SENSITIVE"
        
        data = {
            "custom": CustomObj()
        }
        
        result = event_stream._replace_secrets(data)
        
        # Custom objects should be returned as-is
        assert isinstance(result["custom"], CustomObj)

    def test_nested_list_of_dicts_with_cycles(self, event_stream):
        """Test complex structure with list of dicts containing cycles."""
        root = {"id": 1, "secret": "SENSITIVE"}
        child1 = {"id": 2, "parent": root, "secret": "SENSITIVE"}
        child2 = {"id": 3, "parent": root}
        root["children"] = [child1, child2]
        child1["sibling"] = child2
        child2["sibling"] = child1
        
        data = {"root": root}
        
        # Should not crash
        result = event_stream._replace_secrets(data)
        assert "root" in result
