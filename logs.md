root@ip-172-31-25-86:~# docker ps
CONTAINER ID   IMAGE                                                     COMMAND                  CREATED         STATUS         PORTS                                         NAMES
68d41d34b848   docker.all-hands.dev/all-hands-ai/runtime:0.29-nikolaik   "/openhands/micromam…"   4 minutes ago   Up 4 minutes                                                 openhands-runtime-bd95296c66d34b4a887bd5cbfce064ba
f835696a2496   nginx:latest                                              "/docker-entrypoint.…"   9 minutes ago   Up 9 minutes                                                 root-reverse-proxy-1
aaa067b685ab   ahmedatefabdelaziz62054/atef_hands:1.0                    "/app/entrypoint.sh …"   9 minutes ago   Up 9 minutes   0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp   kooder-app
root@ip-172-31-25-86:~# docker exec -it 68 /bin/bash
root@ip-172-31-25-86:/openhands/code# curl http://localhost:53959
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atef</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #f5f5f5;
        }
        .content {
            font-size: 48px;
            font-weight: bold;
            color: #333;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="content">
        atef
    </div>
</body>
</html>

root@ip-172-31-25-86:~# curl http://localhost:53959
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atef</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #f5f5f5;
        }
        .content {
            font-size: 48px;
            font-weight: bold;
            color: #333;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="content">
        atef
    </div>
</body>
</html>>root@ip-172-31-25-86:~# curl http://3.232.54.166:53959/
curl: (28) Failed to connect to 3.232.54.166 port 53959 after 134313 ms: Couldn't connect to server
root@ip-172-31-25-86:~# docker exec -it aaa /bin/bash
root@aaa067b685ab:/app# curl http://localhost:53959
curl: (7) Failed to connect to localhost port 53959 after 0 ms: Couldn't connect to server
root@aaa067b685ab:/app# 


root@aaa067b685ab:/app# curl http://host.docker.internal:53959
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atef</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #f5f5f5;
        }
        .content {
            font-size: 48px;
            font-weight: bold;
            color: #333;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="content">
        atef
    </div>
</body>
</html>root@aaa067b685ab:/app# curl http://host.docker.internal:53959
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atef</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #f5f5f5;
        }
        .content {
            font-size: 48px;
            font-weight: bold;
            color: #333;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="content">
        atef
    </div>
</body>
</html>
