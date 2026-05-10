# Vocality Design Notes

## Brand Position

Vocality should feel like a precise private studio: serious, quiet, technically clear, and premium without pretending to be luxury. The visual language should communicate honesty, control, and taste.

Avoid styling that feels like a hospital, a startup dashboard template, a course funnel, or a fake high-ticket coaching brand.

## Visual Principles

- Use a dark monochrome foundation with warm off-white text.
- Prefer calm hierarchy over decoration.
- Use subtle transparent surfaces and hairline dividers for structure.
- Keep borders quiet. Avoid heavy bordered buttons, outlined pills, and generic SaaS chrome.
- Use modest radius values. Rounded, but not bubbly.
- Avoid gradients as a primary identity move.
- Avoid glows, bokeh blobs, decorative orbs, and noisy shadows.
- Keep type restrained. No giant marketing headings inside product surfaces.
- Use whitespace deliberately, but keep operational views dense enough to scan.

## Interaction Principles

- Public booking starts with two areas: summary and calendar.
- Time slots appear only after a date is selected.
- Time slot buttons should show centered time only.
- The selected date should become white immediately.
- Month navigation should be subtle but clearly clickable.
- Timezone selection should be compact, readable, and include GMT offsets.
- Transitions should be soft and short, never flashy.

## Copy Voice

Use precise, short, human copy.

Preferred words:
- session
- vocal calibration
- vocal diagnostic
- package
- renew
- reschedule
- private online session

Avoid:
- lesson
- exclusive access
- premium experience
- transformation language
- clinical words like consultation when not necessary
- repeated wording such as saying session multiple times in the same small area

## Current Booking Copy Reference

Diagnostic page:

- Title: Vocal Diagnostic
- Description: A focused read on your voice. Clear direction, no noise.
- Metadata: 25 minutes, Private online session, timezone

Calibration package page:

- Title: Vocal Calibration
- Description pattern: Focused vocal work for [student name].
- Metadata: 50 minutes, Private online session, timezone/package stats

## UI Components To Preserve

- Portrait/name row in the left summary column.
- Compact meta rows with lucide-style icons.
- Calendar grid with tiny current-day dot.
- Solid off-white selected date.
- 12h/24h segmented control.
- Centered time-only slot buttons.
- Solid off-white primary CTA with no glow.
- Dark notice cards for unavailable or renewal states.

## Expansion Guidance

For admin screens, extend this system into a quieter operational interface:

- Student list and student detail views should feel like a private studio ledger, not CRM software.
- Use tables or compact rows for repeated operational data.
- Use cards only for repeated items, modal tools, and clearly framed controls.
- Avoid nested cards.
- Correction actions should be explicit and controlled, not broad destructive buttons.
- Email preview screens should preserve the same calm, precise hierarchy.

For future student portals:

- Keep the same dark booking language.
- Show booked sessions, remaining credits, renewal actions, and media links clearly.
- Do not make it feel like a course platform or marketplace.

## Claude Instruction

When using this repo as project knowledge, preserve the rendered booking page screenshots as the strongest visual reference. Make surgical extensions from this system instead of redesigning it from scratch.
