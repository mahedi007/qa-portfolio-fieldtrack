# 04 · Test cases

36 test cases, derived from the [requirements](01-requirements-spec.md) and the [test plan](03-test-plan.md). 34 are automated with Playwright (file shown in the *Automated* column) and run on desktop and mobile Chrome; the rest were run manually. The same cases are in [test-cases.csv](test-cases.csv) for import into a test management tool.

**Results (v1.0):** 32 pass · 3 fail · 1 observation. Failures link to the [bug reports](06-bug-reports.md).

Priority: P1 = must pass for release, P2 = important, P3 = nice to confirm.

## Data entry and validation (FR-01 to FR-03)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-VAL-01 | Required fields are enforced | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Leave every field empty<br>2. Click Save record | — | Errors shown for date, district, activity type, male and female; no record is created | P2 | `validation.spec.js` | Pass |
| TC-VAL-02 | A future activity date is rejected | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record<br>2. Set the date to tomorrow<br>3. Click Save record | Date = today + 1 | "Activity date cannot be in the future"; record not saved | P2 | `validation.spec.js` | Pass |
| TC-VAL-03 | Today's date is accepted | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record with today's date<br>2. Click Save record | Date = today | Record saved, no errors | P2 | `validation.spec.js` | Pass |
| TC-VAL-04 | Participant count boundaries | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record<br>2. Enter each male count in turn<br>3. Click Save record | 0, 500 (valid); 501, −1 (invalid) | 0 and 500 save; 501 and −1 show the male-participants error | P2 | `validation.spec.js` | Pass |
| TC-VAL-05 | Decimal participant counts are rejected | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record<br>2. Enter 12.5 as male participants<br>3. Click Save record | Male = 12.5 | Error: must be a whole number; record not saved | P2 | `validation.spec.js` | Fail (BUG-001) |
| TC-VAL-06 | Non-numeric participant counts are rejected | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record<br>2. Enter "abc" as female participants<br>3. Click Save record | Female = abc | Female-participants error; record not saved | P3 | `validation.spec.js` | Pass |
| TC-VAL-07 | Total participants is calculated and read-only | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Enter 18 male and 24 female | 18 + 24 | Total shows 42 and cannot be typed into | P2 | `validation.spec.js` | Pass |
| TC-VAL-08 | At least one participant is required | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record with 0 male and 0 female<br>2. Click Save record | 0 + 0 | "At least one participant is required"; record not saved | P2 | `validation.spec.js` | Pass |
| TC-VAL-09 | Phone number format | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Fill a valid record<br>2. Enter each phone number in turn<br>3. Click Save record | 01712345678 (valid); 01212345678, 0171234567, +8801712345678 (invalid) | Valid number saves; each invalid one shows the phone error | P3 | `validation.spec.js` | Pass |
| TC-VAL-10 | Notes length limit | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Enter 251 characters in notes and save<br>2. Enter 250 characters and save | 251 / 250 characters | 251 shows the notes error; 250 saves | P3 | `validation.spec.js` | Pass |
| TC-VAL-11 | Partner comes from the signed-in user | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Open Data entry<br>2. Try to type in Partner | — | Partner shows "Shapla Foundation" and is read-only | P2 | `validation.spec.js` | Pass |

## Offline capture, sync and network (FR-04, NFR-01, NFR-03)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-OFF-01 | A record saved online is synced immediately | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save a valid record while online<br>2. Open Records | — | Status Synced; pending counter 0 | P1 | `offline-sync.spec.js` | Pass |
| TC-OFF-02 | A record saved offline is queued | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Go offline<br>2. Save a valid record<br>3. Open Records | — | "Saved offline" message; status Pending; counter 1; Sync now disabled | P1 | `offline-sync.spec.js` | Pass |
| TC-OFF-03 | Pending records sync when the connection returns | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Go offline and save a record<br>2. Go back online<br>3. Click Sync now | — | "Synced 1 record(s)"; status Synced; counter 0 | P1 | `offline-sync.spec.js` | Pass |
| TC-OFF-04 | An offline duplicate is flagged, not synced | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save a record online<br>2. Go offline and save the same date, district and activity<br>3. Go online and sync | Duplicate of R-1 | Message says 1 record needs review; R-2 status Conflict; not counted in report | P1 | `offline-sync.spec.js` | Pass |
| TC-OFF-05 | Several offline records sync together | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Go offline<br>2. Save records for Dhaka, Sylhet and Rangpur<br>3. Go online and sync | 3 records | Counter shows 3, then "Synced 3 record(s)" and counter 0 | P2 | `offline-sync.spec.js` | Pass |
| TC-OFF-06 | Reopen the app with no connection | App opened once while online | 1. Go offline<br>2. Reload or reopen the app | — | Decision pending (RR-01). Observed: the app does not load (ERR_INTERNET_DISCONNECTED) | P1 | Manual | Observation |
| TC-OFF-07 | Load and save on a slow 3G connection | Chrome with Slow 3G throttling (400 ms latency, 400 kbps) | 1. Open the app<br>2. Save a valid record | Target: load < 5 s, save < 2 s | Within target. Measured: load 1.2 s, save 0.17 s | P2 | Manual (scripted throttle) | Pass |

