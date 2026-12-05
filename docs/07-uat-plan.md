# 07 · User acceptance testing (UAT) plan

**Goal:** confirm, with the people who will use FieldTrack every day, that it supports their real work, before the programme accepts the release.
**Prepared by:** S.M. Mahedi Hasan (QA) with the Business Analyst · **Run by:** client programme staff, supported by QA

## Participants

| Role | Who | What they confirm |
| --- | --- | --- |
| Field Officer | 2 officers from different partners, using their own phones | Recording activities in the field, including with no signal |
| Partner Manager | 1 per partner | Reviewing and correcting their own partner's data only |
| Programme Manager | 1 | Indicators, donor report and audit trail are correct and trustworthy |
| Business Analyst | 1 | Clarifies requirements and records decisions |
| QA | 1 | Prepares data and devices, observes, logs issues, writes the summary |

## Entry and exit criteria

**Entry:** system testing complete; no open Critical defects; High defects either fixed or accepted by the product owner in writing; UAT environment and demo users ready; participants briefed.
**Exit:** every scenario below run by its owner; every issue logged and triaged; sign-off given or refused with reasons.

## Scenarios (in business language)

| ID | Scenario | Owner | Acceptance criteria |
| --- | --- | --- | --- |
| UAT-01 | **A day in the field.** Record three activities in a village with no signal, then sync on return to the office. | Field Officer | All three records sync. Totals are correct. Nothing is lost or duplicated. |
| UAT-02 | **A mistake corrected.** Notice a wrong participant count after saving and correct it. | Field Officer | The correction is saved and the report updates. |
| UAT-03 | **Same session entered twice.** Two officers enter the same training while offline. | Field Officers | The second entry is flagged for review, not counted twice. |
| UAT-04 | **Monthly partner review.** Check the month's records and report for your organisation. | Partner Manager | Only your own partner's data appears. Totals match your own paper records. |
| UAT-05 | **Quarterly progress review.** Check district progress against targets. | Programme Manager | Percentages and statuses match a manual calculation from the records. A district without a target is clearly shown as having no target. |
| UAT-06 | **Donor report.** Produce the participants report and reconcile it with source records. | Programme Manager | Report totals equal the sum of the records, by partner and overall. |
| UAT-07 | **Audit question.** "Who changed this record, when, and what did they change?" | Programme Manager | The audit trail answers the question for every change, including notes. |
| UAT-08 | **Wrong door.** A field officer tries to open the audit trail by typing its address. | Field Officer | Access is denied. |

Scenarios UAT-05 and UAT-07 are expected to fail until BUG-002 and BUG-003 are fixed. They should be run on the build that contains those fixes.

## UAT dry run on v1.0: results (simulated)

Before handing v1.0 to the client, QA ran a dry run of every scenario, playing the role of each user. The participants and decisions below are **simulated** (FieldTrack is a demo system), but every result reflects how the v1.0 build actually behaved in testing.

| Scenario | Result | Notes |
| --- | --- | --- |
| UAT-01 A day in the field | Pass, with issue #1 | All three records synced. Reopening the browser while offline was not possible. |
| UAT-02 A mistake corrected | Pass | Correction saved; report updated |
| UAT-03 Same session entered twice | Pass, with issue #4 | Duplicate flagged as Conflict; nobody knows what to do next |
| UAT-04 Monthly partner review | Pass | Only own partner's data shown; totals matched the paper records |
| UAT-05 Quarterly progress review | **Fail** | Khulna showed "Infinity%" and "On track" (issue #2) |
| UAT-06 Donor report | Pass | Report totals matched the records exactly |
| UAT-07 Audit question | **Fail** | A change to notes was missing from the audit trail (issue #3) |
| UAT-08 Wrong door | Pass | Access denied |

### Issue log

| # | Scenario | What happened | Expected | Severity (participant's view) | Logged as | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | UAT-01 | Field officer closed the browser in the field and could not reopen the app until back online | App opens without signal | High | Change request (RR-01) | Product owner to decide before field roll-out |
| 2 | UAT-05 | Khulna (no target) showed "Infinity%" and "On track" | "N/A", no status | High | BUG-002 | Must fix before release |
| 3 | UAT-07 | Edited notes on R-1 did not appear in the audit trail | Every change logged | High | BUG-003 | Must fix before release |
| 4 | UAT-03 | A conflicting record is flagged, but there is no way to resolve it in the app | Clear next step for the user | Medium | Change request (RR-02) | Next release; written interim process for partners |
| 5 | UAT-01 | Officer typed participant numbers in Bangla digits (১২) and got an error | Bangla digits accepted | Low | Change request | BA to review |
| 6 | UAT-02 | Switching user mid-entry cleared a half-typed record without warning | Warn before discarding | Low | Change request | Next release |

### Sign-off

| Role | Name | Decision | Conditions | Date |
| --- | --- | --- | --- | --- |
| Programme Manager | Simulated participant | **Reject** | Fix BUG-002 and BUG-003, then re-run UAT-05 and UAT-07 | Dry run |
| Partner representative | Simulated participant | Accept with conditions | Agree a written process for conflicting records (issue #4) | Dry run |
| Product owner | Simulated participant | **Reject** | Same as above, plus a decision on offline start (issue #1) before field roll-out | Dry run |

**Outcome:** v1.0 is not accepted. UAT-05 and UAT-07 will be re-run on the build that fixes BUG-002 and BUG-003. This matches the recommendation in the [test summary report](08-test-summary-report.md).

## Blank templates (for the client's UAT round)

**Issue log**

| # | Scenario | What happened | Expected | Severity (participant's view) | Logged as | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | BUG-… / change request / not an issue | |

**Sign-off**

| Role | Name | Decision (Accept / Accept with conditions / Reject) | Conditions | Date |
| --- | --- | --- | --- | --- |
| Programme Manager | | | | |
| Partner representative | | | | |
| Product owner | | | | |
