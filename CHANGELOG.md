# Changelog

All notable changes to the **Tomu site** are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

Every user-facing change adds an entry under `[Unreleased]` in the matching category (Added, Changed, Deprecated, Removed, Fixed, Security). A release renames `[Unreleased]` to `[x.y.z] - YYYY-MM-DD`, opens a fresh `[Unreleased]` and is tagged `vx.y.z`. Merges to `main` deploy right away; a version marks a point worth naming, not a deploy.

## [Unreleased]

### Added

- Sitemap at `/sitemap.xml` with both language versions of every page, referenced from `robots.txt`.
- Dev log at `/devlog` with RSS feeds in German and English.
- Editor for dev log entries at `/admin/`, with sign-in by GitHub access token.
- Download page for the Android app at `/download`, and `/api/android/latest` for its update check.
- "Apps" menu in the header; on phones the navigation is a sheet from the right.

### Changed

- Smaller header; menus open on hover and fly in.
- New home page headline and hero, with the Android app as the recommended one. Tomu is no longer called a beta.
- Slimmer, animated expand and collapse in the dev log.
- Privacy policy covers the dev log editor.

### Fixed

- Privacy policy and legal notice now change language when you switch it.

## [0.1.0] - 2026-11-08

First public release, live at `tomu.foo`.

### Added

- Landing page in German and English (English under `/en`).
- Newsletter sign-up with double opt-in, Turnstile protection, confirm and unsubscribe pages, and a daily cleanup of unconfirmed sign-ups.
- Privacy policy and legal notice (German binding, English translation).
- Announcement of the web app beta at `app.tomu.foo`.
- Contributing guidelines, PR template, security policy and code of conduct.
- Git hooks via husky: Conventional Commit check on `commit-msg`, CI checks on `pre-push` to `main`.

[Unreleased]: https://github.com/Tomu-App/site/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Tomu-App/site/releases/tag/v0.1.0
