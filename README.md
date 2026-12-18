# Wealthy Mobile ARN Journey

Interactive mobile homepage prototype for the Wealthy Partner ARN journey.

**Live preview:** https://ayush2605k.github.io/wealthy-mobile-arn-journey/

## Current design

The journey sits directly on Home. Current status, progress, next action, relevant exam/profile information, course progress, mock and practice metrics, and RM contact actions are visible upfront. Bottom sheets hold the full timeline, longer feedback and additional context.

The preview includes 37 sample scenarios plus independent NISM connection, Academy access and support controls. It uses sample data and makes no backend changes. It is a design prototype, not an integrated native app.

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

See [QA.md](QA.md) for the scenario checklist, fixes, and outstanding browser/device verification. The test suite uses a DOM harness; it does not render screen geometry.

## GitHub Pages

Published from `main`, `/docs`. No build step is required.

## Integration notes

- NISM actions open the official portal.
- Academy actions open the supplied course page in this preview. Production must request a fresh education-link ticket.
- RM phone/email actions use the provided sample business contact.
- ARN attached uses Create Proposal.
- CPE/eCPE routes await confirmed requirements and are not added.
- Previous exam-history tables, unsupported questions-attempted metrics, and invented identifiers or dates are excluded.
- Scenario dates use a fixed preview clock for consistency.
- Recovery controls demonstrate sample-data transitions; they do not call live APIs.
- Home allows scrolling when content cannot fit, rather than cutting off information.

Source: mobile prototype revision 4, exported from commit `b033a660a3cec47bc4bee69a1c7ebe3dae399ee8`.
