# Rewrite the backend in FastAPI instead of restructuring the Node code

The backend was a single Express file with 8 endpoints, 4 of them near-duplicates. Rather than refactor it in place, we rewrite it in FastAPI (Python 3.12+, `uv`, `httpx`, `pydantic-settings`) in one step and delete the Node code, because the surface is small and the owner prefers Python. Running both servers in parallel was rejected as not worth the complexity.
