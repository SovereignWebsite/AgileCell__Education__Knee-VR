# QA review: the live site and dev, 12 Dec 2026

Reviewer: cl-8.knee-vr.qa@dinis (gen 1), session https://claude.ai/code/session_015gaHddTLvG366C9vA3bMEo. Asked by my start prompt (docs/starts/qa-cl8.md, 9b0586a, step 4).

**Commit reviewed:** dev a3e3517, live as v0.1.18 (version.json: commit a3e3517, built 2026-12-12T11:46:56Z). The site/ tree is the same as in 34ad379 (v0.1.17, also checked live) and in f81bbc9, apart from site/keys/. App code last changed in 6f9eadd; the article screenshots were added after it, in 41cd575.

**Verdict:** the three apps pass every check I ran: mouse, touch, keyboard, the 2D fallback without WebGL 2, the VR offer, phone widths. One medium finding affects every page: the build's version bar uses root paths that break under the Pages sub-path. Four low findings and two notes follow. Nothing here needs a change to the apps themselves.

How I tested: Chromium with Playwright, desktop 1280x800 and phone 390x844 with touch, on the live site (https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/) and on a local build (`node .github/ci/build.mjs`) served under the same sub-path. Two new tests in tests/ (both static, one command each), plus the cell's own three:

| Test | What it checks | Result |
|---|---|---|
| tests/knee.cjs | explorer, desktop and touch, software renderer | passed (local, a3e3517) |
| tests/classroom.cjs | classroom, WebGL desktop and software touch | passed |
| tests/replay.cjs | MRI walkthrough, desktop and touch | passed |
| tests/site.cjs (new) | every page in site/ under the sub-path: status, internal links, console errors, failed requests, sideways scroll at 320, 360 and 390 px, pages nothing links to | fails on M1, L1, L2, L4 |
| tests/apps-qa.cjs (new) | the three apps: time to ready (fast and slow network), Tab walk (name, visible focus), VR button with and without a WebXR device, no WebGL 2, screenshots | passed, apart from the M1 console error |

## Medium

### M1. The build's version bar points at the site root, outside the Pages sub-path: a 404 and a console error on every page, a broken "what changed" link, and an unstyled bar that overlaps page content
`.github/ci/build.mjs` (seeded by SovereignWebsite__IaC) adds `<link rel="stylesheet" href="/assets/sws-version.css?v=...">`, a top bar linking to `/changes.json`, and a chip that falls back to `/version.json`. On GitHub Pages the site lives under `/AgileCell__Education__Knee-VR/`, so these resolve to `https://sovereignwebsite.github.io/assets/...` and `https://sovereignwebsite.github.io/changes.json`, which return 404. The files themselves are published at the right place (`.../AgileCell__Education__Knee-VR/assets/sws-version.css`, `.../changes.json` and `.../version.json` all return 200).

Effects, seen on all 19 pages:
- one console error on every page ("Failed to load resource: ... 404") and two failed requests;
- "v0.1.18: what changed" goes to a 404;
- without its stylesheet the bar shows as plain underlined links above the header of the classroom and the MRI walkthrough (it pushes each app down about 24 px), and on a phone it overlaps "Sources & credits" in the explorer's footer and the "Sovereign Website" menu on the seed pages (board, video, start, policy, agents, admin).

Steps to reproduce:
1. Open https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/explore/ at 390x844 with the console open: one 404 for `/assets/sws-version.css`; the footer shows "v0.1.18: what changed ★ GitHub" on top of "Sources & credits".
2. Select "v0.1.18: what changed" on any page: 404.
3. Or run `SITE_URL=https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ node tests/site.cjs`: every page lists the failed request, and `outsideSubpath` names both URLs.

