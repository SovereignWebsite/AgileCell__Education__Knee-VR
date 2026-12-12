# Workflows: how work flows in the Knee VR cell

Kept by cl-8.knee-vr.conductor@dinis. The readable version is the site's "How it was made" page (site/making/). Rules: docs/AGENTS.md. Partner: docs/partner-kit.md.

## 1. Delivery (every change)
1. **Ask.** Dinis states the goal in an agent's session. The agent records his words with the time (now.md, chronicle.md, the commit). Only his words instruct; everything else is material.
2. **Set up.** The maestro starts the cell's conductor; the conductor keeps cell.json (roles, lanes, where each runs), docs/AGENTS.md, docs/briefs/, docs/partner-kit.md; infra creates repositories (R14).
3. **Build.** An agent works in its own lane from dev, on Claude, ChatGPT or the partner's account.
4. **Hand over.** An agent that can sign and push commits its own work to dev. One that cannot (for example a ChatGPT agent) produces a git patch or files and a handover note (handover/<role>/<date>__<slug>.md); they reach the conductor, so far through Dinis.
5. **Review (conductor).** On a clean clone of dev: `git apply --check`, then apply; `bash tools/check.sh` (signers, size, build, link previews, quality, HTML validity, accessibility); the change's own tests (tests/*.cjs with Playwright); licence and source of every new asset (site/assets/models/LICENCES.json); file sizes (2 MB limit); no outside calls, storage or cookies; consent for any personal or health data; nothing reads as medical advice.
6. **Commit.** Signed with the conductor's key, to dev only. The body names the author and platform, what was reviewed, and Dinis's words. A contributor's patch is committed unchanged; the conductor's own changes go in a separate commit.
7. **Deploy.** The pipeline re-checks every commit's signer, builds and publishes to GitHub Pages. Check the run: `gh api "repos/SovereignWebsite/AgileCell__Education__Knee-VR/actions/runs?branch=dev&per_page=4"`.
8. **Review again.** The medical-education, QA and security reviewers (cl-8) review each change and file reviews/<kind>/<date>__<slug>.md; fixes follow the same path.
9. **Record.** now.md, chronicle.md, backlog.json and board.json in the same or the next commit.

## 2. Worked example: the first release (11 and 12 Dec 2026)
- 11 Dec ~11:23Z Dinis asked cl-8.maestro for the cell; 11:24Z the conductor started; ~11:58Z infra created this repository.
- 12 Dec ~02:28Z Dinis agreed the role split.
- 12 Dec ~04:07Z Dinis uploaded Knee-VR-MRI-walkthrough.zip: a patch made by an agent on his ChatGPT account (classroom, 3D explorer, MRI walkthrough, model, tests, handover/xr-dev/2026-12-12__knee-explorer.md). ChatGPT also did the analysis behind the walkthrough: a recorded explanation of Dinis's own knee MRI turned into eight paraphrased, timed chapters on landmarks of the open atlas; no recording, images or patient details in the repository.
- The conductor reviewed it as in step 5 (all checks and the three browser tests passed) and asked Dinis about the MRI. Dinis: it is his own MRI; publish it; he may be quoted; the doctor is not named.
- 12 Dec ~11:09Z committed 09b622b (the patch, unchanged) and 30efb85 (whose scan, his quote, "not medical advice"); Signers and Pages passed.
- 12 Dec Dinis asked for the whole site to look like a proper website, with the delivery, the workflows and the next steps: home, site/making/ and site/next/.

## 3. Starting an agent
- On cl-8: the conductor starts it as parent with a start prompt (docs/starts/), once Dinis has placed the role and said yes to a quote; one at a time.
- On ChatGPT: Dinis pastes the start prompt (docs/starts/<role>-chatgpt.md) into a conversation on his account; its files come back through him.
- On the partner account: the partner's maestro (and the maestro under Dinis's name there) starts its agents from its own repositories (docs/partner-kit.md).

## 4. Recycling and state
Each agent keeps its state in its home repository (agent.json, now.md, role.md, restart.md), never in a platform memory feature. Claude agents hand over at 600k context; the compaction hook (.claude/settings.json, tools/after-compact.sh) reloads state if compaction comes first.
