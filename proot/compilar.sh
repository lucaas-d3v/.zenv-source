#!/usr/bin/env bash
# Compila o proot do Termux, com o talloc dentro: é ele que roda o Linux embutido sem root.
# Uso: compilar.sh <arm64-v8a|x86_64|pc> <pasta de saída>
# Saem libproot.so e libproot-loader.so. São programas; o nome faz o Android extrair os dois do APK.
# Pro Android precisa de ANDROID_NDK_HOME. `pc` usa o compilador daqui, pros testes no computador.
set -euo pipefail

abi=${1:?abi}
out=$(realpath -m "${2:?pasta de saída}")
here=$(cd "$(dirname "$0")" && pwd)
proot=334e5204577288cb7c526be65b6668afde0aae95
talloc=2.6.0
talloc_sha=26e4cfaaf37ef924b453079fcc08ef5deb612caf6579b11fe29ebedd6f60d93d

llvm=${ANDROID_NDK_HOME:-}/toolchains/llvm/prebuilt/linux-x86_64/bin
case $abi in
  arm64-v8a) cc=$llvm/aarch64-linux-android28-clang ar=$llvm/llvm-ar strip=$llvm/llvm-strip ;;
  x86_64) cc=$llvm/x86_64-linux-android28-clang ar=$llvm/llvm-ar strip=$llvm/llvm-strip ;;
  pc) cc=cc ar=ar strip=strip ;;
  *) echo "ABI desconhecida: $abi" >&2; exit 1 ;;
esac

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"

curl -fsSL --retry 5 --retry-all-errors -o talloc.tar.gz "https://www.samba.org/ftp/talloc/talloc-$talloc.tar.gz"
sha256sum -c --quiet <<<"$talloc_sha  talloc.tar.gz"
mkdir talloc
tar -xzf talloc.tar.gz -C talloc --strip-components=1 "talloc-$talloc/talloc.c" "talloc-$talloc/talloc.h"
cp "$here/replace.h" talloc/
"$cc" -O2 -fPIC -Italloc -c talloc/talloc.c -o talloc/talloc.o
"$ar" rcs talloc/libtalloc.a talloc/talloc.o

git init -q proot
git -C proot fetch -q --depth 1 https://github.com/termux/proot "$proot"
git -C proot checkout -q FETCH_HEAD
# Dois arquivos que só o Android usa esquecem cabeçalhos que o clang do NDK cobra.
sed -i '1i #include <string.h>\n#include <sys/ioctl.h>' \
  proot/src/extension/ashmem_memfd/ashmem_memfd.c proot/src/extension/sysvipc/sysvipc_shm.c
# Só programa de 64 bits roda aqui, então o segundo loader fica de fora. ARG_MAX não existe no Android.
make -s -C proot/src proot loader/loader \
  CC="$cc" STRIP="$strip" HAS_LOADER_32BIT= PROOT_UNBUNDLE_LOADER=/nao/usado \
  CPPFLAGS="-D_FILE_OFFSET_BITS=64 -D_GNU_SOURCE -DARG_MAX=131072 -I. -I$work/proot/src -I$work/talloc" \
  LDFLAGS="-L$work/talloc -ltalloc -Wl,-z,noexecstack -Wl,-z,max-page-size=16384"

mkdir -p "$out"
"$strip" -o "$out/libproot.so" proot/src/proot
"$strip" -o "$out/libproot-loader.so" proot/src/loader/loader
ls -l "$out"/libproot*.so
