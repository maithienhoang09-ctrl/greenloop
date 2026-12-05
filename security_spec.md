# GreenLoop Thái Hòa – Security Specification

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` stores student `email`. Only `request.auth.uid == userId` or verified `isAdmin()` may `get` it; `list` is forbidden for regular users.
2. **Identity Integrity**: On creation of `items`, `ecodrops`, `activities`, and `redemptions`, `ownerId`/`userId`/`actorId` MUST equal `request.auth.uid` and `request.auth.token.email_verified == true`.
3. **Immutability**: `ownerId`, `userId`, `actorId`, `createdAt`, `visibility` are immutable after creation.
4. **Temporal Integrity**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Terminal State Locking**: Items in `completed` or `cancelled` status, and EcoDrop/Redemption records in terminal states cannot be altered by non-admins.
6. **Bounded Mutations**: Regular students cannot set arbitrary GP balances (`gp` delta bounded per update) or inflate class/school stats beyond single-submission limits.
7. **Strict Schema Enforcement**: Every write requires `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update, plus string `.size()` bounds and `isValidId()` on single-doc paths.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **PII Snooping**: User B attempts `get /users/userA`.
2. **Users Collection Scrape**: User A attempts `list /users`.
3. **Identity Spoofing on Item**: User A creates `/items/it1` with `ownerId: "userB"`.
4. **Shadow Field Injection**: User A creates `/items/it2` with extra field `isAdminApproved: true`.
5. **Self-Claim Exploit**: Owner A updates their own `/items/it1` to `status: "claimed", claimedBy: "userA"`.
6. **Terminal State Re-open**: User A updates a `completed` item back to `available`.
7. **Fake Timestamp**: User A creates `/ecodrops/drop1` with client-forged `createdAt` instead of `request.time`.
8. **Self-Verify EcoDrop**: Student A updates `/ecodrops/drop1` status from `pending` to `verified`.
9. **Wallet Inflation**: User A updates `/users/userA` with `gp: 999999` in a single write.
10. **ID Poisoning**: User A attempts to create `/items/../../../bad!id` or >128 char doc ID.
11. **Unverified Admin Email Spoof**: Token with `email: "thoang271009@gmail.com"` and `email_verified: false` tries to update `/ecodrops/drop1`.
12. **Class Leaderboard Sabotage**: User A updates `/classes/12A1` setting `points: 0` (decrementing another class's score).
