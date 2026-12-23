# Media Consent & Moderation Policy — SALUGU 360°

## Core Ethical Principles

1. **Informed Consent Before Publication:** No photograph or video of identifiable people may be published without explicit consent (`peopleConsentConfirmed: true`).
2. **Strict Child Protection Safeguard:** Media featuring minors (under 18) **requires** parent or legal guardian consent (`guardianConsentConfirmed: true`) and receives heightened moderation review.
3. **Rights & Attribution:** Contributors must confirm they hold rights to share the content (`rightsConfirmed: true`) and credit photographers/community sources honestly.
4. **Authentic vs Artistic Labeling:** Real photographs of Salugu (`isAuthenticPhoto: true`) are strictly separated from AI/artistic cinematic visualizations (`isAuthenticPhoto: false`). Never present AI imagery as real village residents or events.
5. **Privacy & EXIF Protection:** Strip GPS/location metadata prior to publishing private residences or sensitive locations.

## Pre-Publication Moderation Workflow

- Every citizen upload starts in **`pending_review`** and stays hidden from public galleries.
- Authorized moderators (`media:manage`) inspect consent declarations, privacy, minor safety, cultural respect, and misinformation risk before setting `approved`, `rejected`, or `removed`.
- Any signed-in member may report content (`inappropriate`, `privacy_violation`, `minor_safety`, `copyright`, `misinformation`, `harassment`, `other`).
- Reported or withdrawn consent items must be promptly hidden/removed, with audit logs preserved.
