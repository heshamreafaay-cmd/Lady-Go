# Security Specification for SheDrive (أمان)

## 1. Data Invariants
- A `Rider` profile can only be read/updated by the corresponding `User`.
- A `Driver` profile can only be updated by the document owner (online status, location) or an Admin (verification status).
- `Ride` documents must be created by an authenticated `Rider`.
- `driver_documents` can only be uploaded by the driver and approved by an admin.
- A `Ride` status can only be updated to `accepted` by a `Driver`.
- Users cannot set their own `is_banned` or `is_active` status (Admin only).
- All users must be female (enforced via Face Scan verification).

## 2. The "Dirty Dozen" Payloads (Anti-Patterns to Reject)
1. **Identity Spoofing**: Creating a `Rider` profile with a different user's UID.
2. **Privilege Escalation**: Setting `user_type: "admin"` in a public signup payload.
3. **Ghost Verification**: Setting `is_verified: true` in the `drivers` document during creation.
4. **Price Tampering**: Updating `final_fare` after a ride is completed as a Rider.
5. **Illegal State Jump**: Changing a ride from `requested` directly to `completed` without `accepted`.
6. **Data Injection**: Injecting a 1MB base64 string into the `full_name` field.
7. **Cross-User Leak**: Reading another user's `driver_documents`.
8. **Negative Payments**: Creating a `Payment` with a negative `amount`.
9. **Fake Withdrawals**: Creating a `driver_withdrawals` request for a different `driver_id`.
10. **ID Poisoning**: Using a document ID like `../../secrets` in a subcollection path.
11. **Bypass Lock**: Changing the `rider_id` of an existing ride.
12. **Self-Unban**: Updating `is_banned: false` on one's own user record.

## 3. The Test Runner (Plan for firestore.rules.test.ts)
- `test('rider can only see own profile')`
- `test('rider cannot change gender_verified status')`
- `test('driver cannot accept ride if not verified')`
- `test('payment records are immutable after creation')`
- `test('fare must be positive')`
...
