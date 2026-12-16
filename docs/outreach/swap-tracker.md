# Swap tracker (Merry Shipmas Feedback page)

Snapshot 16 Dec 2026 from the Give tab (Swap 1 for 1 Now) on Check Twice v6. Proof frame: `video/frames-2026-12-16/swap-invites-v6.png` (cropped: no browser tabs or bookmarks).

**On screen today:** 13 builders invited to swap. 4 accepted.
Nothing here is feedback yet. The page says accepting an offer does not send a review. So no row below is a tester or a user until its review text arrives.

The Progress tab reads `outreach.swaps` in `docs/progress.json`. Update the status there. This table is the same list for quick reading.

| Handle | Status | Version tested | Review date | Entry id | Note |
|---|---|---|---|---|---|
| @munira | accepted | | | | Owes a review |
| @oned | accepted | | | | Owes a review |
| @lianglong | accepted | | | | Owes a review. Also a café swap builder |
| @duc-34 | accepted | | | | Owes a review |
| @dreamberrytv | invited | | | | |
| @wwwsleep | invited | | | | |
| @muhamadsopian | invited | | | | |
| @maziar | invited | | | | |
| @apipkusmawan5 | invited | | | | |
| @tanmay | invited | | | | |
| @ls19192144444 | invited | | | | Café swap builder |
| @fulinjie1997 | invited | | | | Café swap builder |
| @elodie | invited | | | | Away. Gave the USPS note earlier (entry elodie-usps) |

Not invited yet: @lyx (Away, Offer swap still open).

## Status steps

1. **invited**: you sent the swap. Counts on the Outreach card only.
2. **accepted**: they said yes. Still outreach only. Your side: test their project and send your review so they return the favour.
3. **reviewed**: their review text arrived. Screenshot it, add an `entries` row (`outside: false`, `reachedBy: "Merry Shipmas swap"`, their exact words as `quote`), put its id in `entryId`, fill `version` with the ship they tested. Now it counts as a Tester note.
4. **returned**: after you ship the fix, they test again. Fill `cameBack` on that entry. Now it counts as Came back.

Builders are never Outside users (PRD rule). Swap reviews help the progress score (feedback linked to versions). Outside users still have to come from `outreach/real-users-kit.md`.

## Still owed

All 4 accepted swaps (@munira @oned @lianglong @duc-34) still owe a review of Check Twice. Check whether you have sent yours to them too, since a swap usually moves once one side reviews.
