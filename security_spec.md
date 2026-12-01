# Security Specification — Bhāratīya-Vijñāna-Kośa Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied for both read and write.
2. **Strict Owner Isolation**: `/userPrefs/{userId}` can only be read (`get`), created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`. Collection-wide `list` is explicitly denied (`allow list: if false;`) since clients only ever access their own document by UID.
3. **Zero PII Storage**: No email, phone number, address, or profile PII is stored in Firestore.
4. **Immutable Ownership & Creation Time**: `userId` and `createdAt` cannot be modified after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. **Strict Key & Boundary Validation**: Only the 8 schema keys are permitted; `savedTextIds` is capped at 50 elements with first-element string/length guard; enum fields (`viewMode`, `theme`, `fontScale`) only accept exact allowlisted strings; `userId` matches `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/userPrefs/userA)` with `auth == null`.
2. **Cross-User Read**: `get(/userPrefs/userA)` as `userB`.
3. **Collection Scraping**: `list(/userPrefs)` as any signed-in user.
4. **Unverified Email Write**: `create(/userPrefs/userA)` where `auth.token.email_verified == false`.
5. **Identity Spoofing**: `create(/userPrefs/userA)` as `userA` with `data.userId = "userB"`.
6. **Shadow / Ghost Field Injection**: `create(/userPrefs/userA)` including `isAdmin: true` or `role: "admin"`.
7. **Invalid Enum Poisoning**: `update(/userPrefs/userA)` setting `viewMode: "superuser"` or `theme: "rainbow"`.
8. **Client Timestamp Forgery**: `create(/userPrefs/userA)` setting `createdAt` to an arbitrary client Date instead of `request.time`.
9. **Immutable Field Tampering**: `update(/userPrefs/userA)` modifying `createdAt` or `userId`.
10. **Array Exhaustion (Denial of Wallet)**: `update(/userPrefs/userA)` with `savedTextIds` containing 51 items.
11. **Array Type Poisoning**: `update(/userPrefs/userA)` with `savedTextIds: [12345]` (non-string element).
12. **ID Poisoning**: `create(/userPrefs/<1500-char-invalid-id>)` violating `isValidId(userId)`.
