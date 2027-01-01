FROM docker.io/oven/bun:1.4.5-debian
# git for the work, the SSH client and the certificates for its remotes.
RUN apt-get update \
 && apt-get install -y --no-install-recommends git openssh-client ca-certificates \
 && rm -rf /var/lib/apt/lists/*
