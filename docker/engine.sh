#!/bin/sh
# Finds the container engine, Docker or Podman, and runs it. Same rules as the
# launcher of systems42-dashboard (sys42/dashboard.sh, FR-077 there).
#
#   docker/engine.sh              print the engine: docker or podman
#   docker/engine.sh run ...      run the engine with these arguments
#
# It takes the engine that is installed. If both are, it takes the one that
# runs, Docker first. SITE_ENGINE names one: make dev SITE_ENGINE=podman
set -eu

die() { echo "✗ $*" >&2; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }
answers() { "$1" ps >/dev/null 2>&1; }

if [ -n "${SITE_ENGINE:-}" ]; then
  engine="$SITE_ENGINE"
  has "$engine" || die "SITE_ENGINE names $engine, which is not installed or not on PATH."
elif has docker && has podman; then
  engine=docker
  if ! answers docker; then
    answers podman || die "Docker and Podman are installed, but neither answers. Start one of them. Podman on macOS: podman machine start"
    engine=podman
  fi
elif has docker; then
  engine=docker
elif has podman; then
  engine=podman
else
  die "Neither Docker nor Podman is installed or on PATH. Install one of them:
  Docker  https://docs.docker.com/get-docker/
  Podman  https://podman.io/docs/installation"
fi

# Asks the program, not its name: podman-docker installs Podman as `docker`.
is_podman=no
case "$("$engine" --version 2>/dev/null)" in *[Pp]odman*) is_podman=yes ;; esac

if ! said="$("$engine" ps 2>&1 >/dev/null)"; then
  echo "$said" >&2
  [ "$is_podman" = no ] || die "Podman does not answer. On macOS, start its machine: podman machine start"
  die "$engine does not answer. Is it running?"
fi

if [ $# -eq 0 ]; then echo "$engine"; exit 0; fi

if [ "$1" = run ] && [ "$is_podman" = yes ]; then
  shift
  # Podman without root on Linux otherwise accepts IPv6 connections, where
  # Jekyll does not listen, and `localhost` is IPv6 first there.
  case " $* " in
    *" -p "*)
      if [ "$("$engine" info -f '{{.Host.Security.Rootless}} {{.Host.RootlessNetworkCmd}} {{.Host.ServiceIsRemote}}' 2>/dev/null)" = "true pasta false" ]; then
        set -- --network pasta:-4 "$@"
      fi ;;
  esac
  # label=disable: read the mounted repository on Linux with SELinux switched on.
  set -- run --security-opt label=disable "$@"
fi

# Docker on Linux would write _site and Gemfile.lock as root. Run as the calling
# user there. Not needed where root in the container is that user already: Podman
# and Docker without root, and the virtual machine on macOS.
if [ "$1" = run ] && [ "$is_podman" = no ] && [ "$(uname -s)" = Linux ] && [ "$(id -u)" != 0 ]; then
  case "$("$engine" info -f '{{.SecurityOptions}}' 2>/dev/null)" in
    *rootless*) ;;
    *) shift; set -- run --user "$(id -u):$(id -g)" -e HOME=/tmp "$@" ;;
  esac
fi
exec "$engine" "$@"
