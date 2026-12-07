"""Deploy the SayRight scoring API on Modal (free Starter credits, scales to zero).

    uv run --with modal modal deploy modal_app.py

CORS origins come from the SAYRIGHT_CORS / SAYRIGHT_CORS_REGEX environment
variables at deploy time (e.g. your Vercel domain).
"""

import os

import modal

MODEL = "facebook/wav2vec2-lv-60-espeak-cv-ft"

image = (
    modal.Image.debian_slim(python_version="3.12")
    .apt_install("espeak-ng", "ffmpeg")
    .pip_install("torch==2.15.0", index_url="https://download.pytorch.org/whl/cpu")
    .pip_install("transformers>=4.44", "fastapi>=0.115", "python-multipart>=0.0.9", "numpy>=2.0")
    .env({"HF_HOME": "/root/.hf"})
    # bake the 1.2 GB model into the image so cold starts don't download it
    .run_commands(
        "python -c \"from transformers import AutoProcessor, AutoModelForCTC as M; "
        f"AutoProcessor.from_pretrained('{MODEL}'); M.from_pretrained('{MODEL}')\""
    )
    .env({
        "HF_HUB_OFFLINE": "1",
        "SAYRIGHT_PRELOAD": "0",  # loaded in @modal.enter below, before the memory snapshot
        "SAYRIGHT_THREADS": "2",
        "SAYRIGHT_STORE": "modal",  # word suggestions go to the "sayright-suggestions" modal.Dict
        "SAYRIGHT_CORS": os.environ.get("SAYRIGHT_CORS", "http://localhost:3000"),
        "SAYRIGHT_CORS_REGEX": os.environ.get("SAYRIGHT_CORS_REGEX", ""),
    })
    .add_local_python_source("sayright_api")
)

app = modal.App("sayright-api")


@app.cls(
    image=image,
    cpu=2.0,
    memory=3072,
    scaledown_window=300,  # stay warm 5 min after the last request
    max_containers=3,
    enable_memory_snapshot=True,  # restore the loaded model from a snapshot: faster cold starts
    # SAYRIGHT_ADMIN_KEY guards GET /api/suggestions; create it once with
    #   modal secret create sayright-admin SAYRIGHT_ADMIN_KEY=<random>
    secrets=[modal.Secret.from_name("sayright-admin")],
)
@modal.concurrent(max_inputs=4)
class API:
    @modal.enter(snap=True)
    def load(self) -> None:
        from sayright_api.recognizer import Recognizer

        Recognizer.get()

    @modal.asgi_app()
    def web(self):
        from sayright_api.main import app as fastapi_app

        return fastapi_app
