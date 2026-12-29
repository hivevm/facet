FROM docker.io/oven/bun:1.4.5-debian
# git for the work, ShellCheck for the shell lint nuc gate runs locally as in CI.
RUN apt-get update \
 && apt-get install -y --no-install-recommends git openssh-client ca-certificates shellcheck \
 && rm -rf /var/lib/apt/lists/*
