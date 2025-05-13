I'll give you the adjustments that I need you to do and i'll give you the system prompt and the tool if you need to adjust any of them. but I want you to show me what you adjusted and what you removed and added.

# First 
I want the for_code_retrival to have these parameters:-
task: string

project_path: string

technology: string (optional):-
this will be specidfied if you got these data in the project_context from additional context that I'll provide, if I didn't this mean now it not specified and consider it none or any other value you see it siutable here.

review_scope: string  # values: "auto" | "all":-
✅ Why "auto" vs "all"?
"auto" → smart behavior (agent figures out backend/frontend scope).
"all" → force full review (useful for complex/multi-layered tasks, or initial audits).


This for_code_retrival only will be exist if the user attached repo otherwise no(this mean I'll chage the code in my system to make for_code_retrival tool available for kooder and if the user doesn't upload repo I'll desiable it just for kooder agent to not be used). and i'll attach the additional_information that will tell the agent if the user provide the repo.

# System propmt:-
'''
'''