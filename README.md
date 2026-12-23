# DevForge

An interactive React component library, browser playground and MongoDB-backed personal code vault. The 30 bundled examples are usable as a guest. Use a separate folder or repository for this Next.js application. It replaces the earlier Vite app's architecture and cannot run as a static GitHub Pages site.

## First run

Use Node.js 22 or 24 and npm. Extract the ZIP before running commands. Keep the dotfiles in the project root.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The startup script bundles a local preview engine into public/runtime.js. On first local startup it fills the empty NEXTAUTH_SECRET in .env with a random value. If .env is missing, the script starts with .env.example. Restart the server after changing environment variables. Do not run the dev server and a production build in the same folder simultaneously.

## Database and accounts

1. Start MongoDB locally at the supplied address, or replace MONGODB_URI in .env with your MongoDB Atlas connection string. Include a dedicated database name, such as devforge, before the query string. URL-encode credentials and allow your server to reach the database. The database user needs read/write and index creation access.
2. Use Sign in → Create account with a name, email and a password of at least ten characters. The site has no seeded accounts. Use a unique password. This version does not implement email verification or password recovery.
3. To enable the administrator dashboard, register a password account you control. Confirm its identity in the database before running the following locally against the same database. Use your actual registered email.

```sh
npm run admin -- you@example.com
```

Refresh the browser. Regular accounts cannot grant themselves administrator access. The CLI uses the local .env, so check which database you are targeting. Use a trusted computer with database access.

4. Optional GitHub sign-in requires an OAuth app with callback http://localhost:3000/api/auth/callback/github locally. Set GITHUB_ID and GITHUB_SECRET together. Use a separate app with the deployed HTTPS callback for production. GitHub and password accounts have separate identities even if the email matches.

Without MongoDB, the UI can show Local mode after a short connection attempt. The library, previews, downloads and local favorites still work. Registration, account storage, public submissions, moderation, analytics and shared links need MongoDB. After connecting, click Retry or reload.

## Try the application

- Open Searchable data table. Search for a name, sort by name and change pages. Choose columns, page size, accent and corner radius. The other templates support accent and corners. Changing controls regenerates the example and asks before replacing manual edits.
- Open Code or Split. Edit JSX and click Run. Copy or download the self-contained React example as App.jsx. Use a React project that supports JSX. The forms, login, OTP, payments and request examples are demonstrations. Connect real services separately.
- New snippet opens a React starter. Choose a language, then Starter to replace the text explicitly. Changing language alone keeps your code. TypeScript is transpiled without type checking. JavaScript and TypeScript can use console.log or document.getElementById('root'). HTML supports inline styles and scripts. CSS targets a built-in card. Python, Java and text support editing and downloads only.
- React previews support React imports only. The playground uses CodeMirror and a local Sucrase/React runtime inside a sandboxed iframe. There is no Sandpack account, remote compiler, package installer or server-side code execution.
- Run only trusted code. Browser isolation is not a resource quota or a complete security boundary. Infinite loops may freeze the tab. Do not use confidential data. Shared and community snippets open without automatic execution. External requests and external assets are restricted by the preview policy.
- Sign in to save a private copy. Set a folder and comma-separated tags. Ctrl/Cmd+S saves using the current publication selection. Use My vault to search titles, tags and code. The last ten saved versions can be restored to the editor. Save again to persist a restore. Fork makes a new record.
- Share a saved version for one hour, one day or seven days. A new link replaces the previous one. Saving changes, revoking or deleting invalidates the old link. Anyone with the link can read the code during its lifetime. Expiry cannot recall copies. Do not use links for secrets.
- Submit for review sends the code, title, author display name, tags and category for moderation. Admins can inspect source, publish, feature, or return a submission to private. Editing a published snippet withdraws that publication. The Community feed shows up to 300 published items.
- Administrators can also block regular accounts, manage custom categories, hide or feature built-in examples and publish custom variants. Hiding a bundled example affects discovery only. Its source remains in the application bundle. Reports show real open/copy events and estimated daily browsers by UTC date. Browser IDs are generated locally. The database stores a hash for daily visitor counting. Reports are approximate and not fraud-resistant.
- The editor keeps a browser-local IndexedDB draft per user and item. Reopen the same template or new-snippet workspace to restore code. It is not a full offline sync service. Local drafts can persist on a shared machine after logout. Clear site data when necessary.
- My vault → Export JSON exports current saved entries. Import JSON adds private copies, up to 100 per batch. Partial imports can occur after an error. Version history, permission state and share tokens are not imported. Import SnippetDesk can read the original pastes key only on the same browser origin. To migrate from a different origin, open the old app, use its developer console to copy localStorage.getItem('pastes') into a private JSON file and import that array. Never commit backups or paste their contents into a public service.

## Git and deployment

A public repository is optional. Use private visibility if keeping implementation details private. Never upload the ZIP or drag local secrets into the GitHub website. Commit source through Git with the supplied .gitignore. Check git status before pushing.

```sh
git check-ignore .env
git status --short
npm test
npm run check
npm run build
npm start
```

Only .env.example belongs in Git. Git ignore rules cannot untrack a file already in history. Rotate any credential that was exposed. Never prefix database passwords, signing secrets or OAuth secrets with NEXT_PUBLIC_.

Deploy the repository to a Node.js host that supports Next.js server routes. Use npm ci to install, npm run build to build and npm start for a standalone Node process. Set MONGODB_URI, NEXTAUTH_URL (the public HTTPS origin) and NEXTAUTH_SECRET through the host's environment settings. Generate a fresh production secret with the command below. Set optional OAuth settings if used. Do not reuse the local secret. Keep build-time development dependencies available for the bundler.

```sh
node -e "console.log(require('node:crypto').randomBytes(40).toString('hex'))"
```

There is no GitHub Pages deployment workflow in this package. Disable previous static publishing if retiring the old site. GitHub hosting for source control is independent of your application server.

## Code map

- app/page.tsx — navigation, account forms, search, filters and vault
- components/Studio.tsx and Code.tsx — editor, draft handling, version controls and preview
- components/Admin.tsx — moderation, catalog and reports
- lib/catalog.js — template definitions and source generator
- app/api/data/route.ts — server-side ownership checks, publications, shares and reports
- lib/db.ts and lib/auth.ts — Mongoose connection, indexes, Auth.js/NextAuth sessions
- scripts/runtime.js — client-side preview runtime
- scripts/check.mjs — compilation test for all 30 bundled templates

Before launching a public service, test real MongoDB connectivity and OAuth, configure hosting limits and abuse protection, review privacy and retention, and back up user data. Real-time collaboration, full offline synchronization, Java/Python execution and subscription billing are outside this release.
