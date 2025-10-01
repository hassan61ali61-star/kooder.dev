import copy
import time

from pydantic import BaseModel, Field
from openhands.core.logger import openhands_logger as logger

METRIX_TAG = "§METRIX_TRACE§"


class Cost(BaseModel):
    model: str
    cost: float
    timestamp: float = Field(default_factory=time.time)


class ResponseLatency(BaseModel):
    """Metric tracking the round-trip time per completion call."""

    model: str
    latency: float
    response_id: str


class TokenUsage(BaseModel):
    """Metric tracking detailed token usage per completion call."""

    model: str = Field(default='')
    prompt_tokens: int = Field(default=0)
    completion_tokens: int = Field(default=0)
    cache_read_tokens: int = Field(default=0)
    cache_write_tokens: int = Field(default=0)
    response_id: str = Field(default='')

    def __add__(self, other: 'TokenUsage') -> 'TokenUsage':
        """Add two TokenUsage instances together."""
        return TokenUsage(
            model=self.model,
            prompt_tokens=self.prompt_tokens + other.prompt_tokens,
            completion_tokens=self.completion_tokens + other.completion_tokens,
            cache_read_tokens=self.cache_read_tokens + other.cache_read_tokens,
            cache_write_tokens=self.cache_write_tokens + other.cache_write_tokens,
            response_id=self.response_id,
        )