## Indicator calculations (FR-05)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-CALC-01 | Achievement % formula | Records created by Shapla users; signed in as Programme Manager | 1. Create a Dhaka record with 150 participants<br>2. Open Indicators | Dhaka: 150 of 200 | Achieved 150; 75.0%; On track | P1 | `calculations-report.spec.js` | Pass |
| TC-CALC-02 | Status thresholds at each boundary | Records created by Shapla users; signed in as Programme Manager | 1. Create one record per case<br>2. Open Indicators | Sylhet 113 / 112; Rangpur 50 / 49 | 75.3% On track; 74.7% At risk; 50.0% At risk; 49.0% Off track | P1 | `calculations-report.spec.js` | Pass |
| TC-CALC-03 | Pending records are not counted | Records created by Shapla users; signed in as Programme Manager | 1. Save a Dhaka record of 100 online<br>2. Save a Dhaka record of 20 offline (do not sync)<br>3. Open Indicators | 100 synced + 20 pending | Dhaka achieved = 100 | P1 | `calculations-report.spec.js` | Pass |
| TC-CALC-04 | A district with no target shows N/A | Records created by Shapla users; signed in as Programme Manager | 1. Create a Khulna record with 20 participants<br>2. Open Indicators | Khulna target 0 | Achievement shows N/A, no status | P1 | `calculations-report.spec.js` | Fail (BUG-002) |

## Report reconciliation (FR-06)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-REP-01 | Report totals reconcile with records | Records from both partners; signed in as Programme Manager | 1. Create records of 20, 55 (Shapla) and 16 (Padma)<br>2. Sum the Total column in Records<br>3. Compare with the report | 20 + 55 + 16 | Report shows 3 records and 91 participants, equal to the record totals | P1 | `calculations-report.spec.js` | Pass |
| TC-REP-02 | Editing a record updates the report | Signed in as Partner Manager (Shapla) | 1. Save a record of 20<br>2. Edit male from 10 to 30<br>3. Open Report | 20 → 40 | Report total = 40 | P1 | `calculations-report.spec.js` | Pass |

## Audit trail (FR-07)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-AUD-01 | Creating a record is logged | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save a record<br>2. Open Audit trail as Programme Manager | — | CREATE entry for R-1 with user "Field Officer (Shapla)", time and total | P1 | `audit-trail.spec.js` | Pass |
| TC-AUD-02 | Participant changes are logged with old and new values | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save a record with male 10<br>2. Edit male to 20<br>3. Open Audit trail | 10 → 20 | UPDATE entry shows "male: 10 → 20" and "total: 25 → 35" | P1 | `audit-trail.spec.js` | Pass |
| TC-AUD-03 | Notes changes are logged | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save a record with notes<br>2. Edit only the notes<br>3. Open Audit trail | Notes changed | UPDATE entry shows the old and new notes | P1 | `audit-trail.spec.js` | Fail (BUG-003) |
| TC-AUD-04 | Sync and conflicts are logged | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Save R-1 online<br>2. Offline: save a duplicate (R-2) and a new record (R-3)<br>3. Go online and sync<br>4. Open Audit trail | — | SYNC_CONFLICT entry for R-2 and SYNC entry for R-3 | P1 | `audit-trail.spec.js` | Pass |

## Access control and data segregation (FR-08)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-RBAC-01 | Field officer sees only allowed pages | Signed in as Field Officer (Shapla); clean data; Data entry open | 1. Look at the navigation | — | Only Data entry and Records are shown | P1 | `access-control.spec.js` | Pass |
| TC-RBAC-02 | Direct links to restricted pages are blocked | Signed in as Field Officer | 1. Open #audit, #dashboard and #report by address | 3 restricted pages | Access-denied message; page content hidden | P1 | `access-control.spec.js` | Pass |
| TC-RBAC-03 | Partners cannot see each other's records | Records from both partners | 1. Sign in as Partner Manager (Padma)<br>2. Open Records | Shapla R-1, Padma R-2 | Only the Padma record is listed | P1 | `access-control.spec.js` | Pass |
| TC-RBAC-04 | Partner report shows only own data | Shapla 20, Padma 10 | 1. Sign in as Partner Manager (Padma)<br>2. Open Report | — | One partner row; total 10 | P1 | `access-control.spec.js` | Pass |
| TC-RBAC-05 | Programme manager is read-only across all partners | Records from both partners | 1. Sign in as Programme Manager<br>2. Check navigation and Records | — | Records, Indicators, Report and Audit shown; both records listed; no Edit buttons; no Data entry | P1 | `access-control.spec.js` | Pass |
| TC-RBAC-06 | Partner manager can edit own field officer's records only | R-1 created by Field Officer (Shapla) | 1. Sign in as Partner Manager (Padma) and open Records<br>2. Sign in as Partner Manager (Shapla), edit R-1 | — | Padma cannot see R-1; Shapla manager edits it ("Record R-1 updated.") | P1 | `access-control.spec.js` | Pass |

## Mobile layout (NFR-02)

| ID | Title | Preconditions | Steps | Test data | Expected result | Priority | Automated | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-UI-01 | Mobile: no sideways page scroll; Edit reachable | Pixel 7 viewport; one record saved | 1. Open Records<br>2. Scroll to and tap Edit | 412 px wide screen | Page does not scroll sideways; table scrolls in its own box; Edit opens the record | P2 | `responsive.spec.js` | Pass (BUG-004 (fixed, retested)) |
| TC-UI-02 | Navigation labels are readable | Any user; any page | 1. Check the text contrast of every visible navigation tab | WCAG AA: at least 4.5:1 | Every tab label meets 4.5:1 contrast | P3 | `responsive.spec.js` | Pass (BUG-005 (fixed, retested)) |
