# 01 · Requirements specification (system under test)

**System:** FieldTrack MIS — demo field data-collection system
**Version under test:** 1.0 (build in `app/`)
**Note:** FieldTrack is a small demo application built only as a test target for this portfolio. The requirements below are written the way a Business Analyst would hand them to QA, and they were reviewed *before* testing began (see [02 · Requirements review](02-requirements-review.md)).

## Background

Partner organisations run activities (trainings, awareness sessions, health camps) in several districts. Field officers record each activity on a phone or laptop, often where there is no internet. Partner managers check their own organisation's data. The programme manager tracks progress against district targets and reports to the donor.

## Users and roles

| Role | Belongs to | Purpose |
| --- | --- | --- |
| Field Officer | One partner | Records activities in the field |
| Partner Manager | One partner | Records and reviews their partner's activities and report |
| Programme Manager | Programme (all partners) | Monitors indicators, reports and the audit trail; does not enter data |

## Functional requirements

**FR-01 · Record an activity.** A user can create an activity record with: activity date, district, activity type, male participants, female participants, total participants, contact phone (optional) and notes (optional).

**FR-02 · Field validation.** A record is saved only when:
- the activity date is present and not in the future;
- district and activity type are selected;
- male and female participants are each a whole number from 0 to 500;
- total participants is calculated automatically (male + female) and cannot be typed;
- at least one participant is recorded;
- the phone, if given, is a Bangladeshi mobile number in the format `01XXXXXXXXX` (third digit 3–9);
- notes are no longer than 250 characters.

Each failed rule shows a clear message next to the form.

**FR-03 · Partner assignment.** The partner on a record is taken from the signed-in user and cannot be changed.

**FR-04 · Offline capture and synchronisation.**
- When there is no connection, a saved record is stored on the device with status *Pending*, and a "Pending sync" counter shows how many are waiting.
- "Sync now" is available only when online and something is pending.
- On sync, each pending record is sent to the server and marked *Synced*.
- If a pending record has the same date, district, activity type and partner as a record already on the server, it is not synced. It is marked *Conflict* for review.

**FR-05 · Indicators (achievement to target).** For each district: *achieved* = total participants in synced records; *achievement %* = achieved ÷ annual target × 100, shown to one decimal place. Status: **On track** ≥ 75%, **At risk** 50–74.9%, **Off track** < 50%. Pending and conflicting records are not counted. A district with no target shows **N/A**.

| District | Annual target |
| --- | --- |
| Dhaka | 200 |
| Sylhet | 150 |
| Rangpur | 100 |
| Khulna | not set (0) |

**FR-06 · Participants report.** The report shows, for synced records only, the number of records and participants per partner and in total. Report totals must reconcile exactly with the underlying records. Partner managers see only their own partner.

**FR-07 · Audit trail.** Every create, every change (each changed field with its old and new value), every sync and every sync conflict is recorded with the time, the user and the record ID. Only the programme manager can view the audit trail.

**FR-08 · Access control and data segregation.**

| Page | Field Officer | Partner Manager | Programme Manager |
| --- | --- | --- | --- |
| Data entry | Yes | Yes | No |
| Records | Own partner | Own partner | All partners, read-only |
| Indicators | No | No | Yes |
| Report | No | Own partner | All partners |
| Audit trail | No | No | Yes |

Users can edit only records belonging to their own partner. Opening a page you are not allowed to see (including by typing its address) shows an access-denied message.

## Non-functional requirements

**NFR-01 · Data on device.** Records saved offline are kept on the device until they are synced.
**NFR-02 · Mobile use.** All features work on a 360 px-wide phone screen without the page scrolling sideways.
**NFR-03 · Low bandwidth.** The app loads and saves records usably on a slow 3G connection.
