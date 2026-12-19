# EIS Engineer Portal — Project Status

## Current development phase

**Phase 3 — Engineer Dashboard & Job Discovery** (complete, approved)

**Phase 4 — Projects & reporting** (complete, awaiting approval)

Screens 15–17 are implemented. Profile and notifications have not started.

## Completed screens

| Screen | Status |
| --- | --- |
| 01–09 | Done in Phases 1 and 2. |
| 10 Dashboard | Done. Verification, match counts, and the three best briefs. |
| 11 Jobs | Done. Search, strong / possible / my-discipline filters, and the matching explanation. |
| 12 Job brief | Done. Scope, fee, and the four-part score. |
| 13 Express interest | Done. Note required. Blocked until the engineer is verified. |
| 14 Applications | Done. Submitted interests can be opened or withdrawn. |

Notifications and profile are still later phases. Those tabs explain that they open later.

## Matching

Each brief is scored out of 100. The same engineer and brief always produce the same score.

| Factor | Points |
| --- | --- |
| Discipline | 40 for an exact license. Related licenses score 12–22. Unrelated scores 0. |
| Experience | 25 when the years meet the minimum, otherwise a fraction of 25. |
| Specialty | 20 from words on the specialization, summary, and portfolio. |
| Location | 15 when the region is a saved service area, or the brief is nationwide. |

75 and above is a strong match. 50 to 74 is possible. Below 50 is low.

Juan Dela Cruz (Civil, 8 years, Metro Manila and Central Luzon) scores 93 on the Harbor Point tower and the peer-review panel, 87 on NLEX Segment 8, and 40 or below on the electrical, geodetic, and mechanical briefs.

## Demo access

- Email: `juan.delacruz@eisindustries.ph`
- Password: `Engineer#2026`

## Files created

- `data/matching.js`
- `js/dashboard.js`
- `js/jobs.js`
- `js/projects.js`
- `css/workspace.css`

## Files modified

- `data/mock-data.js` — service areas, saved interests, assigned projects, and progress-report state
- `js/app.js`, `js/navigation.js`, `js/icons.js`
- `css/workspace.css` — Phase 4 project and reporting styles
- `index.html` — workspace stylesheet

## Known issues

- Notifications and profile are not built.
- Projects and progress reports are stored on this device only.
- Interests are stored on this device only.
- Review of an interest stays "Submitted". There is no reviewer inbox yet.

## Next phase requirements

**Next: Phase 5 — Profile & notifications**

Profile and notification screens are outside the approved Phase 4 scope.
