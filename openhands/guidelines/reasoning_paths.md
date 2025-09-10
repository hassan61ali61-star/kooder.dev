## Parallel Deep Analysis Protocol for Complex Debugging and Problem Discovery

### Parallel Investigation Framework
When analyzing complex bugs, system failures, or problematic code behavior, execute simultaneous investigative threads:

1. **Thread 1: Root Cause Analysis**
   - Trace execution flow backwards from failure point
   - Map all data transformations and state changes
   - Identify every assumption made by the code
   - Document all implicit dependencies
   - Question: "What chain of events MUST have occurred for this failure?"

2. **Thread 2: Pattern Recognition Analysis**
   - Search for similar symptoms across codebase
   - Identify recurring structural problems
   - Analyze timing patterns and race conditions
   - Examine resource consumption patterns
   - Question: "What systemic issues could manifest this way?"

3. **Thread 3: Environmental and Context Analysis**
   - Investigate configuration differences
   - Analyze external dependencies behavior
   - Examine system resource states
   - Review recent changes in related systems
   - Question: "What external factors could trigger this behavior?"

4. **Thread 4: Invariant Violation Analysis**
   - List all assumed invariants in the system
   - Test each invariant systematically
   - Identify unstated preconditions
   - Examine edge cases and boundary conditions
   - Question: "What 'impossible' condition might actually be occurring?"

### Deep Reasoning Requirements
- Generate competing hypotheses for each thread
- Construct proof/disproof criteria for each hypothesis
- Identify what evidence would definitively confirm/reject each theory
- Map interdependencies between different failure modes
- Consider second-order effects and cascade failures

### Evidence Synthesis Protocol
After parallel analysis:
- Cross-reference findings across all threads
- Identify convergent evidence pointing to same issue
- Detect contradictions requiring further investigation
- Construct unified theory explaining all observed symptoms
- Generate specific, testable predictions from final hypothesis

### Investigation Depth Markers
Continue analysis until:
- Multiple threads converge on consistent explanation
- All anomalous behaviors are accounted for
- Reproduction steps are identified
- Fix validation criteria are established