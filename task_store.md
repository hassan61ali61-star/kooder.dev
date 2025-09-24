now I have application and I only run it in production now i tried to run it in dev and I got these logs. I want you to telll me what I need to do. 

Console logs:-

'''
[Supabase Init] ✅  Supabase client initialised
auth-context-BjSUqFhD.js:1 [AuthProvider] useEffect for onAuthStateChange mounting.
itfmemhnvkilnfqdmaye.supabase.co/auth/v1/token?grant_type=refresh_token:1   Failed to load resource: the server responded with a status of 400 ()
auth-context-BjSUqFhD.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_OUT null
auth-context-BjSUqFhD.js:1 [AuthProvider] Axios token header REMOVED.
auth-context-BjSUqFhD.js:1 [AuthProvider] Initial auth state processed by listener. Setting isLoading to false.
open-hands-axios-BIQmBdII.js:13  AuthApiError: Invalid Refresh Token: Refresh Token Not Found
    at cr (open-hands-axios-BIQmBdII.js:13:6539)
    at async ko (open-hands-axios-BIQmBdII.js:13:7525)
    at async b (open-hands-axios-BIQmBdII.js:13:7187)
    at async open-hands-axios-BIQmBdII.js:13:38489
    at async open-hands-axios-BIQmBdII.js:13:3686
_recoverAndRefresh @ open-hands-axios-BIQmBdII.js:13
auth-context-BjSUqFhD.js:1 [AuthProvider] onAuthStateChange Event: SIGNED_OUT null
auth-context-BjSUqFhD.js:1 [AuthProvider] Axios token header REMOVED.
auth-context-BjSUqFhD.js:1 [AuthProvider] Initial auth state processed by listener. Setting isLoading to false.
auth-context-BjSUqFhD.js:1 [AuthProvider] Cleanup: Unsubscribing auth listener.
auth-context-BjSUqFhD.js:1 [AuthProvider] useEffect for onAuthStateChange mounting.
auth-context-BjSUqFhD.js:1 [AuthProvider] onAuthStateChange Event: INITIAL_SESSION null
auth-context-BjSUqFhD.js:1 [AuthProvider] Axios token header REMOVED.
(index):1  <meta name="apple-mobile-web-app-capable" content="yes"> is deprecated. Please include <meta name="mobile-web-app-capable" content="yes">
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/settings' from origin 'http://localhost:3000' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
route-CeagvNWd.js:1  Failed to migrate analytics consent: _
onError @ route-CeagvNWd.js:1
kooder.dev/api/settings:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
kooder.dev/api/options/config:1   Failed to load resource: net::ERR_FAILED
[NEW] Explain Console errors by using Copilot in Edge: click
         
         to explain an error. 
        Learn more
        Don't show again
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
open-hands-axios-BIQmBdII.js:4   GET https://kooder.dev/api/options/config net::ERR_FAILED 200 (OK)
(anonymous) @ open-hands-axios-BIQmBdII.js:4
xhr @ open-hands-axios-BIQmBdII.js:4
qt @ open-hands-axios-BIQmBdII.js:6
Promise.then
_request @ open-hands-axios-BIQmBdII.js:7
request @ open-hands-axios-BIQmBdII.js:6
Q.<computed> @ open-hands-axios-BIQmBdII.js:7
(anonymous) @ open-hands-axios-BIQmBdII.js:2
getConfig @ open-hands-K6lCoGk5.js:1
a @ useQuery-Cn0mo18s.js:1
w @ useQuery-Cn0mo18s.js:1
(anonymous) @ useQuery-Cn0mo18s.js:1
Warning: Don’t paste code into the DevTools Console that you don’t understand or haven’t reviewed yourself. This could allow attackers to steal your identity or take control of your computer. Please type ‘allow pasting’ below and press Enter to allow pasting.
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
open-hands-axios-BIQmBdII.js:4   GET https://kooder.dev/api/options/config net::ERR_FAILED 200 (OK)
(anonymous) @ open-hands-axios-BIQmBdII.js:4
xhr @ open-hands-axios-BIQmBdII.js:4
qt @ open-hands-axios-BIQmBdII.js:6
Promise.then
_request @ open-hands-axios-BIQmBdII.js:7
request @ open-hands-axios-BIQmBdII.js:6
Q.<computed> @ open-hands-axios-BIQmBdII.js:7
(anonymous) @ open-hands-axios-BIQmBdII.js:2
getConfig @ open-hands-K6lCoGk5.js:1
a @ useQuery-Cn0mo18s.js:1
w @ useQuery-Cn0mo18s.js:1
(anonymous) @ useQuery-Cn0mo18s.js:1
Promise.then
(anonymous) @ useQuery-Cn0mo18s.js:1
Promise.catch
w @ useQuery-Cn0mo18s.js:1
(anonymous) @ useQuery-Cn0mo18s.js:1
(index):1  Access to XMLHttpRequest at 'https://kooder.dev/api/options/config' from origin 'http://localhost:3000' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
'''

Backend logs:-

