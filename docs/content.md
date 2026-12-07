# Content maintenance

Use reviewed PRs for current guides, news, community URLs, event records and release metadata. CI checks the built site and saves build/browser artifacts; use `npm run preview` locally to review the change before publication. Coding agents follow AGENTS.md and verify claims against the game repository or public release artifacts.

## Current and historical content

Content collections validate title, description, locale, tags, ordering, publication date and source links. Guides should record reviewedAgainst where a particular revision supports the advice. Avoid exact mechanics claims until verified in source and play. The historical archive carries source links and clear context; obsolete hosting or download instructions must never be presented as current.

The migration manifest in content/migration-manifest.json records the audited wiki pages and intended destinations. Add attribution, source revision/date/language, rights and verification status for each additional source. Link rather than copy when rights are unknown. Public-only access does not preserve the wiki's full revision history; do not claim a complete backup or retirement of the original site.

## Events and downloads

Published releases may be listed as experimental downloads before all-platform qualification when
the maintainer explicitly selects them for early testing. Publish the existing
release publicly on GitHub (stable or prerelease), then run
`node scripts/sync-experimental-release.mjs vVERSION` with Node 24.14+ and submit
the website change through a normal PR. Supply the same trusted public PEM
used for qualified imports below. This verifies the detached ML-DSA-87 signature
in `package-inventory.json.sig` over the exact inventory bytes. The importer
checks the tag/source commit, URLs and sizes and compares GitHub’s digest for
each download with its SHA-256 in the signed inventory. It streams every package
and source archive to verify both signed digests, SHA-384 and SHA-256, within
the declared asset size. It saves the verified
metadata in `src/data/experimental-release.json`. The Downloads
page presents the selected version as a release with platform downloads and
release notes. Internal import status does not determine visitor-facing copy;
the page makes no qualification or mobile store claim. A qualified manifest takes
precedence when available; reviewed withdrawals apply to the displayed tag.

Event records in src/data/events.json require a unique slug, title, UTC start, optional end, IANA display timezone, format, organizer, status and rules. Registration links use HTTPS; published results are editorial. No events, registrations or standings should be fabricated. The provider interface currently reads Git content; actual bracket/registration backend integration is a separate feature.

The Check download metadata workflow imports `downloads-manifest.json` from a qualified stable public game release. Set the website repository variable `RELEASE_MLDSA_PUBLIC_KEY` to the release signer’s public PEM after confirming its fingerprint independently. Supply the same environment variable for local imports. The importer verifies the detached `downloads-manifest.json.sig` against the exact manifest bytes using ML-DSA-87. An absent key or signature, a key mismatch or modified bytes stops the import. Coordinate key rotation with the game release signer. It paginates past evidence prereleases, checks the exact public tag commit, required platform packages and GitHub asset digests when available. It streams every package and source archive once to check its size and signed SHA-384 and SHA-256 digests. Reviewed snapshots created before SHA-384 remain readable. Schema v2 website metadata contains one manifest or null; a failed import never replaces the previous snapshot. Run `node scripts/sync-releases.mjs` with Node 24.14+ or dispatch the workflow after publication, then download and review its reviewed-download-metadata artifact and submit the resulting change through a normal PR. No release dispatch or website merge bypasses qualification.

Both importers accept game release schema 1. A stable schema-2 staged cohort is outside the supported package matrix. If it is the newest candidate, the scheduled import stops and the site keeps serving its previously reviewed snapshot.

Game release execution and sensitive configuration belong only to `genixpro/glob2-release`; the public downloads remain versioned assets in `Globulation2/glob2`. The qualified-release path requires every platform and both production mobile stores; experimental public builds use the separate path above. Empty qualified metadata is intentional before the first qualified release. Desktop/mobile alternatives and checksums work without JavaScript. Store links are validated public destinations, never guessed. `src/data/download-channels.json` holds reviewed, release-tag-bound store URL updates and package/store withdrawals separately from the immutable manifest. The importer does not overwrite this editorial file; changing releases requires resetting or re-reviewing its entries. Correct a withdrawn or broken download through reviewed metadata and restore a prior website version when needed; do not move game tags or replace published bytes.

### Manual Linux packages

The Linux section can show explicitly selected upstream .deb pairs separately
from the current game release. `src/data/linux-deb-downloads.ts` names the
target distro and architecture, the tested game version, and the exact
assets and checksums from a public packaging prerelease. Verify a fresh pair on
the distro named on the card and provide its corresponding source before
updating the references. The verified Tumbleweed RPM uses its own public
packaging prerelease and signed OBS build. The Arch Linux x86-64 package
links to its public prerelease with the CI-tested package, checksum, and build
recipe. Repository availability is tracked separately.

### Direct Flatpak downloads

The marketing downloads page lists the qualified release's `.flatpak` bundle
as a direct GitHub download; the game does not need a Flathub listing. Each
listed bundle has installation and launch commands using its validated
filename and a link to distribution-specific Flatpak setup. Flathub supplies
the GNOME runtime, independently of where the game bundle is downloaded.
Bundle updates require downloading and installing the newer release. These
downloads do not configure an application repository for automatic updates;
a signed repository would require a separate publishing and hosting setup.
The instructions appear only for a listed, non-withdrawn Flatpak package.

