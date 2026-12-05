# 03 · Test plan — FieldTrack MIS v1.0

**Prepared by:** S.M. Mahedi Hasan · **Status:** Final · **Related:** [requirements](01-requirements-spec.md), [requirements review](02-requirements-review.md), [test cases](04-test-cases.md)

## 1. Objective

Confirm that FieldTrack v1.0 captures field data correctly (online and offline), calculates indicators and reports that reconcile with source data, enforces role-based access and partner data segregation, and keeps a complete audit trail. The output is a release recommendation in the [test summary report](08-test-summary-report.md).

## 2. Scope

**In scope:** FR-01 to FR-08 and NFR-01 to NFR-03: data entry and validation, offline capture and sync, conflict flagging, indicator calculation, report reconciliation, audit trail, access control and data segregation, mobile layout, slow-network behaviour.

**Out of scope for v1.0:** authentication and password handling (the demo uses a user switcher), conflict *resolution* workflow (RR-02), server-side edit conflicts (RR-03), opening the app offline (RR-01, tracked as a risk), load and stress testing, browsers other than Chrome.

## 3. Risk-based priorities

Testing effort follows business risk. The biggest risks are wrong numbers reaching the donor, and one partner seeing another's data.

| Area | What could go wrong | Impact | Likelihood | Priority |
| --- | --- | --- | --- | --- |
| Indicator and report calculations | Wrong achievement % or totals reported to the donor | High | Medium | **P1** |
| Data segregation and access | A partner sees or edits another partner's data | High | Medium | **P1** |
| Audit trail | A change is not traceable during an audit | High | Medium | **P1** |
| Offline capture and sync | Field data lost, duplicated or never synced | High | High | **P1** |
| Field validation | Bad data enters the system | Medium | High | **P2** |
| Mobile and low bandwidth | Field staff cannot complete their work on a phone | Medium | Medium | **P2** |

## 4. Test approach

| Level / type | How | Techniques |
| --- | --- | --- |
| Requirements review (static) | Walkthrough with the BA before development | Checklist: complete, unambiguous, testable ([findings](02-requirements-review.md)) |
| Functional | Scripted test cases per requirement | Equivalence partitioning and boundary values (dates, counts, notes length, thresholds); decision table (role × page access) |
| Integration / system | End-to-end journeys across entry → sync → indicators → report → audit | State transitions for records: New → Pending → Synced / Conflict |
| Data validation | Recalculate indicators and report totals independently from the raw records and compare | Reconciliation, oracle calculation |
| Regression | Full automated suite on every change | Playwright, run in CI on desktop and mobile |
| Exploratory | Time-boxed sessions with charters (below) | Session-based testing |
| Non-functional | Mobile viewport (Pixel 7, 412 px); throttled Slow 3G | Device emulation, network throttling |
| User acceptance | Run by programme staff with business scenarios | [UAT plan](07-uat-plan.md) |

**Exploratory charters**
1. Explore offline → online transitions with mixed new, duplicate and edited records, to discover data loss or double counting.
2. Explore switching users mid-task, to discover data leaking between partners.
3. Explore unusual but realistic input (Bangla digits, pasted text, very large numbers), to discover validation gaps.

## 5. Environment and test data

- **App:** build in `app/`, served locally (`npm start`)
- **Browsers:** Chrome desktop 1280 × 720; Chrome on Pixel 7 emulation; Chrome DevTools Slow 3G profile
- **Test data:** created through the UI by each test from a clean state; reference values for indicator checks are chosen to hit each status boundary
- **Users:** the four demo users (Field Officer and Partner Manager for Shapla Foundation, Partner Manager for Padma Trust, Programme Manager)

## 6. Entry and exit criteria

**Entry:** requirements reviewed and open questions recorded; build deployed to the test environment; smoke test passes (app loads, a record can be saved).

**Exit:** all P1 test cases executed; no open Critical or High defects without an agreed decision from the product owner; every requirement traced to at least one executed test; regression suite green in CI; test summary report issued.

## 7. Defect management

Defects are logged with steps to reproduce, expected and actual results, evidence and environment ([bug reports](06-bug-reports.md)). Severity describes impact; priority describes urgency to fix.

| Severity | Meaning |
| --- | --- |
| Critical | Data loss, security breach, or the system cannot be used |
| High | Wrong business data or a compliance gap, with no reasonable workaround |
| Medium | A feature works incorrectly but there is a workaround, or data quality is reduced |
| Low | Cosmetic or minor usability issue |

Lifecycle: New → Open → Fixed → Retest → Closed (or Reopened).

## 8. Deliverables

Requirements review · this test plan · test cases (also as [CSV](test-cases.csv)) · [traceability matrix](05-traceability-matrix.md) · [bug reports](06-bug-reports.md) · [UAT plan](07-uat-plan.md) · [test summary report](08-test-summary-report.md) · automated regression suite (`tests/`) with CI workflow.

## 9. Risks to testing

| Risk | Mitigation |
| --- | --- |
| Open requirement questions (RR-01 to RR-03) | Assumptions recorded; affected areas covered by exploratory testing and flagged in the summary |
| Offline behaviour depends on real devices and networks | Emulated offline and Slow 3G in automation; real-device check included in UAT |
| Indicator logic changes late | Calculation tests are data-driven, so new thresholds only need new rows |
