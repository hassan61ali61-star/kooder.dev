from openhands.events.action import MessageAction
from openhands.events.observation import CmdOutputMetadata, CmdOutputObservation
from openhands.events.serialization import event_from_dict, event_to_dict
from openhands.llm.metrics import Cost, Metrics, ResponseLatency, TokenUsage


def test_command_output_success_serialization():
    # Test successful command
    obs = CmdOutputObservation(
        command='ls',
        content='file1.txt\nfile2.txt',
        metadata=CmdOutputMetadata(exit_code=0),
    )
    serialized = event_to_dict(obs)
    assert serialized['success'] is True

    # Test failed command
    obs = CmdOutputObservation(
        command='ls',
        content='No such file or directory',
        metadata=CmdOutputMetadata(exit_code=1),
    )
    serialized = event_to_dict(obs)
    assert serialized['success'] is False


def test_metrics_basic_serialization():
    # Create a basic action with only accumulated_cost
    action = MessageAction(content='Hello, world!')
    metrics = Metrics()
    metrics.accumulated_cost = 0.03
    action._llm_metrics = metrics

    # Test serialization
    serialized = event_to_dict(action)
    assert 'llm_metrics' in serialized
    assert serialized['llm_metrics']['accumulated_cost'] == 0.03
    assert serialized['llm_metrics']['costs'] == []
    assert serialized['llm_metrics']['response_latencies'] == []
    assert serialized['llm_metrics']['token_usages'] == []

    # Test deserialization
    deserialized = event_from_dict(serialized)
    assert deserialized.llm_metrics is not None
    assert deserialized.llm_metrics.accumulated_cost == 0.03
    assert len(deserialized.llm_metrics.costs) == 0
    assert len(deserialized.llm_metrics.response_latencies) == 0
    assert len(deserialized.llm_metrics.token_usages) == 0


def test_metrics_full_serialization():
    # Create an observation with all metrics fields
    obs = CmdOutputObservation(
        command='ls',
        content='test.txt',
        metadata=CmdOutputMetadata(exit_code=0),
    )
    metrics = Metrics(model_name='test-model')
    metrics.accumulated_cost = 0.03

    # Add a cost
    cost = Cost(model='test-model', cost=0.02)
    metrics._costs.append(cost)

    # Add a response latency
    latency = ResponseLatency(model='test-model', latency=0.5, response_id='test-id')
    metrics.response_latencies = [latency]

    # Add token usage
    usage = TokenUsage(
        model='test-model',
        prompt_tokens=10,
        completion_tokens=20,
        cache_read_tokens=0,
        cache_write_tokens=0,
        response_id='test-id',
    )
    metrics.token_usages = [usage]

    obs._llm_metrics = metrics

    # Test serialization
    serialized = event_to_dict(obs)
    assert 'llm_metrics' in serialized
    metrics_dict = serialized['llm_metrics']
    assert metrics_dict['accumulated_cost'] == 0.03
    assert len(metrics_dict['costs']) == 1
    assert metrics_dict['costs'][0]['cost'] == 0.02
    assert len(metrics_dict['response_latencies']) == 1
    assert metrics_dict['response_latencies'][0]['latency'] == 0.5
    assert len(metrics_dict['token_usages']) == 1
    assert metrics_dict['token_usages'][0]['prompt_tokens'] == 10
    assert metrics_dict['token_usages'][0]['completion_tokens'] == 20

    # Test deserialization
    deserialized = event_from_dict(serialized)
    assert deserialized.llm_metrics is not None
    assert deserialized.llm_metrics.accumulated_cost == 0.03
    assert len(deserialized.llm_metrics.costs) == 1
    assert deserialized.llm_metrics.costs[0].cost == 0.02
    assert len(deserialized.llm_metrics.response_latencies) == 1
    assert deserialized.llm_metrics.response_latencies[0].latency == 0.5
    assert len(deserialized.llm_metrics.token_usages) == 1
    assert deserialized.llm_metrics.token_usages[0].prompt_tokens == 10
    assert deserialized.llm_metrics.token_usages[0].completion_tokens == 20


def test_metrics_none_serialization():
    # Test when metrics is None
    obs = CmdOutputObservation(
        command='ls',
        content='test.txt',
        metadata=CmdOutputMetadata(exit_code=0),
    )
    obs._llm_metrics = None

    # Test serialization
    serialized = event_to_dict(obs)
    assert 'llm_metrics' not in serialized

    # Test deserialization
    deserialized = event_from_dict(serialized)
    assert deserialized.llm_metrics is None


