# kalshi-desk-live relay

Tiny read-only relay for a Kalshi **paper** trading dashboard. It holds the latest snapshot pushed by the
desk's box and fans it out to browsers over WebSocket. No trading code, no Kalshi credentials, no secrets in this repo.
Config comes from environment variables only: `PUSH_SECRET`, `VIEW_TOKEN`, `PORT` (set by the host).

The token page opens on the JARVIS galaxy. The default is desks as planets around one sun. `?look=A` is the Milky Way core, `?look=B` a sparse deep field, `?look=C` the same planet layout as the default. Boot, the guided tour, and `?desk=` deep links are unchanged. Asset credits: `public/astro/CREDITS.txt`.
