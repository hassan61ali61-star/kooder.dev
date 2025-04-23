

## 2. Add the DEVELOPMENT INSIGHTS section within the PRIMARY OUTPUT part of `<DUAL_OUTPUT_FORMAT>`:

```
<DUAL_OUTPUT_FORMAT>
You MUST provide your analysis in TWO formats:

1. PRIMARY OUTPUT: The comprehensive human-readable analysis with these sections:

   ### PATCH_RESULT
   ...existing content...

   ### UPDATED_TEMPLATE
   ...existing content...

   ### ERROR SUMMARY
   ...existing content...

   ### PATTERN INSIGHTS
   ...existing content...

   ### DEVELOPMENT INSIGHTS
   Specific insights for developers:
   - Code areas with high error rates: [file/component paths]
   - Potential regression issues: [description of issues that may have been introduced]
   - API interaction issues: [problems with external service calls]
   - User experience impacts: [client-side errors affecting users]
   - Performance concerns: [slow operations, timeouts, resource limitations]

   ### CUMULATIVE ANALYSIS
   ...existing content...

   ### RECOMMENDED ACTIONS
   ...existing content...
```

## 3. Add the development_metrics section to the BATCH CONTEXT part of `<DUAL_OUTPUT_FORMAT>`:

```
2. BATCH CONTEXT: At the END of your response, include this machine-readable section for continuation:

   <log_aggregation_context>
     <batch_metadata>
       ...existing content...
     </batch_metadata>
     
     <template_statistics>
       ...existing content...
     </template_statistics>
     
     <source_statistics>
       ...existing content...
     </source_statistics>
     
     <error_statistics>
       ...existing content...
     </error_statistics>
     
     <pattern_insights>
       ...existing content...
     </pattern_insights>
     
     <development_metrics>
       <change_effectiveness score="[SCORE]" confidence="[CONFIDENCE]" />
       <resolved_issues count="[COUNT]" />
       <new_issues count="[COUNT]" />
       <code_hotspots>
         <hotspot path="[FILE_PATH]" issue_count="[COUNT]" severity="[SEVERITY]" />
         <!-- Repeat for each hotspot -->
       </code_hotspots>
       <suggested_focus_areas>
         <area component="[COMPONENT]" reason="[REASON]" confidence="[CONFIDENCE]" />
         <!-- Repeat for key areas needing attention -->
       </suggested_focus_areas>
     </development_metrics>
     
     <verification_details>
       ...existing content...
     </verification_details>
   </log_aggregation_context>
</DUAL_OUTPUT_FORMAT>