'''
kooder-app       | 09:47:54 - openhands:INFO: server_config.py:93 - No specific config class specified. Using default ServerConfig.
kooder-app       | 09:47:54 - openhands:INFO: server_config.py:106 - Running in mode: AppMode.SAAS
kooder-app       | 09:47:54 - openhands:INFO: server_config.py:107 - Loaded server config: ServerConfig
kooder-app       | 09:47:55 - openhands:INFO: shared.py:225 - Using Redis client manager: kooder-redis.redis.cache.windows.net:6380
kooder-app       | 09:47:55 - openhands:INFO: shared.py:233 - Successfully created Redis client manager
kooder-app       | Server initialized for asgi.
kooder-app       | INFO:engineio.server:Server initialized for asgi.  
kooder-app       | INFO:     Started server process [10]
kooder-app       | INFO:     Waiting for application startup.
kooder-app       | 09:48:01 - openhands:INFO: standalone_conversation_manager.py:67 - 🔍 SOLUTION_VERIFY: Stored main event loop. Loop ID: 140364953910496, Is running: True, Thread: MainThread
kooder-app       | 09:48:01 - openhands:INFO: standalone_conversation_manager.py:297 - 🐬verify_fixes: Cleanup task started - will disconnect detached conversations IMMEDIATELY
kooder-app       | INFO:     Application startup complete.
kooder-app       | INFO:     Uvicorn running on http://0.0.0.0:3000 (Press CTRL+C to quit)
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [18d3c70f] GET / started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:228 - [GET /] [Client: 172.19.0.1] No valid Authorization header found.      
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [18d3c70f] GET / completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET / HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [2131e7ff] GET /assets/manifest-e2fea444.js started  
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/manifest-e2fea444.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [98d7bd31] GET /assets/entry.client-Bi9j6t-5.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/entry.client-Bi9j6t-5.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [2131e7ff] GET /assets/manifest-e2fea444.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/manifest-e2fea444.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [98d7bd31] GET /assets/entry.client-Bi9j6t-5.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/entry.client-Bi9j6t-5.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [9ab4fccf] GET /assets/chunk-D4RADZKF-CIysi7rc.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/chunk-D4RADZKF-CIysi7rc.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [036c6f49] GET /assets/root-c6x4cPCp.css started     
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/root-c6x4cPCp.css] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [cdf0a7e2] GET /assets/index-Bo5QaNGC.js started     
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/index-Bo5QaNGC.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [9f5e331a] GET /assets/module-Bb4MTOvb.js started    
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [3446bda0] GET /assets/react-redux-DPP3gugq.js started
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [ea8698f1] GET /assets/entry.client-yT7fKS1v.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/module-Bb4MTOvb.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/react-redux-DPP3gugq.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/entry.client-yT7fKS1v.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [9ab4fccf] GET /assets/chunk-D4RADZKF-CIysi7rc.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/chunk-D4RADZKF-CIysi7rc.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [036c6f49] GET /assets/root-c6x4cPCp.css completed   
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/root-c6x4cPCp.css HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [cdf0a7e2] GET /assets/index-Bo5QaNGC.js completed   
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/index-Bo5QaNGC.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [9f5e331a] GET /assets/module-Bb4MTOvb.js completed  
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/module-Bb4MTOvb.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [3446bda0] GET /assets/react-redux-DPP3gugq.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/react-redux-DPP3gugq.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [ea8698f1] GET /assets/entry.client-yT7fKS1v.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/entry.client-yT7fKS1v.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [eef3f0cc] GET /assets/useQuery-Cn0mo18s.js started  
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [bb3ca1ec] GET /assets/use-config-G3drh-JS.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/useQuery-Cn0mo18s.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/use-config-G3drh-JS.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [b18d934c] GET /assets/auth-context-BjSUqFhD.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/auth-context-BjSUqFhD.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [bb3ca1ec] GET /assets/use-config-G3drh-JS.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/use-config-G3drh-JS.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [eef3f0cc] GET /assets/useQuery-Cn0mo18s.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/useQuery-Cn0mo18s.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [777d9b73] GET /assets/index-2lWeqSfW.js started     
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [b18d934c] GET /assets/auth-context-BjSUqFhD.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/auth-context-BjSUqFhD.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/index-2lWeqSfW.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [1d08380d] GET /assets/mutation-jMzzEjVa.js started  
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/mutation-jMzzEjVa.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [f133d1ea] GET /assets/redux-toolkit.modern-C17kwIqd.js started
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [5bedd7ef] GET /assets/infiniteQueryBehavior-UXf32nvh.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/redux-toolkit.modern-C17kwIqd.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/infiniteQueryBehavior-UXf32nvh.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [bc6e773a] GET /assets/browser-slice-CaF_4oAh.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/browser-slice-CaF_4oAh.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [777d9b73] GET /assets/index-2lWeqSfW.js completed   
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/index-2lWeqSfW.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [1d08380d] GET /assets/mutation-jMzzEjVa.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/mutation-jMzzEjVa.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [7fb368cb] GET /assets/agent-state-u5yf9HVO.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/agent-state-u5yf9HVO.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [f133d1ea] GET /assets/redux-toolkit.modern-C17kwIqd.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/redux-toolkit.modern-C17kwIqd.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [5bedd7ef] GET /assets/infiniteQueryBehavior-UXf32nvh.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/infiniteQueryBehavior-UXf32nvh.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [bc6e773a] GET /assets/browser-slice-CaF_4oAh.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/browser-slice-CaF_4oAh.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [7fb368cb] GET /assets/agent-state-u5yf9HVO.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/agent-state-u5yf9HVO.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [80b03a4f] GET /assets/initial-query-slice-D3gxAMHk.js started
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [132e266c] GET /assets/preview-slice-Bc4m-GLE.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/initial-query-slice-D3gxAMHk.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/preview-slice-Bc4m-GLE.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [8ca976f8] GET /assets/retrieve-axios-error-message-DzCYxLiS.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/retrieve-axios-error-message-DzCYxLiS.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [eacfc54b] GET /assets/custom-toast-handlers-zh8X9gbq.js started
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [9eb0bd14] GET /assets/index-xuUwGUeB.js started     
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/custom-toast-handlers-zh8X9gbq.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/index-xuUwGUeB.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [132e266c] GET /assets/preview-slice-Bc4m-GLE.js completed
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/preview-slice-Bc4m-GLE.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [b4b76e0a] GET /assets/open-hands-axios-BIQmBdII.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/open-hands-axios-BIQmBdII.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [80b03a4f] GET /assets/initial-query-slice-D3gxAMHk.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/initial-query-slice-D3gxAMHk.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [9eb0bd14] GET /assets/index-xuUwGUeB.js completed   
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/index-xuUwGUeB.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [8ca976f8] GET /assets/retrieve-axios-error-message-DzCYxLiS.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/retrieve-axios-error-message-DzCYxLiS.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [eacfc54b] GET /assets/custom-toast-handlers-zh8X9gbq.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/custom-toast-handlers-zh8X9gbq.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [b4b76e0a] GET /assets/open-hands-axios-BIQmBdII.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/open-hands-axios-BIQmBdII.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [b844d708] GET /assets/i18nInstance-DBIXdvxg.js started
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [81483da8] GET /assets/open-hands-K6lCoGk5.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/i18nInstance-DBIXdvxg.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/open-hands-K6lCoGk5.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [e079f555] GET /assets/root-sEUwCidL.js started      
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [ca827e39] GET /assets/with-props-BdBXue3J.js started
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/root-sEUwCidL.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /assets/with-props-BdBXue3J.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [b844d708] GET /assets/i18nInstance-DBIXdvxg.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/i18nInstance-DBIXdvxg.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [81483da8] GET /assets/open-hands-K6lCoGk5.js completed
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/open-hands-K6lCoGk5.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [ca827e39] GET /assets/with-props-BdBXue3J.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/with-props-BdBXue3J.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [e079f555] GET /assets/root-sEUwCidL.js completed    
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/root-sEUwCidL.js HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [2b79c217] GET /locales/en/translation.json started  
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /locales/en/translation.json] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:228 - [GET /locales/en/translation.json] [Client: 172.19.0.1] No valid Authorization header found.
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [2b79c217] GET /locales/en/translation.json completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /locales/en/translation.json HTTP/1.1" 200 OK
kooder-app       | 09:52:21 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [13a22d59] GET /android-chrome-192x192.png started   
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:200 - [GET /android-chrome-192x192.png] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:21 - openhands:WARNING: middleware.py:228 - [GET /android-chrome-192x192.png] [Client: 172.19.0.1] No valid Authorization header found.
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [13a22d59] GET /android-chrome-192x192.png completed 
kooder-app       | INFO:     172.19.0.1:38158 - "GET /android-chrome-192x192.png HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [494e1bf9] GET /site.webmanifest started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /site.webmanifest] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:228 - [GET /site.webmanifest] [Client: 172.19.0.1] No valid Authorization header found.
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [a0872e07] GET /assets/route-CeagvNWd.js started     
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/route-CeagvNWd.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [e5c53262] GET /assets/route-BazQkkuI.js started     
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/route-BazQkkuI.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [494e1bf9] GET /site.webmanifest completed
kooder-app       | INFO:     172.19.0.1:38176 - "GET /site.webmanifest HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [e5c53262] GET /assets/route-BazQkkuI.js completed   
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/route-BazQkkuI.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [a0872e07] GET /assets/route-CeagvNWd.js completed   
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/route-CeagvNWd.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [d1ffce32] GET /assets/declaration-tdZZUNeg.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/declaration-tdZZUNeg.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [d71b33c0] GET /assets/useTranslation-B5GiAxUI.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/useTranslation-B5GiAxUI.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [23d62975] GET /assets/agent-tools-dropdown-DERBQ7mR.js started
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [eac0cd0e] GET /assets/loading-spinner-DXz9C3Xp.js started
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [f44aa850] GET /assets/brand-button-B7FkIi1u.js started
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [cfc19d81] GET /assets/useMutation-Cv3NwQ5w.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/agent-tools-dropdown-DERBQ7mR.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/loading-spinner-DXz9C3Xp.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/brand-button-B7FkIi1u.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/useMutation-Cv3NwQ5w.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [eac0cd0e] GET /assets/loading-spinner-DXz9C3Xp.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/loading-spinner-DXz9C3Xp.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [d1ffce32] GET /assets/declaration-tdZZUNeg.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/declaration-tdZZUNeg.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [cfc19d81] GET /assets/useMutation-Cv3NwQ5w.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/useMutation-Cv3NwQ5w.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [23d62975] GET /assets/agent-tools-dropdown-DERBQ7mR.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/agent-tools-dropdown-DERBQ7mR.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [f44aa850] GET /assets/brand-button-B7FkIi1u.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/brand-button-B7FkIi1u.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [d71b33c0] GET /assets/useTranslation-B5GiAxUI.js completed
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/useTranslation-B5GiAxUI.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [ada8e0e5] GET /assets/utils-CAAs7txt.js started     
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/utils-CAAs7txt.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [4e005264] GET /assets/chunk-DNIGSRME-B9tHpL8S.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/chunk-DNIGSRME-B9tHpL8S.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [5f1ab817] GET /assets/github-logo-D3noQNqA.js started
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [d594f4d8] GET /assets/index-QuFOcFa_.js started     
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/github-logo-D3noQNqA.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/index-QuFOcFa_.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [230d82b8] GET /assets/index-CR2qEEnf.js started     
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/index-CR2qEEnf.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [b4e3a978] GET /assets/objectWithoutPropertiesLoose-Cv5OCJ0e.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/objectWithoutPropertiesLoose-Cv5OCJ0e.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [ada8e0e5] GET /assets/utils-CAAs7txt.js completed   
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/utils-CAAs7txt.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [4e005264] GET /assets/chunk-DNIGSRME-B9tHpL8S.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/chunk-DNIGSRME-B9tHpL8S.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [d594f4d8] GET /assets/index-QuFOcFa_.js completed   
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/index-QuFOcFa_.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [5f1ab817] GET /assets/github-logo-D3noQNqA.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/github-logo-D3noQNqA.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [230d82b8] GET /assets/index-CR2qEEnf.js completed   
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/index-CR2qEEnf.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [b4e3a978] GET /assets/objectWithoutPropertiesLoose-Cv5OCJ0e.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/objectWithoutPropertiesLoose-Cv5OCJ0e.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [f35dbe5a] GET /assets/arrow-send-DUmHrb4y.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/arrow-send-DUmHrb4y.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [91653ccf] GET /assets/use-settings-CxyR1ERP.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/use-settings-CxyR1ERP.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [22b6c77e] GET /assets/use-save-settings-D_Exg2nr.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/use-save-settings-D_Exg2nr.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [c8562bc3] GET /assets/useOverlayTriggerState-slZT5V1u.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/useOverlayTriggerState-slZT5V1u.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [f6d670de] GET /assets/iconBase-DK4fs1c7.js started  
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/iconBase-DK4fs1c7.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [f35dbe5a] GET /assets/arrow-send-DUmHrb4y.js completed
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/arrow-send-DUmHrb4y.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [91653ccf] GET /assets/use-settings-CxyR1ERP.js completed
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/use-settings-CxyR1ERP.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [22b6c77e] GET /assets/use-save-settings-D_Exg2nr.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/use-save-settings-D_Exg2nr.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [5c50646b] GET /assets/use-end-session-DHYCv-QG.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/use-end-session-DHYCv-QG.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [c8562bc3] GET /assets/useOverlayTriggerState-slZT5V1u.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/useOverlayTriggerState-slZT5V1u.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [348a283b] GET /assets/kooder-CkpD4qWs.js started    
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/kooder-CkpD4qWs.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [f6d670de] GET /assets/iconBase-DK4fs1c7.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/iconBase-DK4fs1c7.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [789d9827] GET /assets/settings-ZGg1QNgV.js started  
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/settings-ZGg1QNgV.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [0517da2d] GET /assets/modal-backdrop-CaX2xtJ_.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/modal-backdrop-CaX2xtJ_.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [5c50646b] GET /assets/use-end-session-DHYCv-QG.js completed
kooder-app       | INFO:     172.19.0.1:38158 - "GET /assets/use-end-session-DHYCv-QG.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [348a283b] GET /assets/kooder-CkpD4qWs.js completed  
kooder-app       | INFO:     172.19.0.1:38168 - "GET /assets/kooder-CkpD4qWs.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [454617f6] GET /assets/handle-capture-consent-CsuPtN4a.js started
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:386 - 🔍 REQUEST_TRACKING: [733ccf01] GET /assets/use-balance-DoCBoUQ7.js started
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/handle-capture-consent-CsuPtN4a.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:WARNING: middleware.py:200 - [GET /assets/use-balance-DoCBoUQ7.js] [Client: 172.19.0.1] Authorization header IS MISSING!
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [789d9827] GET /assets/settings-ZGg1QNgV.js completed
kooder-app       | INFO:     172.19.0.1:38146 - "GET /assets/settings-ZGg1QNgV.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [0517da2d] GET /assets/modal-backdrop-CaX2xtJ_.js completed
kooder-app       | INFO:     172.19.0.1:38140 - "GET /assets/modal-backdrop-CaX2xtJ_.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [454617f6] GET /assets/handle-capture-consent-CsuPtN4a.js completed
kooder-app       | INFO:     172.19.0.1:38128 - "GET /assets/handle-capture-consent-CsuPtN4a.js HTTP/1.1" 200 OK
kooder-app       | 09:52:22 - openhands:INFO: middleware.py:394 - 🔍 REQUEST_TRACKING: [733ccf01] GET /assets/use-balance-DoCBoUQ7.js completed
kooder-app       | INFO:     172.19.0.1:38114 - "GET /assets/use-balance-DoCBoUQ7.js HTTP/1.1" 200 OK
'''

