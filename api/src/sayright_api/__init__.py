def main() -> None:
    import os

    import uvicorn

    uvicorn.run(
        "sayright_api.main:app",
        host=os.environ.get("HOST", "0.0.0.0"),
        port=int(os.environ.get("PORT", "8000")),
    )
