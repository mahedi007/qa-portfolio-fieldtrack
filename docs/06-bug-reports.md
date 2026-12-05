# 06 · Bug reports

**Build:** FieldTrack MIS v1.0 · **Environment:** Chrome (desktop 1280 × 720 and Pixel 7 emulation), app served locally
**Reported by:** S.M. Mahedi Hasan · **Defects found:** 5 (3 open, 2 fixed and verified)

| ID | Title | Severity | Priority | Requirement | Status |
| --- | --- | --- | --- | --- | --- |
| [BUG-002](#bug-002) | District with no target shows "Infinity%" and a false "On track" status | High | P1 | FR-05 | Open |
| [BUG-003](#bug-003) | Changes to notes are not recorded in the audit trail | High | P1 | FR-07 | Open |
| [BUG-001](#bug-001) | Decimal participant counts are accepted and flow into totals | Medium | P2 | FR-02 | Open |
| [BUG-004](#bug-004) | On mobile, the Records table pushes the page sideways and hides columns | Medium | P2 | NFR-02 | Closed (fixed, retested) |
| [BUG-005](#bug-005) | Navigation tab labels are unreadable (white text on a light background) | Medium | P3 | NFR-02 | Closed (fixed, retested) |

---

## BUG-002

**Title:** District with no target shows "Infinity%" and a false "On track" status
**Severity:** High — wrong indicator status on a donor-facing page · **Priority:** P1
**Requirement:** FR-05 ("A district with no target shows N/A") · **Found by:** TC-CALC-04

**Preconditions:** Khulna has no annual target (0). Signed in as Field Officer (Shapla).

**Steps to reproduce**
1. Save a valid Khulna record with 10 male and 10 female participants.
2. Switch to Programme Manager and open **Indicators**.
3. Look at the Khulna row.

**Expected:** Achieved 20; achievement **N/A**; no status.
**Actual:** Achieved 20; achievement **Infinity%**; status **On track**. With no Khulna records, the row shows **NaN%** and **Off track**.

**Evidence:** [BUG-002-infinity.png](evidence/BUG-002-infinity.png) · automated test `calculations-report.spec.js` › TC-CALC-04 (marked as an expected failure until fixed)
**Impact:** A district with no target can look on track or off track in reports to the donor, so programme decisions could be based on a meaningless number.
**Note for the developer:** the calculation divides by the target without checking for zero (`renderDashboard` in `app.js`).

---

## BUG-003

**Title:** Changes to notes are not recorded in the audit trail
**Severity:** High — audit compliance gap · **Priority:** P1
**Requirement:** FR-07 ("every change, each changed field with its old and new value") · **Found by:** TC-AUD-03

**Preconditions:** Signed in as Field Officer (Shapla).

**Steps to reproduce**
1. Save a valid record with notes "Venue: school hall".
2. In **Records**, click **Edit** on R-1, change the notes to "Venue: union parishad office" and save.
3. Switch to Programme Manager and open **Audit trail**.

**Expected:** An UPDATE entry for R-1 showing the old and new notes.
**Actual:** The app confirms "Record R-1 updated.", but the audit trail shows only the CREATE entry. There is no UPDATE entry. Changes to other fields (e.g. male participants) are logged correctly (TC-AUD-02 passes).

**Evidence:** [BUG-003-audit-missing-update.png](evidence/BUG-003-audit-missing-update.png) · automated test `audit-trail.spec.js` › TC-AUD-03
**Impact:** Edits to notes cannot be traced during an audit. Notes often carry context such as venue or reasons for low turnout.
**Note for the developer:** the field-diff logic in `updateRecord` excludes `notes`.

---

## BUG-001

**Title:** Decimal participant counts are accepted and flow into totals
**Severity:** Medium — data quality · **Priority:** P2
**Requirement:** FR-02 ("each a whole number from 0 to 500") · **Found by:** TC-VAL-05

**Steps to reproduce**
1. Signed in as Field Officer (Shapla), open **Data entry**.
2. Fill a valid record, entering **12.5** as male participants and 15 as female.
3. Click **Save record**.

**Expected:** Error "Male participants must be a whole number from 0 to 500"; record not saved.
**Actual:** "Record R-1 saved." The record shows male 12.5 and total **27.5**, and that fractional total is counted in indicators and reports.

**Evidence:** [BUG-001-decimal-saved.png](evidence/BUG-001-decimal-saved.png) · automated test `validation.spec.js` › TC-VAL-05
**Impact:** Fractional people in programme data; totals in reports no longer match headcounts.
**Note for the developer:** the range check in `validCount` does not test for whole numbers. Negative numbers and values over 500 are correctly rejected.

---

## BUG-004

**Title:** On mobile, the Records table pushes the page sideways and hides columns
**Severity:** Medium — field staff cannot comfortably edit records on a phone · **Priority:** P2
**Requirement:** NFR-02 ("works on a phone screen without the page scrolling sideways") · **Found by:** automated mobile run of TC-REP-02, TC-AUD-02 and TC-AUD-03 (Edit could not be tapped)

**Steps to reproduce (build before the fix)**
1. On a Pixel 7-sized screen (412 px), sign in as Field Officer and save a record.
2. Open **Records**.

**Expected:** The page fits the screen; the table scrolls inside its own area if needed; Edit is reachable.
**Actual:** The page became 184 px wider than the screen. The Total, Status and Edit columns were cut off, and in the automated run tapping Edit timed out.

**Evidence:** before: [BUG-004-mobile-before.png](evidence/BUG-004-mobile-before.png) · after: [BUG-004-mobile-after.png](evidence/BUG-004-mobile-after.png)
**Fix:** tables wrapped in a horizontally scrollable container (`.table-wrap` in `styles.css`).
**Retest:** Passed. Page overflow is 0 px, and all edit tests pass on mobile. Regression test TC-UI-01 added. **Status: Closed.**

---

## BUG-005

**Title:** Navigation tab labels are unreadable (white text on a light background)
**Severity:** Medium — users cannot tell which page they are on · **Priority:** P3
**Requirement:** NFR-02 · **Found by:** visual review while capturing evidence for BUG-004

**Steps to reproduce (build before the fix)**
1. Open the app as any user.
2. Look at the navigation bar under the header.

**Expected:** Tab labels clearly readable, meeting WCAG AA contrast (at least 4.5:1).
**Actual:** Labels were white on a light grey bar, about 1.2:1 contrast. The active tab was white text on a white background and therefore invisible (visible in [BUG-004-mobile-before.png](evidence/BUG-004-mobile-before.png)).

**Fix:** tab text colour set explicitly (`.tab` in `styles.css`).
**Retest:** Passed. Every visible tab now measures above 4.5:1. Regression test TC-UI-02 added. **Status: Closed.**
