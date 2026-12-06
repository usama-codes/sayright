# SayRight scoring API: CPU image. Built for Hugging Face Spaces (Docker SDK),
# also runs on Fly.io / Railway / Render (set PORT).
FROM python:3.12-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends espeak-ng ffmpeg \
 && rm -rf /var/lib/apt/lists/*

COPY --from=ghcr.io/astral-sh/uv:0.8.4 /uv /usr/local/bin/uv

# Spaces run the container as uid 1000
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user PATH=/home/user/app/.venv/bin:$PATH \
    UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy HF_HOME=/home/user/.hf
WORKDIR /home/user/app

COPY --chown=user pyproject.toml uv.lock README.md ./
RUN uv sync --frozen --no-dev --no-install-project
COPY --chown=user src ./src
RUN uv sync --frozen --no-dev

# Bake the model into the image so cold starts don't download 1.2 GB.
RUN python -c "from transformers import AutoProcessor, AutoModelForCTC as M; \
m='facebook/wav2vec2-lv-60-espeak-cv-ft'; AutoProcessor.from_pretrained(m); M.from_pretrained(m)"

ENV PORT=7860 SAYRIGHT_THREADS=2 HF_HUB_OFFLINE=1
EXPOSE 7860
CMD ["sayright-api"]
