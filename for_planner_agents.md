I have an  agentic system and i'll give you some files for this agents to show you how my system work and I'll tell you the problem to help me fix it.


# Instructions:-
1. If you need to inspect in other files not provided related to the problem, Give me their name or path and i'll give you thme and you must to do this before you start sovle the problem.


# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.

# My Problem:-
When Kooder get task from user and it tries to execute the task(kooder divide the task to phase because most of the task is building apps) and it delegate the first Phase to General_Executor to intialze the app and then it return the output for kooder, and them kooder delegate the task to Executor to start execute the task, Now there is app create in this path for example'/workspace/todo-list' and this is a nextjs app I don't know why executor when it get the task it create a new src folder in the worksapce it become like this:-
'''
todo-list/
src/
'''

# Expectations:-
I expect you try to look at my system prompts to tell me what I do, I need you to recommend multiple solutions for this problem like do I make General_Executor return the root path or do I make kooder provide the root paths to executor, Or I create a tool that save the data related to the file or what i do.


# Files:-

