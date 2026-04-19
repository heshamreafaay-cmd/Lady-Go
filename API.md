# SheDrive API Specification (OpenAPI Draft)

## Base URL
`https://api.shedrive.app/v1`

## Authentication
- **Header:** `Authorization: Bearer <JWT_TOKEN>`
- **Expiry:** 1 Hour (Standard JWT)

---

## 1. Authentication & Identity
### `POST /auth/login`
- Body: `{ phone: string }`
- Returns: SMS Challenge ID.

### `POST /auth/verify`
- Body: `{ challenge_id: string, code: string }`
- Returns: User Profile + Auth Token.

---

## 2. Ride Management
### `POST /rides/request`
- Body: `{ pickup: LatLng, dropoff: LatLng, face_scan: base64 }`
- **Security:** Face scan verified server-side before rejection/approval.

### `PATCH /rides/{id}/status`
- Body: `{ status: 'accepted' | 'arrived' | 'started' | 'completed' | 'cancelled' }`
- **Logic:** Only Driver can accept; Only Rider can confirm cash payment.

---

## 3. Financials & Wallet
### `GET /wallet/balance`
- Returns: `{ amount: number, currency: 'EGP' }`

### `POST /wallet/topup`
- Body: `{ amount: number, method: 'card' | 'wallet' }`
- **Provider:** PayMob / Fawry Redirect.

---

## 4. Compliance & HR (Admin Only)
### `POST /admin/verify-driver`
- Body: `{ driver_id: string, decision: 'approved' | 'rejected' }`
- **Egyptian Law:** Checks age (>=21) and license status.
