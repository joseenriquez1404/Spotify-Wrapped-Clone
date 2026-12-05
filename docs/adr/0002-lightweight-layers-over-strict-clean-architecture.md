# Lightweight layers instead of strict clean architecture

The backend is a thin proxy over the Spotify API with no database and no business rules of its own. We use `routers` → `services` → `clients` with `schemas` as DTOs, rather than domain/application/infrastructure with ports and adapters, which would add indirection with nothing to protect. Revisit if persistence or real domain logic is introduced.