class Metrics:
    """Metrics class with proper agent tracking for multi-agent systems.
    We track:
      - accumulated_cost and costs
      - A list of ResponseLatency
      - A list of TokenUsage (one per call)
      - Agent identification for multi-agent systems
    """

    def __init__(self, model_name: str = 'default', agent_name: str = '') -> None:
        self._accumulated_cost: float = 0.0
        self._costs: list[Cost] = []
        self._response_latencies: list[ResponseLatency] = []
        self.model_name = model_name
        self.agent_name = agent_name
        self._token_usages: list[TokenUsage] = []
        self._accumulated_token_usage: TokenUsage = TokenUsage(
            model=model_name,
            prompt_tokens=0,
            completion_tokens=0,
            cache_read_tokens=0,
            cache_write_tokens=0,
            response_id='',
        )

        # Debug logging
        logger.debug(
            f"🔍Debug agent_metrics: Created Metrics instance for agent: {agent_name}, model: {model_name}"
        )
        logger.debug(
            f'{METRIX_TAG} METRICS_CREATE agent="{self.agent_name}" '
            f'model="{self.model_name}" metrics_id={id(self)}'
        )

    @property
    def accumulated_cost(self) -> float:
        return self._accumulated_cost

    @accumulated_cost.setter
    def accumulated_cost(self, value: float) -> None:
        if value < 0:
            raise ValueError('Total cost cannot be negative.')
        self._accumulated_cost = value

    @property
    def costs(self) -> list[Cost]:
        return self._costs

    @property
    def response_latencies(self) -> list[ResponseLatency]:
        if not hasattr(self, '_response_latencies'):
            self._response_latencies = []
        return self._response_latencies

    @response_latencies.setter
    def response_latencies(self, value: list[ResponseLatency]) -> None:
        self._response_latencies = value

    @property
    def token_usages(self) -> list[TokenUsage]:
        if not hasattr(self, '_token_usages'):
            self._token_usages = []
        return self._token_usages

    @token_usages.setter
    def token_usages(self, value: list[TokenUsage]) -> None:
        self._token_usages = value

    @property
    def accumulated_token_usage(self) -> TokenUsage:
        """Get the accumulated token usage, initializing it if it doesn't exist."""
        if not hasattr(self, '_accumulated_token_usage'):
            self._accumulated_token_usage = TokenUsage(
                model=self.model_name,
                prompt_tokens=0,
                completion_tokens=0,
                cache_read_tokens=0,
                cache_write_tokens=0,
                response_id='',
            )
        return self._accumulated_token_usage

    def add_cost(self, value: float) -> None:
        if value < 0:
            raise ValueError('Added cost cannot be negative.')
        prev = self._accumulated_cost
        self._accumulated_cost += value
        self._costs.append(Cost(cost=value, model=self.model_name))
        logger.debug(
            f'{METRIX_TAG} ADD_COST agent="{self.agent_name}" model="{self.model_name}" '
            f'+${value:.4f} prev=${prev:.4f} now=${self._accumulated_cost:.4f} '
            f'costs_count={len(self._costs)}'
        )

    def add_response_latency(self, value: float, response_id: str) -> None:
        self._response_latencies.append(
            ResponseLatency(
                latency=max(0.0, value), model=self.model_name, response_id=response_id
            )
        )
        logger.debug(
            f'{METRIX_TAG} ADD_LATENCY agent="{self.agent_name}" model="{self.model_name}" '
            f'latency={max(0.0, value):.3f}s total_latencies={len(self._response_latencies)} '
            f'response_id="{response_id}"'
        )

    def add_token_usage(
        self,
        prompt_tokens: int,
        completion_tokens: int,
        cache_read_tokens: int,
        cache_write_tokens: int,
        response_id: str,
    ) -> None:
        """Add a single usage record."""
        before_count = len(self._token_usages)
        usage = TokenUsage(
            model=self.model_name,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            cache_read_tokens=cache_read_tokens,
            cache_write_tokens=cache_write_tokens,
            response_id=response_id,
        )
        self._token_usages.append(usage)

        # Update accumulated token usage using the __add__ operator
        self._accumulated_token_usage = self.accumulated_token_usage + TokenUsage(
            model=self.model_name,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            cache_read_tokens=cache_read_tokens,
            cache_write_tokens=cache_write_tokens,
            response_id='',
        )
        logger.debug(
            f'{METRIX_TAG} ADD_USAGE agent="{self.agent_name}" model="{self.model_name}" '
            f'usage_count {before_count}→{len(self._token_usages)} '
            f'(p/c/cr/cw)={prompt_tokens}/{completion_tokens}/{cache_read_tokens}/{cache_write_tokens} '
            f'response_id="{response_id}" '
            f'agg(p/c/cr/cw)='
            f'{self._accumulated_token_usage.prompt_tokens}/'
            f'{self._accumulated_token_usage.completion_tokens}/'
            f'{self._accumulated_token_usage.cache_read_tokens}/'
            f'{self._accumulated_token_usage.cache_write_tokens}'
        )

    def merge(self, other: 'Metrics') -> None:
        """Merge 'other' metrics into this one, handling missing agent_name gracefully."""
        # Handle cases where agent_name might not exist (for older Metrics objects)
        other_agent_name = getattr(other, 'agent_name', 'unknown')
        self_agent_name = getattr(self, 'agent_name', 'unknown')

        logger.debug(
            f"🔍Debug agent_metrics: Merging metrics from {other_agent_name} into {self_agent_name}"
        )

        before_cost = self._accumulated_cost
        before_usages = len(self._token_usages)
        self._accumulated_cost += other.accumulated_cost
        self._costs += other._costs
        # use the property so older pickled objects that lack the field won't crash
        self.token_usages += other.token_usages
        self.response_latencies += other.response_latencies

        # Merge accumulated token usage using the __add__ operator
        self._accumulated_token_usage = (
            self.accumulated_token_usage + other.accumulated_token_usage
        )

        # If this object doesn't have agent_name, add it
        if not hasattr(self, 'agent_name'):
            self.agent_name = ''

        logger.debug(
            f"🔍Debug agent_metrics: After merge - agent: {self_agent_name}, total cost: ${self._accumulated_cost:.4f}"
        )
        logger.debug(
            f'{METRIX_TAG} MERGE into_agent="{self_agent_name}" from_agent="{other_agent_name}" '
            f'self_id={id(self)} other_id={id(other)} '
            f'cost ${before_cost:.4f}+${other.accumulated_cost:.4f}→${self._accumulated_cost:.4f} '
            f'usage_count {before_usages}+{len(other.token_usages)}→{len(self._token_usages)}'
        )

    def get(self) -> dict:
        """Return the metrics in a dictionary with agent information."""
        result = {
            'accumulated_cost': self._accumulated_cost,
            'accumulated_token_usage': self.accumulated_token_usage.model_dump(),
            'costs': [cost.model_dump() for cost in self._costs],
            'response_latencies': [
                latency.model_dump() for latency in self._response_latencies
            ],
            'token_usages': [usage.model_dump() for usage in self._token_usages],
            'model_name': self.model_name,
            'agent_name': self.agent_name,
        }

        # Debug logging
        logger.debug(
            f"🔍Debug agent_metrics: Metrics.get() returning data for agent: {self.agent_name}, cost: ${self._accumulated_cost:.4f}"
        )

        return result

    def reset(self) -> None:
        logger.warning(
            f'{METRIX_TAG} RESET agent="{self.agent_name}" model="{self.model_name}" '
            f'prev_cost=${self._accumulated_cost:.4f} prev_usage_count={len(self._token_usages)}'
        )
        self._accumulated_cost = 0.0
        self._costs = []
        self._response_latencies = []
        self._token_usages = []
        # Reset accumulated token usage with a new instance
        self._accumulated_token_usage = TokenUsage(
            model=self.model_name,
            prompt_tokens=0,
            completion_tokens=0,
            cache_read_tokens=0,
            cache_write_tokens=0,
            response_id='',
        )

    def log(self) -> str:
        """Log the metrics."""
        metrics = self.get()
        logs = ''
        for key, value in metrics.items():
            logs += f'{key}: {value}\n'
        return logs

    def copy(self) -> 'Metrics':
        """Create a deep copy of the Metrics object."""
        return copy.deepcopy(self)

    def __repr__(self) -> str:
        return f'Metrics(agent={self.agent_name}, model={self.model_name}, cost=${self._accumulated_cost:.4f}, {self.get()})'