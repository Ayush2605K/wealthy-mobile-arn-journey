# Wealthy Mobile ARN Journey

Interactive Partner App design prototype using the design team's Home → welcome sheet → ARN journey flow.

**Live preview:** https://ayush2605k.github.io/wealthy-mobile-arn-journey/

**Previous version:** https://ayush2605k.github.io/wealthy-mobile-arn-journey/previous/

## Current design

- Home opens with an ARN quick-view bottom sheet. View Details opens the journey page; closing the sheet reveals Home.
- The top ARN banner is removed. The persistent ARN strip sits above the reference-style five-item bottom navigation. The existing Quick Actions shortcut is retained.
- The dedicated page keeps progress, current state, next action, learning and RM support in that order. Current exam date/time/centre appear upfront when supplied.
- One learning card combines best mock score, mocks taken and course progress, with one Wealth Academy CTA. A separate lavender Learning Activity card opens a modal bottom sheet containing latest mock score/date and practice sets/accuracy.
- Current-stage details expand in place. Timeline, RM contact and recovery information use bottom sheets. Previous exam attempts, unsupported metrics and invented identifiers/dates are excluded.
- Choose among seven phone presets and 37 stage/substate scenarios. On a phone, use Preview settings. Smaller screens retain scrolling when necessary rather than clipping content.

This is a sample-data design prototype, not an integrated native app. No backend changes were made.

## Run locally

```sh
python3 -m http.server 8847 --directory docs
```

Open http://localhost:8847.

## Validate

```sh
npm ci
npm test
```

See [QA.md](QA.md) for content, interaction and browser geometry checks. The DOM suite does not itself render geometry; browser results are separately recorded in `verification/`.

## GitHub Pages

Published from `main`, `/docs`, with no build step.

## Integration notes

- NISM actions use the official portal; Academy uses the supplied course URL. Production must request a fresh education-link ticket.
- RM actions use the supplied sample business contact. Phone, email and WhatsApp remain external actions.
- ARN attached uses Create Proposal. Unknown results never imply failure or request rebooking. Connection warnings do not overwrite the confirmed stage.
- The existing API projection and fixtures are unchanged. CPE/eCPE requirements remain outside this prototype's confirmed scope.
- A fixed preview clock keeps scenario dates consistent. Recovery controls simulate transitions without calling live APIs.
- Other Home navigation demonstrates the design and shows a contextual notice; only the ARN flow is implemented here.

## Design source and assets

Reference: https://id-preview--d0b1e1c8-b8de-4497-a2d7-b4082b0e8866.lovable.app/home

Smart Tools, To-Dos, Academy artwork and the rendered ARN coin artwork were captured from the user-provided reference. The coin uses the reference's rendered SVG frame with subtle CSS motion; it does not reproduce the original Lottie animation timeline. Typography, colours, spacing, card hierarchy and navigation follow the supplied design, with the requested consolidation and responsive adjustments.
