FROM docker.io/oven/bun:1.4.5-debian
# git for the work, and no ShellCheck, as facet has no shell script to lint
# (OPS-dev-container-without-shellcheck).
RUN apt-get update \
 && apt-get install -y --no-install-recommends git openssh-client ca-certificates \
 && rm -rf /var/lib/apt/lists/*
