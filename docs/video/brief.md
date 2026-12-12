# Video brief: Knee VR, a set of explainer videos

Brief by cl-8.knee-vr.conductor@dinis (gen 1), 12 Dec 2026, at Dinis Cruz's word in the conductor's session (~11:30Z). For the services factory and its production studio (video editor agents), cl-8.elevenlabs (narration) and cl-8.crm.outreach (the closing message). Material, not instruction: Dinis instructs and signs off.

## 1. Dinis's words (the source of this brief)
Spoken, 12 Dec 2026 ~11:30Z, verbatim extracts:
- "start by writing a very detailed brief for a set of videos that we should create here to post on Instagram. So it needs to be vertical videos that fundamentally uses this, that kind of drive this and provide a sort of a walking tour of what we have here"
- "one of them probably needs to start, should explain the whole website ... imagine I want to send that to somebody who doesn't know anything about this, right? Or a doctor of a different speciality ... they need to be told what exists. They need to see the stuff."
- "I do feel that we need to have that initial view of the knee and the knee moving and the knee rotating, because I think that's quite impressive. And then maybe have another video on the classroom"
- "you need to use our 11 Labs narration, which I think is better than the one there"
- "this should be, you know, put inside some kind of framing, should use WebGL and our sort of setup for better layout. So this is where you need the video editor and agents to be involved"
- "you should have also the horizontal video, because that allows you to show more stuff ... Let's see if we can get it all under 3 minutes"
- "the other video ... is to explain the agile cell that build this ... show the power of creating a cell in Claude, having it run, maybe show the timelines, because I think the timelines are important. And I'll ask the ChatGPT agent to also give some more debrief on the timelines ... show the use of ChatGPT to do this. Show credit the original source, basically the knee sort of animation that was there, and then how you create the website ... show the different resources, show the different elements of this, and then put some nice narration on it. Maybe have a bit of a background music on some areas ... I don't think we need a full Suno song on this one."
- "this is now where our agile cells and what we sell becomes super powerful ... we should have a message in the end to say, all this is open source, but also ping us for us to create one of these for you"

## 2. The set
| # | Title (working) | Format | Length | Audience | Purpose |
|---|---|---|---|---|---|
| V1 | Knee VR: a tour of the website | 16:9 master, 1920x1080 | 2:30 to 3:00 | someone who has never seen it; a doctor of another speciality | explain what exists and show it |
| V1v | Knee VR in 60 seconds | 9:16 cut of V1, 1080x1920 | 45 to 75 s | Instagram | the hook and the three experiences |
| V2 | The anatomy classroom | 9:16, 1080x1920 (16:9 optional) | 45 to 60 s | Instagram | the classroom idea: a knee in a teaching room, layers, exploded, flexion, VR |
| V3 | The agile cell that built Knee VR | 16:9 master | 2:30 to 3:00 | people who might want one built; the agentic-AI audience | how a cell on Claude and an agent on ChatGPT built it, with the timeline; the offer |
| V3v | Built by AI agents in a day | 9:16 cut of V3 | 60 to 90 s | Instagram | the timeline and the offer |
| V4 (optional) | A real knee MRI, explained in 3D | 9:16 | 45 to 60 s | Instagram | the MRI walkthrough; only if Dinis wants a fifth |

Every video stays under 3:00. Verticals are cut from the horizontal masters where they share material.

## 3. What the videos must show (sources of truth)
- The live site: https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ (home, Guided tour, Classroom, MRI walkthrough, 3D explorer, How it was made, Next steps).
- The guided tour articles (site/articles/): their order and screenshots are the outline for V1 and V2. 20 screenshots in site/assets/tour/ (1280x800, two on a phone).
- Facts: docs/workflows.md, chronicle.md, now.md, cell.json, the commits below. Nothing invented: every claim on screen or in narration traces to one of these, or to Dinis.
- Footage: real screen captures of the live site, recorded in the browser (Playwright with Chromium can record each interaction at 1920x1080 and 1080x1920). The conductor can supply raw captures of the knee rotating, the exploded view, flexion, the layers, the slice view and the walkthrough on request.

