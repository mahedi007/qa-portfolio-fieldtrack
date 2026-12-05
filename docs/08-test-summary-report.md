# 08 · Test summary report — FieldTrack MIS v1.0

**Prepared by:** S.M. Mahedi Hasan · **Test cycle:** system test, v1.0 · **Related:** [test plan](03-test-plan.md), [test cases](04-test-cases.md), [traceability](05-traceability-matrix.md), [bug reports](06-bug-reports.md)

## Recommendation: not ready for release

**Do not release v1.0 as built.** Two High-severity defects affect what the programme reports and audits. BUG-002 can show a false "On track" status for a district, and BUG-003 leaves changes to notes untraceable. Release once BUG-002 and BUG-003 are fixed and retested and the regression suite is green. BUG-001 should be fixed in the same build, because it is small and affects data quality. A decision on RR-01 (opening the app offline) is needed before field roll-out.

## Execution summary

| Measure | Result |
| --- | --- |
| Test cases | 36 (34 automated, 2 manual) |
| Passed | 32 |
| Failed | 3 (BUG-001, BUG-002, BUG-003) |
| Observation | 1 (TC-OFF-06, requirement gap RR-01) |
| Automated runs | Full suite on desktop and mobile Chrome, in CI on every push |
| Requirements covered | 11 of 11 traced to executed tests ([matrix](05-traceability-matrix.md)) |
| Requirements met | 8 of 11 (FR-02, FR-05 and FR-07 are not met) |

## Defects

| Severity | Found | Fixed and closed | Open |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 2 | 0 | 2 (BUG-002, BUG-003) |
| Medium | 3 | 2 (BUG-004, BUG-005) | 1 (BUG-001) |
| Low | 0 | 0 | 0 |

## What works well

- **Offline capture and sync** behaved correctly in every case tested. Records queue with no connection, sync on return, and duplicates are flagged rather than double counted.
- **Data segregation is solid.** No path was found for one partner to see or edit another partner's data, including by typing page addresses directly.
- **Report totals reconcile exactly** with the underlying records, including after edits.
- **Performance on Slow 3G** is well within the agreed target: load 1.2 s against a 5 s target, save 0.17 s against 2 s.

## Risks carried forward

| Risk | Source | Recommendation |
| --- | --- | --- |
| The app cannot be opened with no connection | RR-01, TC-OFF-06 | Decide before field roll-out. Caching the app for offline start is likely needed. |
| Conflicts are flagged, but there is no way to resolve them | RR-02 | Plan the resolution workflow for the next release. Until then, give partners a manual process. |
| Offline records on shared phones could be lost or seen by others | RR-09 | Product owner to confirm acceptable data-protection measures. |
| Status uses the exact value, but the screen shows a rounded one. Current targets cannot produce this, but a future target such as 2,500 with 1,874 reached (74.96%) would display "75.0%" next to "At risk" | RR-05 | Explain this in the user guide, or show two decimals near the thresholds. |

## Exploratory testing notes

Three 30-minute sessions followed the charters in the test plan.
- **Offline ↔ online with mixed records:** no data loss found. Editing a *pending* record before sync works, but there is no rule yet for server-side changes (RR-03).
- **Switching users mid-task:** an unsaved form is cleared on switching, so no data leaks between partners. However, a partly typed record is lost without warning, which is a usability improvement to consider.
- **Unusual input:** Bangla digits (e.g. ১২) in participant fields are rejected with the standard message, which is acceptable, but field staff may expect them to work. Raised with the BA.
