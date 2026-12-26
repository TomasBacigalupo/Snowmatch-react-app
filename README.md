School operator dashboard (Create React App + Minimals). Production: https://app.snowmatch.pro

Role homes: platform admin `/dashboard/app`, resort admin `/dashboard/admin/dashboard`, rental admin `/dashboard/rental/mostrador`, agency admin their agency page, teacher and school admin `/dashboard/app`. After login the dashboard waits for auth, then sends each role to that home and blocks pages outside the role.

## Rental shop admin

`RENTAL_ADMIN` lands on `/dashboard/rental/mostrador`. Shop pages: counter, rentals (pick-up / return), stock, seasons and prices, discounts, settings. Platform admins pick a shop on those pages. Rental admins are managed from Administradores → Rental (`/dashboard/admin/rental-admins`): create with a temporary password, assign an existing user, change shop, reset password, revoke. Spec: hub `docs/rental.md`.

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

Admin → Clientes shows acquisition KPIs (totals, new last 30 days, bookings/phone/contacted, by resort / signup source, first-bookings chart) from `GET /api/admin/users/acquisition`. List filters support optional resort plus contacted / not contacted and with booking / no booking (`GET /api/admin/filter?contacted=&hasBooking=`). Needs `snowmatch-api` with `users.created_at` / `users.signup_source` (ensured on write; no legacy backfill). Clicking a row opens a details drawer with the stored student profile (`GET /api/admin/users/:id`: identity, contact, ski profile, account, socials, devices, linked school records, booking intents), plus bookings and group members.

## Admin teacher review KPIs

Admin → Revisión shows instructor KPIs (totals, new last 30 days, pending/authorized, with lessons, by resort / level, first-lessons chart) from `GET /api/admin/teachers/summary`. The resort filter on that page also scopes those KPIs (`?resort=`). Hidden for resort admins. New signups use `users.created_at`; the chart uses each teacher’s first non-declined assigned booking. Platform admins and school admins can leave private notes on a teacher from the details drawer (`GET/POST /api/admin/teachers/:teacherId/notes`).

## Admin resort certificate KPIs

Admin → Certificados shows resort-scoped KPIs (total teachers, teachers with no certificates, pending submissions) from `GET /api/admin/resort-certificates/summary?resort=`. “Sin certificados” counts teachers with zero uploads against that resort’s active requirements.

## Admin teacher payouts

Finanzas → Pagos (`/dashboard/admin/payouts`) lists instructors with accepted lessons in the current half-month (1–15 or 16–end). Filter by resort, then open a teacher drawer or `/dashboard/admin/payouts/:teacherId` to review bank details, select unpaid bookings, register payouts, and attach a transfer proof. Unpaid amounts come from `GET /api/admin/payouts/teachers` and use the banded teacher-pay grid for that instructor’s level, pay resort, season hours, and years at that resort. Booking edit loads the same resolved rates from `GET /api/admin/teachers/:teacherId/pay-rate`.

## Admin teacher pay rates

Finanzas → Tarifas profesores (`/dashboard/admin/teacher-pay-rates`) edits N0–N5 assigned/referred hour rates per resort, association (`AADIDESS` default, also `PSIA` / `ISIA` / `OTHER`), season-hour band, and years-at-resort band via `GET`/`PUT /api/admin/teacher-pay-rates` and `GET`/`PUT /api/admin/teacher-pay-bands`. Admins set years per teacher per resort on the teacher drawer and confirm form. The financial dashboard pending member total comes from `pendingMemberPayoutTotal` on `GET /api/admin/financial/summary`.

## Admin school members and lesson hours

Admin → Miembros de escuela is a table + details drawer with KPIs (total, pending, authorized, unauthorized) and add / remove / approve / reject. Needs the Node members/requests routes on `snowmatch-api`. School admins load their roster from `GET /api/business/members` and `GET /api/business/requests`, and can open a teacher card to read or write private notes. Admin → Horas de miembros charts assigned vs required hours by month from `GET /api/admin/business/:businessId/lesson-stats/members` (`months[]`). The teacher table shows range totals.

## Monthly block limits

Platform admins pick a school on Miembros de escuela (default school 13) and open **Límites de bloqueo**. School admins open the same dialog from their teachers page. Limits are monthly per reason. Empty is unlimited; `0` is none. The member drawer shows this month's usage and a custom limit per reason, with **Usar límite de la escuela**. Members over the sick limit get a chip on the table, cards, and drawer. Teachers blocking from the calendar pick a reason and see a 409 when a hard limit is exceeded. Needs `snowmatch-api` block-limit routes. Spec: hub `docs/block-limits.md`.

## Admin create booking review

Reservas → Nueva reserva ends on a review step with client, headcount, dates, payment, extras, rental, and instructor outcome. Each card can jump back to that step. Headcount uses plus/minus steppers.

## Admin user chats

Admin → Mensajes is a searchable read-only inbox (`GET /api/admin/chat/conversations?q=`). Resort admins use the matching `/api/resort-admin/chat/conversations` search.

## Admin resort admins

Admin → Administradores → Escuelas (`/dashboard/admin/resort-admins`) lists resort admins, creates a new account (temporary password emailed), assigns an existing user to a resort, changes the resort of a current resort admin, sends a reset-password email, and revokes the role. Admin → Administradores → Agencias (`/dashboard/admin/agency-admins`) does the same for agency admins (`managedAgencyId`). Admin → Administradores → Rental (`/dashboard/admin/rental-admins`) does the same for rental shop operators (`managedRentalProviderId`). An agency admin logs in and lands on `/dashboard/admin/agencies/:id` for that agency only. Booking drawers are view-only: no instructor reassignment, edits, roster, headcount, payouts, or invoice actions. Needs `snowmatch-api` SES mail (`SES_FROM_EMAIL`) plus `managedResort` / `managedAgencyId` on user payloads.

## Admin group lesson products

Productos → Clases grupales (`/dashboard/admin/group-lesson-resorts`) lists published group-lesson offers. Clicking a row or **Editar** opens `/dashboard/admin/group-lesson-resorts/:id`, where operators can edit every product setting and see year-to-date stats and reviews for that offer. **Nueva oferta** opens `/dashboard/admin/group-lesson-resorts/new`. Needs `snowmatch-api` `GET /api/admin/group-lesson-resort-config/:id`, `/overview`, and `GET /api/admin/rates?groupLessonConfigId=`. Resort admins use the matching `/api/resort-admin/...` routes.

## Admin gear bookings

Reservas → Equipos (`/dashboard/admin/bookings/equipos`) lists rental bookings. Opening a row goes to `/dashboard/admin/bookings/equipos/:id` with the rental detail. Agency admins can inspect the same rental from their agency booking drawer in view-only mode.

## Admin lesson reviews

Reservas → Reseñas (`/dashboard/admin/bookings/reviews`) lists lesson ratings from `GET /api/admin/rates` with search, stars, resort, and date-range filters. KPIs at the top (reviews in range, accepted lesson bookings with no review) come from `GET /api/admin/rates/summary?from=&to=&resort=`. Clicking a row or mobile card opens a details drawer with the full comment, fun/safety ratings, and student/instructor emails.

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