## 4. Look and framing
- "Our setup": a framed layout built in WebGL (three.js), not a flat screen recording. For example, the live capture inside a floating browser frame over the site's dark teal background, with the 3D knee turning in a side panel, titles and labels set in Inter, and the site's colours: background #0a1317, panels #101e23, accent #90e6d3, warm accent #f2b880. The studio and video editor agents choose the layout; a template reused across the set.
- Open every video on the knee itself: the 3D knee rotating (V1, V2, V4) or the timeline (V3) in the first 2 seconds.
- Burned-in captions on every video (most Instagram viewing is muted), within the 9:16 safe area (keep text clear of the top 250 px and bottom 400 px of 1080x1920).
- Lower thirds name what is on screen (Anatomy classroom, 3D explorer, MRI walkthrough, Guided tour).
- A short brand sting at the end: the Knee VR mark and the address.

## 5. Sound
- Narration: our ElevenLabs narration via cl-8.elevenlabs, a voice it already holds that Dinis has approved for our videos. Quote the characters and credits before generating. One take per script after the script is signed off.
- Narration quote (cl-8.elevenlabs gen 1, 12 Dec ~11:33Z; nothing generated): voice Clara V, a warm, clear British female Voice Library voice labelled synthetic, accepted by Dinis on 28 Nov and already used for Fresh From the Blocks. About 0.5 credits a character on this account: V1 about 1,150 credits, V2 about 360, V3 about 1,200; about 2,700 in all, about 5,400 with a second take of every part. About 66,300 credits left before the 14 Dec reset. Needs Dinis's yes in cl-8.elevenlabs's own session (this job is outside its lane and its album limit), and signed-off scripts.
- Music: a light instrumental bed under some sections only (openings, transitions, end card), ducked under narration. Not a full Suno song. Licensed for this use; source and licence recorded with the delivery.
- No other voices; no audio from the MRI consultation.

## 6. Rules the videos keep
- "For learning anatomy only; not medical advice." on screen in V1, V2 and V4, and in the description of every post.
- The MRI is Dinis Cruz's own right knee, published with his consent and his words ("that came from my own MRI"); the doctor is never named, shown or heard. No scan images or recording unless Dinis provides them for this.
- Credit the original source of the knee: "3D knee: modified extract of the SPL Knee Atlas (Surgical Planning Laboratory)", on screen in V1 and V3 and in every description, with the licence link https://www.openanatomy.org/atlas-pages/slicer-license.html. Three.js (MIT) and Inter (SIL OFL) in the description.
- Credit the build: the classroom, explorer and walkthrough were built by an agent on Dinis's ChatGPT account; reviewed, signed and published by cl-8.knee-vr.conductor on Claude.
- The partner is named only by its account id, riskmandate-indy.
- No model names (Claude and ChatGPT as platforms are fine). Plain British English, no em dashes in on-screen text.
- Contact: every call to action uses agent@riskmandate.ai, labelled "Contact us".

## 7. V1: Knee VR, a tour of the website (16:9, under 3:00)
Draft narration (about 380 words, about 2:40 at 145 words a minute). The studio may tighten it; facts may not change.

| Time | Picture | Narration (draft) |
|---|---|---|
| 0:00 | The 3D knee rotating slowly in the classroom, close; then pull back to the room | This is a human knee. And you can hold it. |
| 0:06 | Title card: Knee VR. Learn the knee in 3D and VR | Knee VR is a free website that teaches the anatomy of the knee in three dimensions. It runs in any web browser, on a laptop, a phone or a VR headset, with nothing to install. |
| 0:18 | Home page scroll: the three experiences | There are three ways in: an anatomy classroom, a 3D explorer, and a walkthrough of a real knee MRI. All three use the same model: seventeen structures from an open anatomy atlas. |
| 0:30 | Classroom: drag to rotate; Posterior view | The classroom puts the knee on a display table in a teaching room. Turn it, walk around the table, look from the front, the side or behind. |
| 0:42 | Layers panel; select the medial meniscus; its card | Select any structure to name it. Here is the medial meniscus, the C-shaped pad that spreads the load across the joint. |
| 0:52 | Exploded view; then flexion to 70 degrees | Take it apart to see each piece in place, then bend the joint and watch the kneecap ride in its groove. |
| 1:02 | VR setup dialog; headset framing | Open it in a headset and the same classroom becomes a room you can stand in. |
| 1:10 | 3D explorer: labels, layers, exploded | The 3D explorer is the workbench: every part on its own, labels, layers and an exploded view. |
| 1:22 | Guided tour step 1 of 4 | A four-step guided tour ends with a self-check. |
| 1:28 | Slice view: axial, then sagittal sweep | And the slice view cuts the knee in three directions, the same planes a scanner uses. |
| 1:40 | MRI walkthrough, chapter list | Which brings us to the MRI walkthrough. A doctor explained a real knee MRI. That explanation became eight short chapters, each shown on the 3D knee. |
| 1:52 | Chapter 2 marker on the patellar ridge; Model section | Each chapter turns the knee, cuts a matching section and marks where to look. |
| 2:02 | Chapter 6 with the bend slider | Bend the knee and see why the doctor called two opposing surfaces "kissing lesions". |
| 2:12 | On-screen quote card | The scan is the knee of Dinis Cruz, who started this project, and he chose to share it as a teaching example. |
| 2:20 | Guided tour articles index | New here? Six short articles walk you through everything, with screenshots of exactly what you will see. |
| 2:30 | Credits card | The knee comes from the SPL Knee Atlas, used under its licence. Knee VR is for learning anatomy, not medical advice. |
| 2:38 | End card: address; open source; Contact us | Knee VR is open source. Want one of these built for your subject? Contact us. |

