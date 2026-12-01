# Signals & Systems

Sashi Vardhan’s personal site, with the Arin wordmark. The approved F03 homepage moves through Identity, Introduction, Selected Work, Exploration, The Lab, Journal & Now, and Closing. Work, Lab ledger and writing examples are placeholders.

## Run locally

Use the versions in `.mise.toml`. C00 validated Node 22.23.5 and pnpm 10.34.3.

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run build
PORT=8444 FIGMA_DEV_SERVER_HOST=127.0.0.1 pnpm run dev
```

Open the URL printed by Vite, normally http://127.0.0.1:8444/ with this command. The default port is 8443 and Vite requires a free port. Choose another if occupied. The production build is in `dist/`. The exported Figma install wrapper allows lockfile updates, so use the frozen command above for local validation. Vite reads `.figma/make/site.json` for document metadata. Google Fonts supplies the three typefaces. A Figma session is optional for local development.

## Architecture and design

`src/App.tsx` composes the seven chapters with global navigation and the Probe. Chapter implementations live in `src/components/`. The homepage uses native scroll and hash navigation. The page inventory in `src/lib/site.ts` describes future routes and holds the approved contact details. `src/lib/hooks.ts` coordinates pointer and lighting updates, element visibility and motion preferences. `src/index.css` contains the Tailwind v4 theme, typography and motion rules.

Preserve the near-black palette, Inter Tight, Instrument Serif, IBM Plex Mono, photographic grain, dual portrait exposure, scroll typography, Work preview glide, exploration graph, interference field and “Send a signal” closing. Future design work aims for fewer competing details and carefully coordinated motion. See AGENTS.md before making visible changes.

## Recover F03

The tag `f03-baseline` identifies commit `ba8640f`. The C00 evidence folder contains `f03-original.tar.gz`, `f03-baseline.bundle`, `f03-manifest.json` and `RECOVERY.txt`. For a source-only restore, extract the archive into an empty directory and compare the file SHA-256 hashes with the manifest.

For local Git recovery, start in a new empty directory. Set `F03_BUNDLE` to your bundle location, then run:

```sh
git init
git fetch "$F03_BUNDLE" refs/tags/f03-baseline:refs/tags/f03-baseline
cat >> .git/info/attributes <<'ATTR'
/src/assets/*.jpg -filter -diff -merge -text
/public/favicon.png -filter -diff -merge -text
ATTR
git switch -c recovered-f03 f03-baseline
```

The export specifies Git LFS for JPEGs. The C00 checkout uses the two local overrides above so its five JPEGs and favicon are stored as actual Git blobs. Local attributes do not travel in a bundle or clone. Apply them before checking out on machines with the same LFS configuration, then verify restored files against the manifest. Use the local commands above to validate the restore.

For a future portable policy, consider tracked exceptions for these small baseline images in a separate approved commit and reserve LFS for larger media with tested storage and hydration. Confirm recovery from a fresh clone before adopting that policy.
