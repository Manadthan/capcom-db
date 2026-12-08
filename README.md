# Capcom DB

Base de référence et suivi de collection **Capcom**, construite avec la même méthode SDLC et la même stack que [`nintendo-db`](https://github.com/Manadthan/nintendo-db) et [`dragonball-db`](https://github.com/Manadthan/dragonball-db).

## 6 plateformes natives

- **Arcade (CPS / Naomi)** (`arcade`)
- **NES / SNES** (`nes-snes`)
- **PlayStation** (`playstation`)
- **Nintendo** (`nintendo`) — GameCube, Wii, GBA, DS, 3DS, Switch
- **Sega** (`sega`) — Saturn, Dreamcast
- **Xbox / PC** (`xbox-pc`)

## Base de données partagée avec `mon-site-sdlc`

Pour rester dans la limite gratuite Supabase (2 projets actifs), `capcom-db` partage le projet Supabase de `mon-site-sdlc` en utilisant un **schéma Postgres isolé `capcom`** :
1. Dans Supabase (`mon-site-sdlc`) → **Settings → Data API → Exposed schemas**, ajouter `capcom`.
2. Dans GitHub (`capcom-db`) → **Settings → Secrets → Actions**, renseigner `SUPABASE_ACCESS_TOKEN` et `SUPABASE_PROJECT_REF` (les mêmes que `mon-site-sdlc`) : le workflow `deploy-db.yml` applique les migrations dans `capcom` sans toucher celles de `mon-site-sdlc`.
3. Dans Vercel (`capcom-db`), reprendre les mêmes `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` et `SUPABASE_SECRET_KEY` que `mon-site-sdlc`, et définir `SUIVI_API_TOKEN`.

## Connexion à `mon-site-sdlc`

Expose nativement **`GET /api/suivi`** (`Authorization: Bearer <SUIVI_API_TOKEN>`) : il suffit de renseigner `CAPCOM_DB_URL` et `CAPCOM_DB_TOKEN` sur Vercel dans `mon-site-sdlc` (avec le même jeton que `SUIVI_API_TOKEN` ici) pour lier n'importe quelle URL filtrée.