tell me if you need other files to inspcet them, openhands\server\middleware.py:-

'''
# FILE STATUS: COMPLETE
# Path: openhands/server/middleware.py
# Action: UPDATE
# Changes:
#   1) In AttachConversationMiddleware.dispatch, call call_next(request) first (provided _should_attach is true),
#      then attempt _attach_conversation afterward, skipping the previous early‑return on 404.
#   2) In _attach_conversation, remove returning a JSONResponse(404); simply log the failure and return None,
#      letting the endpoint or logs handle it gracefully.
#   3) In _should_attach, add logging to read and report request.state.user_id before setting attach_user_id.
#   4) In _attach_conversation, read 'user_id' directly from request.state.user_id instead of attach_user_id
#   5) Added comprehensive structured logging across all middleware to match the Strategic Logging Framework.

import asyncio
import traceback
import json  # For logging JWT payload
from collections import defaultdict
from datetime import datetime, timedelta
from types import MappingProxyType
from typing import Callable, Mapping, Any
from urllib.parse import urlparse

from fastapi import Request, status, HTTPException  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint  # type: ignore
from starlette.requests import Request as StarletteRequest  # type: ignore
from starlette.responses import Response  # type: ignore
from starlette.types import ASGIApp, Receive, Scope, Send  # type: ignore
from pydantic import SecretStr, BaseModel  # type: ignore

from supabase import AsyncClient  # type: ignore
from gotrue.errors import AuthApiError  # type: ignore

from openhands.core.logger import openhands_logger as logger
from openhands.server import shared
from openhands.server.types import SessionMiddlewareInterface
from openhands.integrations.provider import ProviderToken, ProviderType, PROVIDER_TOKEN_TYPE
from openhands.storage.waitlist_store import get_waitlist_store  # WAITLIST ENABLED


# ---------------------------------------------------------------------------
#  Supabase client helper
# ---------------------------------------------------------------------------
async def _get_supabase() -> AsyncClient:
    """Gets the globally initialized Supabase client."""
    # logger.debug("_get_supabase (middleware): Attempting to retrieve global Supabase client.")
    from openhands.server.shared import get_supabase as get_global_supabase

    client = await get_global_supabase()
    if client is None:
        logger.error("_get_supabase (middleware): Global Supabase client is None.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication service unavailable.",
        )
    if not isinstance(client, AsyncClient):
        logger.error(
            f"_get_supabase (middleware): Incorrect global client type: {type(client)}. Expected AsyncClient."
        )
        raise HTTPException(status_code=500, detail="Internal auth config error.")
    # logger.debug("_get_supabase (middleware): Retrieved valid global Supabase client.")
    return client



# ---------------------------------------------------------------------------
#  Cache‑control middleware
# ---------------------------------------------------------------------------
class CacheControlMiddleware(BaseHTTPMiddleware):
    """Sets Cache‑Control headers."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        path = request.url.path

        if path.startswith("/assets"):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            # logger.debug(f"CacheControlMiddleware: Applied immutable cache policy for asset path: {path}")
        else:
            response.headers.setdefault("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
            response.headers.setdefault("Pragma", "no-cache")
            response.headers.setdefault("Expires", "0")
            # logger.debug(f"CacheControlMiddleware: Applied no-cache policy for path: {path}")
        return response


# ---------------------------------------------------------------------------
#  Simple in‑memory rate‑limiter
# ---------------------------------------------------------------------------
class InMemoryRateLimiter:
    """Basic in‑memory rate limiter."""

    def __init__(self, requests: int = 50, seconds: int = 5, sleep_seconds: int = 0):
        self.requests = requests
        self.seconds = seconds
        self.sleep_seconds = sleep_seconds
        self.history = defaultdict(list)

    def _clean_old_requests(self, key: str) -> None:
        now = datetime.now()
        cutoff = now - timedelta(seconds=self.seconds)
        initial_count = len(self.history[key])
        self.history[key] = [ts for ts in self.history[key] if ts > cutoff]
        cleaned_count = len(self.history[key])
        if initial_count != cleaned_count:
            logger.debug(
                f"InMemoryRateLimiter: Cleaned {initial_count-cleaned_count} old requests for key: {key}"
            )

    async def __call__(self, request: Request) -> bool:
        key = request.client.host if request.client else "unknown_client"
        now = datetime.now()
        self._clean_old_requests(key)
        self.history[key].append(now)

        request_count = len(self.history[key])
        # logger.debug(
        #     f"InMemoryRateLimiter: Request count for key {key}: {request_count}/{self.requests} (window: {self.seconds}s)"
        # )
        if request_count > self.requests * 2:
            logger.warning(f"Rate limit exceeded (block): {key}, count: {request_count}/{self.requests*2}")
            return False
        elif request_count > self.requests:
            if self.sleep_seconds > 0:
                logger.warning(
                    f"Rate limit exceeded (sleep): {key}, count: {request_count}/{self.requests}. "
                    f"Sleeping for {self.sleep_seconds}s."
                )
                await asyncio.sleep(self.sleep_seconds)
                return True
            else:
                logger.warning(f"Rate limit exceeded (block - no sleep): {key}, count: {request_count}")
                return False
        return True


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies rate limiting."""

    def __init__(self, app: ASGIApp, rate_limiter: InMemoryRateLimiter):
        super().__init__(app)
        self.rate_limiter = rate_limiter

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if not self.is_rate_limited_request(request):
            # logger.debug(f"RateLimitMiddleware: Skipping rate limit check for path: {request.url.path}")
            return await call_next(request)

        # logger.debug(f"RateLimitMiddleware: Applying rate limit check for path: {request.url.path}")
        ok = await self.rate_limiter(request)
        if not ok:
            retry_after = (
                str(max(1, self.rate_limiter.sleep_seconds)) if self.rate_limiter.sleep_seconds > 0 else "1"
            )
            # logger.debug(
            #     f"RateLimitMiddleware: Blocking request due to rate limit exceeded for client: "
            #     f"{request.client.host if request.client else 'unknown'}"
            # )
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"message": "Too many requests"},
                headers={"Retry-After": retry_after},
            )
        # logger.debug(
        #     f"RateLimitMiddleware: Request passed rate limit check for client: "
        #     f"{request.client.host if request.client else 'unknown'}"
        # )
        return await call_next(request)

    def is_rate_limited_request(self, request: Request) -> bool:
        path = request.url.path
        return not (
            path.startswith(("/assets", "/favicon.ico")) or request.method == "OPTIONS"
        )


# ---------------------------------------------------------------------------
#  Supabase authentication middleware (extended logging)
# ---------------------------------------------------------------------------
class SupabaseAuthMiddleware(BaseHTTPMiddleware):
    """Verifies Supabase JWT and logs info. Relies on frontend sending provider tokens."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        method = request.method
        client_host = request.client.host if request.client else "unknown"
        log_prefix = f"[{method} {path}] [Client: {client_host}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware dispatch ENTRY")

        received_headers = dict(request.headers)
        # logger.debug(f"{log_prefix} Received Headers: {received_headers}")  # CORE LOG 1
        auth_header_present = "authorization" in received_headers
        # logger.debug(f"{log_prefix} 'authorization' header present: {auth_header_present}")  # CORE LOG 2
        if auth_header_present:
            logger.debug(
                f"{log_prefix} Authorization Header Value: {received_headers.get('authorization')}"
            )  # CORE LOG 3
        else:
            logger.warning(f"{log_prefix} Authorization header IS MISSING!")  # CORE LOG 4

        public_paths = ["/api/options/config"]

        # Allow public paths and OPTIONS
        if request.method == "OPTIONS" or path in public_paths or path.startswith(("/assets", "/favicon.ico")):
            if request.method == "OPTIONS":
                logger.debug(f"{log_prefix} Allowing OPTIONS request, Origin: {request.headers.get('origin')}")
            else:
                logger.debug(f"{log_prefix} Allowing public path/asset request")
            return await call_next(request)

        # -------------------------------------------------------------------
        #  Extract token
        # -------------------------------------------------------------------
        token = None
        auth_header = received_headers.get("authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            # logger.debug(f"{log_prefix} Token found in Authorization header.")
        elif path.startswith("/api/conversations/") and request.method == "GET":
            token_from_query = request.query_params.get("token")
            if token_from_query:
                token = token_from_query
                logger.warning(f"{log_prefix} Token NOT found in header, using fallback from query parameter!")
            else:
                logger.warning(f"{log_prefix} Token NOT found in header OR query parameter fallback.")
        else:
            logger.warning(f"{log_prefix} No valid Authorization header found.")

        requires_auth = self._requires_auth(request)
        if token is None:
            if requires_auth:
                logger.warning(f"{log_prefix} Auth required, but no token found. Returning 401.")
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": "Authentication required"}
                )
            request.state.user_id = None
            request.state.provider_tokens = MappingProxyType({})
            return await call_next(request)

        # logger.debug(f"{log_prefix} Token obtained. Proceeding to verification.")
        try:
            # ----------------------------------------------------------------
            #  Verify token via Supabase
            # ----------------------------------------------------------------
            # logger.debug(f"{log_prefix} Attempting to get Supabase client for verification.")
            supabase_client = await _get_supabase()
            # logger.debug(f"{log_prefix} Verifying Supabase token...")
            response = await supabase_client.auth.get_user(token)
            user = response.user
            # logger.debug(f"{log_prefix} Supabase get_user response: {'User found' if user else 'User not found'}")

            if not user:
                logger.warning(f"{log_prefix} Supabase token verification failed for token: {token[:10]}...")
                if requires_auth:
                    return JSONResponse(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        content={"error": "Invalid or expired token"},
                    )
                request.state.user_id = None
                request.state.provider_tokens = MappingProxyType({})
                return await call_next(request)

            user_id = str(user.id)
            user_email = user.email
            # logger.debug(f"{log_prefix} Authenticated user_id: {user_id}. Attaching to request.state.")
            request.state.user_id = user_id

            # --------------------------------------------------------------
            # Waitlist approval check - ENABLED
            # --------------------------------------------------------------
            if user_email and requires_auth:
                # Skip heavy endpoints that don't need approval check
                if path.startswith("/api/conversations/") and request.method == "GET":
                    # Conversation endpoints have their own access control
                    pass
                elif path.startswith("/api/github/installation"):
                    # GitHub installation binding doesn't need approval check
                    pass
                else:
                    try:
                        waitlist_store = get_waitlist_store()
                        is_approved = await waitlist_store.is_email_approved(user_email)

                        if not is_approved:
                            # This should rarely happen if login page is working correctly
                            # It's a safety net for direct API access attempts
                            logger.warning(f"{log_prefix} User {user_email} authenticated but not approved in waitlist (shouldn't happen with proper login flow)")
                            return JSONResponse(
                                status_code=status.HTTP_403_FORBIDDEN,
                                content={
                                    "error": "Account pending approval",
                                    "message": "Your account needs approval. This shouldn't happen - please contact support.",
                                    "user_email": user_email,
                                    "approval_status": "pending"
                                }
                            )

                        # User is approved, continue normally
                        logger.debug(f"{log_prefix} User {user_email} is approved for access")

                    except Exception as e:
                        logger.error(f"{log_prefix} Error checking waitlist approval for {user_email}: {e}")
                        # If there's an error checking approval, allow access (fail open)
                        # This prevents breaking the system if DB is down
                        pass

            # --------------------------------------------------------------
            #  Provider tokens passed via custom headers
            # --------------------------------------------------------------
            provider_tokens_map: dict[ProviderType, ProviderToken] = {}
            for header_name, ptype in [
                ("x-github-token", ProviderType.GITHUB),
                ("x-gitlab-token", ProviderType.GITLAB),
            ]:
                token_val = received_headers.get(header_name)
                if token_val:
                    if token_val.strip():
                        provider_tokens_map[ptype] = ProviderToken(token=SecretStr(token_val), user_id=user_id)
                        # logger.debug(f"{log_prefix} Added {ptype.value} token to request state for user {user_id}.")
                    else:
                        logger.warning(
                            f"{log_prefix} {header_name} header was present but empty for user {user_id}."
                        )

            request.state.provider_tokens = MappingProxyType(provider_tokens_map)
            log_token_presence = {p.value: (pt.token is not None) for p, pt in provider_tokens_map.items()}
            # logger.debug(f"{log_prefix} provider_tokens: {log_token_presence}")

        except AuthApiError as e:
            logger.warning(f"{log_prefix} Supabase Auth API error: {e.message}")
            if requires_auth:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED, content={"error": f"Auth error: {e.message}"}
                )
        except HTTPException as e:
            logger.error(f"{log_prefix} HTTPException during auth: {e.status_code} - {e.detail}")
            return JSONResponse(status_code=e.status_code, content={"error": e.detail})
        except Exception as e:
            logger.error(
                f"{log_prefix} Unexpected error during Supabase auth middleware: {e}", exc_info=True
            )
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content={"error": "Internal server error during authentication"},
            )

        # logger.debug(f"{log_prefix} Authentication successful, proceeding to next handler.")
        return await call_next(request)

    # --------------------------- helpers --------------------------- #
    def _requires_auth(self, request: Request) -> bool:
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"

        # logger.debug(f"{log_prefix} SupabaseAuthMiddleware._requires_auth: Checking auth requirement.")
        protected_paths = {
            "/api/settings": ["GET", "POST"],
            "/api/github": ["GET", "POST"],
            "/api/gitlab": ["GET", "POST"],
            "/api/billing": ["GET", "POST"],
            "/api/conversations": ["GET", "POST"],
            "/api/agent-config": ["GET", "POST"],
        }
        protected_prefixes = ["/api/conversations/"]

        if any(path.startswith(p) for p in protected_prefixes):
            return True
        return path in protected_paths and method in protected_paths[path]

# ---------------------------------------------------------------------------
#  Conversation‑attachment middleware
# ---------------------------------------------------------------------------
import uuid

class AttachConversationMiddleware(SessionMiddlewareInterface, BaseHTTPMiddleware):
    """Attaches the conversation object to the request state if applicable."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = str(uuid.uuid4())[:8]
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path}]"
        
        logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} started")
        
        # Add verification log
        logger.debug(f"🐬verify_fixes: AttachConversationMiddleware processing {method} {path}")

        # Skip if we shouldn't attach
        if not self._should_attach(request):
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            return response

        sid = getattr(request.state, "sid", "N/A")
        
        # CRITICAL FIX: NO DETACHING FOR HTTP REQUESTS
        # Only WebSocket disconnect should detach conversations
        response: Response | None = None
        try:
            # Try to attach the conversation
            attachment_success = await self._attach_conversation(request)
            
            if attachment_success:
                logger.debug(f"🐬verify_fixes: Successfully attached conversation {sid} for {method} request")
            else:
                logger.warning(f"🐬verify_fixes: Failed to attach conversation {sid} for {method} request")
                # Allow downstream handlers to run (for container creation)
            
            # Call next handler
            response = await call_next(request)
            logger.info(f"🔍 REQUEST_TRACKING: [{request_id}] {method} {path} completed")
            
            # CRITICAL VERIFICATION LOG
            logger.debug(f"🐬verify_fixes: {method} request completed for {sid} - NOT DETACHING (fix applied)")

        except Exception as e:
            logger.error(f"{log_prefix} AttachConversationMiddleware: Downstream exception: {e}", exc_info=True)
            raise
        finally:
            # Verification that we're NOT detaching
            if hasattr(request.state, "conversation"):
                logger.debug(f"🐬verify_fixes: Conversation {sid} remains attached after {method} request (correct behavior)")
            # REMOVED: Do NOT detach after HTTP requests!
            # Detaching should only happen on WebSocket disconnect
            # The conversation reference in request.state will be garbage collected
            pass

        return response

    # Keep all other methods unchanged (_should_attach, _attach_conversation, etc.)
    def _should_attach(self, request: Request) -> bool:
        path = request.url.path
        method = request.method

        if method == "OPTIONS":
            return False

        if not path.startswith("/api/conversations/"):
            return False

        parts = path.split("/")
        if len(parts) < 4 or parts[1:3] != ["api", "conversations"]:
            return False

        conversation_id = parts[3]
        if not conversation_id or "/" in conversation_id or conversation_id == "zip-directory":
            return False

        # Try to get user_id from different sources
        user_id = None
        
        # 1. First try user_id from state (set by SupabaseAuthMiddleware)
        user_id_from_state = getattr(request.state, "user_id", None)
        if user_id_from_state:
            user_id = user_id_from_state
        
        # 2. Try to get from query params (for GET requests)
        elif method == "GET" and "user_id" in request.query_params:
            user_id = request.query_params.get("user_id")
        
        # Store in request state for later use
        request.state.sid = conversation_id
        request.state.attach_user_id = user_id
        
        return True

    async def _attach_conversation(self, request: Request) -> bool:
        """Attach conversation using sid + user_id."""
        sid = getattr(request.state, "sid", None)
        path = request.url.path
        method = request.method
        log_prefix = f"[{method} {path} SID={sid}]"

        # Get user_id from multiple sources
        user_id = getattr(request.state, "attach_user_id", None)
        
        if not user_id:
            user_id = getattr(request.state, "user_id", None)
            
        # If still no user_id, try Authorization header
        if not user_id and "authorization" in request.headers:
            try:
                auth_header = request.headers.get("authorization")
                if auth_header and auth_header.startswith("Bearer "):
                    token = auth_header.split(" ")[1]
                    
                    from openhands.server.shared import get_supabase
                    supabase = await get_supabase()
                    if supabase:
                        response = await supabase.auth.get_user(token)
                        if response and response.user:
                            user_id = str(response.user.id)
                            request.state.user_id = user_id
            except Exception as e:
                logger.warning(f"{log_prefix} Failed to extract user_id from token: {e}")

        if not sid:
            logger.error(f"{log_prefix} _attach_conversation called without SID.")
            return False

        try:
            from openhands.server import shared
            conversation_manager = getattr(shared, "conversation_manager")
            if not conversation_manager:
                logger.error(f"{log_prefix} Conversation Manager not initialized.")
                return False

            conversation = await conversation_manager.attach_to_conversation(sid, user_id=user_id)
            if not conversation:
                logger.warning(f"{log_prefix} Conversation not found or access denied.")
                return False

            request.state.conversation = conversation
            return True

        except Exception as e:
            logger.error(f"{log_prefix} Error attaching conversation: {e}", exc_info=True)
            return False

    async def _detach_session(self, request: Request) -> None:
        conversation = getattr(request.state, "conversation", None)
        path = request.url.path
        method = request.method
        sid = getattr(request.state, "sid", "N/A")
        log_prefix = f"[{method} {path} SID={sid}]"

        if not conversation:
            # logger.debug(f"{log_prefix} No conversation to detach.")
            return

        try:
            conversation_manager = getattr(shared, "conversation_manager", None)
            if conversation_manager:
                await conversation_manager.detach_from_conversation(conversation)
                # logger.debug(f"{log_prefix} Detached via manager.")
            else:
                logger.error(f"{log_prefix} Conversation Manager not found during detach.")

        except Exception as e:
            logger.error(f"{log_prefix} Error detaching conversation: {e}", exc_info=True)
        finally:
            if hasattr(request.state, "conversation"):
                delattr(request.state, "conversation")
                # logger.debug(f"{log_prefix} Conversation object removed from request state.")
'''

