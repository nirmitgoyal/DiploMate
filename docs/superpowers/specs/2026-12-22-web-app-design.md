# DiploMate web app: design

Approved by the founder on 2026-12-22.

**Changed the same day:** the founder moved the web app onto the existing
`diplomate-api` app instead of a separate `diplomate-web` app. Read
`diplomate-web` below as `diplomate-api`.

## Goal

Run the existing DiploMate app in a browser, hosted on a new Heroku app.

## Approaches considered

1. **Flutter web build served by the existing Express server (picked).** One
   origin, so no CORS, and one codebase.
2. Static site calling the current API. Needs CORS and production API changes.
3. React rewrite. A second codebase to maintain.

## Design

- New Heroku app `diplomate-web`, Basic dyno, attached to the existing Postgres.
  `diplomate-api` is not changed.
- Express serves the web build when it is present. API routes keep precedence.
- The web build uses SQLite in the browser (drift WASM).
- New `GET /me` returns the signed-in user, so a page reload restores the
  session without a Google prompt.
- Web sign-in uses Google's own rendered button, because Google Identity
  Services does not allow a custom one. This is an approved DESIGN.md exception.
- Layout follows the existing Responsive Rules. No redesign.

## Accepted limits

- Browsers cannot block screenshots. Only the email watermark applies on web.
- Ratings made on a phone do not appear on web. Bookmarks sync.

## Not in v1

Custom domain, offline/PWA support, web push, downloading ratings.
