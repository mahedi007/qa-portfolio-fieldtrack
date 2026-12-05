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

## Issue log template

| # | Scenario | What happened | Expected | Severity (participant's view) | Logged as | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | BUG-… / change request / not an issue | |

## Sign-off

| Role | Name | Decision (Accept / Accept with conditions / Reject) | Conditions | Date |
| --- | --- | --- | --- | --- |
| Programme Manager | | | | |
| Partner representative | | | | |
| Product owner | | | | |
