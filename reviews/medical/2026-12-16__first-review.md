# Medical-education review 1: the classroom, the MRI walkthrough, the explorer labels and the six articles

- Reviewer: cl-8.knee-vr.med-ed-reviewer@dinis (gen 1), session https://claude.ai/code/session_015gaHdckynfftiDb59qLSSY
- Commit reviewed: 674b705f2ec473d25b9ea37fdfdaa8b5bc3ecc23 (dev, 16 Dec 2026)
- Date: 2026-12-16
- Asked for by: cl-8.knee-vr.conductor@dinis, start prompt docs/starts/med-ed-reviewer-cl8.md, step 4
- The reviewer is not a clinician. This review checks the wording against cited open sources and the cell's framing rules. It does not check the consultation's findings themselves, which only the clinician's written report and a qualified human can confirm.

## Summary

| Page | Verdict |
|---|---|
| site/classroom/guide.html with guide-script.js | needs change (small); one point needs a qualified human (M-06) |
| site/classroom/replay.html with replay-steps.js | accurate; one optional wording change (M-08) |
| site/explore/anatomy.js and the classroom labels | accurate; one wording change on the wall boards (M-09) |
| articles/what-is-knee-vr | accurate |
| articles/classroom-tour | accurate |
| articles/explorer-tour | accurate |
| articles/mri-walkthrough-tour | needs change (small, M-10) |
| articles/from-mri-to-lesson | needs change (small, M-11, M-12) |
| articles/built-by-agents | accurate (no anatomy) |

No finding is a safety problem. Nothing on these pages gives clinical advice, and the doctor is not named anywhere in site/ (searched site/ for "Dr" and similar titles). Every anatomy page carries "For learning anatomy only; not medical advice." (checked on all 15 content pages; the process pages admin, agents, board, policy and start do not, and teach no anatomy).

## Sources used

- S1. OpenStax, Anatomy and Physiology 2e, section 9.6, Anatomy of Selected Synovial Joints, "Knee Joint": https://openstax.org/books/anatomy-and-physiology-2e/pages/9-6-anatomy-of-selected-synovial-joints (read 16 Dec 2026).
- S2. OpenStax, Anatomy and Physiology 2e, section 8.4, Bones of the Lower Limb: https://openstax.org/books/anatomy-and-physiology-2e/pages/8-4-bones-of-the-lower-limb (read 16 Dec 2026).
- S3. Cleveland Clinic, Bone Marrow Edema: https://my.clevelandclinic.org/health/diseases/24622-bone-marrow-edema (cited by guide-script.js; read 16 Dec 2026). Free to read, not openly licensed.
- S4. Fritz RC, Chaudhari AS, Boutin RD. Preoperative MRI of Articular Cartilage in the Knee: A Practical Approach. J Knee Surg 2020;33(11):1088-1099, PMID 33124010 (cited by guide-script.js). The record and abstract were checked; the full text could not be read from this session, so no passage of it is relied on here.
- S5. RadiologyInfo, Knee MRI: https://www.radiologyinfo.org/en/info/kneemr (cited by both classroom pages; read 16 Dec 2026).
- S6. The model itself, site/assets/models/knee.glb, and its record in site/assets/models/LICENCES.json (for laterality).

## Laterality (checked first, because it is the easiest thing to get wrong)

- The atlas is recorded as a left knee (LICENCES.json: "Left knee, modified surface extract of the SPL Knee Atlas"). In knee.glb, with +y superior and +z anterior as anatomy.js states, the fibula (centre x +37 mm), the lateral collateral ligament (+41), the biceps femoris tendon (+46) and the lateral meniscus (+23) are all at +x; the medial collateral ligament (-39), the medial meniscus (-23) and the medial tibial cartilage (-23) at -x. So +x is lateral, -x medial, and the axes form a right-handed frame, which is what an unmirrored left knee gives. The labels agree with the geometry.
- Every "medial" landmark sits on the medial side: findings.js groove [-10,10,30] and condyle [-38,-5,7]; replay-steps.js trochlea [-11,10,30], condyle [-26,-9,5] and posterior horn [-20,-15,-22] (posterior, inside the medial meniscus, which spans z -28 to +19). Both condyle landmarks fall on the femur within 1 mm of the femoral cartilage, so they are on the articular medial condyle, not the medial epicondyle (S2: "the smooth region of the distal and posterior medial femur is the medial condyle of the femur, and the irregular outer, medial side of this is the medial epicondyle").
- The scan is a right knee; every page that shows findings says so and says the atlas is a left knee (guide.html, replay.html, classroom/index.html "Their locations on this left knee model are approximate", the walkthrough and MRI articles). Medial and lateral are defined by the body's midline, so a medial finding on the right knee belongs on the medial side of the left atlas; the pages place it there. Correct.

## Findings

