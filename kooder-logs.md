Now I got this error when I tried to build my image:-
'''
#11 [backend-builder 2/5] RUN apt-get update -y     && apt-get install -y curl make git build-essential jq gettext     && python3 -m pip install poetry --break-system-packages
#11 45.42 
#11 45.43 Successfully installed SecretStorage-3.4.0 anyio-4.11.0 build-1.3.0 cachecontrol-0.14.3 certifi-2025.10.5 cffi-2.0.0 charset_normalizer-3.4.4 cleo-2.1.0 crashtest-0.4.1 cryptography-46.0.3 distlib-0.4.0 dulwich-0.24.6 fastjsonschema-2.21.2 filelock-3.20.0 findpython-0.7.0 h11-0.16.0 httpcore-1.0.9 httpx-0.28.1 idna-3.11 installer-0.7.0 jaraco.classes-3.4.0 jaraco.context-6.0.1 jaraco.functools-4.3.0 jeepney-0.9.0 keyring-25.6.0 more-itertools-10.8.0 msgpack-1.1.2 packaging-25.0 pbs-installer-2025.10.14 pkginfo-1.12.1.2 platformdirs-4.5.0 poetry-2.2.1 poetry-core-2.2.1 pycparser-2.23 pyproject-hooks-1.2.0 rapidfuzz-3.14.1 requests-2.32.5 requests-toolbelt-1.0.0 shellingham-1.5.4 sniffio-1.3.1 tomlkit-0.13.3 trove-classifiers-2025.9.11.17 urllib3-2.5.0 virtualenv-20.35.3 zstandard-0.25.0
#11 45.43 WARNING: Running pip as the 'root' user can result in broken permissions and conflicting behaviour with the system package manager, possibly rendering your system unusable. It is recommended to use a virtual environment instead: https://pip.pypa.io/warnings/venv. Use the --root-user-action option if you know what you are doing and want to suppress this warning.
#11 DONE 46.1s

#26 [backend-builder 3/5] COPY pyproject.toml poetry.lock ./
#26 DONE 0.0s

#27 [backend-builder 4/5] RUN touch README.md
#27 DONE 0.3s

#25 [frontend-builder 6/6] RUN npm run build
#25 ...

#28 [backend-builder 5/5] RUN export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf /tmp/poetry_cache
#28 1.271 Creating virtualenv openhands-ai in /app/.venv
#28 1.956 Installing dependencies from lock file
#28 4.035 
#28 4.036 Package operations: 345 installs, 0 updates, 0 removals
#28 4.036 
#28 4.037   - Installing attrs (25.4.0)
#28 4.040   - Installing rpds-py (0.27.1)
#28 4.255   - Installing referencing (0.37.0)
#28 4.255   - Installing six (1.17.0)
#28 4.295   - Installing jsonschema-specifications (2025.9.1)
#28 4.296   - Installing platformdirs (4.5.0)
#28 4.297   - Installing python-dateutil (2.9.0.post0)
#28 4.299   - Installing traitlets (5.14.3)
#28 4.300   - Installing tzdata (2025.2)
#28 4.651   - Installing jupyter-core (5.9.1)
#28 4.654   - Installing lark (1.3.0)
#28 4.655   - Installing pycparser (2.23)
#28 4.657   - Installing jsonschema (4.25.1)
#28 4.657   - Installing arrow (1.4.0)
#28 4.658   - Installing fastjsonschema (2.21.2)
#28 4.764   - Installing pyzmq (27.1.0)
#28 4.855   - Installing tornado (6.5.2)
#28 4.876   - Installing webencodings (0.5.1)
#28 5.026   - Installing fqdn (1.5.1)
#28 5.027   - Installing cffi (2.0.0)
#28 5.027   - Installing jupyter-client (8.6.3)
#28 5.033   - Installing jsonpointer (3.0.0)
#28 5.035   - Installing idna (3.11)
#28 5.036   - Installing isoduration (20.11.0)
#28 5.121   - Installing markupsafe (3.0.3)
#28 5.150   - Installing nbformat (5.10.4)
#28 5.165   - Installing ptyprocess (0.7.0)
#28 5.240   - Installing pyasn1 (0.6.1)
#28 5.246   - Installing rfc3339-validator (0.1.4)
#28 5.251   - Installing rfc3986-validator (0.1.1)
#28 5.279   - Installing rfc3987-syntax (1.1.0)
#28 5.299   - Installing soupsieve (2.8)
#28 5.339   - Installing tinycss2 (1.4.0)
#28 5.341   - Installing typing-extensions (4.15.0)
#28 5.357   - Installing uri-template (1.3.0)
#28 5.366   - Installing webcolors (24.11.1)
#28 5.420   - Installing bleach (6.2.0)
#28 5.422   - Installing cachetools (5.5.2)
#28 5.423   - Installing certifi (2025.10.5)
#28 5.424   - Installing beautifulsoup4 (4.14.2)
#28 5.425   - Installing asttokens (3.0.0)
#28 5.426   - Installing argon2-cffi-bindings (25.1.0)
#28 5.564   - Installing charset-normalizer (3.4.4)
#28 5.568   - Installing defusedxml (0.7.1)
#28 5.587   - Installing executing (2.2.1)
#28 5.594   - Installing jinja2 (3.1.6)
#28 5.670   - Installing jupyterlab-pygments (0.3.0)
#28 5.707   - Installing mistune (3.1.4)
#28 5.730   - Installing nbclient (0.10.2)
#28 5.746   - Installing packaging (24.2)
#28 5.788   - Installing pandocfilters (1.5.1)
#28 5.797   - Installing parso (0.8.5)
#28 5.799   - Installing protobuf (4.25.8)
#28 5.850   - Installing pure-eval (0.2.3)
#28 5.865   - Installing pyasn1-modules (0.4.2)
#28 5.873   - Installing pygments (2.19.2)
#28 5.875   - Installing python-json-logger (3.3.0)
#28 5.977   - Installing pyyaml (6.0.3)
#28 5.987   - Installing rsa (4.9.1)
#28 6.005   - Installing sniffio (1.3.1)
#28 6.127   - Installing terminado (0.18.1)
#28 6.131   - Installing urllib3 (2.5.0)
#28 6.148   - Installing wcwidth (0.2.14)
#28 6.245   - Installing wrapt (1.17.3)
#28 6.282   - Installing zipp (3.23.0)
#28 6.457   - Installing anyio (4.11.0)
#28 6.458   - Installing annotated-types (0.7.0)
#28 6.460   - Installing argon2-cffi (25.1.0)
#28 6.460   - Installing google-auth (2.41.1)
#28 6.460   - Installing deprecated (1.2.18)
#28 6.461   - Installing decorator (5.2.1)
#28 6.514   - Installing googleapis-common-protos (1.71.0)
#28 6.553   - Installing grpcio (1.76.0)
#28 6.564   - Installing h11 (0.16.0)
#28 6.566   - Installing hpack (4.1.0)
#28 6.653   - Installing hyperframe (6.1.0)
#28 6.658   - Installing importlib-metadata (7.1.0)
#28 6.671   - Installing iniconfig (2.3.0)
#28 6.722   - Installing ipython-pygments-lexers (1.1.1)
#28 6.744   - Installing jedi (0.19.2)
#28 6.759   - Installing jupyter-events (0.12.0)
#28 6.773   - Installing jupyter-server-terminals (0.5.3)
#28 6.810   - Installing matplotlib-inline (0.1.7)
#28 6.853   - Installing mdurl (0.1.2)
#28 6.883   - Installing nbconvert (7.16.6)
#28 6.899   - Installing pexpect (4.9.0)
#28 6.981   - Installing pluggy (1.6.0)
#28 6.988   - Installing prometheus-client (0.23.1)
#28 7.077   - Installing prompt-toolkit (3.0.52)
#28 7.083   - Installing proto-plus (1.26.1)
#28 7.171   - Installing pydantic-core (2.41.4)
#28 7.270   - Installing pyparsing (3.2.5)
#28 7.314   - Installing requests (2.32.5)
#28 7.411   - Installing send2trash (1.8.3)
#28 7.455   - Installing stack-data (0.6.3)
#28 7.533   - Installing typing-inspection (0.4.2)
#28 7.568   - Installing websocket-client (1.9.0)
#28 8.232   - Installing babel (2.17.0)
#28 8.234   - Installing click (8.3.0)
#28 8.235   - Installing comm (0.2.3)
#28 8.236   - Installing cryptography (46.0.3)
#28 8.237   - Installing filelock (3.20.0)
#28 8.238   - Installing debugpy (1.8.17)
#28 8.321   - Installing frozenlist (1.8.0)
#28 8.352   - Installing fsspec (2024.6.1)
#28 8.356   - Installing google-api-core (2.26.0)
#28 8.568   - Installing google-crc32c (1.7.1)
#28 8.597   - Installing grpcio-status (1.62.3)
#28 8.668   - Installing h2 (4.3.0)
#28 8.704   - Installing hf-xet (1.1.10)
#28 8.724   - Installing httpcore (1.0.9)
#28 8.792   - Installing httplib2 (0.31.0)
#28 8.897   - Installing ipython (9.6.0)
#28 8.929   - Installing jeepney (0.9.0)
#28 9.062   - Installing jmespath (1.0.1)
#28 9.175   - Installing json5 (0.12.1)
#28 9.283   - Installing jupyter-server (2.17.0)
#28 9.468   - Installing markdown-it-py (4.0.0)
#28 9.538   - Installing more-itertools (10.8.0)
#28 9.573   - Installing multidict (6.7.0)
#28 9.680   - Installing nest-asyncio (1.6.0)
#28 9.773   - Installing opentelemetry-api (1.25.0)
#28 9.777   - Installing propcache (0.4.1)
#28 9.812   - Installing psutil (7.1.1)
#28 9.841   - Installing pydantic (2.12.3)
#28 9.973   - Installing pytest (8.3.5)
#28 9.999   - Installing python-dotenv (1.1.1)
#28 10.04   - Installing smmap (5.0.2)
#28 10.09   - Installing tqdm (4.67.1)
#28 10.10   - Installing tree-sitter (0.24.0)
#28 10.16   - Installing wsproto (1.2.0)
#28 10.81   - Installing chardet (5.2.0)
#28 10.81   - Installing async-lru (2.0.5)
#28 10.81   - Installing aiohappyeyeballs (2.6.1)
#28 10.81   - Installing aiosignal (1.4.0)
#28 10.82   - Installing botocore (1.37.38)
#28 10.82   - Installing cloudpickle (3.1.1)
#28 10.91   - Installing crashtest (0.4.1)
#28 10.91   - Installing deprecation (2.1.0)
#28 10.91   - Installing distlib (0.4.0)
#28 10.93   - Installing distro (1.9.0)
#28 11.00   - Installing farama-notifications (0.0.4)
#28 11.00   - Installing gitdb (4.0.12)
#28 11.02   - Installing google-auth-httplib2 (0.2.0)
#28 11.08   - Installing google-cloud-core (2.4.3)
#28 11.10   - Installing google-resumable-media (2.7.2)
#28 11.12   - Installing greenlet (3.2.4)
#28 11.13   - Installing grpc-google-iam-v1 (0.14.3)
#28 11.18   - Installing httpx (0.28.1)
#28 11.23   - Installing httpx-sse (0.4.3)
#28 11.24   - Installing huggingface-hub (0.35.3)
#28 11.27   - Installing ipykernel (7.0.1)
#28 11.31   - Installing jaraco-classes (3.4.0)
#28 11.32   - Installing jaraco-context (6.0.1)
#28 11.42   - Installing jaraco-functools (4.3.0)
#28 11.43   - Installing jiter (0.11.1)
#28 11.43   - Installing jupyter-lsp (2.3.0)
#28 11.49   - Installing jupyterlab-server (2.28.0)
#28 11.53   - Installing mccabe (0.7.0)
#28 11.60   - Installing msgpack (1.1.2)
#28 11.62   - Installing narwhals (2.9.0)
#28 11.65   - Installing notebook-shim (0.2.4)
#28 11.66   - Installing numpy (2.2.4)
#28 11.73   - Installing oauthlib (3.3.1)
#28 11.76   - Installing opentelemetry-proto (1.25.0)
#28 11.83   - Installing opentelemetry-semantic-conventions (0.46b0)
#28 11.96   - Installing pathspec (0.12.1)
#28 12.03   - Installing pycodestyle (2.14.0)
#28 12.06   - Installing pydantic-settings (2.11.0)
#28 12.10   - Installing pyee (13.0.0)
#28 12.13   - Installing pyflakes (3.4.0)
#28 12.14   - Installing pyjwt (2.10.1)
#28 12.21   - Installing pyproject-hooks (1.2.0)
#28 12.23   - Installing pytest-mock (3.15.1)
#28 12.25   - Installing python-multipart (0.0.20)
#28 12.27   - Installing pytz (2025.2)
#28 12.29   - Installing rapidfuzz (3.14.1)
#28 12.32   - Installing regex (2025.10.23)
#28 12.34   - Installing rich (14.2.0)
#28 12.67   - Installing secretstorage (3.4.0)
#28 12.69   - Installing setuptools (80.9.0)
#28 12.75   - Installing shellingham (1.5.4)
#28 12.87   - Installing sigtools (4.0.1)
#28 13.04   - Installing simple-websocket (1.1.0)
#28 13.14   - Installing sse-starlette (2.4.1)
#28 13.27   - Installing starlette (0.46.2)
#28 13.30   - Installing strenum (0.4.15)
#28 13.38   - Installing tree-sitter-languages (1.10.2)
#28 13.43   - Installing types-awscrt (0.28.2)
#28 13.46 
#28 13.46     | Unable to find installation candidates for tree-sitter-languages (1.10.2)
#28 13.46     | 
#28 13.46     | This is likely not a Poetry issue.
#28 13.46     | 
#28 13.46     |   - 59 candidate(s) were identified for the package
#28 13.46     |   - 59 wheel(s) were skipped as your project's environment does not support the identified abi tags
#28 13.46     | 
#28 13.46     | Solutions:
#28 13.46     | Make sure the lockfile is up-to-date. You can try one of the following;
#28 13.46     | 
#28 13.46     |     1. Regenerate lockfile: poetry lock --no-cache --regenerate
#28 13.46     |     2. Update package     : poetry update --no-cache tree-sitter-languages
#28 13.46     | 
#28 13.46     | If neither works, please first check to verify that the tree-sitter-languages has published wheels available from your configured source that are compatible with your environment- ie. operating system, architecture (x86_64, arm64 etc.), python interpreter.
#28 13.46     | 
#28 13.46     | You can also run your poetry command with -v to see more information.
#28 13.47 
#28 13.47   - Installing uritemplate (4.2.0)
#28 13.54   - Installing uvicorn (0.38.0)
#28 13.56   - Installing websockets (15.0.1)
#28 13.63   - Installing yarl (1.22.0)
#28 13.75   - Installing zstandard (0.25.0)
#28 ERROR: process "/bin/sh -c export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf $POETRY_CACHE_DIR" did not complete successfully: exit code: 1

#25 [frontend-builder 6/6] RUN npm run build
#25 CANCELED
------
 > [backend-builder 5/5] RUN export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf /tmp/poetry_cache:
13.46     | 
13.46     | If neither works, please first check to verify that the tree-sitter-languages has published wheels available from your configured source that are compatible with your environment- ie. operating system, architecture (x86_64, arm64 etc.), python interpreter.
13.46     | 
13.46     | You can also run your poetry command with -v to see more information.
13.47 
13.47   - Installing uritemplate (4.2.0)
13.54   - Installing uvicorn (0.38.0)
13.56   - Installing websockets (15.0.1)
13.63   - Installing yarl (1.22.0)
13.75   - Installing zstandard (0.25.0)
------

 2 warnings found (use docker --debug to expand):
 - SecretsUsedInArgOrEnv: Do not use ARG or ENV instructions for sensitive data (ENV "VITE_SUPABASE_ANON_KEY") (line 11)
 - SecretsUsedInArgOrEnv: Do not use ARG or ENV instructions for sensitive data (ARG "VITE_SUPABASE_ANON_KEY") (line 6)
Dockerfile:39
--------------------
  37 |     COPY pyproject.toml poetry.lock ./
  38 |     RUN touch README.md
  39 | >>> RUN export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf $POETRY_CACHE_DIR
  40 |     
  41 |     FROM base AS openhands-app
--------------------
ERROR: failed to build: failed to solve: process "/bin/sh -c export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf $POETRY_CACHE_DIR" did not complete successfully: exit code: 1
Error: buildx failed with: ERROR: failed to build: failed to solve: process "/bin/sh -c export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf $POETRY_CACHE_DIR" did not complete successfully: exit code: 1

'''

