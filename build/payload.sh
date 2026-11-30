#!/usr/bin/env bash
# Prepara build/out/payload-x64 y build/out/payload-arm64:
# node.exe oficial de cada arquitectura + la app (server.mjs, lib, public).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

NODE_VERSION="${NODE_VERSION:-v24.22.3}"
TAR="${TAR:-/c/Windows/System32/tar.exe}"

mkdir -p build/work build/out

for arch in x64 arm64; do
  zip="build/work/node-$arch.zip"
  if [ ! -f "$zip" ]; then
    echo "Descargando Node $NODE_VERSION para $arch…"
    curl -fsSL --retry 3 -o "$zip" "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-win-$arch.zip"
  fi

  unpack="build/work/unpack-$arch"
  rm -rf "$unpack"
  mkdir -p "$unpack"
  "$TAR" -xf "$zip" -C "$unpack"

  payload="build/out/payload-$arch"
  rm -rf "$payload"
  mkdir -p "$payload/app"

  cp "$unpack/node-$NODE_VERSION-win-$arch/node.exe" "$payload/node.exe"
  cp -r server.mjs package.json README.md lib public "$payload/app/"

  echo "Listo: $payload ($(find "$payload" -type f | wc -l) archivos)"
done