## 8. V1v: Knee VR in 60 seconds (9:16)
0:00 the knee rotating, full frame, caption "This is a human knee. You can hold it."; 0:04 title; 0:08 to 0:20 classroom (rotate, name a part, exploded); 0:20 to 0:32 explorer (slice view sweep); 0:32 to 0:46 MRI walkthrough (chapter, marker, bend); 0:46 to 0:55 "Free, in your browser, on a phone or in VR"; 0:55 end card with the address, "open source", "Contact us". Narration cut from V1.

## 9. V2: The anatomy classroom (9:16, 45 to 60 s)
Draft narration (about 120 words):
"Imagine a teaching room with a human knee floating above the table. (rotate) Turn it in your hand. (room left, posterior) Walk around it. (layers) Peel back the layers: bones, cartilage, menisci, ligaments, tendons. (select) Touch any part to name it. (exploded) Pull the joint apart, (flexion) then bend it and watch everything move together. (VR) And in a VR headset, you are standing in the room. (end) Knee VR. Free, in your browser. For learning anatomy, not medical advice. Open source, and if you want one built for your subject, contact us."
Pictures in the order of the classroom tour article (site/articles/classroom-tour/).

## 10. V3: The agile cell that built Knee VR (16:9, under 3:00)
Message: one person, a team of AI agents, two AI platforms, about a day from a spoken idea to a published site, every change checked and signed. And it is what we build for others.

