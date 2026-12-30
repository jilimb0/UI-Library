# Release & Launch Checklist — `@ui-construction-library/*`

Unified, contradiction-free checklist for releasing and launching **UI-Library** (`@ui-construction-library/*`).

---

## 1. Reconciled Contradictions (Source of Truth)

| Area | Legacy / Early Notes | Current Reality (Verified in Repo) |
|---|---|---|
| **Package scope & count** | `@ui-lib/*` (or "10 packages") | **`@ui-construction-library/*`** — **22 publishable (`private: false`) packages**: 10 core/foundation (`core`, `tokens`, `styles`, `behaviors`, `primitives`, `icons`, `motion`, `dnd`, `schema`, `registry`), 7 platform/tooling (`cli`, `mcp`, `themes`, `tma`, `export-core`, `prompt-engine`, `utils`), 5 integrations (`integration-i18n`, `integration-next`, `react-hook-form`, `integration-tanstack-query`, `integration-tanstack-router`). |
| **npm auth & SBOM** | `NPM_TOKEN` in GitHub Secrets | **npm OIDC Trusted Publisher** (`permissions: id-token: write`, `NPM_PUBLISH_PROVENANCE: "true"`, `npm@11.8.0` via `scripts/ci/ci-publish.mjs`) + **CycloneDX SBOM** (`anchore/sbom-action` → `sbom.cyclonedx.json` in a separate zero-publish-rights job) in `.github/workflows/release.yml`. Do **not** configure `NPM_TOKEN` unless OIDC is explicitly disabled. |
| **AI agent instructions** | Manual prop tables / duplicated API docs | Snapshot-backed stdio MCP servers (`scripts/mcp-server.mjs` and `@ui-construction-library/mcp`), contract snapshot (`packages/core/api-snapshot.json`, ADR-0001 / ADR-0003 / ADR-0005), and `--ucl-*` CSS custom properties. |

---

## 2. Pre-release → Publish → Post-release

### A. One-Time GitHub, Chromatic & npm Setup

- [ ] **GitHub Secrets** (`Settings → Secrets and variables → Actions`):
  - Verify `CHROMATIC_PROJECT_TOKEN` is set and valid.
  - Verify `CODECOV_TOKEN` if coverage upload is enabled.
  - Do **not** add `NPM_TOKEN` while OIDC Trusted Publisher is active in `.github/workflows/release.yml`.
- [ ] **npm Trusted Publisher & 2FA**:
  - Configure Trusted Publisher on npmjs.com for repository `jilimb0/UI-Library`, workflow `.github/workflows/release.yml` across `@ui-construction-library/*` packages.
  - Ensure npm account has **2FA (`auth-and-writes`)** enabled and `npm whoami` succeeds for manual fallback.
- [ ] **Branch Protection (`main`)**:
  - Require pull requests before merging.
  - Require status checks to pass (`CI`, `lint`, `typecheck`, `test`, `build`, `security-audit`) and branch to be up to date.
  - Block force-pushes and branch deletion.
- [ ] **Chromatic**:
  - Verify project token and run `.github/workflows/chromatic.yml`; confirm `https://main--6692d4e8c3a6b656d6e58e60.chromatic.com` loads without redirecting to login.

### B. Local Validation & Changesets Release

1. Run the full local gate:
   ```bash
   pnpm install --frozen-lockfile
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```
2. Create changesets and version packages (confirm target: `0.x` minor vs `v1.0.0`):
   ```bash
   pnpm changeset
   pnpm version-packages
   ```
3. Commit and push to `main`, then review and merge the `chore: version packages` PR opened by `changesets/action`.
4. Confirm `.github/workflows/release.yml` completes `verify` → `release` (`npm publish --access public --provenance`) → `sbom` (`sbom.cyclonedx.json`).

### C. Post-Release Verification (In Order)

1. **GitHub Release**:
   - Create release at `https://github.com/jilimb0/UI-Library/releases/new` with the release tag.
   - Copy the release summary from `docs/release/V1_EXCELLENCE_RELEASE_NOTES.md` and attach/reference the CycloneDX SBOM artifact if desired.
2. **npm Package Pages**:
   - Verify published packages via `npm view @ui-construction-library/<pkg>` (`core`, `tokens`, `primitives`, `styles`, `behaviors`, `icons`, `motion`, `dnd`, `cli`, `mcp`, `themes`, `tma`, and integrations):
     - README renders cleanly with `## For AI Agents`
     - Install command (`pnpm add @ui-construction-library/<pkg>`) is accurate
     - GitHub repository link and provenance badge are present

---

## 3. Launch Sequence

Follow `docs/marketing/LAUNCH_POSTS.md` in strict order:

1. **GitHub Release** — canonical changelog
2. **Hacker News (`Show HN`)** — primary technical feedback
3. **Reddit (`r/reactjs`)** — React community feedback
4. **X / Twitter** — concise announcement + thread
5. **LinkedIn** — professional network post
6. **Dev.to / Blog** — long-form architecture retrospective
