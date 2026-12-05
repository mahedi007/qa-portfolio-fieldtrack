# QA Portfolio — FieldTrack MIS

[![Automated tests](https://github.com/mahedi007/qa-portfolio-fieldtrack/actions/workflows/tests.yml/badge.svg)](https://github.com/mahedi007/qa-portfolio-fieldtrack/actions/workflows/tests.yml)

**S.M. Mahedi Hasan** · [mahedi.pages.dev](https://mahedi.pages.dev) · [LinkedIn](https://linkedin.com/in/iammahedi)

A complete QA cycle, from requirements review to release recommendation, run on a small field data-collection system. It shows how I approach quality on data-heavy web applications. I check requirements before development starts, design tests around how field staff and programme managers actually work, validate calculations and reports against source data, test role-based access and offline sync, and report clearly enough for developers and clients to act on.

> **About the system under test:** *FieldTrack MIS* is a small demo app I built specifically as a test target for this portfolio, so all requirements, users and data are fictional. Some defects were left in deliberately so the bug reports and test results reflect a realistic cycle. Two further defects were found during testing, then fixed and retested.

## What's inside

| Document | What it shows |
| --- | --- |
| [01 · Requirements specification](docs/01-requirements-spec.md) | The requirements as a Business Analyst would hand them to QA |
| [02 · Requirements review](docs/02-requirements-review.md) | 11 gaps, ambiguities and risks raised *before* development, with outcomes |
| [03 · Test plan](docs/03-test-plan.md) | Scope, risk-based priorities, techniques, environments, entry/exit criteria, defect process |
| [04 · Test cases](docs/04-test-cases.md) ([CSV](docs/test-cases.csv)) | 36 cases with preconditions, steps, data, expected results and outcomes |
| [05 · Traceability matrix](docs/05-traceability-matrix.md) | Every requirement mapped to tests, results and defects |
| [06 · Bug reports](docs/06-bug-reports.md) | 5 defects with steps, expected vs actual, severity, evidence, fix and retest |
| [07 · UAT plan](docs/07-uat-plan.md) | Business scenarios for programme staff, entry/exit criteria and sign-off |
| [08 · Test summary report](docs/08-test-summary-report.md) | Results, open risks and a clear release recommendation |

## Highlights

- **Requirements reviewed first.** Gaps found before any testing, including that the app can't be reopened offline (RR-01) and division by zero for a district with no target (RR-06).
- **Data integrity.** Indicator percentages and status thresholds are checked at each boundary, and report totals are reconciled against the records they come from.
- **Access control and data segregation.** A role × page decision table, partner-to-partner data isolation, and blocked direct links to restricted pages.
- **Offline and low bandwidth.** Offline capture, sync, duplicate-conflict flagging and audit logging, plus a Slow 3G check (load 1.2 s, save 0.17 s).
- **Clear outcome.** 32 of 36 cases pass and 3 defects are open. The recommendation is **not ready for release** until the two High-severity defects are fixed.

## Automated regression suite

[Playwright](https://playwright.dev) tests in [`tests/`](tests/) cover 34 of the 36 test cases. They run on desktop and mobile Chrome, and GitHub Actions runs them on every push.

- Each test is named after its manual test case (e.g. `TC-CALC-04`), so results trace back to the documents.
- Tests for the open defects are marked `test.fail` with the bug ID, so the suite stays green while still recording that the defect exists. Once a defect is fixed, its test will report the change.
- The two fixed defects each have a regression test (`TC-UI-01`, `TC-UI-02`).

```bash
npm install
npx playwright install chromium
npm test              # run all tests (desktop + mobile)
npm run report        # open the HTML report
npm start             # run the demo app at http://localhost:4173
```

## Repository structure

```
app/                 demo system under test (HTML, CSS, JavaScript)
docs/                QA documents and evidence screenshots
tests/               Playwright tests, one file per feature area
scripts/serve.js     tiny static server used by the tests
.github/workflows/   CI: runs the suite on every push
```

## Tools and techniques used

Manual testing · requirements analysis · risk-based test planning · equivalence partitioning · boundary value analysis · decision tables · state-transition testing · exploratory testing · data reconciliation · UAT planning · defect lifecycle · Playwright · GitHub Actions CI · Chrome DevTools (device and network emulation) · Git
