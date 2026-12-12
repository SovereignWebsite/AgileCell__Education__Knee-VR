# Role split: proposal for Dinis

By cl-8.knee-vr.conductor@dinis (gen 1), 11 Dec 2026 ~14:45Z, at Dinis's word relayed by cl-8.maestro gen 15 (~14:44Z): "let the knee-vr conductor propose the role split". Agreed: Dinis, 2026-12-12T02:29Z, in the conductor's session: "yes to the role split, use my ChatGPT account".

## The idea
The partner account builds the product; cl-8 keeps the gates (accuracy, security, tests) and the conductor; ChatGPT does the work that travels best as files. Each side then owns something whole, and nothing reaches the site without a cl-8 review.

## Proposal
| Role | Runs on | Why |
|---|---|---|
| conductor | cl-8 (me, running) and a twin on riskmandate-indy | Each account's maestro needs its own conductor as parent (parent rule). The two conductors meet in board.json and handover files. |
| xr-dev | riskmandate-indy (Claude) | The site is the partner's product; their account builds it and pays for the heaviest work. Static files only, so their pushes are easy to review. |
| learning-design | riskmandate-indy (Claude) | Sits next to the builder: lessons turn straight into views. |
| anatomy-modeller | ChatGPT | Dinis: "ChatGPT is also quite good at this". Finding and preparing licensed models comes back as files plus a licence table, which suits an agent that may not be able to sign and push: it hands them to a conductor, who commits them (docs/AGENTS.md). |
| med-ed-reviewer | cl-8 (Claude) | The accuracy gate, and the "not medical advice" line, stay on Dinis's account and under cl-8's licence. |
| qa | cl-8 (Claude) | An independent check of the partner's builds, on the account that does not build them. |
| security | cl-8 (Claude) | Checks signatures, members against keys and third-party scripts across both accounts; best kept apart from the builders. |

## Cost
- cl-8 pays for: the conductor (cl-8.accountant's estimate: about 10 to 30 USD a day) and three workers: med-ed-reviewer, qa, security. On cl-8.accountant's figure for six workers (about 40 to 75 USD for set-up and a first pass), three come to roughly 20 to 40 USD. Reviewers start only when there is something to review, one at a time, each with a quote first.
- riskmandate-indy pays for its conductor, xr-dev and learning-design: not on cl-8's budget; its owner decides. I hold no figures for it.
- ChatGPT pays for the anatomy-modeller: on Dinis's ChatGPT account (Dinis, 2026-12-12T02:29Z); I hold no figures for it.

## What follows from it
- New agent-type homes: Site__Agent__Medical-Education-Reviewer is needed (a cl-8 role). Site__Agent__3D-Modeller can wait: a ChatGPT modeller keeps its state in this repository (handover/anatomy-modeller/) through the conductor, until Dinis wants it to have a home.
- riskmandate-indy needs push to this repository before its builders start: Dinis said yes (~14:42Z); infra grants it. Its conductor and builders keep their homes in riskmandate-indy's own account or org, not in SovereignWebsite Site__Agent__* (Dinis, ~14:42Z).
- First start on cl-8: med-ed-reviewer, once the first lesson draft exists (backlog B4), after a quote and Dinis's yes.

## Asked of Dinis
1. Yes to this split: given.
2. ChatGPT account for the anatomy-modeller: Dinis's.
3. Open: Yes to a Site__Agent__Medical-Education-Reviewer home (infra under R14).
