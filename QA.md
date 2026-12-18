# Mobile ARN prototype audit

18 December 2026 · GitHub Pages sample-data prototype

## Verified

- All 37 preview scenarios render with the expected status, primary action and supplied current-stage fields.
- 2,970 combinations of NISM connection, Academy access and RM availability passed DOM interaction checks (30,285 action invocations).
- Checked course progress, best/latest mock percentages, mock count/date, practice count/accuracy against the fixture projection, including valid zero and missing values.
- Bottom sheets open/close, keep Home content unchanged, make the background inert and retain full rejection feedback. Escape and backdrop dismissal work in the DOM harness.
- External button handlers use the expected NISM, Academy, Partner App and Create Proposal URLs. Phone/email anchors use valid URI schemes.
- Academy, Partner App and Create Proposal returned HTTP 200. The published Partner App bundle explicitly registers the Create Proposal route. HTTP checks do not verify authenticated workflows.
- CSS syntax and JavaScript syntax checks passed.

## Fixes published

- Home content can scroll when it exceeds the available space, including long feedback, connection warnings and larger text. It is no longer confined to a non-scrollable area.
- Long labels, names and field values can wrap; narrow grids can shrink without forcing content outside the viewport.
- Added safe-area padding, more reliable bottom-sheet sizing, landscape handling, intermediate-width layout protection and larger touch targets.
- Missing booking dates show “Date unavailable” alongside the known attempt number.
- Journey retry restores the last loaded preview stage. A first-load error with no prior data stays unavailable instead of inventing a stage.
- Academy retry demonstrates recovery instead of reopening the identical error sheet. Sign-in errors offer Open Partner App; absent enrolment offers support rather than an Academy launch.
- Preview options close after changing states; missing rejection feedback no longer tells users to read feedback that is absent.

## Still needs browser/device verification

**No visual mobile browser was available for this audit.** DOM tests do not measure rendered geometry, clipping, touch hit boxes or native focus. The CSS fixes address source-level overflow risks, but pixel-level fitting is not yet certified.

- Review portrait widths 320, 360, 375, 390 and 430 px, short screens, landscape, increased text size and devices with safe areas. Check the lower learning metrics and RM row, plus long feedback/contact sheets.
- NISM returned HTTP 403 to automated requests. Verify the portal manually; the prototype uses the supplied official URL.
- Verify signed-in Academy and Create Proposal flows, plus actual phone/email app launches, on a device.
- Other Partner App navigation remains intentionally contextual in this prototype and shows a notice. It is not a complete application.
- Recovery uses sample data. Production must call the relevant API and use a fresh education-link ticket. No backend changes were made.

## Scenario coverage

Each link opens the corresponding sample state. “Verified” here means content/DOM checks, not a visual mobile pass.

| Preview state | Status shown | Main action |
| --- | --- | --- |
| [Programme started · Profile setup](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=programme-started) | Profile setup needed | Connect with RM |
| [Profile created · Awaiting approval](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-pending) | Awaiting approval | Check profile status |
| [Profile created · Disapproved](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-disapproved) | Profile disapproved | Correct NISM profile |
| [Disapproved · Feedback unavailable](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-disapproved-no-feedback) | Profile disapproved | Correct NISM profile |
| [Profile created · Approval unknown](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-unknown) | Profile created | Check profile status |
| [Profile approved](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-approved) | Profile approved | Book NISM exam |
| [Profile created · Approval received](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=profile-approved-stage-lag) | Profile approved | Connect with RM |
| [Exam booked](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-booked) | Exam booked | View exam booking |
| [Exam booked · Rescheduled](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-rescheduled) | Exam rescheduled | View updated booking |
| [Exam booked · Next attempt](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-rebooked) | Next attempt booked | View new booking |
| [Exam booked · Details unavailable](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-booked-no-details) | Booking details unavailable | Check exam booking |
| [Booked date passed · Result unavailable](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-date-passed) | Result unavailable | Check NISM result |
| [Completed · Result unconfirmed (recent)](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=result-unknown-recent) | Exam outcome unconfirmed | Check NISM result |
| [Completed · Result unconfirmed (over 7 days)](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=result-unknown-old) | Exam outcome unconfirmed | Check NISM result |
| [Exam not cleared](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-not-cleared) | Exam not cleared | Book another attempt |
| [Did not appear](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-missed) | Did not appear | Rebook NISM exam |
| [Booking refunded · Profile remains approved](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=booking-refunded) | Booking refunded | Check booking on NISM |
| [Older refund · Current booking](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=refund-then-booked) | Exam booked | View exam booking |
| [Exam cleared](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=exam-cleared) | Exam cleared | Connect with RM |
| [ARN application submitted](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=arn-applied) | ARN application submitted | Connect with RM |
| [ARN attached](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=arn-attached) | ARN attached | Create Proposal |
| [Connection · Invalid credentials](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=credentials) | Profile approved | Book NISM exam |
| [Connection · Temporary outage](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=temporary-nism-error) | Exam booked | View exam booking |
| [Learning · Valid omitted zero mock scores](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=zero-mock) | Profile approved | Book NISM exam |
| [Learning · No activity](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=no-learning-activity) | Profile approved | Book NISM exam |
| [Learning · Course complete, exam not booked](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=course-complete) | Profile approved | Book NISM exam |
| [Learning · Practice accuracy omitted](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=practice-accuracy-missing) | Profile approved | Book NISM exam |
| [Learning launch · Setup pending](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=learning-setup) | Profile approved | Book NISM exam |
| [Learning launch · Access unavailable](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=learning-denied) | Profile approved | Book NISM exam |
| [Learning launch · Temporary error](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=learning-error) | Profile approved | Book NISM exam |
| [Journey · Unrecognised status](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=unknown-status) | Status unavailable | Connect with RM |
| [Journey · Profile and exam conflict](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=status-conflict) | Journey status needs verification | Connect with RM |
| [Wealthy team · Not assigned](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=no-team) | Profile approved | Book NISM exam |
| [Journey · Loading](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=loading) | Loading | — |
| [Journey · Empty response](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=empty-response) | Information unavailable | Try again |
| [Journey · API error](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=overview-error) | Information unavailable | Try again |
| [Journey · Not in programme](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=not-enrolled) | Journey hidden | Explore the store (app context only) |
