from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles


def configure_app(app: FastAPI, base_dir: Path):
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.mount("/imgs", StaticFiles(directory=str(base_dir / "res" / "imgs")), name="imgs")
    app.mount("/history", StaticFiles(directory=str(base_dir / "res" / "history")), name="history")
