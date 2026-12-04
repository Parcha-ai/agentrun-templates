#!/usr/bin/env bash
# Installs ffmpeg and ffprobe for the kit tests from the Debian packages kept in DIR, which the evals-parse workflow
# caches per runner image. When DIR holds none, or they don't install, the image's apt mirror is asked for them first.
# That download is 66 MB and usually takes 15 s, but on a slow mirror it once ran past the job's 10 minutes and the
# merge queue dropped the pull request; here each try is bounded, and a slow or failed one is tried once more.
#
#   .github/install-ffmpeg.sh DIR
set -euo pipefail

dir=${1:?usage: install-ffmpeg.sh DIR}
try_seconds=${FFMPEG_TRY_SECONDS:-150}

ready() { command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null; }

# The packages ffmpeg needs on this image, downloaded into DIR (and only those: what the image has is not fetched).
download() {
  local archives
  archives=$(mktemp -d)
  mkdir -p "$archives/partial"
  rm -f "$dir"/*.deb
  # One bound for the whole try, the index update and the download together, so two tries and the install fit the
  # step's 6 minutes.
  timeout "$try_seconds" sudo sh -c 'apt-get update -q &&
    apt-get install -y -q --no-install-recommends --download-only -o Acquire::Retries=2 -o Dir::Cache::Archives="$1" ffmpeg' \
    sh "$archives" &&
    cp "$archives"/*.deb "$dir"/
}

install() { compgen -G "$dir/*.deb" >/dev/null && sudo dpkg -i "$dir"/*.deb >/dev/null && ready; }

if ready; then
  echo "ffmpeg is on the image"
elif install; then
  echo "ffmpeg installed from the $(compgen -G "$dir/*.deb" | wc -l) cached packages"
else
  mkdir -p "$dir"
  for try in 1 2; do
    if download && install; then
      echo "ffmpeg installed from $(compgen -G "$dir/*.deb" | wc -l) packages downloaded on try $try"
      break
    fi
    if [ "$try" = 2 ]; then
      echo "ffmpeg: the packages did not download and install in two tries of ${try_seconds}s" >&2
      exit 1
    fi
  done
fi
ffmpeg -hide_banner -version | sed -n 1p
