# Security Specification — Hot Potato Classroom Leaderboard

## 1. Data Invariants
- Every record at `artifacts/{appId}/public/data/hot_potato_players/{studentId}` MUST be keyed by a numeric 6–15 digit `studentId` (`^[0-9]{6,15}$`) matching `resource.studentId`.
- `firstName` and `lastName` MUST contain only English letters, spaces, hyphens, apostrophes, or periods (`^[A-Za-z\s\-'.]+$`) with length `1..80`.
- `bestScore` and `lastScore` MUST be integers in `0..5000`; `correctCount` MUST be an integer in `0..30`; `attempts` MUST be an integer in `1..1000`.
- On create, `attempts == 1` and `bestScore == lastScore`.
- On update, `studentId` is immutable, `attempts == existing().attempts + 1`, and `bestScore >= existing().bestScore`.
- `updatedAt` MUST equal `request.time` (server timestamp).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read or write (`request.auth == null`).
2. Non-numeric or short `studentId` (`"abc12"` or `"123"`).
3. Mismatched `studentId` inside payload vs document ID.
4. Non-English characters or script tags in `firstName` (`"<script>alert(1)</script>"`).
5. Oversized string (> 80 chars) in `firstName` or `lastName`.
6. Ghost/shadow field injection (`isAdmin: true` or `role: "instructor"`).
7. Negative `bestScore` (`-100`).
8. Out-of-bounds `bestScore` (`999999`).
9. Out-of-bounds `correctCount` (`45` > 30 dishes).
10. Client-forged `updatedAt` timestamp instead of `request.time`.
11. Score downgrade on update (`incoming().bestScore < existing().bestScore`) or skipped `attempts` increment.
12. Deleting any player leaderboard document (`delete` denied).
