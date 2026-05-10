# Vocality Design Reference

This repository is a small, public-safe design reference packet for the Vocality booking and product interface. It is intended for Claude Design / Claude workspace knowledge, not for running the production app.

## What This Represents

Vocality is a premium private vocal training system for serious singers. The product includes public booking flows for Vocal Diagnostic and Vocal Calibration sessions, plus a private operational backend for students, packages, credits, scheduling, emails, and session history.

Use the booking calendar page as the source of truth for the current visual language:

- Dark, warm monochrome base.
- Quiet premium surfaces, not generic SaaS cards.
- Precise typography and restrained spacing.
- Subtle hairline dividers and low-contrast structure.
- Solid, calm primary actions.
- Minimal borders only where they clarify structure.
- No fake luxury, no medical/clinical styling, no loud gradients, no decorative blobs.

Reference URL: https://test-book.ionutrosu.com/diagnostic

## Contents

- `src/booking-calendar-page.tsx` - the booking surface component used as the design reference.
- `src/booking-styles.css` - the relevant dark booking UI styles and design tokens.
- `assets/vocality-portrait.png` - current portrait asset used in the booking surface.
- `screenshots/booking-desktop-calendar.png` - desktop initial calendar state.
- `screenshots/booking-desktop-time-selected.png` - desktop state after selecting a date.
- `screenshots/booking-mobile-calendar.png` - mobile initial calendar state.
- `screenshots/booking-mobile-time-selected.png` - mobile state after selecting a date.
- `design-notes.md` - design system guidance for future Vocality screens.

## How Claude Should Use This

Use this repo to extract design direction, not backend behavior. The component file may include production imports because it was copied from the real app, but the purpose here is visual reference only.

When extending the system to admin dashboards, student details, package views, email previews, or future student portals, preserve the same mood: dark, quiet, precise, honest, and premium without being decorative or try-hard.

## Not Included

This repo intentionally excludes environment files, database code, server actions, operational workflows, credentials, and deployment config.