now I forked this app from openhands and i build my own version now I'm trying to update it and i update the Dockerfile and now i got this error i'll give you my Dockerfile and my pyproject file and openhands pyproject file too to idenify source of this problem.

Important note, you must foucs only solution for the problem not all the diffenceies.


# My files:-
## containers\app\Dockerfile:-
'''
ARG OPENHANDS_BUILD_VERSION=dev
FROM node:24.8-trixie-slim AS frontend-builder

# CRITICAL: Declare ARGs AFTER the FROM statement for this stage
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_BACKEND_BASE_URL

# Convert ARG to ENV - this is crucial for Node.js to access them
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_BACKEND_BASE_URL=$VITE_BACKEND_BASE_URL

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./
RUN npm run build

FROM python:3.13.7-slim-trixie AS base
FROM base AS backend-builder

WORKDIR /app
ENV PYTHONPATH='/app'

ENV POETRY_NO_INTERACTION=1 \
    POETRY_VIRTUALENVS_IN_PROJECT=1 \
    POETRY_VIRTUALENVS_CREATE=1 \
    POETRY_CACHE_DIR=/tmp/poetry_cache

RUN apt-get update -y \
    && apt-get install -y curl make git build-essential jq gettext \
    && python3 -m pip install poetry --break-system-packages

COPY pyproject.toml poetry.lock ./
RUN touch README.md
RUN export POETRY_CACHE_DIR && poetry install --without evaluation --no-root && rm -rf $POETRY_CACHE_DIR

FROM base AS openhands-app

WORKDIR /app

# re-declare for this section
ARG OPENHANDS_BUILD_VERSION

ENV RUN_AS_OPENHANDS=true
# A random number--we need this to be different from the user's UID on the host machine
ENV OPENHANDS_USER_ID=42420
ENV SANDBOX_LOCAL_RUNTIME_URL=http://host.docker.internal
ENV USE_HOST_NETWORK=true
ENV WORKSPACE_BASE=/opt/workspace_base
ENV OPENHANDS_BUILD_VERSION=$OPENHANDS_BUILD_VERSION
ENV SANDBOX_USER_ID=0
ENV FILE_STORE=local
ENV FILE_STORE_PATH=/.openhands-state
ENV INIT_GIT_IN_EMPTY_WORKSPACE=1
RUN mkdir -p $FILE_STORE_PATH
RUN mkdir -p $WORKSPACE_BASE

RUN apt-get update -y \
    && apt-get install -y curl ssh sudo \
    && rm -rf /var/lib/apt/lists/*

# Default is 1000, but OSX is often 501
RUN sed -i 's/^UID_MIN.*/UID_MIN 499/' /etc/login.defs
# Default is 60000, but we've seen up to 200000
RUN sed -i 's/^UID_MAX.*/UID_MAX 1000000/' /etc/login.defs

RUN groupadd app
RUN useradd -l -m -u $OPENHANDS_USER_ID -s /bin/bash openhands && \
    usermod -aG app openhands && \
    usermod -aG sudo openhands && \
    echo '%sudo ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
RUN chown -R openhands:app /app && chmod -R 770 /app
RUN sudo chown -R openhands:app $WORKSPACE_BASE && sudo chmod -R 770 $WORKSPACE_BASE
USER openhands

ENV VIRTUAL_ENV=/app/.venv \
    PATH="/app/.venv/bin:$PATH" \
    PYTHONPATH='/app'

COPY --chown=openhands:app --chmod=770 --from=backend-builder ${VIRTUAL_ENV} ${VIRTUAL_ENV}
RUN playwright install --with-deps chromium

COPY --chown=openhands:app --chmod=770 ./microagents ./microagents
COPY --chown=openhands:app --chmod=770 ./openhands ./openhands
COPY --chown=openhands:app --chmod=777 ./openhands/runtime/plugins ./openhands/runtime/plugins
COPY --chown=openhands:app pyproject.toml poetry.lock README.md MANIFEST.in LICENSE ./

# This is run as "openhands" user, and will create __pycache__ with openhands:openhands ownership
RUN python openhands/core/download.py # No-op to download assets
# Add this line to set group ownership of all files/directories not already in "app" group
# openhands:openhands -> openhands:app
RUN find /app \! -group app -exec chgrp app {} +

COPY --chown=openhands:app --chmod=770 --from=frontend-builder /app/build ./frontend/build
COPY --chown=openhands:app --chmod=770 ./containers/app/entrypoint.sh /app/entrypoint.sh

USER root

WORKDIR /app

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["uvicorn", "openhands.server.listen:app", "--host", "0.0.0.0", "--port", "3000", "--workers", "1"]
'''
## pyproject.toml:-
'''
[tool.poetry]
name = "openhands-ai"
version = "0.32.0"
description = "OpenHands: Code Less, Make More"
authors = ["OpenHands"]
license = "MIT"
readme = "README.md"
repository = "https://github.com/All-Hands-AI/OpenHands"
packages = [
  { include = "openhands/**/*" },
  { include = "pyproject.toml", to = "openhands" },
  { include = "poetry.lock", to = "openhands" }
]

[tool.poetry.dependencies]
python = "^3.12"
litellm = "^1.74.3, !=1.64.4, !=1.67.*"
google-generativeai = "*" # To use litellm with Gemini Pro API
google-api-python-client = "2.164.0" # For Google Sheets API
google-auth-httplib2 = "*" # For Google Sheets authentication
google-auth-oauthlib = "*" # For Google Sheets OAuth
termcolor = "*"
docker = "*"
fastapi = "0.115.11"
toml = "*"
uvicorn = "*"
types-toml = "*"
numpy = "2.2.4"
json-repair = "*"
browsergym-core = "0.13.3"                         # integrate browsergym-core as the browsing interface
playwright = "^1.55.0"
html2text = "*"
e2b = ">=1.0.5,<1.4.0"
pexpect = "*"
jinja2 = "3.1.6"
python-multipart = "*"
boto3 = "1.37.24"
minio = "^7.2.8"
tenacity = ">=8.5,<10.0"
zope-interface = "7.2"
pathspec = "^0.12.1"
google-cloud-aiplatform = "1.87.0"
anthropic = "0.49.0"
tree-sitter = "^0.24.0"
bashlex = "^0.18"
pyjwt = "^2.9.0"
dirhash = "*"
python-frontmatter = "^1.1.0"
python-docx = "*"
PyPDF2 = "*"
python-pptx = "*"
pylatexenc = "*"
tornado = "*"
python-dotenv = "*"
pylcs = "^0.1.1"
whatthepatch = "^1.0.6"
protobuf = "^4.21.6,<5.0.0" # chromadb currently fails on 5.0+
opentelemetry-api = "1.25.0"
opentelemetry-exporter-otlp-proto-grpc = "1.25.0"
modal = ">=0.66.26,<0.75.0"
runloop-api-client = "0.30.0"
libtmux = ">=0.37,<0.40"
pygithub = "^2.5.0"
joblib = "*"
openhands-aci = "^0.2.10"
python-socketio = "^5.11.4"
redis = "^5.2.0"
sse-starlette = "^2.1.3"
psutil = "*"
stripe = ">=11.5,<13.0"
ipywidgets = "^8.1.5"
qtconsole = "^5.6.1"
memory-profiler = "^0.61.0"
python-json-logger = "3.3.0"
prompt-toolkit = "^3.0.50"
poetry = "^2.1.2"
supabase = "^2.10.0"
pytest = "8.3.5"
openai = "1.99.9"
streamlit = "1.43.2"
matplotlib = "3.10.1"
gotrue = "2.12.0"
supabase-auth = "2.12.0"
pytest-cov = "6.1.0"
boto3-stubs = "1.37.24"
email-validator = "^2.3.0"
fastmcp = "2.6.1"

[tool.poetry.group.dev.dependencies]
ruff = "0.11.6"
mypy = "1.15.0"
pre-commit = "4.2.0"
build = "*"

[tool.poetry.group.test.dependencies]
pytest = "*"
pytest-cov = "*"
pytest-asyncio = "*"
pytest-forked = "*"
pytest-xdist = "*"
openai = "1.99.9"                                  # Pin due to litellm incompatibility with >=1.100.0 (BerriAI/litellm#13711)
pandas = "*"
reportlab = "*"
gevent = "^24.2.1"


[tool.coverage.run]
concurrency = ["gevent"]










[tool.poetry.group.runtime.dependencies]
jupyterlab = "*"
notebook = "*"
jupyter_kernel_gateway = "*"
flake8 = "*"

[build-system]
build-backend = "poetry.core.masonry.api"
requires = [
  "poetry-core",
]

[tool.autopep8]
# autopep8 fights with mypy on line length issue
ignore = [ "E501" ]

[tool.black]
# prevent black (if installed) from changing single quotes to double quotes
skip-string-normalization = true

[tool.ruff.lint]
select = ["D"]
# ignore warnings for missing docstrings
ignore = ["D1"]

[tool.ruff.lint.pydocstyle]
convention = "google"



[tool.poetry.group.evaluation.dependencies]
streamlit = "*"
whatthepatch = "*"
retry = "*"
evaluate = "*"
swebench = "^3.0.8"
swegym = { git = "https://github.com/SWE-Gym/SWE-Bench-Package.git" }
commit0 = "*"
func_timeout = "*"
sympy = "*"
gdown = "*"
matplotlib = "*"
seaborn = "*"
tabulate = "*"
browsergym = "0.13.3"
browsergym-webarena = "0.13.3"
browsergym-miniwob = "0.13.3"
browsergym-visualwebarena = "0.13.3"
boto3-stubs = {extras = ["s3"], version = "^1.37.19"}
pyarrow = "19.0.1" # transitive dependency, pinned here to avoid conflicts
datasets = "*"

[tool.poetry-dynamic-versioning]
enable = true
style = "semver"

[tool.poetry.scripts]
openhands = "openhands.core.cli:main"

[tool.poetry.group.testgeneval.dependencies]
fuzzywuzzy = "^0.18.0"
rouge = "^1.0.1"
python-levenshtein = ">=0.26.1,<0.28.0"
tree-sitter-python = "^0.23.6"
'''

