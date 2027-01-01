#!/usr/bin/env bash
# setup-gpu.sh [dir] [cuda-arch]: build a CUDA copy of OmniVoice without sudo. ~4 GB download; ask the user first.
# The CPU install stays untouched. cuda-arch 86 = RTX 30xx, 89 = RTX 40xx.
set -euo pipefail
G=${1:-$HOME/Videos/kho-video/gpu}; ARCH=${2:-86}
OLD=~/.claude/plugins/data/feature-guide-techcoop-claude-plugins/voice/omnivoice
[ -d "$OLD/src" ] || { echo "install the CPU voice first (feature-guide setup-voice.sh)"; exit 1; }
nvidia-smi -L || { echo "driver not usable (NVML version mismatch after a driver update means: reboot)"; exit 1; }
mkdir -p "$G"/{mm,omnivoice}; cd "$G"; G=$PWD
[ -x mm/bin/micromamba ] || curl -fsSL https://micro.mamba.pm/api/micromamba/linux-64/latest | tar -xj -C mm bin/micromamba
[ -x env/bin/nvcc ] || mm/bin/micromamba create -y -q -r "$G/root" -p "$G/env" -c conda-forge --override-channels cuda-version=12.8 cuda-nvcc cuda-cudart-dev cuda-libraries-dev gxx=13 cmake make > install.log 2>&1
[ -d omnivoice/src ] || cp -a "$OLD/src" omnivoice/src
rm -rf omnivoice/src/build
ln -sfn "$OLD/models" omnivoice/models
export PATH="$G/env/bin:$PATH"
# rpath-link: without it the link fails on undefined cudaGetLastError. ARCH: without it CMake asks nvcc for an unknown arch.
F="-L$G/env/lib -Wl,-rpath-link,$G/env/lib -Wl,-rpath,$G/env/lib"
cmake -S omnivoice/src -B omnivoice/src/build -DCMAKE_BUILD_TYPE=Release -DGGML_CUDA=ON -DGGML_METAL=OFF -DGGML_BLAS=OFF \
  -DCMAKE_CUDA_ARCHITECTURES="$ARCH" -DCMAKE_C_COMPILER="$G/env/bin/x86_64-conda-linux-gnu-gcc" \
  -DCMAKE_CXX_COMPILER="$G/env/bin/x86_64-conda-linux-gnu-g++" -DCMAKE_CUDA_COMPILER="$G/env/bin/nvcc" \
  "-DCMAKE_EXE_LINKER_FLAGS=$F" "-DCMAKE_SHARED_LINKER_FLAGS=$F" > cmake.log 2>&1
cmake --build omnivoice/src/build --target omnivoice-tts --parallel 6 > build.log 2>&1
[ -x .venv/bin/python ] || uv venv -q --python 3.12 .venv
uv pip install -q --python .venv/bin/python numpy==2.5.5 soundfile==0.14.0
echo "GPU voice ready: $G"
