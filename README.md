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

Admin → Clientes shows acquisition KPIs (totals, new last 30 days, bookings/phone/contacted, by resort / signup source, first-bookings chart) from `GET /api/admin/users/acquisition`. List filters support optional resort plus contacted / not contacted and with booking / no booking (`GET /api/admin/filter?contacted=&hasBooking=`). Needs `snowmatch-api` with `users.created_at` / `users.signup_source` (ensured on write; no legacy backfill).

## Admin teacher review KPIs

Admin → Revisión shows instructor KPIs (totals, new last 30 days, pending/authorized, with lessons, by resort / level, first-lessons chart) from `GET /api/admin/teachers/summary`. Hidden for resort admins. New signups use `users.created_at`; the chart uses each teacher’s first non-declined assigned booking.

## Admin resort certificate KPIs

Admin → Certificados shows resort-scoped KPIs (total teachers, teachers with no certificates, pending submissions) from `GET /api/admin/resort-certificates/summary?resort=`. “Sin certificados” counts teachers with zero uploads against that resort’s active requirements.

## Admin teacher pay rates

Finanzas → Tarifas profesores (`/dashboard/admin/teacher-pay-rates`) edits N0–N5 assigned/referred hour rates per resort and association (`AADIDESS` default, also `PSIA` / `ISIA` / `OTHER`) via `GET`/`PUT /api/admin/teacher-pay-rates`. The financial dashboard recalculates pending payouts from the AADIDESS grid.

## Admin school members and lesson hours

Admin → Miembros de escuela is a table + details drawer with KPIs (total, pending, authorized, unauthorized) and add / remove / approve / reject. Needs the Node members/requests routes on `snowmatch-api`. Admin → Horas de miembros charts assigned vs required hours by month from `GET /api/admin/business/:businessId/lesson-stats/members` (`months[]`). The teacher table shows range totals.

## Admin user chats

Admin → Mensajes is a searchable read-only inbox (`GET /api/admin/chat/conversations?q=`). Resort admins use the matching `/api/resort-admin/chat/conversations` search.

## Admin lesson reviews

Reservas → Reseñas (`/dashboard/admin/bookings/reviews`) lists lesson ratings from `GET /api/admin/rates` with search, stars, and resort filters.

## Light and dark theme

Default is light. The header sun/moon toggle switches mode and stores it in `settings` localStorage. Dark mode inverts the black brand primary so buttons and the logo stay visible.

## Tests

Focused Jest files live under `src/**/__tests__/`. Run `CI=true npx react-scripts test --watchAll=false`. CI runs the production build.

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