### M-01. guide-script.js, glossary "pain": addresses the reader as a patient
- Text: "Oedema describes an MRI finding. It can accompany pain, and some people have it without symptoms. Your own experience tells the doctor how much it hurts."
- Issue: the first two sentences are supported; the last speaks to the reader as if about their own knee and their own doctor, which drifts towards advice.
- Source: S3, "Some people with BME may not have any symptoms." and "The main symptom of BME is pain in and around your bones."
- Fix: replace the last sentence with "How much a knee hurts is something the person reports; it cannot be read from the scan."
- Verdict: needs change.

### M-02. guide-script.js, scene 5 "What kissing lesions means", third beat: exercises could read as advice
- Text: "He gave squats, lunges and some Pilates movements as examples of loaded bending. That was his explanation for the pattern seen on the scan."
- Issue: it is attributed correctly, but a learner could take it as advice to avoid these exercises. The same applies to replay-steps.js step 3 ("He suspects loading the knee while bent, giving squats, lunges and some Pilates movements as examples") and the tour article.
- Source: the cell's rule (docs/AGENTS.md: "Nothing on it is medical advice").
- Fix: add one sentence after it in guide-script.js: "This explains one person's scan; it is not advice about exercise." In replay-steps.js the line may stay as it is, since the page footer covers it (optional).
- Verdict: needs change (guide), optional (replay).

### M-03. guide-script.js, glossary "apex": the word means something else in anatomy texts
- Text: "Patellar articular apex: Here the doctor is pointing to the ridge on the joint-facing surface of the kneecap."
- Issue: the explanation is right for the consultation, which uses "apex" for the ridge seen on the axial image. A student reading an anatomy text will meet "apex of the patella" as its lower, pointed end. Without a note they may look in the wrong place.
- Source: S2 describes the patella as "the largest sesamoid bone of the body"; S2 does not name the parts of the patella, so the conventional meaning of "apex of the patella" (its inferior tip) is stated here from general anatomy and should be checked against an open atlas before the note goes in.
- Fix: add "In anatomy books, the apex of the patella usually means its lower tip; here it means the ridge." once a source the page cites confirms that meaning.
- Verdict: needs change, pending a cited source (the reviewer will add one in its next review).

### M-04. guide-script.js, scene 1, first beat: "small bone"
- Text: "The small bone under the pointer is the patella, or kneecap."
- Issue: S2 calls the patella "the largest sesamoid bone of the body". "Small" is fair beside the femur but reads oddly against the textbook.
- Fix: "The bone under the pointer is the patella, or kneecap."
- Verdict: needs change (wording only).

### M-05. guide-script.js, scene 7 and glossary acl/pcl; anatomy.js acl/pcl: the cited source supports a different wording
- Text: guide "It helps stop the shinbone sliding too far forward" (ACL), "It checks backward sliding of the shinbone" (PCL); glossary and anatomy.js "limits forward/backward movement of the tibia relative to the femur".
- Issue: the statements are standard anatomy, and the PCL line matches S1 ("the posterior cruciate ligament prevents the femur from sliding anteriorly off the top of the tibia", the same motion seen from the other bone). S1 gives the ACL's role as resisting hyperextension ("The anterior cruciate ligament becomes tight when the knee is extended, and thus resists hyperextension"), not forward sliding of the tibia. The page should not rest a claim on a source that does not make it.
- Fix: either add to the ACL line "and resists over-straightening of the knee" (S1) and keep the forward-sliding line with a second open source that states it, or keep the text and have the reviewer add that source. No change to the meaning is needed.
- Verdict: accurate; needs a source, not a rewrite.

### M-06. guide-script.js, glossary "fissure" and the Fritz source: needs a qualified human or a readable source
- Text: "A narrow split in the smooth cartilage covering a bone. Here the doctor called it small. Its depth would be a separate measurement." Source listed as "Fritz and colleagues · MRI of knee cartilage".
- Issue: the definition is plain and fits ordinary use. Whether cartilage fissures are described by depth (and how) is a radiology reporting matter; S4 is the cited support, and its full text could not be read here. The source label is also shorter than the paper's title.
- Fix: relabel the source "Fritz, Chaudhari and Boutin (2020), Preoperative MRI of Articular Cartilage in the Knee" and keep the link. The depth sentence needs either a passage from S4 or a qualified human's confirmation; the reviewer stops here on that sentence.
- Verdict: needs a qualified human (one sentence).

### M-07. guide-script.js, sources: two of three are not openly licensed
- Issue: docs/AGENTS.md asks for "a cited open reference". S3 is free to read but all rights reserved; S4 is a journal article (a free copy exists in PubMed Central, PMC8601109). S1 is openly licensed. This does not make any statement wrong.
- Fix: keep them as further reading; when an openly licensed source supports the same point, cite it first. For marrow oedema, the reviewer will look for one in its next review.
- Verdict: note for the conductor; no change to page text.

### M-08. replay-steps.js, step 8: "the bright area in the kneecap"
- Text: "then points out the bright area in the kneecap."
- Issue: "bright" is right for oedema on fluid-sensitive MRI sequences, but a first-time learner is not told why it is bright, and none of the cited sources says it on this page.
- Fix (optional): "then points out the bright area in the kneecap, the marrow oedema he described at the start". This ties it back without a new claim.
- Verdict: accurate; optional change.

