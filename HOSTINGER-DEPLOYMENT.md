# Hostinger deployment

This source archive targets a Hostinger Node.js Web App. It serves the Vite
website and Express API from one Node.js process. The archive contains source
code and public assets, but no credentials or live database records.

## Hostinger build settings

In hPanel, add a Node.js Web App from the uploaded archive and use:

- Application type: **Other**
- Root directory: `/`
- Node.js version: **22.x**
- Package manager: **pnpm**
- Build command: `pnpm run build`
- Output directory: leave blank
- Entry file: `server.mjs`

The root `server.mjs` starts the bundled API server. It serves both the
frontend and API from the same origin; client-side page routes, `/api` routes,
and the Clerk proxy all use this server.

## Environment variables

Set the values in Hostinger's environment-variable settings. Do not put real
credentials in this archive or in a committed `.env` file.

Required before building/running:

- `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`: keys for the configured Clerk
  instance. Confirm that the instance supports the hostname used for the
  Hostinger website.
- `VITE_CLERK_PUBLISHABLE_KEY`: the matching publishable key, available during
  the build because Vite embeds it in the browser bundle.
- `DISPATCH_ADMIN_EMAILS`: comma-separated email allowlist for staff access.
- `BASE_PATH=/` and `VITE_CLERK_PROXY_URL=/api/__clerk`.
- `NODE_ENV=production` and `HOSTINGER_DEPLOYMENT=true`.

Hostinger supplies `PORT`; do not set it to a fixed port. `LOG_LEVEL` and
`DATABASE_PATH` are optional. `.env.example` lists the variable names for hPanel's import screen.

## Database (SQLite)

The app stores its data in a single SQLite file, so no external database
service is needed. On every start the server creates the file (if missing),
creates or updates the `dispatch_applications` and `sms_consents` tables from
the SQL migrations in `lib/db/migrations`, and enables WAL mode. There is no
separate setup command to run.

- Default location: `data/dispatch.db` inside the project folder.
- `DATABASE_PATH` changes it. It may be absolute or relative to the project
  root. **In production, use an absolute path outside the app folder** (for
  example `/home/<your-user>/dispatch-data/dispatch.db`) so that uploading a
  new archive or redeploying never replaces or deletes the database file.
- Keep the `.db`, `.db-wal` and `.db-shm` files together, and back them up
  regularly (copy them while the app is stopped, or use `sqlite3 dispatch.db
  ".backup backup.db"`). Never upload a database file inside the archive.
- Run only one copy of the app against the same file.

Changing the schema: edit `lib/db/src/schema`, run `pnpm run db:generate` to
create a new migration in `lib/db/migrations`, and deploy. The server applies
it on the next start. `pnpm run db:studio` opens a browser view of the data.

This archive does not copy records from the old Replit PostgreSQL database.
If you need them, export them from Replit and import them into the SQLite file
separately before switching the website over.

## Authentication and user actions

Configure the matching Clerk keys and verify the Hostinger hostname with the
Clerk instance before relying on sign-in or staff tools. The public inquiry
link opens the visitor's email app; this website does not send or store those
inquiries. Application and SMS-consent records are stored in the SQLite database.

## Official Hostinger references

- [Node.js hosting overview](https://docs.hostinger.com/node.js/overview)
- [Upload a Node.js app archive](https://docs.hostinger.com/node.js/creating-an-app)
- [Build settings](https://docs.hostinger.com/node.js/build-settings)
- [Database support](https://www.hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger)
