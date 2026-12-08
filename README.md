# kalshi-desk-live relay

Tiny read-only relay for a Kalshi **paper** trading dashboard. It holds the latest snapshot pushed by the
desk's box and fans it out to browsers over WebSocket. No trading code, no Kalshi credentials, no secrets in this repo.
Config comes from environment variables only: `PUSH_SECRET`, `VIEW_TOKEN`, `PORT` (set by the host).
