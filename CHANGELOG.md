# Changelog

All notable changes to Unsend This Chat for Instagram are documented here.

## Unreleased

- No unreleased changes yet.

## 1.0.0 — August 4, 2026

### Added

- Detection of the currently open Instagram Direct conversation and its display identity.
- Automatic reverse scrolling to load older conversation history.
- Counting of outgoing, right-aligned messages sent from the signed-in profile.
- User-confirmed bulk unsending with adjustable pacing, live progress, stopping, and retry support.
- Conversation locking that stops a run when the tab or chat changes.
- Local-only processing without analytics, remote code, a backend server, or stored message content.
- Chrome Web Store artwork, reviewer instructions, privacy disclosures, and a versioned release package.
- Public homepage, support guide, privacy policy, terms, and developer information.

### Safety

- Unsending remains a permanent action and requires explicit confirmation.
- Chrome debugger input is limited to the selected Instagram conversation and is detached when the run finishes, stops, errors, or the tab closes.
