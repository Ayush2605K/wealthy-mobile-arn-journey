## Reference styling follow-up

Measured the original Lovable components and corrected shared typography, padding, radius and CTA treatments. Browser checks cover all 37 scenarios, including opening/closing the Learning Activity modal for every scenario with learning data. Additional width checks cover all 37 scenarios at 320 and 430 px. No card overflow found. Measurements are recorded in `verification/reference-parity.json`. The merged learning section remains the intentional layout change; unsupported metrics are excluded. Original coin animation remains pending the source Lottie file.

# Mobile ARN design verification

Design-team flow revision · GitHub Pages sample-data prototype

## Verified

- All 37 scenarios render the expected status, primary action and current-stage fields using the existing API projection.
- 2,970 combinations of connection, Academy access and RM availability pass DOM interaction checks.
- Best/latest mock percentages, mock count/date, course progress and practice metrics match their fixtures, including valid zero and missing values.
- Opening sheet → View Details → journey, Close → Home, persistent Home strip, back navigation, timeline, details expanders and contact sheets are implemented.
- One combined course/mock card has one Academy CTA. No exam-history table, questions-attempted metric, learning time, module counts or invented IDs are displayed.
- All 37 states were measured in Chrome across seven device presets (259 cases). No tested card, action or badge extended horizontally beyond the phone frame. Longer content remains vertically scrollable.
- Opening sheets were checked across 37 states at 320×568, 375×667 and 390×844 (111 cases). The CTA remains in the fixed sheet footer; overflow can scroll within the sheet body.
- Actual mobile CSS viewports at 320×568 and 390×844 were visually reviewed. The short-screen sheet reduces illustration space. At 390×844 the initial journey state shows progress, action, merged learning and RM contact in the same frame; longer states can require scrolling.
- RM phone/email/WhatsApp destinations were inspected. External action handlers resolve to the expected NISM, Academy, Partner App and Create Proposal URLs.
- Mobile preview controls close when selecting a scenario or replaying the welcome sheet, so the new sheet cannot be hidden behind the controls.

Browser measurement records and screenshots are in `verification/`.

## Scope and limitations

- This is browser-based device-size testing, not a native iOS/Android or hardware certification. Platform font scaling, real safe areas and external application handoff still need device QA.
- External destination URLs and handlers were checked; authenticated Academy/NISM/proposal workflows were not completed. No calls, messages, bookings or proposals were submitted.
- Other Home sections preserve the reference's presentation and use sample data/contextual notices. They are not a complete implementation of the Partner App.
- The source coin artwork uses CSS float motion rather than the original Lottie timeline. No claim of pixel-identical animation is made.
- Recovery controls simulate data transitions; production must use live API responses and fresh education-link tickets.

## Scenario coverage

Use the state picker for the full flow, or append `#arn-journey` to a scenario link to open its detailed view directly.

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
| [Journey · Not in programme](https://ayush2605k.github.io/wealthy-mobile-arn-journey/?state=not-enrolled) | Journey hidden | Back to Home (direct journey URL only) |
