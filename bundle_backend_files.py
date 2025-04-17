import os
import sys
import math

# Base path of the project
project_path = '/mnt/c/Users/mahmo/AI_Projects/Kooder'
output_dir = './files_for_task'
max_lines_per_bundle = 2000

# List of files identified as relevant for the "backend" task
# (Derived from the provided file list, focusing on openhands, tests, root config)
files_to_bundle = [
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/action_parser.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/agent.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/agent_controller.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/replay.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/state/state.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/state/task.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/stuck.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/controller/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/critic/base.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/critic/finish_critic.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/critic/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/action.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/agent.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/browse.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/commands.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/empty.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/files.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/message.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/action/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/event.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/agent.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/browse.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/commands.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/delegate.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/empty.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/error.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/files.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/observation.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/reject.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/success.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/observation/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/serialization/action.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/serialization/event.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/serialization/observation.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/serialization/utils.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/serialization/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/stream.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/tool.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/utils.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/events/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/integrations/github/github_service.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/integrations/gitlab/gitlab_service.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/integrations/provider.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/integrations/service_types.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/integrations/utils.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/io/io.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/io/json.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/io/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/linter/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/async_llm.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/bedrock.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/debug_mixin.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/fn_call_converter.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/llm.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/metrics.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/retry_mixin.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/llm/streaming_llm.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/microagent/microagent.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/microagent/types.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/microagent/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/py.typed',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/action_execution_server.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/base.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/browser/browser_env.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/browser/utils.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/browser/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/builder/base.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/builder/docker.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/builder/remote.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/builder/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/action_execution/action_execution_client.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/daytona/daytona_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/docker/containers.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/docker/docker_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/e2b/e2b_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/e2b/filestore.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/e2b/sandbox.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/local/local_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/modal/modal_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/remote/remote_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/impl/runloop/runloop_runtime.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/bash.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/command.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/edit.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/files.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/log_streamer.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/memory_monitor.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/request.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/runtime_build.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/runtime_init.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/runtime_templates/Dockerfile.j2',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/singleton.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/system.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/system_stats.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/tenacity_stop.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/utils/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/runtime/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/app.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/auth.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/config/server_config.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/conversation_manager/conversation_manager.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/conversation_manager/standalone_conversation_manager.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/data_models/conversation_info.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/data_models/conversation_info_result_set.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/data_models/feedback.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/file_config.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/listen.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/listen_socket.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/middleware.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/mock/listen.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/monitoring.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/conversation.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/feedback.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/files.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/github.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/manage_conversations.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/public.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/security.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/settings.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/routes/trajectory.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/session/agent_session.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/session/conversation.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/session/conversation_init_data.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/session/session.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/session/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/settings.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/shared.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/static.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/types.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/server/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/conversation/conversation_store.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/conversation/conversation_validator.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/conversation/file_conversation_store.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/data_models/conversation_metadata.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/data_models/conversation_metadata_result_set.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/data_models/conversation_status.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/files.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/s3.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/settings/file_settings_store.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/settings/settings_store.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/settings/supabase_settings_store.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/storage/__init__.py',
    '/mnt/c/Users/mahmo/AI_Projects/Kooder/openhands/__init__.py',
]

# Ensure the output directory exists
os.makedirs(output_dir, exist_ok=True)

# Mapping file extensions to language tags
lang_map = {
    '.py': 'python',
    '.sh': 'bash',
    '.md': 'markdown',
    '.js': 'javascript',
    '.ts': 'typescript',
    '.tsx': 'tsx',
    '.json': 'json',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.html': 'html',
    '.css': 'css',
    '.scss': 'scss',
    '.txt': 'text',
    '.j2': 'jinja',
    '.jinja': 'jinja',
    '.xml': 'xml',
    '.toml': 'toml',
    '.lock': 'toml',  # poetry.lock
    'Makefile': 'makefile',
    'Dockerfile': 'dockerfile',
    '.gitignore': 'text',
    '.npmrc': 'text',
    '.eslintrc': 'json',  # Or could be JS/YAML
    'py.typed': 'text',
    '.ini': 'ini',
    '': 'text'  # Default for files with no extension
}

bundle_index = 1
current_line_count = 0
current_bundle_content = []

def get_lang_tag(filepath):
    if os.path.basename(filepath) == 'Makefile':
        return lang_map['Makefile']
    if os.path.basename(filepath) == 'Dockerfile':
        return lang_map['Dockerfile']
    _, ext = os.path.splitext(filepath)
    return lang_map.get(ext.lower(), 'text')  # Default to 'text' if extension not found

