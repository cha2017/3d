# Solar System 3D

Interactive, animated 3D solar system (Three.js + Vite) with Keplerian elliptical orbits, real orbital periods/inclinations,
axial tilts, an asteroid belt, and a procedural ambient soundtrack (Web Audio, no asset files).

## Run
```
docker compose up -d --build     # http://localhost:8080
```
## Portainer
Stacks → Add stack → Web editor → paste `docker-compose.yml` (uses `ghcr.io/cha2017/3d:latest`, built by GitHub Actions).
If the GHCR package is private, make it public (Package settings → Change visibility) or add a registry in Portainer with a PAT (`read:packages`).
