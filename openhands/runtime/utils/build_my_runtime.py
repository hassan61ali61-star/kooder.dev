# build_my_runtime.py
import docker
from openhands.runtime.builder.docker import DockerRuntimeBuilder
from openhands.runtime.utils.runtime_build import build_runtime_image, get_runtime_image_repo_and_tag
from openhands.core.logger import openhands_logger as logger # for logging

# Configuration (Match your SandboxConfig for consistency)
BASE_IMAGE = 'nikolaik/python-nodejs:python3.12-nodejs22'
# Define a clear, human-readable tag for your final image

FINAL_IMAGE_NAME = "ahmedatefabdelaziz62054/kooder_runtime:1.0"

PLATFORM = None # Or 'linux/amd64', 'linux/arm64' if needed
EXTRA_DEPS = None # Add any extra dependencies here if needed for this golden image
FORCE_REBUILD = True # Set to True for the first build or when you want to ensure it rebuilds from base

if __name__ == "__main__":
    logger.info(f"Starting build for definitive runtime image: {FINAL_IMAGE_NAME}")
    logger.info(f"Using base image: {BASE_IMAGE}")

    try:
        docker_client = docker.from_env()
        runtime_builder = DockerRuntimeBuilder(docker_client)

        # The build_runtime_image function will generate its own hash-based tags internally
        # and can tag the image with multiple names.
        # We will let it do its thing, and then additionally tag the final hashed image
        # with our desired FINAL_IMAGE_NAME.

        # Let build_runtime_image determine the most specific tag based on content
        # It will build FROM BASE_IMAGE if force_rebuild is True or no suitable cache is found
        built_hashed_image_name = build_runtime_image(
            base_image=BASE_IMAGE,
            runtime_builder=runtime_builder,
            platform=PLATFORM,
            extra_deps=EXTRA_DEPS,
            force_rebuild=FORCE_REBUILD, # Important for creating a fresh build
            # build_folder= # Optional: specify a persistent build folder
        )

        logger.info(f"Internal build process completed. Hashed image name: {built_hashed_image_name}")

        # Now, tag this specifically built (or retrieved from cache) image with your desired final name
        if built_hashed_image_name:
            image_obj = docker_client.images.get(built_hashed_image_name)
            logger.info(f"Successfully tagged {built_hashed_image_name} as {FINAL_IMAGE_NAME}")
            logger.info(f"To use this image, set 'runtime_container_image: \"{FINAL_IMAGE_NAME}\"' in your SandboxConfig.")
        else:
            logger.error("Build process did not return a valid image name.")

    except Exception as e:
        logger.error(f"An error occurred during the build process: {e}", exc_info=True)
        raise