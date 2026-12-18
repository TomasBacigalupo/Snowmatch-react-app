School operator dashboard (Create React App + Minimals). Production: https://app.snowmatch.pro

Repo: https://github.com/TomasBacigalupo/Snowmatch-react-app  
Hub path: `ui/gs-mgui`

## Branches and deploy

| Branch | Role |
|---|---|
| **`main`** | Default branch. Push/merge here deploys to `s3://app.snowmatch.pro` (GitHub Action `Deploy to S3`). |
| feature branches | Open PRs **into `main`**. |
| `mobile` | Stale leftover. Not production. Do not merge PRs into it. |

CI:

- `CI` — `npm ci` + production build on PRs targeting `main`
- `Require PR base main` — fails PRs whose base is not `main`
- `Deploy to S3` — on push to `main` (and manual `workflow_dispatch`). Needs `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` repo secrets.

Do not treat a compare URL like `/compare/feature/foo` as a production PR — GitHub used to default the base to `mobile`. Always set base to `main`.

Manual S3 sync (same as CI): `npm run build` then `./scripts/deploy-s3.sh`.

API env: `REACT_APP_HOST_API_KEY` (production host is baked in the production build).

## Documentación

https://docs-minimals.vercel.app/introduction

Identity verification (email / WhatsApp) is currently **non-blocking** so login can reach `/dashboard` without the “Validar identidad” wall. See [IDENTITY_VERIFICATION_README.md](./IDENTITY_VERIFICATION_README.md).

## Admin clients acquisition

Admin → Clientes shows acquisition KPIs (totals, new last 30 days, bookings/phone/contacted, by resort / signup source, first-bookings chart) from `GET /api/admin/users/acquisition`. List filter supports optional resort. Needs `snowmatch-api` with `users.created_at` / `users.signup_source` (ensured on write; no legacy backfill).

## 1.Install

### npm

```
npm i
or
npm i --legacy-peer-deps
```

### yarn

```
yarn install
```

## 2.Start

```sh
npm start
or
yarn start
```

## 3.Build

```sh
npm run build or yarn build
```

Builds the app for production to the `build` folder.<br>
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.<br>

Your app is ready to be deployed.

## User Guide

You can find detailed instructions on using Create React App and many tips in [its documentation](https://facebook.github.io/create-react-app/).


## Iconos

https://icon-sets.iconify.design/bi/calendar-date/
