> [!IMPORTANT]
> `main` deploys straight to GitHub Pages through `.github/workflows/deploy.yml`,
> so keep it in a working state: type-check, build and look at the result before
> pushing. Do not rewrite pushed history (no force-push, rebase, amend or squash
> of commits that are already on `main`).

- The build is static: `npm run build` prerenders every route into `dist/client`.
  There is no server at runtime, so nothing may depend on server functions,
  request headers or per-request rendering.
- Install with `npm ci` (same as CI; `.npmrc` sets legacy-peer-deps).
- Site text started as a mirror of the old formedics.lt; where the client has since sent new
  wording (December 2026: hero, About, vision, mission, and LT corrections to the policy, NHIF and product texts), the text here is the newer one.
  Do not reword anything beyond fixing real mistakes. Content lives in `src/lib/content/`.
- `package-lock.json` must keep the native packages for every platform (linux, win32,
  darwin entries). `npm install` on a machine with `node_modules` present can drop the
  other platforms; if the lock diff removes them, regenerate it from a clean directory
  with only `package.json` and `.npmrc` (`npm install --package-lock-only`).

## Agents and models (Claude Code)

For every change request in this project:

- **Orchestrator: Opus.** The main chat plans the change, splits the work and puts it together.
- **Helpers: as many as the change needs, each sized to its task** (Haiku for a plain search,
  Sonnet for page checks and simple edits, Opus for harder code). A small change may need none.
  Two agents never edit the same file at the same time.
- **Final review: Fable.** Before pushing, a fresh Fable agent that did not write the change
  reviews the full diff against the request. Real problems are fixed first.
- **Final verification: Fable.** After the deploy, a Fable agent checks the live site against
  every point of the request, in both languages, on desktop and phone widths.