# Openhands files:-
## containers\app\Dockerfile:-
'''
ARG OPENHANDS_BUILD_VERSION=dev
FROM node:24.8-trixie-slim AS frontend-builder

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./
RUN npm run build

FROM python:3.13.7-slim-trixie AS base
FROM base AS backend-builder

WORKDIR /app
ENV PYTHONPATH='/app'

ENV POETRY_NO_INTERACTION=1 \
    POETRY_VIRTUALENVS_IN_PROJECT=1 \
    POETRY_VIRTUALENVS_CREATE=1 \
    POETRY_CACHE_DIR=/tmp/poetry_cache

RUN apt-get update -y \
    && apt-get install -y curl make git build-essential jq gettext \
    && python3 -m pip install poetry --break-system-packages

COPY pyproject.toml poetry.lock ./
RUN touch README.md
RUN export POETRY_CACHE_DIR && poetry install --no-root && rm -rf $POETRY_CACHE_DIR

FROM base AS openhands-app

WORKDIR /app

# re-declare for this section
ARG OPENHANDS_BUILD_VERSION

ENV RUN_AS_OPENHANDS=true
# A random number--we need this to be different from the user's UID on the host machine
ENV OPENHANDS_USER_ID=42420
ENV SANDBOX_LOCAL_RUNTIME_URL=http://host.docker.internal
ENV USE_HOST_NETWORK=false
ENV WORKSPACE_BASE=/opt/workspace_base
ENV OPENHANDS_BUILD_VERSION=$OPENHANDS_BUILD_VERSION
ENV SANDBOX_USER_ID=0
ENV FILE_STORE=local
ENV FILE_STORE_PATH=/.openhands
ENV INIT_GIT_IN_EMPTY_WORKSPACE=1
RUN mkdir -p $FILE_STORE_PATH
RUN mkdir -p $WORKSPACE_BASE

RUN apt-get update -y \
    && apt-get install -y curl ssh sudo \
    && rm -rf /var/lib/apt/lists/*

# Default is 1000, but OSX is often 501
RUN sed -i 's/^UID_MIN.*/UID_MIN 499/' /etc/login.defs
# Default is 60000, but we've seen up to 200000
RUN sed -i 's/^UID_MAX.*/UID_MAX 1000000/' /etc/login.defs

RUN groupadd --gid $OPENHANDS_USER_ID openhands
RUN useradd -l -m -u $OPENHANDS_USER_ID --gid $OPENHANDS_USER_ID -s /bin/bash openhands && \
    usermod -aG openhands openhands && \
    usermod -aG sudo openhands && \
    echo '%sudo ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
RUN chown -R openhands:openhands /app && chmod -R 770 /app
RUN sudo chown -R openhands:openhands $WORKSPACE_BASE && sudo chmod -R 770 $WORKSPACE_BASE
USER openhands

ENV VIRTUAL_ENV=/app/.venv \
    PATH="/app/.venv/bin:$PATH" \
    PYTHONPATH='/app'

COPY --chown=openhands:openhands --chmod=770 --from=backend-builder ${VIRTUAL_ENV} ${VIRTUAL_ENV}

COPY --chown=openhands:openhands --chmod=770 ./microagents ./microagents
COPY --chown=openhands:openhands --chmod=770 ./openhands ./openhands
COPY --chown=openhands:openhands --chmod=777 ./openhands/runtime/plugins ./openhands/runtime/plugins
COPY --chown=openhands:openhands pyproject.toml poetry.lock README.md MANIFEST.in LICENSE ./

# This is run as "openhands" user, and will create __pycache__ with openhands:openhands ownership
RUN python openhands/core/download.py # No-op to download assets
# Add this line to set group ownership of all files/directories not already in "app" group
# openhands:openhands -> openhands:openhands
RUN find /app \! -group openhands -exec chgrp openhands {} +

COPY --chown=openhands:openhands --chmod=770 --from=frontend-builder /app/build ./frontend/build
COPY --chown=openhands:openhands --chmod=770 ./containers/app/entrypoint.sh /app/entrypoint.sh

USER root

WORKDIR /app

ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["uvicorn", "openhands.server.listen:app", "--host", "0.0.0.0", "--port", "3000"]
'''