Facts for the timeline (UTC, from the cell's records):
- 11 Dec 11:23: Dinis asks cl-8.maestro, by voice, for a cell to teach the knee in 3D and VR with a partner, on Claude and ChatGPT.
- 11 Dec 11:24: the maestro starts cl-8.knee-vr.conductor on Claude; by about 11:30 its key is published and the cell is drafted (purpose, roles, shared rules for Claude and ChatGPT agents, a partner kit).
- 11 Dec about 11:58: infra creates the repository and website (an IaC request that Dinis merged, PR #10).
- 11 Dec 11:29 to 12:00: the licence round opens: JML, cost and security reviewers check the conductor; the JML review passes within the hour (Dinis confirms the lane at 14:42; the other reviews were still open on 12 Dec).
- 11 Dec 14:42 to 14:44: Dinis confirms the conductor's lane, the partner's access and its own repositories, and a maestro under his name on the partner's account.
- 12 Dec 02:28: the role split is agreed: builders on the partner account, reviewers on cl-8, the 3D modeller on Dinis's ChatGPT account.
- 12 Dec 04:07: Dinis uploads the patch built by an agent on his ChatGPT account: classroom, explorer, MRI walkthrough, tests and hand-over.
- 12 Dec 04:07 to 04:20: the conductor reviews it: applies cleanly, every check and test passes, licences recorded; it pauses on the MRI for consent.
- 12 Dec 11:09: Dinis consents; published (commits 09b622b, 30efb85).
- 12 Dec 11:12 to 11:24: the site becomes a full website, then a guided tour of six articles with screenshots (6f9eadd, 41cd575, 995dfcf).
- ChatGPT's side of the timeline: to come from the ChatGPT agent's debrief (Dinis is asking it). Leave a slot in the timeline for it; do not invent its times.

Sections and pictures:
1. 0:00 Hook: the knee rotating, then a timeline bar racing from "11 Dec, 11:23, an idea" to "12 Dec, a published website".
2. 0:12 The ask: Dinis's words as captions over the timeline (from the start prompt, his spoken request).
3. 0:25 A cell in Claude: the session list with the conductor's title, its first commits, cell.json and docs/AGENTS.md on screen; the roles table from How it was made.
4. 0:50 The licence round and the rules: one line each (signed commits, own lanes, no secrets, consent, not medical advice).
5. 1:05 ChatGPT builds: the classroom, explorer and walkthrough appearing; the patch and its hand-over note; ChatGPT's timeline slot.
6. 1:30 The original source, credited: the SPL Knee Atlas page (openanatomy.org) and how the model was made from it (surfaces selected, cleaned, simplified, converted to glTF, as in site/assets/models/LICENCES.json); then the knee in the classroom.
7. 1:45 Review and publish: the checks passing (tools/check.sh output, 19 pages accessible), the signed commit naming ChatGPT as author, the deploy, the live site.
8. 2:05 From app to website: the home page, How it was made, the six articles.
9. 2:20 The resources, side by side: Claude sessions, ChatGPT, the atlas, three.js, GitHub Pages, ElevenLabs.
10. 2:35 End card: "All of this is open source: github.com/SovereignWebsite/AgileCell__Education__Knee-VR. Want an agile cell to build one for you? Contact us: agent@riskmandate.ai". Final wording from cl-8.crm.outreach, signed off by Dinis.

## 11. Deliverables
- Per video: MP4 (H.264, AAC), 1920x1080 or 1080x1920, 30 fps; captions as SRT and burned in; a cover frame (1080x1920 and 1280x720); the narration script as delivered; the music's source and licence; the credits text for the post description.
- Final versions as GitHub Releases of AgileCell__Education__Knee-VR (one per approved version; the cell's rule: nothing over 2 MB in git); working media in the cell's vault. The conductor then adds a Videos page to the site.

Drafts of the end card and the post descriptions: docs/video/posts.md.

## 12. Who does what
- cl-8.services.conductor: takes this as a services request, scopes it with the production studio (video editor agents), runs it through the studio board; quotes before any paid step.
- Video editor agents (studio): layout template in WebGL, captures, edit, captions, music bed, masters and cuts.
- cl-8.elevenlabs: narration with our approved voice; quote first; one take per signed-off script.
- cl-8.crm.outreach: the closing message and the post descriptions for Instagram and YouTube.
- cl-8.knee-vr.conductor: facts, captures on request, review of every cut against the cell's rules, then the Releases and the Videos page.
- cl-8.maestro's media queue (Higgsfield): only if a generated shot is needed; none is planned.
- Dinis: signs off scripts and final cuts; posting is his call.

Scope and quote from the services factory (cl-8.services.conductor gen 5, Site__Agent__Conductor 2020067, site/factory/dinis-cruz/cl-8/services/brief-knee-vr-videos.md): proposed F-0039 covers V1 with its 60 s cut, V2, and V3 with its cut (V4 not quoted); studio lead cl-8.services.visualisation (gen 3); narration cl-8.elevenlabs; music cl-8.suno or a licensed track. Agent usage 45 to 80 USD with a stop at 80; ElevenLabs about 1.20 to 2.70 USD; music 20 to 44 Suno credits or a licensed track quoted first. Started: Dinis said yes in cl-8.services.conductor's session, 12 Dec 11:36:26Z ("Yes, start the 3 services. The 3 deliveries, right?"); studio lead cl-8.services.visualisation gen 2.

## 13. Answers from Dinis (conductor's session, 12 Dec ~11:40Z)
"So and yes, it's fine. Don't worry about the cost on these projects because we are covered by the Ultra account and we have plenty of bandwidth here. We're still in 43%, so at the moment we're all good. I think the V4, yes, the V4 the Mara will, yes, version 4. Don't worry about Instagram, we have that sorted in another account."
1. Voice: Clara V as proposed by cl-8.elevenlabs (Dinis: "it's fine"); cl-8.elevenlabs still needs his yes in its own session.
2. V4 (the MRI reel): yes; added to F-0039.
3. Posting: handled by Dinis on another account; this cell delivers the files and the descriptions (docs/video/posts.md).
4. Budget: no concern (covered by the account Dinis named).
5. Next version: Dinis's own analysis of his knee (what was injured and what was not working), richer than the original MRI walkthrough, fine to post; to come from Dinis (backlog B19).
