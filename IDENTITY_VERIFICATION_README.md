# Identity verification (temporary non-blocking)

## Current behavior

After login, `AuthGuard` used to force every authenticated user without email or phone verification onto `PageVerifyWhatsApp` (“Validar identidad”), blocking `/dashboard`.

That gate is **off by default**. Authenticated users reach the dashboard even when identity is not verified. We will tighten this later once email / WhatsApp delivery on `snowmatch-api` is solid.

## Flag

| Env | Default | Effect |
|---|---|---|
| `REACT_APP_REQUIRE_IDENTITY_VERIFICATION` | unset / anything except `true` | No verification wall; dashboard is reachable |
| `REACT_APP_REQUIRE_IDENTITY_VERIFICATION=true` | — | Restores the old wall when both email and phone are unverified |

Set in `.env` / `.env.production` and rebuild. CRA bakes `REACT_APP_*` at build time.

## How the FE decides “verified”

`JWTContext` reads the user payload from `GET /api/users/auth/:email` (and related user endpoints):

- `emailVerified` (boolean) → context `emailVerified`
- `cellphoneVerified` (boolean) → context `phoneVerified` (LOGIN/REGISTER also check `cellphoneVerified`)

`AuthGuard` only redirects to verification when:

```text
REQUIRE_IDENTITY_VERIFICATION && isAuthenticated && !emailVerified && !phoneVerified
```

`PageVerifyWhatsApp` / `PageVerify` and routes under `/wait-verification` remain in the app so the flow can be turned back on without rewriting UI.

## API contract (`snowmatch-api`)

`toPublicUser` exposes both the raw DB strings and booleans:

- `verification` / `cellphoneVerification` — e.g. `"CONFIRMED"`, `"NOT_CONFIRMED"`
- `emailVerified` — `verification === 'CONFIRMED'`
- `cellphoneVerified` — `cellphoneVerification === 'CONFIRMED'`

## Future work (re-enable cleanly)

1. Implement real email and WhatsApp OTP send/verify in `snowmatch-api` (today several `userPersonalDataVerification` routes are stubs).
2. Confirm gs-mgui always attaches Bearer after login before calling protected routes (or keep `/users/auth` public as gs-mbe did).
3. Improve UX: soft prompts in-dashboard instead of a hard wall; role-aware rules (e.g. ADMIN / school ops).
4. Set `REACT_APP_REQUIRE_IDENTITY_VERIFICATION=true` in production and redeploy gs-mgui when ready.

Hub note: see `infra/README.md` (Identity verification).
