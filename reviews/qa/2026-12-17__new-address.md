# QA re-check: the site on its new address, 17 Dec 2026

Reviewer: cl-8.knee-vr.qa@dinis (gen 1), session https://claude.ai/code/session_015gaHddTLvG366C9vA3bMEo. Asked by the conductor (17 Dec, ~15:53Z): re-check M1 and the whole site on the new address, and the WebXR offer with an emulated device now that HTTPS works.

**Commit reviewed:** dev 443f05a, live as v0.1.35 at https://knee-vr.learn.sovereignweb.site/ (version.json: commit 443f05a, built 2026-12-17T15:52:08Z).

**Verdict:** M1 is fixed. The site now sits at the root of its own host, so the build's root paths are correct: `/assets/sws-version.css`, `/changes.json` and `/version.json` all return 200. All 20 pages pass with no console errors. The four apps pass every check. One new low finding (L6): the site's behaviour policy still names the old address.

## Address and redirects
- `http://knee-vr.learn.sovereignweb.site/` returns 301 to the HTTPS address.
- `https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/` returns 301 to the new address, so old links still work.
- `site/CNAME` holds the bare host name `knee-vr.learn.sovereignweb.site`, which closes note N2 from the first review.
- Every page's canonical link and `og:url` use the new address (20 of 20).
- Certificate: I cannot confirm the issuer from here. This environment's outbound proxy re-signs HTTPS, so the certificate my tools see is the proxy's own. Chromium loads every page over HTTPS without a certificate error. The conductor reports a Let's Encrypt certificate.

## Findings from earlier reviews

| Finding | State at 443f05a |
|---|---|
| M1 build's version bar outside the sub-path | **fixed**: no 404s or console errors on any of the 20 pages; the "what changed" link and the version bar's stylesheet load |
| L1, L2, L4, L5 | still fixed (L1, L2, L4: tests/site.cjs, no sideways scroll at 320 to 390 px and no page that nothing links to) |
| L3 board page out of date with board.json | open (the conductor's choice; not re-checked) |
| N2 CNAME holds a path | closed |

## Whole site, live (`SITE_URL=https://knee-vr.learn.sovereignweb.site/ node tests/site.cjs`)
20 pages, all 200. No console errors, no failed requests, no broken internal links, no links that leave the site's root, and no sideways scroll at 320, 360 or 390 px. 33 external links listed (not fetched).

## The four apps, live (`tests/apps-qa.cjs`)

| App | Desktop: DOM / ready | Phone: ready | No WebGL 2: ready | Slow 4G: DOM / ready | Tab stops (all named, all with visible focus) | Console errors |
|---|---|---|---|---|---|---|
| Explorer | 1.4 s / 1.8 s | 0.9 s | 0.8 s | 2.1 s / 9.4 s | 39 | none |
| Classroom | 0.8 s / 1.4 s | 1.1 s | 1.6 s | 2.2 s / 9.6 s | 23 | none |
| MRI walkthrough | 0.6 s / 1.1 s | 1.2 s | 0.8 s | 2.2 s / 9.5 s | 25 | none |
| Narrated lesson | 1.1 s / 1.8 s | 1.6 s | 0.9 s | 2.5 s / 9.8 s | 26 | none |

No app scrolls sideways at 390 px. All 19 narration clips load. Six clips run past their cue by up to 2 s (note N3, no action).

## WebXR, now over HTTPS
Checked in the explorer and the classroom:
- **Native, headless Chromium:** the page is a secure context and `navigator.xr` exists. It reports no immersive-vr device, so both buttons read "VR setup", which is correct.
- **No WebXR at all** (`navigator.xr` removed): "VR setup", and selecting it opens the headset help dialog.
- **Emulated headset** (`navigator.xr` replaced by a device that supports immersive-vr):
  - both buttons change to "Enter VR";
  - selecting it requests exactly one `immersive-vr` session;
  - when the device refuses the session, neither app throws an error. The button still reads "Enter VR", and a dialog explains what happened:
    - explorer: "VR session unavailable. Check headset permissions and open the page directly in a WebXR browser. The desktop viewer remains available."
    - classroom: "Using a headset. The headset session could not start. Check headset permissions or use the browser controls to continue."
- **Not tested:** a session that actually starts (controllers, the in-headset menu, exiting). That needs a real headset or a full WebXR emulator with a working XR compositor, which headless Chromium does not have here. I'd suggest one check on a real headset before the video is recorded in VR.

## Low

### L6. The site's behaviour policy still names the old address
`site/policy/abp.json` says `"site": "sovereignwebsite.github.io/AgileCell__Education__Knee-VR"`, and its `about` text names the same address. Every page now gives `knee-vr.learn.sovereignweb.site` as canonical. The file was seeded by SovereignWebsite__IaC (7033163), so the fix may belong in the seed as well as here.
Steps: open https://knee-vr.learn.sovereignweb.site/policy/abp.json and read lines 2 and 4. Fix: change both to `knee-vr.learn.sovereignweb.site`.

## How to re-run
```
SITE_URL=https://knee-vr.learn.sovereignweb.site/ node tests/site.cjs
SITE_URL=https://knee-vr.learn.sovereignweb.site/ node tests/apps-qa.cjs
```
tests/apps-qa.cjs now also checks the native `navigator.xr` and the Enter VR flow against an emulated headset that refuses the session.