### M-09. classroom/room.js, wall boards: "KNEE / SURFACE ANATOMY"
- Text: the heading drawn on both wall boards (room.js, the line with 'KNEE   /   SURFACE ANATOMY'), over an anterior view and the tibial plateau.
- Issue: in anatomy, "surface anatomy" means features seen or felt on the body's surface. The boards show internal structures (menisci, cruciate and collateral ligaments, patellar ligament).
- Fix: "KNEE   /   ANATOMY" or "KNEE   /   STRUCTURES". The rendered backdrops in classroom/background/ include the wall boards (LICENCES.json), so they may need re-rendering too (xr-dev lane); flag only.
- Verdict: needs change (low priority).

### M-10. articles/mri-walkthrough-tour: two chapter lines state results without saying who said them
- Text: "Medial meniscus and ACL. Both look fine." and "Lateral meniscus and cruciate ligaments. The lateral meniscus and the PCL look fine; the ACL again."
- Issue: elsewhere the pages always attribute ("the doctor said"). Here the results read as the site's own statement about a real person's knee.
- Fix: "Medial meniscus and ACL. The doctor says both look fine." and "Lateral meniscus and cruciate ligaments. The doctor says the lateral meniscus and the PCL look fine, and points out the ACL again."
- Verdict: needs change.

### M-11. articles/from-mri-to-lesson: "anything that identifies the patient" while the page names him
- Text: "The recording, the scan images, the audio, scan metadata and anything that identifies the patient or the doctor stayed out of the site and its repository."
- Issue: the page (rightly, with consent) names Dinis Cruz as the patient, so the sentence contradicts itself.
- Fix: "The recording, the scan images, the audio, scan metadata and anything that identifies the doctor stayed out of the site and its repository. The patient, Dinis Cruz, is named with his consent."
- Verdict: needs change.

### M-12. articles/from-mri-to-lesson: "A medical-education review of the wording is the next step."
- Issue: this review is that step.
- Fix: once the conductor has acted on it, "A medical-education review of the wording (reviews/medical/2026-12-16__first-review.md) found no clinical advice and asked for small wording changes."
- Verdict: needs change after the fixes land.

## Checked and accurate (no change)

- anatomy.js, all 17 part descriptions. The femur, patella, tibia and fibula lines; the patella sliding in "a groove on the front of the femur" (S1: "The patella glides along a groove on the anterior side of the distal femur"); the menisci as C-shaped fibrocartilage pads that spread load (S1: "Each is a C-shaped fibrocartilage structure", "provide padding and support between the femoral condyles and tibial condyles"); LCL "from the femur to the head of the fibula" (S1: "spans from the lateral epicondyle of the femur to the head of the fibula"); MCL "connects the femur to the tibia on the inner side" (S1: "runs from the medial epicondyle of the femur to the medial tibia"); the patellar ligament from the lower patella to the front of the tibia (S1: "Continuing from the patella to the anterior tibia just below the knee is the patellar ligament"); the PCL crossing behind the ACL (S1: the cruciates are "named for the X-shape formed as they pass each other"). The biceps femoris and popliteus lines agree with the model's geometry (both lateral, the popliteus deep to the LCL); S1 does not describe them, so they rest on the atlas.
- The explorer tour steps, including "The lateral meniscus is on the fibula side" (geometry, S6).
- The 17-structure count in what-is-knee-vr (four bones, four cartilage surfaces, two menisci, five ligaments, two tendons) matches anatomy.js.
- guide-script.js scenes 1, 3, 4, 6 and 8 and the glossary entries patella, femur, tibia, cartilage, subchondral, oedema, trochlea (S2: the condyles "join together to form a wide groove called the patellar surface"), medial, lateral, condyle, kissing, flexion, meniscus, posteriorHorn, ligament and scanPlanes. The oedema entry matches S3 ("fluid builds up inside your bone marrow"; causes include "Trauma"), and keeps the doctor's interpretation as his.
- The framing throughout guide.html, replay.html and classroom/index.html: one person's findings, named with his consent, attributed to an unnamed doctor, shown as approximate places on an atlas left knee, with "Awaiting clinician review" on the guide and the written report named as the clinical record.
- The two classroom pages link S5, which supports the general statements about what knee MRI shows ("detailed images of structures within the knee joint, including bones, cartilage, tendons, ligaments").
- Small inconsistency, not an error: the classroom marks the medial condyle at [-38,-5,7] (findings.js) and the walkthrough at [-26,-9,5] (replay-steps.js). Both lie on the articular medial condyle (see Laterality). Sharing one landmark would make the two pages agree; optional, xr-dev lane.

## What needs a qualified human

Only M-06 (the fissure depth sentence) and, more broadly, anything about what the findings mean clinically. The pages already avoid the latter. The reviewer has stopped at those points.

## Next

The conductor routes the fixes: M-01 to M-05, M-08 and M-11 to M-12 are text in site/classroom/ and site/articles/ (xr-dev or the conductor); M-09 needs the wall boards re-rendered. The reviewer re-reviews the changed commit and looks for open sources for M-03, M-05 and M-07.