def write_bundle():
    global bundle_index, current_bundle_content, current_line_count
    if not current_bundle_content:
        return
    bundle_path = os.path.join(output_dir, f"{bundle_index}.md")
    try:
        with open(bundle_path, 'w', encoding='utf-8') as f:
            f.write("\n".join(current_bundle_content))
        print(f"Written bundle {bundle_path} ({current_line_count} lines)")
        bundle_index += 1
        current_bundle_content = []
        current_line_count = 0
    except IOError as e:
        print(f"Error writing bundle {bundle_path}: {e}", file=sys.stderr)
        sys.exit(1)

print(f"Processing {len(files_to_bundle)} files for bundling...")

for file_path in files_to_bundle:
    # Check if the absolute path exists before proceeding
    if not os.path.exists(file_path):
        print(f"Warning: File path does not exist, skipping: {file_path}", file=sys.stderr)
        continue
    
    relative_path = os.path.relpath(file_path, project_path)
    lang_tag = get_lang_tag(relative_path)

    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            lines = f.readlines()
    except Exception as e:
        print(f"Warning: Error reading file {file_path}, skipping: {e}", file=sys.stderr)
        continue

    # Calculate header lines count
    header_lines = 3  # ```lang\n + file path comment + \n
    footer_lines = 1  # ```

    file_line_count = len(lines)
    total_block_lines = header_lines + file_line_count + footer_lines

    # Check if the entire file block fits in the current bundle
    if current_line_count + total_block_lines <= max_lines_per_bundle:
        current_bundle_content.append(f"```{lang_tag}")
        current_bundle_content.append(f"# Path: {relative_path}")
        current_bundle_content.extend([line.rstrip('\n') for line in lines])
        current_bundle_content.append("```")
        current_line_count += total_block_lines
    else:
        # File doesn't fit entirely, need to split or start new bundle
        if total_block_lines > max_lines_per_bundle:
            # File itself is too large, split it across bundles
            if current_line_count > 0:
                write_bundle()  # Write existing content first

            # Calculate how many lines of content can fit in one chunk
            available_lines_for_content = max_lines_per_bundle - header_lines - footer_lines
            if available_lines_for_content <= 0:
                print(
                    f"Error: max_lines_per_bundle ({max_lines_per_bundle}) too small to fit header/footer. Skipping {relative_path}.",
                    file=sys.stderr,
                )
                continue  # Skip this file

            chunks = math.ceil(file_line_count / available_lines_for_content)

            for i in range(chunks):
                start_line = i * available_lines_for_content
                end_line = min((i + 1) * available_lines_for_content, file_line_count)
                chunk_lines = lines[start_line:end_line]
                chunk_block_lines = header_lines + len(chunk_lines) + footer_lines

                # Ensure bundle isn't accidentally overfilled (shouldn't happen with ceil)
                if chunk_block_lines > max_lines_per_bundle:
                    print(
                        f"Error: Calculated chunk for {relative_path} still exceeds limit ({chunk_block_lines} > {max_lines_per_bundle}). Skipping file part.",
                        file=sys.stderr,
                    )
                    continue  # Skip this chunk

                current_bundle_content.append(f"```{lang_tag}")
                current_bundle_content.append(f"# Path: {relative_path} (Part {i + 1}/{chunks})")
                current_bundle_content.extend([line.rstrip('\n') for line in chunk_lines])
                current_bundle_content.append("```")
                current_line_count = chunk_block_lines  # Reset line count for this new bundle
                write_bundle()  # Write this chunk as a new bundle
        else:
            # File is not too large itself, but doesn't fit in current bundle
            # Write the current bundle and start a new one with this file
            if current_line_count > 0:
                write_bundle()

            current_bundle_content.append(f"```{lang_tag}")
            current_bundle_content.append(f"# Path: {relative_path}")
            current_bundle_content.extend([line.rstrip('\n') for line in lines])
            current_bundle_content.append("```")
            current_line_count = total_block_lines
            # Check if this single file now fills the bundle, if so write it immediately
            if current_line_count >= max_lines_per_bundle:  # Use >= just in case == happens
                write_bundle()

# Write any remaining content in the last bundle
write_bundle()

print("Bundling process completed.")
sys.exit(0)