## pyproject.toml:-
'''
[build-system]
build-backend = "poetry.core.masonry.api"
requires = [
  "poetry-core",
]

[tool.poetry]
name = "openhands-ai"
version = "0.59.0"
description = "OpenHands: Code Less, Make More"
authors = [ "OpenHands" ]
license = "MIT"
readme = "README.md"
repository = "https://github.com/All-Hands-AI/OpenHands"
packages = [
  { include = "openhands/**/*" },
  { include = "third_party/**/*" },
  { include = "pyproject.toml", to = "openhands" },
  { include = "poetry.lock", to = "openhands" },
]
include = [
  "openhands/integrations/vscode/openhands-vscode-0.0.1.vsix",
  "microagents/**/*",
]
build = "build_vscode.py" # Build VSCode extension during Poetry build

[tool.poetry.dependencies]
python = "^3.12,<3.14"
litellm = ">=1.74.3, <1.78.0, !=1.64.4, !=1.67.*"  # avoid 1.64.4 (known bug) & 1.67.* (known bug #10272)
openai = "1.99.9"                                  # Pin due to litellm incompatibility with >=1.100.0 (BerriAI/litellm#13711)
aiohttp = ">=3.9.0,!=3.11.13"                      # Pin to avoid yanked version 3.11.13
google-genai = "*"                                 # To use litellm with Gemini Pro API
google-api-python-client = "^2.164.0"              # For Google Sheets API
google-auth-httplib2 = "*"                         # For Google Sheets authentication
google-auth-oauthlib = "*"                         # For Google Sheets OAuth
termcolor = "*"
docker = "*"
fastapi = "*"
toml = "*"
types-toml = "*"
uvicorn = "*"
numpy = "*"
json-repair = "*"
browsergym-core = "0.13.3"                         # integrate browsergym-core as the browsing interface
playwright = "^1.55.0"
html2text = "*"
deprecated = "*"
pexpect = "*"
jinja2 = "^3.1.3"
python-multipart = "*"
tenacity = ">=8.5,<10.0"
zope-interface = "7.2"
pathspec = "^0.12.1"
pyjwt = "^2.9.0"
dirhash = "*"
tornado = "*"
python-dotenv = "*"
rapidfuzz = "^3.9.0"
whatthepatch = "^1.0.6"
protobuf = "^5.0.0,<6.0.0"                         # Updated to support newer opentelemetry
opentelemetry-api = "^1.33.1"
opentelemetry-exporter-otlp-proto-grpc = "^1.33.1"

libtmux = ">=0.46.2"
pygithub = "^2.5.0"
joblib = "*"
openhands-aci = "0.3.2"
python-socketio = "^5.11.4"
sse-starlette = "^3.0.2"
psutil = "*"
python-json-logger = "^3.2.1"
prompt-toolkit = "^3.0.50"
poetry = "^2.1.2"
anyio = "4.9.0"
pythonnet = "*"
fastmcp = "^2.12.4"           # Note: 2.12.0+ has breaking auth API changes
python-frontmatter = "^1.1.0"
shellingham = "^1.5.4"
# TODO: Should these go into the runtime group?
ipywidgets = "^8.1.5"
qtconsole = "^5.6.1"
PyPDF2 = "*"
python-pptx = "*"
pylatexenc = "*"
python-docx = "*"
bashlex = "^0.18"

# Explicitly pinned packages for latest versions
pypdf = "^6.0.0"
pillow = "^11.3.0"
starlette = "^0.48.0"
urllib3 = "^2.5.0"
requests = "^2.32.5"
setuptools = ">=78.1.1"

# TODO: These are integrations that should probably be optional
redis = ">=5.2,<7.0"

google-cloud-aiplatform = "*"
anthropic = { extras = [ "vertex" ], version = "*" }
boto3 = "*"
kubernetes = "^33.1.0"
pyyaml = "^6.0.2"
memory-profiler = "^0.61.0"
jupyter_kernel_gateway = "*"

# Third-party runtime dependencies (optional)
modal = { version = ">=0.66.26,<1.2.0", optional = true }
runloop-api-client = { version = "0.50.0", optional = true }
daytona = { version = "0.24.2", optional = true }
httpx-aiohttp = "^0.1.8"
e2b-code-interpreter = { version = "^2.0.0", optional = true }
pybase62 = "^1.0.0"

# V1 dependencies
openhands-agent-server = { git = "https://github.com/All-Hands-AI/agent-sdk.git", subdirectory = "openhands-agent-server", rev = "8d8134ca5a87cc3e90e3ff968327a7f4c961e22e" }
openhands-sdk = { git = "https://github.com/All-Hands-AI/agent-sdk.git", subdirectory = "openhands-sdk", rev = "8d8134ca5a87cc3e90e3ff968327a7f4c961e22e" }
openhands-tools = { git = "https://github.com/All-Hands-AI/agent-sdk.git", subdirectory = "openhands-tools", rev = "8d8134ca5a87cc3e90e3ff968327a7f4c961e22e" }
python-jose = { version = ">=3.3", extras = [ "cryptography" ] }
sqlalchemy = { extras = [ "asyncio" ], version = "^2.0.40" }
pg8000 = "^1.31.5"
asyncpg = "^0.30.0"

[tool.poetry.extras]
third_party_runtimes = [ "e2b-code-interpreter", "modal", "runloop-api-client", "daytona" ]

[tool.poetry.group.dev]
optional = true

[tool.poetry.group.dev.dependencies]
ruff = "0.12.5"
mypy = "1.17.0"
pre-commit = "4.2.0"
build = "*"
types-setuptools = "*"
pytest = "^8.4.0"

[tool.poetry.group.test]
optional = true

[tool.poetry.group.test.dependencies]
pytest = "*"
pytest-cov = "*"
pytest-asyncio = "*"
pytest-forked = "*"
pytest-xdist = "*"
pytest-playwright = "^0.7.0"
pytest-timeout = "^2.4.0"
pandas = "*"
reportlab = "*"
gevent = ">=24.2.1,<26.0.0"

[tool.poetry.group.runtime]
optional = true

[tool.poetry.group.runtime.dependencies]
jupyterlab = "*"
notebook = "*"
flake8 = "*"

[tool.poetry.group.evaluation]
optional = true

[tool.poetry.group.evaluation.dependencies]
streamlit = "*"
whatthepatch = "*"
retry = "*"
evaluate = "*"
visualswebench = { git = "https://github.com/luolin101/Visual-SWE-bench.git" }
swegym = { git = "https://github.com/SWE-Gym/SWE-Bench-Package.git" }
commit0 = "*"
func_timeout = "*"
sympy = "*"
gdown = "*"
matplotlib = "*"
seaborn = "*"
tabulate = "*"
browsergym = "0.13.3"
browsergym-webarena = "0.13.3"
browsergym-miniwob = "0.13.3"
browsergym-visualwebarena = "0.13.3"
boto3-stubs = { extras = [ "s3" ], version = "^1.37.19" }
# transitive dependency, pinned here to avoid conflicts
pyarrow = "21.0.0"
datasets = "*"
joblib = "*"
swebench = { git = "https://github.com/ryanhoangt/SWE-bench.git", rev = "fix-modal-patch-eval" }
multi-swe-bench = "0.1.2"

[tool.poetry.scripts]
openhands = "openhands.cli.entry:main"

[tool.poetry.group.testgeneval.dependencies]
fuzzywuzzy = "^0.18.0"
rouge = "^1.0.1"
python-levenshtein = ">=0.26.1,<0.28.0"
tree-sitter-python = "^0.23.6"

[tool.poetry-dynamic-versioning]
enable = true
style = "semver"

[tool.autopep8]
# autopep8 fights with mypy on line length issue
ignore = [ "E501" ]

[tool.black]
# prevent black (if installed) from changing single quotes to double quotes
skip-string-normalization = true

[tool.ruff]
lint.select = [ "D" ]
# ignore warnings for missing docstrings
lint.ignore = [ "D1" ]
lint.pydocstyle.convention = "google"

[tool.coverage.run]
concurrency = [ "gevent" ]
relative_files = true
omit = [ "enterprise/tests/*", "**/test_*" ]
'''