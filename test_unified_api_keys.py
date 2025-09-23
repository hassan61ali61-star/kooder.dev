#!/usr/bin/env python3
"""
Test script for the Unified API Key Management System

This script tests various scenarios of API key retrieval across different
configuration sources to ensure the unified system works correctly.
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from pydantic import SecretStr
from openhands.server.agent_config import MultiAgentConfig, AgentModelConfig
from openhands.server.settings import Settings
from openhands.core.config.api_key_manager import api_key_manager


def test_scenario_1_unified_to_individual():
    """Test: API key set in unified config should be available for individual agents"""
    print("\n=== Test Scenario 1: Unified → Individual ===")
    
    # Create config with unified API key
    config = MultiAgentConfig(
        configuration_mode="individual",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514",
        unified_api_key=SecretStr("test-anthropic-key-123")
    )
    
    # Test: Individual agent should get the unified API key
    resolved_key = api_key_manager.resolve_api_key_for_agent("Kooder", config)
    
    if resolved_key and resolved_key.get_secret_value() == "test-anthropic-key-123":
        print("✅ PASS: Individual agent can access unified API key")
    else:
        print(f"❌ FAIL: Expected 'test-anthropic-key-123', got '{resolved_key.get_secret_value() if resolved_key else None}'")
        return False
    
    return True


def test_scenario_2_individual_to_provider_keys():
    """Test: API key set in individual agent should be available in provider_api_keys"""
    print("\n=== Test Scenario 2: Individual → Provider Keys ===")
    
    config = MultiAgentConfig(
        configuration_mode="individual",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514"
    )
    
    # Set individual agent config with API key
    agent_config = AgentModelConfig(
        agent_name="Kooder",
        provider="openai",
        model="gpt-4",
        api_key=SecretStr("test-openai-key-456"),
        use_default=False
    )
    config.set_agent_config("Kooder", agent_config)
    
    # Synchronize keys across configurations
    config.sync_api_keys_across_configurations()
    
    # Test: Provider keys should now have the OpenAI key
    if "openai" in config.provider_api_keys and config.provider_api_keys["openai"]:
        openai_key = config.provider_api_keys["openai"].get_secret_value()
        if openai_key == "test-openai-key-456":
            print("✅ PASS: Individual agent API key synchronized to provider_api_keys")
        else:
            print(f"❌ FAIL: Expected 'test-openai-key-456', got '{openai_key}'")
            return False
    else:
        print("❌ FAIL: API key not found in provider_api_keys")
        return False
    
    return True


def test_scenario_3_provider_keys_fallback():
    """Test: API key in provider_api_keys should be used when no other key is available"""
    print("\n=== Test Scenario 3: Provider Keys Fallback ===")
    
    config = MultiAgentConfig(
        configuration_mode="individual",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514"
    )
    
    # Set provider API key directly
    config.provider_api_keys["google"] = SecretStr("test-google-key-789")
    
    # Add agent using google provider but no individual key
    agent_config = AgentModelConfig(
        agent_name="Designer",
        provider="google",
        model="gemini-pro",
        use_default=False
    )
    config.set_agent_config("Designer", agent_config)
    
    # Test: Should resolve to provider_api_keys
    resolved_key = api_key_manager.resolve_api_key_for_agent("Designer", config)
    
    if resolved_key and resolved_key.get_secret_value() == "test-google-key-789":
        print("✅ PASS: Provider API keys used as fallback successfully")
    else:
        print(f"❌ FAIL: Expected 'test-google-key-789', got '{resolved_key.get_secret_value() if resolved_key else None}'")
        return False
    
    return True


def test_scenario_4_settings_integration():
    """Test: Settings model can retrieve keys from agent configurations"""
    print("\n=== Test Scenario 4: Settings Integration ===")
    
    # Create settings without LLM API key
    settings = Settings(
        llm_model="anthropic/claude-sonnet-4-20250514",
        llm_api_key=None  # No key in settings
    )
    
    # Create agent config with API key for anthropic
    config = MultiAgentConfig(
        configuration_mode="unified",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514",
        unified_api_key=SecretStr("test-anthropic-from-agents")
    )
    
    # Test: Settings should get API key from agent config
    effective_llm_config = settings.get_effective_llm_config(config)
    
    if effective_llm_config.get("api_key") and effective_llm_config["api_key"].get_secret_value() == "test-anthropic-from-agents":
        print("✅ PASS: Settings can retrieve API key from agent configurations")
        print(f"   API key source: {effective_llm_config.get('api_key_source')}")
    else:
        print(f"❌ FAIL: Settings could not retrieve API key from agent config")
        print(f"   Got: {effective_llm_config}")
        return False
    
    return True


def test_scenario_5_missing_key_detection():
    """Test: System correctly identifies missing API keys"""
    print("\n=== Test Scenario 5: Missing Key Detection ===")
    
    config = MultiAgentConfig(
        configuration_mode="unified",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514"
        # No unified_api_key set
    )
    
    # Test: Should detect missing key
    missing_keys = config.get_missing_api_keys()
    
    if "anthropic" in missing_keys:
        print("✅ PASS: Missing API key correctly detected")
    else:
        print(f"❌ FAIL: Missing key not detected. Missing keys: {missing_keys}")
        return False
    
    # Test: Adding key should resolve missing key
    config.unified_api_key = SecretStr("now-we-have-a-key")
    missing_keys_after = config.get_missing_api_keys()
    
    if "anthropic" not in missing_keys_after:
        print("✅ PASS: Added API key correctly resolved missing key detection")
    else:
        print(f"❌ FAIL: API key still showing as missing: {missing_keys_after}")
        return False
    
    return True


def test_scenario_6_effective_configuration():
    """Test: System provides effective configuration with resolved keys"""
    print("\n=== Test Scenario 6: Effective Configuration ===")
    
    config = MultiAgentConfig(
        configuration_mode="individual",
        unified_provider="anthropic",
        unified_model="claude-sonnet-4-20250514"
    )
    
    # Set a provider key that should be used by an agent
    config.provider_api_keys["openai"] = SecretStr("openai-provider-key")
    
    # Add agent config without individual key
    agent_config = AgentModelConfig(
        agent_name="Executor",
        provider="openai", 
        model="gpt-4",
        use_default=False
    )
    config.set_agent_config("Executor", agent_config)
    
    # Get effective configuration
    effective_config = config.get_effective_configuration_for_agent("Executor")
    
    expected_key = "openai-provider-key"
    actual_key = effective_config.get("api_key").get_secret_value() if effective_config.get("api_key") else None
    
    if actual_key == expected_key:
        print("✅ PASS: Effective configuration provides resolved API key")
        print(f"   API key source: {effective_config.get('api_key_source')}")
    else:
        print(f"❌ FAIL: Expected '{expected_key}', got '{actual_key}'")
        return False
    
    return True


def main():
    """Run all test scenarios"""
    print("🧪 Testing Unified API Key Management System")
    print("=" * 60)
    
    test_functions = [
        test_scenario_1_unified_to_individual,
        test_scenario_2_individual_to_provider_keys,
        test_scenario_3_provider_keys_fallback,
        test_scenario_4_settings_integration,
        test_scenario_5_missing_key_detection,
        test_scenario_6_effective_configuration
    ]
    
    passed = 0
    total = len(test_functions)
    
    for test_func in test_functions:
        try:
            if test_func():
                passed += 1
            else:
                print(f"💥 Test failed: {test_func.__name__}")
        except Exception as e:
            print(f"💥 Test errored: {test_func.__name__} - {e}")
    
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {passed}/{total} passed")
    
    if passed == total:
        print("🎉 All tests passed! Unified API Key Management System is working correctly.")
        return True
    else:
        print("⚠️ Some tests failed. Please check the implementation.")
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)