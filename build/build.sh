#!/usr/bin/env bash
# Genera los cuatro instaladores en build/out:
#   IPTV-XTREME-CODES-EXTRACT-1.0.6-x64-setup.exe
#   IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64-setup.exe
#   IPTV-XTREME-CODES-EXTRACT-1.0.6-x64.msi
#   IPTV-XTREME-CODES-EXTRACT-1.0.6-arm64.msi
#
# Herramientas: Inno Setup 6 (ISCC) y WiX v5 (wix). Se pueden indicar con ISCC y WIX.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

ISCC="${ISCC:-/c/Users/Admin/AppData/Local/Programs/Inno Setup 6/ISCC.exe}"
WIX="${WIX:-/c/Program Files/WiX Toolset v5.0/bin/wix.exe}"
VERSION="1.0.6"

# WiX (MSBuild) espera rutas de Windows, no rutas /c/... de MSYS.
winpath() { cygpath -w "$1"; }

[ -x "$ISCC" ] || [ -f "$ISCC" ] || { echo "Falta Inno Setup (ISCC): $ISCC"; exit 1; }
[ -f "$WIX" ] || { echo "Falta WiX: $WIX"; exit 1; }

bash build/payload.sh
node build/make-icon.mjs build/work/icon.ico

for arch in x64 arm64; do
  case "$arch" in
    x64) apparch="x64compatible" ;;
    *) apparch="arm64" ;;
  esac

  echo "== EXE $arch =="
  MSYS2_ARG_CONV_EXCL='*' "$ISCC" /Q \
    "/DArchTag=$arch" \
    "/DAppArch=$apparch" \
    "build/app.iss"

  echo "== MSI $arch =="
  MSYS2_ARG_CONV_EXCL='*' "$WIX" build "$(winpath build/app.wxs)" \
    -arch "$arch" \
    -d "SourceDir=$(winpath "$ROOT/build/out/payload-$arch")" \
    -d "IconFile=$(winpath "$ROOT/build/work/icon.ico")" \
    -o "$(winpath "$ROOT/build/out/IPTV-XTREME-CODES-EXTRACT-$VERSION-$arch.msi")"
done

echo
echo '== Resultado =='
ls -lh build/out/*.exe build/out/*.msi
( cd build/out && rm -f *.wixpdb && sha256sum *-$VERSION-*.exe *-$VERSION-*.msi > SHA256SUMS.txt && cat SHA256SUMS.txt )
