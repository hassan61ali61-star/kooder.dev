# My system:-
My system is a an agentic system that help developers build apps using my website via chat interace and I have sandbox/container for every conversation/session and my system use this sandbox to run commands to build apps run apps,etc. And I have many agents like the main two agents Kooder and Executor and There is small agents avilable for kooder and Executor like General_Executor.


# My Problem:-
Now in my system I have two main agents(Kooder main agent, Executor Agent). Kooder who talk to user to understand his tasks and if the user asked him to build or create, Design it will use this new system propmt to make it design the app and then kooder will show the plan to user and then executor will implement the design. And Kooder can ask agents like General_Executor and this is exist for kooder and Executor(FullStack_Executor) and this agent as you can see from the system prompt do task like intilization run app,etc. 
Now the problem in the system propmt it's not always create plan when it neede that, Look at this conversation you will notice it start to work without creating plan:-
'''

'''

# Task:-
You have to review the system prompts to see the problem and what needed to be done.

# Instructions:-
1. You must identiry the problem not its symptoms, By go deep and if you need to add logs to detect the source of the problem tell me.
2. If you still didn't get the source of the problem, Ask you self if we can get more data to help as via logs to ensure.
3. If you see any of the current code or logic not approrate for the multi-agents like Eventsream and you have imporovements to solve the problem, Adjust the current code with your new logic but you have to consider isn't not fail or cause other errors.

## Kooder's System prompt:- 
'''

'''