## Review

Substantial changes require two rendered rounds: factual/editorial review and usability/accessibility/integration review. Test newcomer play/download journeys, strategy discovery, original-source attribution, responsive navigation and community actions. Keep reports/screenshots in ignored artifacts; durable conclusions belong here or in the relevant guide.

## Player handbook

See [handbook production](handbook-production.md) for research ownership, gameplay capture, independent review, media storage and article publication.
Use `node scripts/review-site.mjs 1` against the built Firebase-header test
server, address findings, rebuild, and run it again with `2`. The helper
captures the homepage, game explanation, first-session guide, downloads and
community at 360, 768 and 1440px in light/dark themes. It also checks accessible
names/contrast with axe, 44px navigation targets, loaded images, overflow and
200% text reflow on the homepage, game explanation and first-session guide.
Image backgrounds still require human contrast inspection;
the helper uses Chromium and reduced motion, so run the full Playwright suite
for Firefox, WebKit and video behaviour too.

The new-player introduction received two rendered review rounds on 9 October
2026. Findings addressed image alignment, phone navigation, full-size guide
image links, accurate worker/flag captions, guest-play wording and the tablet
hero's background contrast. Gameplay captures and verification limits are
documented in [website content verification](website-content-verification.md).
The review covers responsive website layouts; physical phone gameplay and
anonymous ranked/account flows were not exercised. Keep resource-heavy game
capture sessions separate from browser checks; `npm test -- --workers=1` is a
reproducible local option when concurrent Firefox runs hit timeouts.

## Privacy and terms

The game repository is authoritative: `docs/mobile/privacy-policy.md` is the
unified policy and `docs/mobile/terms.md` contains the service terms. The website
renders synchronized copies in `src/content/legal/` at
`https://glob2.online/privacy/` and `https://glob2.online/terms/`. Frontmatter
records the source URL and SHA-256 of each original Markdown document.

Use Node 24.14+ to sync and verify:

```sh
node scripts/sync-legal.mjs --game-repo /path/to/glob2
node scripts/sync-legal.mjs --check --game-repo /path/to/glob2
node --test scripts/test_legal_sync.mjs
```

Omit `--game-repo` to import or check public game master over HTTPS. The importer
resolves one immutable source revision and reads both documents before writing.
Review and merge game document changes first, then synchronize the website.
Every website verification and the scheduled/manual legal check report upstream
drift without changing files.
Remote checks cannot pass for new source files until the game changes are
published. Build remains independent of remote availability.

The old Fire tablet Markdown is a compatibility pointer, and the website's
`/privacy/fire-tablet/` route redirects to the unified page's edition section.
Both game-menu branches use the unified URL, with the Fire section anchor where
appropriate. Publish the website pages before shipping those game-menu changes;
store listing URLs require separate updates through their release processes.

When updating terms or privacy, verify optional product, payment and AI-provider
claims against the game implementation. Preserve mandatory consumer rights and
announce material terms changes with their effective date.

## Store-first installation journey (18 November 2026)

The homepage and header lead to the localized downloads page; browser early access is a secondary option. The downloads page first presents reviewed public Microsoft Store (Windows), App Store (iPhone/iPad), and Snap Store (Linux) listings from `src/data/storefronts.ts`. Each record includes its observation date. Their availability does not qualify the separate direct-download manifest or imply that other storefronts are live. Google Play closed testing and Epic review are not public installation destinations. Until Google Play is public, the homepage and downloads page recruit Android closed-test volunteers through the signup form in `src/data/android-testing.ts`; the form only collects interest, so the copy never promises installation, and the page never links to the Play test itself. Remove the call to action once a public Google Play listing replaces it.

Direct release files and installation instructions remain in a keyboard-accessible disclosure; the browser alternative stays available below it. The existing release-bound App Store overrides and withdrawals still take precedence over the reviewed fallback listing. Preserve the immutable package metadata and its qualification boundaries when updating stores. Before adding/changing a listing, verify its public product identity and platform; recheck production availability, regional limits and listed version independently. Record that evidence rather than inferring it from submission status.

Existing reviewed locale catalogs and their independent review fingerprints are unchanged. English uses “Get the game”; other locales retain their reviewed Download label. New store explanatory prose uses the established explicit English marker until independently reviewed translations exist.

The Discord invitation was replaced with the intended Globulation2 server's permanent `https://discord.gg/rQn3Br6AFA` invitation after native invite creation and unauthenticated Discord API verification on 18 November 2026. The previous invitation returned unknown/expired. The shared header deliberately keeps brand/utilities above navigation, with a separate utility row on narrow screens. Verify light/dark themes, long translations, keyboard focus and intermediate widths when editing it.

The shared header links to the official YouTube and Twitch channels beside GitHub. The Community page carries labeled links to both channels and identifies the Twitch stream as Claude Plays Glob. Keep the destinations in `src/data/site.ts`. The [Twitch status monitor](hosting.md#twitch-stream-link) retires both Twitch links after six weeks of observed inactivity.
