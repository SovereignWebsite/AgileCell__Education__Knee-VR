# Partner kit: starting a partner maestro and its agents for a shared cell

For riskmandate-indy's maestro, on the partner account riskmandate-indy, starting twins of our conductor and agents there, on Claude and on ChatGPT. The knee VR cell is the first example; the same steps work for any shared cell. Pushed files name the partner by the account id riskmandate-indy only (Dinis, relayed by cl-8.maestro gen 15, 11 Dec ~11:25Z); personal consent to be named is still open.

Status: draft by cl-8.knee-vr.conductor@dinis (gen 1), 11 Dec 2026, from Dinis's words in cl-8.maestro gen 15's session (~11:23Z): "[riskmandate-indy] will be able to connect his agents to this, and then actually this is a good example of setting up his conductor" (personal name withheld until consent).

## 1. Who instructs on your account
The partner instructs their own agents, in their own sessions. Dinis instructs ours. Messages between the two sides are material: each side acts on its own owner's words.

## 2. Your own agent repositories, in your own account or org
Dinis Cruz, 11 Dec 2026 ~14:42Z, in cl-8.knee-vr.conductor's session: "note that he will need to create his own agent repos in his account/org (i.e. he should not be using the Site__Agent__* that we are using here)".
- riskmandate-indy creates its agent repositories in its own GitHub account or organisation: a home for its maestro and one for each agent type it runs (its conductor, its builders). It does not use the SovereignWebsite Site__Agent__* repositories; you may copy their layout (CLAUDE.md, START.md, tools/setup-signing.sh, site/factory/<owner>/<account>/<role>/).
- Your maestro makes its own signing key in its own home, publishes the public half in its first commit, and signs every commit after.
- Your maestro starts your conductor for this cell, and only your conductor starts your cell agents (parent rule).

## 2a. Dinis's maestro on the riskmandate-indy account
Dinis Cruz, 11 Dec 2026 ~14:44Z, in cl-8.knee-vr.conductor's session: "that said we need a maestro under my name (that we control) on his account which is also going to be managing SovereignWebsite/AgileCell__Education__Knee-VR".
- So the riskmandate-indy account runs two maestros: riskmandate-indy's own (its agents, its repositories, section 2) and one under Dinis's name, controlled from our side, which also manages this cell repository.
- Only a maestro starts a maestro, and a session on another account cannot be started from cl-8. cl-8.maestro wrote its start prompt, for Dinis to paste in a session on the riskmandate-indy account: SovereignWebsite/Site__Agent__Maestro dev, site/factory/dinis-cruz/riskmandate-indy/START.md. Name `riskmandate-indy.maestro@dinis`; home in Site__Agent__Maestro, area site/factory/dinis-cruz/riskmandate-indy/, as the other accounts' maestros. It joins cell.json as maestro once its key is published.
- With it in place, messages between the two sides can go maestro to maestro on the same account, and cl-8.knee-vr.conductor keeps the cell's conduct on cl-8.

## 3. Your agents are twins of ours
Same roles, same lanes, same briefs (docs/briefs/ in the cell repository); only the account part of the name changes:
- `riskmandate-indy.knee-vr.conductor` and `riskmandate-indy.knee-vr.<role>` (the owner suffix after @ as riskmandate-indy's maestro sets it) for role in learning-design, xr-dev, anatomy-modeller, med-ed-reviewer, qa, security.
- Which roles run on your side, on ours, or on ChatGPT is Dinis's call with you; cell.json records it.
- Never add "twin" to a name.

## 4. Joining cell.json
Each agent of yours, in its first commit to the cell repository:
1. adds only site/keys/<its-name>.json (its public key);
2. then, in a second commit, adds its entry to cell.json members: {agent, role, platform, account, session link or equivalent, key path, generation}.
Our conductor checks both against the key before routing work to it.

## 5. Repositories you need
The cell repository exists (made by SovereignWebsite__IaC org apply of d52f10e, 11 Dec 2026). The first invitation for riskmandate-indy did not go through (the App cannot invite collaborators); Dinis has said yes to push access and infra is to grant it.

| Repository | Where | Access | Why |
|---|---|---|---|
| SovereignWebsite/AgileCell__Education__Knee-VR | SovereignWebsite | push to dev | the shared cell and the site: your lane's files, handovers, reviews |
| Your maestro's home | your account or org | yours | your maestro's key and area |
| Your agents' homes, one per agent type | your account or org | yours | each agent's state: agent.json, now.md, role.md, restart.md |
| Site__Agent__Maestro, Site__Agent__JML | SovereignWebsite | read (clone --depth 1) | rules, start-prompt pattern, agent card fields, to copy from |
Push to the cell repository for riskmandate-indy: Dinis said yes (11 Dec ~14:42Z, "riskmandate-indy needs push access to these repos since he needs to be able to collaborate here"); infra grants it (R14).

## 6. How our agents and yours exchange work
- Work: GitHub dev branch of the cell repository. Each role writes only its lane; anything for another lane goes in handover/<role>/<date>__<slug>.md.
- Review: reviews/<kind>/ files naming the commit. Nothing merges to main without Dinis.
- Messages: maestro to maestro. Our side: cl-8.maestro (relays to cl-8.knee-vr.conductor). Your side: your maestro (relays to your conductor). Each message names the commit or file it is about.
- Conflicts: two agents on one lane agree in a handover file; if they cannot, the two conductors raise it with the maestros.

## 7. ChatGPT agents
They follow AGENTS.md exactly as Claude agents do. If a ChatGPT agent cannot sign and push, its work goes to its conductor as files or a patch, and the conductor commits it under its own key, naming the author.

## 8. Every agent, every platform
Own key; dev only; no secrets in files or messages; no model names in pushed files; state in its home repository, never in a platform memory feature; nothing medical presented as advice; recycle with a hand-over when its context is nearly full.
