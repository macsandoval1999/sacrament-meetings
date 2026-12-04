# Sacrament Meetings

A Next.js application for browsing sacrament meeting agendas.

Run `npm install` and then `npm run dev` to start the application. The meeting
pages load their data from `/api/meetings` and `/api/meetings/[id]`; the
collection endpoint also accepts a `date` query parameter in `YYYY-MM-DD` form.
Meeting creation, editing, and deletion use validated Server Actions backed by
the Neon database. The meeting forms return accessible, field-level Zod
validation messages. The meeting list is ordered newest to oldest and marks
meetings as conducted starting the day after their date, using the visitor's
local date.

The This Sunday page redirects to the upcoming Sunday meeting when one exists.
On Sunday it shows that day's meeting; at the start of Monday it switches to
the following Sunday. The calculation uses the server's local time zone.
If there is no meeting for that date, the page displays a message instead.

Run `npm run lint` and `npm run build` to check the application.
Run `npm test` for isolated API route and permission tests. These tests mock the
database and do not write to Neon. Shared test-only auth settings live in
`tests/globalSetup.ts`, and common request and cookie helpers live in
`tests/test-utils.ts`.

Accounts use Auth.js credentials with bcrypt password hashes. Add a unique,
stable `AUTH_SECRET` to `.env.local` and the deployment environment, then
restart the development server. Generate a secret locally with
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`;
keep it private and do not commit it. The accounts table must be created in
Neon before registering. New registrations are always members; promote the
first admin directly in the database, then use the admin dashboard for later
role changes. Bishopric and admins can manage meetings and view accounts;
only admins can edit or delete other accounts. Roles are read from the database
on each request, so role changes and deletions take effect for existing sessions.
Hymn changes also require bishopric or admin access because hymns are shared
with meeting agendas. Reading meetings and hymns remains public.

Interactive API documentation is available at `/api-docs`. Run `npm run swagdoc`
after updating the OpenAPI comments in the API route handlers or the schemas in
`swagger.js`. This regenerates `public/swagger.json`; the same generation also
runs automatically before `npm run dev` and `npm run build`.

The header logo is in `public/images/ward-logo.svg`. The Open Graph preview
uses the static `public/images/social-preview.png` referenced in the root
layout's metadata. A generated `opengraph-image.tsx` is not needed because the
preview is the same for every page.

The browser icon uses the SVG logo, with `public/favicon.ico` as a fallback
for browsers that do not support SVG favicons.

Social sharing requires the site to be publicly reachable: the metadata uses
the Vercel deployment URL when available and otherwise falls back to
`http://localhost:3000` for local development.