def test_metrics_socketio_serialization():
    """Test that Socket.IO serialization excludes history arrays (costs, latencies, token_usages)."""
    # Create an action with full metrics
    action = MessageAction(content='Test message')
    metrics = Metrics(model_name='test-model', agent_name='test-agent')
    
    # Add multiple cost entries (simulating history)
    # add_cost() adds to accumulated_cost, so 0.02 + 0.03 = 0.05
    metrics.add_cost(0.02)
    metrics.add_cost(0.03)
    
    # Add response latencies
    metrics.add_response_latency(0.5, 'response-1')
    metrics.add_response_latency(0.7, 'response-2')
    
    # Add token usages
    metrics.add_token_usage(
        prompt_tokens=100,
        completion_tokens=50,
        cache_read_tokens=10,
        cache_write_tokens=5,
        response_id='response-1'
    )
    metrics.add_token_usage(
        prompt_tokens=200,
        completion_tokens=100,
        cache_read_tokens=20,
        cache_write_tokens=10,
        response_id='response-2'
    )
    
    action._llm_metrics = metrics
    
    # Test Socket.IO serialization (for_socketio=True)
    socketio_serialized = event_to_dict(action, for_socketio=True)
    assert 'llm_metrics' in socketio_serialized
    socketio_metrics = socketio_serialized['llm_metrics']
    
    # Should have accumulated values
    assert socketio_metrics['accumulated_cost'] == 0.05
    assert 'accumulated_token_usage' in socketio_metrics
    assert socketio_metrics['accumulated_token_usage']['prompt_tokens'] == 300  # 100 + 200
    assert socketio_metrics['accumulated_token_usage']['completion_tokens'] == 150  # 50 + 100
    assert socketio_metrics['accumulated_token_usage']['cache_read_tokens'] == 30  # 10 + 20
    assert socketio_metrics['accumulated_token_usage']['cache_write_tokens'] == 15  # 5 + 10
    assert socketio_metrics['model_name'] == 'test-model'
    assert socketio_metrics['agent_name'] == 'test-agent'
    
    # Should NOT have history arrays
    assert 'costs' not in socketio_metrics
    assert 'response_latencies' not in socketio_metrics
    assert 'token_usages' not in socketio_metrics
    
    # Verify payload is much smaller (no arrays)
    import json
    socketio_payload_size = len(json.dumps(socketio_metrics))
    
    # For comparison, test storage serialization (for_socketio=False)
    storage_serialized = event_to_dict(action, for_socketio=False)
    storage_metrics = storage_serialized['llm_metrics']
    
    # Storage should have all history arrays
    assert 'costs' in storage_metrics
    assert len(storage_metrics['costs']) == 2
    assert 'response_latencies' in storage_metrics
    assert len(storage_metrics['response_latencies']) == 2
    assert 'token_usages' in storage_metrics
    assert len(storage_metrics['token_usages']) == 2
    
    storage_payload_size = len(json.dumps(storage_metrics))
    
    # Socket.IO payload should be significantly smaller
    # With 2 entries in each array, we should see at least 50% reduction
    assert socketio_payload_size < storage_payload_size * 0.5


def test_metrics_socketio_deserialization():
    """Test that events with Socket.IO-serialized metrics can still be deserialized.
    
    This ensures backward compatibility - even though Socket.IO sends minimal metrics,
    the frontend can still process them (accumulated values are what UI displays).
    """
    # Create minimal metrics payload like Socket.IO would send
    socketio_event_dict = {
        'action': 'message',
        'args': {
            'content': 'Test message',
            'wait_for_response': False
        },
        'llm_metrics': {
            'accumulated_cost': 0.05,
            'accumulated_token_usage': {
                'model': 'test-model',
                'prompt_tokens': 300,
                'completion_tokens': 150,
                'cache_read_tokens': 30,
                'cache_write_tokens': 15,
            },
            'model_name': 'test-model',
            'agent_name': 'test-agent',
        }
    }
    
    # Deserialize - should work even without history arrays
    deserialized = event_from_dict(socketio_event_dict)
    assert deserialized.llm_metrics is not None
    assert deserialized.llm_metrics.accumulated_cost == 0.05
    assert deserialized.llm_metrics.accumulated_token_usage.prompt_tokens == 300
    assert deserialized.llm_metrics.accumulated_token_usage.completion_tokens == 150
    assert deserialized.llm_metrics.accumulated_token_usage.cache_read_tokens == 30
    assert deserialized.llm_metrics.accumulated_token_usage.cache_write_tokens == 15
    assert deserialized.llm_metrics.model_name == 'test-model'
    assert deserialized.llm_metrics.agent_name == 'test-agent'
    
    # History arrays should be empty (no data was provided)
    assert len(deserialized.llm_metrics.costs) == 0
    assert len(deserialized.llm_metrics.response_latencies) == 0
    assert len(deserialized.llm_metrics.token_usages) == 0


def test_metrics_storage_serialization_unchanged():
    """Test that default (storage) serialization is unchanged for backward compatibility."""
    # Create an observation with full metrics
    obs = CmdOutputObservation(
        command='ls',
        content='test.txt',
        metadata=CmdOutputMetadata(exit_code=0),
    )
    metrics = Metrics(model_name='test-model', agent_name='test-agent')
    # add_cost() adds to accumulated_cost
    metrics.add_cost(0.05)
    metrics.add_response_latency(0.5, 'test-response')
    metrics.add_token_usage(100, 50, 10, 5, 'test-response')
    obs._llm_metrics = metrics
    
    # Test default serialization (should be same as for_socketio=False)
    default_serialized = event_to_dict(obs)
    explicit_storage_serialized = event_to_dict(obs, for_socketio=False)
    
    # Both should be identical (full metrics with arrays)
    assert default_serialized == explicit_storage_serialized
    
    # Both should have full history arrays
    assert 'costs' in default_serialized['llm_metrics']
    assert len(default_serialized['llm_metrics']['costs']) == 1
    assert 'response_latencies' in default_serialized['llm_metrics']
    assert len(default_serialized['llm_metrics']['response_latencies']) == 1
    assert 'token_usages' in default_serialized['llm_metrics']
    assert len(default_serialized['llm_metrics']['token_usages']) == 1
    
    # Both should deserialize correctly
    deserialized = event_from_dict(default_serialized)
    assert deserialized.llm_metrics.accumulated_cost == 0.05
    assert len(deserialized.llm_metrics.costs) == 1
    assert len(deserialized.llm_metrics.response_latencies) == 1
    assert len(deserialized.llm_metrics.token_usages) == 1