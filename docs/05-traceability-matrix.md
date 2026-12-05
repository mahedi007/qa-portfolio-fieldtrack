# 05 · Requirements traceability matrix

Every requirement maps to at least one executed test case. Status shows whether the requirement is met in v1.0.

| Requirement | Description | Test cases | Executed | Passed | Defects | Status |
| --- | --- | --- | --- | --- | --- | --- |
| FR-01 | Record an activity | TC-VAL-03, TC-VAL-07 | 2 | 2 | — | Met |
| FR-02 | Field validation | TC-VAL-01, TC-VAL-02, TC-VAL-03, TC-VAL-04, TC-VAL-05, TC-VAL-06, TC-VAL-07, TC-VAL-08, TC-VAL-09, TC-VAL-10 | 10 | 9 | BUG-001 | Not met |
| FR-03 | Partner assignment | TC-VAL-11 | 1 | 1 | — | Met |
| FR-04 | Offline capture and sync | TC-OFF-01, TC-OFF-02, TC-OFF-03, TC-OFF-04, TC-OFF-05 | 5 | 5 | — | Met |
| FR-05 | Indicators | TC-CALC-01, TC-CALC-02, TC-CALC-03, TC-CALC-04 | 4 | 3 | BUG-002 | Not met |
| FR-06 | Participants report | TC-REP-01, TC-REP-02, TC-RBAC-04 | 3 | 3 | — | Met |
| FR-07 | Audit trail | TC-AUD-01, TC-AUD-02, TC-AUD-03, TC-AUD-04 | 4 | 3 | BUG-003 | Not met |
| FR-08 | Access control and segregation | TC-RBAC-01, TC-RBAC-02, TC-RBAC-03, TC-RBAC-04, TC-RBAC-05, TC-RBAC-06 | 6 | 6 | — | Met |
| NFR-01 | Data on device | TC-OFF-02, TC-OFF-06 | 2 | 1 | — | Met, with open question (RR-01) |
| NFR-02 | Mobile use | TC-UI-01, TC-UI-02 | 2 | 2 | BUG-004, BUG-005 | Met |
| NFR-03 | Low bandwidth | TC-OFF-07 | 1 | 1 | — | Met |

BUG-004 and BUG-005 were fixed and retested during the cycle, so they no longer block NFR-02.