docker compose(this is my production file that I use):-

'''
services:
  reverse-proxy:
    image: nginx:latest
    network_mode: host
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - kooder
      
  kooder:
    image: ahmedatefabdelaziz62054/atef_hands:1.3
    container_name: kooder-app
    environment:
      # Critical: Disable EC2 metadata to force credential usage
      AWS_EC2_METADATA_DISABLED: "true"
      
      # Workspace configuration
      WORKSPACE_BASE: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH: "/opt/workspace_base"
      WORKSPACE_MOUNT_PATH_IN_SANDBOX: "/workspace"
      
      # GitHub
      GITHUB_APP_CLIENT_ID: 'Ov23lizmwDn6OnQIRQLY'
      GITHUB_APP_ID: '1312266'
      GITHUB_APP_SLUG: 'kooder-ai'
      GITHUB_APP_PRIVATE_KEY: '-----BEGIN RSA PRIVATE KEY-----
MIIEpQIBAAKCAQEAyKERy6BJzMSxVsK2dxoXycjih3GvomViDK0+hvPioCe2qsO3
2VkkvcDPTmMNlIjTLjInjbKLeuE/THG0n2ImenI+WF8blns+O7RNo7MDVXo3zIIx
nK8/jmb2dxx0w8UV0E+B2wbILYB6eOVKP6PA2vjjd9a80Xmf2Vxkasojl4DB6NCH
lJwUG+doTNNxJAQGoiRUG+E8je3c4vN92h6nKp1rzjdi8nEEqURMlpo00g1K4wM9
ShEr5j++4ss4WBJ1i/v8V0NDHN+MpdSW8xOXOIzdFNwV3xqZegCMcAxqAdVMactn
Ft+R1iQ8YVDAycn0/DaPh4oQcM15ufNstcGVrwIDAQABAoIBABmAL4zcQMUgMxI+
CYc179QcDn78ukA/9qh51Lq+gQ2uPo+R9OpRZFQiD7d865r3kTAL++8MxKHHw43p
3fVsOkvR/Y6p+A22eICKOFwYQtI4iKMb4UZzF/b3q1gUa9r+T/l8QZsfT45JCEgZ
jMht/fNXM0JmLvXJKcIs9i6EpuV4pI88CJpNSsWPF//QfoYMxyOLahZbb06ZxWn6
c6qX9vA1Pyb4ofF9txFpnwnIsqptxK1Zwm9AEgFsDy4bMM/TYPwBtXYPEyHWi8eN
15X7DntxL9OCePL4FtOYuWxdCBupTFy2B3eSkWRGSVWjORGPJm998lHobjFGIkDA
B5KdpAECgYEA5W2yazRyVXm9eLFErYHXTexyf1dQciUCcjBvyWZaPJEiSch6DgeF
J+JxuF+0E4SmmXo8O+ajD8RiSm0xfX2f/3mkLePqCKz/wUs9sq/37NhrP18SbkLT
Af4pmYU6istY52QcXXMaqhsMbKA580dY0h/qeDGsdpAaFwRoCXxJcwECgYEA392B
EuZX7ttkN8z1xLkfWOBlQe+bAQz/NTsXyLQSD4DzcFJUwJmNf0EdrMHRKCbZeZCn
isrMS+fm5ua+04fk8eFVnC4AAa1ZQpeS7EILHglafkfBxe3+4qoi40WWyjtr3CPp
i+U6VZqG1B7d7SPHnfRRccEZKD0iKMhIUd8j+K8CgYEAv7U8AwyeBQJm6jTl+D2o
lPpgajuhgt+d/aCvqBCYkkeL6S9Vned2wm8bKz79D9omA9T6A+uikYg9wYcgdYXF
bgpMv/PUGU/FndSrR2Z2ujfU1e0xT2UTQHUKebezxUpJjYA/m26U91MGvLXd9oTF
mT8GA00umRusUVNjQ5nRHgECgYEAv99PIM7SsUPTKsx+HYV5q6hwwUnHdegY2Rvz
767/B9DDVhMK1yUFFPvPnmFkjmB1526nWxskbS6vRlqhVhZUkUhMIxd+I/Ha3muh
nuOgObdUm4WPPMEWxFmEm3zqmBzD/qO9KY1oKTTPuQFXv0f6cJSWNcSGdmmnXIMF
ET8KyrsCgYEAo8vcbu9PMBBcLzyBnWwlcsS43BmLNMNX1hupkpysGa0zbtx0wEtN
izCZu311kLIpoFUFX3ZHc/BkoMFVieTS6MIm7b4H98iBoVDJyDy5nFxmedjyPMcJ
R3ePyxxqF5PC3NqEQ4d0TIBop0ovP2YaqAyNB3t6THh/H6a01UaK0p0=
-----END RSA PRIVATE KEY-----
'
      # Supabase
      SUPABASE_URL: "https://itfmemhnvkilnfqdmaye.supabase.co"
      SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMjAxNzY0OCwiZXhwIjoyMDM3NTkzNjQ4fQ.Di9NYjxF-eVBJ-7h5oE7f3LkH9afqvdowyNTT6lkFxg'
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjIwMTc2NDgsImV4cCI6MjAzNzU5MzY0OH0.KEXgWSNZ2mj5RGwxPMZrHayYx6FzYtBg0S6WL2vpxLs'
      
      # S3 Configuration (eu-west-3) - Use specific env vars
      AWS_ACCESS_KEY_ID: "AKIAZ25BUURJM66T76NH"
      AWS_SECRET_ACCESS_KEY: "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"
      AWS_S3_ENDPOINT: "https://s3.us-west-1.amazonaws.com"
      AWS_S3_SECURE: "true"
      AWS_S3_BUCKET: "kooder-s33"
      AWS_REGION: "us-west-1"
      
      # App settings
      APP_MODE: "saas"
      MY_DOMAIN: "https://kooder.dev"
      LOG_TO_FILE: "true"
      ENABLE_BILLING: "true"
      HIDE_LLM_SETTINGS: "true"
      
      # API Keys
      GOOGLE_API_KEY: "AIzaSyCrmXCIjgNw56kIsdSa0fCwHJScWTCnmXI"
      ANTHROPIC_API_KEY: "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"
      OPENAI_API_KEY: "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"
      AZURE_OPENAI_API_KEY: "8R7nrZQJFLfQePWughSqLS5GyDCb45S2souaI4F9fl1ERqUQstt5JQQJ99BFACF24PCXJ3w3AAABACOGZoYH"
      KIMI_API_KEY: "sk-ZrkKuDqmdRXHfpMxO6YZZedqeU7sJm2LXd43HzhnZMEw9hJN"
      QWEN_API_KEY: "sk-0cf2911b77a742ea8940ec172d84cd6b"
      AZURE_OPENAI_API_KEY_gpt_5: "G9srg2xeW035oLw9IbWDgKVSKCaJZVfIzWrtxizeNnPwLVpLzuT4JQQJ99BHACfhMk5XJ3w3AAAAACOG7bgO"

      # Stripe
      STRIPE_SECRET_KEY: "sk_test_51QsgAr2UAUTfR0cmZX7nEY2NqH4wfV24CCa6NQulE4wr6GpkEKs2tjfLqgLw4YK3yOhDCNIVfRz7NA4SvjgEoxd900Fqt3CREh"
      STRIPE_WEBHOOK_SECRET: "whsec_xAcZKpKZCSXORYXCZ69qugdkIFc9shOG"
      
      # Redis
      REDIS_HOST: "kooder-redis.redis.cache.windows.net:6380" 
      REDIS_PASSWORD: "LMHBo1qUFerR6quw903ps2kZpoIxwNCwXAzCaE2dcUs=" 

      # Logging
     # DEBUG: "true"
      
    ports:
      - "3000:3000"
    extra_hosts:
      - "host.docker.internal:host-gateway"
      - "169.254.169.254:127.0.0.1"  # Block EC2 metadata
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ~/.openhands-state:/.openhands-state
      - /opt/workspace_base:/opt/workspace_base
    pull_policy: always
    stdin_open: true
    tty: true
'''