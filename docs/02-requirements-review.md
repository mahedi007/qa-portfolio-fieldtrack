# 02 · Requirements review

**Reviewed:** [01 · Requirements specification](01-requirements-spec.md), with the Business Analyst, before development
**Purpose:** catch gaps, ambiguities and untestable statements while they are still cheap to fix.

Each finding was raised with the BA. Where no decision was made yet, the assumption used for testing is recorded so the tests stay honest about what they cover.

| ID | Type | Requirement | Finding | Question raised / suggestion | Outcome |
| --- | --- | --- | --- | --- | --- |
| RR-01 | Gap | FR-04, NFR-01 | Records can be *saved* offline, but nothing says the app must *open* with no connection. A field officer who closes the browser in a village cannot reopen it. Confirmed in testing (TC-OFF-06). | Should the app shell be cached for offline start (service worker / installable app)? | Open. Logged as a release risk. |
| RR-02 | Ambiguity | FR-04 | "Same date, district, activity type and partner" could also match two *genuine* sessions held on the same day. | Is a conflict a warning to review, or a hard block? Who resolves it, and how? | BA: warning only; resolution workflow is a later release. Tested as "flag, do not sync". |
| RR-03 | Gap | FR-04 | No rule for a record edited on the device *after* it was queued but before sync, or edited on the server meanwhile. | Last-write-wins, or flag for review? | Out of scope for v1.0. Exploratory testing only. |
| RR-04 | Ambiguity | FR-02 | "Not in the future" — in whose time zone? Bangladesh is UTC+6, so near midnight the server and device can disagree. | Use the device's local date? | BA: device local date. Boundary test TC-VAL-03 uses today. |
| RR-05 | Ambiguity | FR-05 | Status thresholds are on the *displayed* (rounded) value or the exact value? With a larger target, 74.96% would display as 75.0%. | Which value decides the status? | BA: exact value. Noted; boundary tests use whole-number cases that avoid this. |
| RR-06 | Gap | FR-05 | Original draft did not say what happens when a district has no target (division by zero). | Show N/A instead of a percentage. | Accepted, added to FR-05. Later failed in testing (BUG-002). |
| RR-07 | Testability | FR-07 | "Every change is recorded" — does this include notes and phone, and deletions? | Confirm every field is audited; there is no delete in v1.0. | BA: every field, including notes. Tested by TC-AUD-02/03 (BUG-003). |
| RR-08 | Gap | FR-08 | Can a partner manager edit records created by their field officers? | Confirm edit rights per role. | BA: yes, same partner. Covered by TC-RBAC-06. |
| RR-09 | Risk | NFR-01 | Pending records sit in browser storage on possibly shared phones; clearing browser data loses them. | Warn the user before data is lost? Is local storage acceptable for personal data such as phone numbers? | Raised as a data-protection risk for the product owner. |
| RR-10 | Ambiguity | FR-02 | Phone rule rejects the international form `+8801…`, which field staff often type. | Accept and normalise `+880`? | BA: reject for v1.0, keep the message clear. Tested in TC-VAL-09. |
| RR-11 | Testability | NFR-03 | "Usable on slow 3G" has no measurable target. | Agree a target, for example page load under 5 s and save under 2 s on Slow 3G. | BA agreed the suggested target. Tested in TC-OFF-07. |