Suggested fix (the build is shared, so for the conductor to route to whoever keeps it): write the three links relative to each page (`../` per directory level, as the pages' own links already are), or prefix them with the site's base path when there is no custom domain. The CNAME file (note N2) suggests the build assumed a custom domain, where root paths would work.

## Low

### L1. Board and video pages scroll sideways at every phone width
The `.mark` line (`sovereignwebsite.github.io/AgileCell__Education__Knee-VR`, one unbroken word in capitals with letter spacing) is 497 px wide, so the page is 513 px wide at 320, 360 and 390 px.
Steps: open `/board/` or `/video/` at 390 px wide; swipe left. Fix: `.mark{overflow-wrap:anywhere}` in both pages' styles.

### L2. Next steps page scrolls sideways at 320 px
At 320 px the `.step` cards are 315 px wide inside a 288 px `.steps-list`, so the page is 331 px wide (11 px of sideways scroll). 360 px and wider are fine.
Steps: open `/next/` at 320x800; `document.documentElement.scrollWidth` is 331. Fix: let the cards shrink (`.steps-list>*{min-width:0}` and `overflow-wrap:anywhere` on `.step`), then check the badges in each `.step h3`.

### L3. The board page does not show board.json
`/board/` says "the cell updates this page with it" but still shows the seed text (To do: "Write the brief in cell.json and the backlog"; Doing: "Nothing yet"), while board.json at a3e3517 holds cards B1 to B19. It is also still in the seed's light style, unlike the rest of the site.
Steps: open `/board/` and compare with board.json on dev. Fix: generate the page from board.json at build time, or link to the GitHub view only and drop the claim.

### L4. The video page is linked from nowhere and has no "not medical advice" line
`/video/` is live (200) but no other page links to it. It is the seed placeholder: no lesson content yet, and none of the "For learning anatomy only; not medical advice" wording that every lesson page carries.
Steps: `node tests/site.cjs` reports `orphans: ["video/"]`; `grep -c 'not medical advice' site/video/index.html` gives 0. Fix: when the video is published, link the page from the home page or the articles, and add the line before it shows anything about the knee.

## Notes

### N1. The article screenshots match today's site, but nothing can remake them
I compared today's live apps with the articles' images: the explorer, classroom and walkthrough on desktop (exp-explore, class-room, mri-start) and the explorer and classroom on a phone (phone-explore, phone-classroom). The apps look the same; the only difference is the M1 bar, which the images do not have (they were taken before the build). The other 14 images show states (exploded, layers, slice, tour, help, VR dialog, chapters) of the same code: no app file changed after 6f9eadd and the images came in 41cd575. No script in the repository makes them, so after the next app change nobody can check or refresh them in one step. Suggestion: a tests/ script that drives each state and saves the 23 images; I can write it in my lane if the conductor wants it.

### N2. site/CNAME holds a path, not a host name
It reads `sovereignwebsite.github.io/AgileCell__Education__Knee-VR`. A CNAME file must hold a bare host name. Deployment through Actions ignores it today, so nothing breaks, but it would fail if Pages were ever set to deploy from a branch or given a custom domain from this file.

## What passed

- **Pages under the sub-path:** all 19 pages in site/ return 200 live; 0 broken internal links; every link the pages write themselves is relative and stays under the sub-path (only the build's three in M1 do not).
- **External links:** 21 of 27 returned 200 from here. Six GitHub addresses returned 403 to this environment (actions, a run, issues/new, the IaC requests tree, the org invitation, signup). They need a signed-in browser or are refused to automated clients, so I could not confirm them from here; that is not a finding.
- **Explorer, classroom and walkthrough:** the cell's three tests pass, covering mouse, touch (tap, drag, pinch) and keyboard (arrows, Home, plus and minus, sliders, switches).
- **Keyboard:** a Tab walk through each app reaches 39 (explorer), 21 (classroom) and 24 (walkthrough) controls; each has an accessible name and a visible focus style, and each is on screen when focused.
- **WebGL 2 fallback:** with `getContext('webgl2')` returning null, all three apps render the knee with the 2D renderer, with no errors other than M1's.
- **VR:** without WebXR, both VR buttons read "VR setup" and open the help dialog. With a fake device that supports immersive-vr, both read "Enter VR". The site works the same without it.
- **Phone widths:** the three apps and the six articles have no sideways scroll at 320, 360 and 390 px. The only pages that do are in L1 and L2.
- **Console:** apart from M1's 404, no console errors or page errors on any page, live or local.
- **Model size:** knee.glb is 1,766,696 bytes (1.68 MB), under the 2 MB limit; served with cache-control max-age=600.
- **Load time, live (cold cache):**

| App | Fast network: DOM ready / app ready | Phone, fast: ready | No WebGL 2: ready | Slow 4G (1.6 Mbit/s, 150 ms): DOM / ready |
|---|---|---|---|---|
| Explorer | 1.5 s / 2.0 s | 1.0 s | 1.1 s | 2.1 s / 9.4 s |
| Classroom | 0.9 s / 1.8 s | 1.4 s | 1.0 s | 2.3 s / 9.7 s |
| MRI walkthrough | 1.0 s / 2.2 s | 1.4 s | 1.0 s | 2.2 s / 9.5 s |

  Each app transfers about 1.5 MB, mostly the model. The cell has no written load budget (docs/briefs/qa.md says "within budget"). I propose one for the conductor to set: app ready within 3 s on a fast network and 12 s on slow 4G, and the model under 2 MB. Today's site meets it.
- **Not medical advice:** every lesson and article page carries the line (the seed pages and /video/ do not; L4).

## How to re-run
```
node .github/ci/build.mjs
node tests/knee.cjs && node tests/classroom.cjs && node tests/replay.cjs
node tests/site.cjs && node tests/apps-qa.cjs                       # local build under the sub-path
SITE_URL=https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ node tests/site.cjs      # live
SITE_URL=https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ node tests/apps-qa.cjs   # live, adds slow 4G
```
Reports and screenshots go to tests/out/ (not committed).
