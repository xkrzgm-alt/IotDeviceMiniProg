# miniprogram-1 — IoT 内部管理系统 (WeChat)

Native WeChat Min Program (TypeScript + Sass) for querying IoT vending-machine device status. Consumes vendera.ai directly + IoTdeviceInfo FastAPI backend.

## Commands

```bash
npm install && npx tsc --noEmit   # type check (DevTools compiles TS + Sass natively)
```

## Architecture

Two-path parallel query (`Promise.all` in `pages/index/index.ts`):

**Path A — vendera.ai direct** (user `Octopus-Token` from login page, stored in `wx.storage`)
- Device basic info + operating details (lock/door/camera, temperature, power)
- On 401: clear token → toast → redirect to login

**Path B — IoTdeviceInfo backend** (server credentials, no miniprogram auth)
- `POST https://venderaiot.top/api/query` with the signed-in user's `Octopus-Token` → router, signal, SIM, POS
- If backend resolves a `device_id` from router SN, follow-up Path A backfills device card

## Pages

| Page | Path | Purpose |
|------|------|---------|
| `login` | `/pages/login/login` | vendera.ai login, captures `Octopus-Token` |
| `index` | `/pages/index/index` | Dual-input search (device ID + router SN), result cards |

No tabBar. Flow: `login` → `redirectTo /index`; `/index` redirects back if no token.

## Key files

| File | Role |
|------|------|
| `utils/api.ts` | Backend client + response interfaces + status/signal classifiers |
| `pages/index/index.ts` | Search orchestrator, parallel query dispatch, result state |
| `pages/index/index.wxml` | Result cards: Device, Router, 4G Signal, SIM, POS |

## Backend URL

Hardcoded: `https://venderaiot.top/api` in `utils/api.ts`. Update when backend moves. Backend returns 401 for invalid/expired Octopus tokens; never embed a shared server key in the Mini Program.

## Notes

- No `.env` — all credential APIs go through backend
- `components/navigation-bar/` and `pages/logs/` are dead template code (unregistered in `app.json`)
- `typings/types/wx/` is generated — don't edit
- Backend returns `pos_info` on every query with a `device_id` (added July 2026)
