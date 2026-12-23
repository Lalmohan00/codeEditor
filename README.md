# SnippetDesk

A browser-based snippet editor and searchable personal library built with React, Vite, Redux Toolkit, React Router and CodeMirror. Supports JavaScript, TypeScript, Python, Java and plain text. It edits and highlights code without executing it.

## Publish the included build on GitHub Pages

1. Preserve your existing .git folder and any unrelated local files. Extract this archive, then copy the contents to the root of your repository. The repository should contain package.json, src/ and docs/index.html directly. Do not upload the ZIP itself. Remove obsolete files from a previous docs build if necessary.
2. Commit and push the source and the entire docs folder, including docs/assets, to your publishing branch. For GitHub Free, use a public repository. Check for private files and secrets before making a repository public.
3. Open Settings → Pages → Build and deployment. Choose Deploy from a branch and select main (or the branch you pushed) and /docs. Save. Do not select the repository root, which contains the Vite development entry point.
4. Check the Pages deployment under Actions. Open Visit site from Settings → Pages when it completes. No environment variables, database, personal access token or separate hosting service are required by the app.

The ready-to-publish static site uses relative asset URLs and hash routing, so the repo can be renamed without changing vite.config.js. Old BrowserRouter deep links are replaced by routes such as #/pastes. A web server is required. Opening index.html directly as a file may block scripts.

## Development

Use Node.js 22 or 24 with npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

After changing source code, run the following and commit the updated docs folder along with your changes. GitHub Pages serves the built files directly.

```sh
npm run lint
npm run build
npm run preview
```

The build replaces docs, so keep unrelated files out of that directory.

## Using the editor

- Enter a title and code. Save with Ctrl+S or Cmd+S. Switching languages preserves the text. The editor can be resized vertically.
- Search the library by title or content and filter by language. Open a saved snippet to edit, copy, download or share it.
- Drafts use session storage in the current tab. Saved snippets stay in localStorage under the original pastes key. Legacy entries without language metadata default to JavaScript.
- Storage is tied to the browser and origin. Existing entries on localhost or another domain will not transfer automatically. Other projects hosted on the same origin may share browser storage. Clearing site data removes saved entries. Keep important code backed up separately.
- Share copies a read-only snapshot encoded in the URL fragment, with a 5,500-byte limit including metadata. This is not encryption. Anyone with the link can read the code. Changes or deletions do not revoke an existing link. Never store or share credentials or private client code. The recipient can save an independent copy.
- Large files can be downloaded instead. Clipboard access may require HTTPS or localhost.

## Portfolio

**SnippetDesk — Code Snippet Manager**

Built a browser-based code editor with syntax highlighting, searchable local storage, file downloads and shareable read-only snippet links.

**Technologies** React.js, Redux Toolkit, CodeMirror, Vite, React Router
