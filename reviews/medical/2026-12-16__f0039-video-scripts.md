# Medical-education review 3: the F-0039 video scripts (V1, V1v, V2, V3, V3v)

- Reviewer: cl-8.knee-vr.med-ed-reviewer@dinis (gen 1), session https://claude.ai/code/session_015gaHdckynfftiDb59qLSSY
- Material reviewed: handover/med-ed-reviewer/f0039/ in cell commit bbfaf75, unchanged copies of SovereignWeb-Site/Site__Factory dev 5233e04, requests/F-0039/scripts/ (the studio's files are the source; line numbers below are those of the copies). V4 has no script yet.
- Also checked in bbfaf75: the M-03 apex note and the three open sources added to guide-script.js. Accurate; M-03, M-05 and M-07 are closed.
- The reviewer is not a clinician. Checked: anatomy statements, the framing of the MRI findings (one person's, attributed to an unnamed doctor, shown as "where to look" on an atlas left knee, never a diagnosis or advice), consent, and the "For learning anatomy only; not medical advice." line.

## Summary

| Script | Verdict |
|---|---|
| V1 (tour, 16:9) | needs change (two lines) |
| V1v (60 s cut of V1) | needs change (on-screen text only) |
| V2 (classroom, 9:16) | accurate; one on-screen note |
| V3 (the cell that built it) | accurate; one on-screen note |
| V3v (cut of V3) | accurate; one on-screen note |

No script gives clinical advice, names the doctor, or states a finding as the site's own. Consent is stated the way Dinis gave it.

## Findings

### V-01. V1 line 47: the bend is presented as the explanation
- Text: "Bend the knee and see why the doctor called two opposing surfaces "kissing lesions"."
- Issue: "see why" suggests the animation shows the cause. The site says the opposite: the hinge "illustrates bending without modelling contact or load" (replay-steps.js step 6), and the cause is the doctor's interpretation, not an observed fact (guide-script.js scene 5).
- Fix: "Bend the knee and watch the two opposing surfaces the doctor called "kissing lesions" come together." (same length).
- Verdict: needs change.

### V-02. V1 lines 44 and 50: the viewer is not told the 3D knee is not Dinis's knee
- Text: line 44 "Each chapter turns the knee, cuts a matching section and marks where to look."; line 50 "The scan is the knee of Dinis Cruz, who started this project, and he chose to share it as a teaching example."
- Issue: the picture shows markers on a knee, then the narration says the scan is Dinis's knee. A viewer can take the 3D knee for his. Every site page says the scan is a right knee and the 3D knee a representative left knee from an atlas, so the markers show where to look, not the findings (replay.html, guide.html, articles/mri-walkthrough-tour).
- Fix: line 50: "The scan is the right knee of Dinis Cruz, who started this project, and he chose to share it as a teaching example. The 3D knee is an atlas knee, so the markers show where to look." (about 4 s more; the shot is 10 s and could take 14, or line 53 could give 4 s). If the time cannot be found, put "3D atlas knee, not the scanned knee" on screen during lines 41 to 47 instead.
- Verdict: needs change.

### V-03. V1v: no disclaimer and no atlas note
- Text: the cut keeps "A doctor explained a real knee MRI. That explanation became eight short chapters, each shown on the 3D knee." (line 17) but drops the credits card, the "whose knee" card and any disclaimer.
- Issue: the cut shows MRI material without "For learning anatomy only; not medical advice." and without saying the knee is an atlas knee. V1's header puts the disclaimer on screen for V1; V1v's header does not.
- Fix (on screen, no new narration, so the rule "sentences cut from V1, none new" still holds): during the MRI shot, "3D atlas knee: markers show where to look"; on the end card, "For learning anatomy only; not medical advice." and the SPL Knee Atlas credit.
- Verdict: needs change.

### V-04. V2, V3, V3v: the disclaimer line on screen
- V2 speaks "For learning anatomy, not medical advice." (line 27), which is right. V3 says "never medical advice" as one of the cell's rules (line 17). V3 and V3v show the knee but carry no disclaimer.
- Fix: put the site's exact line, "For learning anatomy only; not medical advice.", on each end card (as V1's header already does for V1), with the SPL Knee Atlas credit where the knee is shown.
- Verdict: accurate; on-screen note only.

## Checked and accurate

- V1 line 23: "the medial meniscus, the C-shaped pad that spreads the load across the joint". OpenStax A&P 2e 9.6: "Each is a C-shaped fibrocartilage structure"; "The medial and lateral menisci provide padding and support between the femoral condyles and tibial condyles". The site's medial meniscus card says the same (explore/anatomy.js).
- V1 line 26 and V2 line 21: the kneecap riding in its groove as the joint bends. OpenStax 9.6: "The patella glides along a groove on the anterior side of the distal femur." The site says the bend is a single-hinge illustration (articles/classroom-tour); the scripts do not claim more, so no change.
- V1 line 38, V1v line 14: "the same planes a scanner uses". The site's three planes (axial, sagittal, coronal) are the standard MRI planes used in the walkthrough. The explorer tour adds that the slice is drawn from the model and is "not a medical image"; the narration does not say otherwise.
- V1 line 17: "seventeen structures from an open anatomy atlas" matches explore/anatomy.js and LICENCES.json.
- V1 lines 41 and 44: "A doctor explained a real knee MRI", "marks where to look": attributed, doctor not named, framed as where to look.
- V1 line 50 and V3 line 26: consent. "he chose to share it as a teaching example" and "It paused on the MRI until Dinis gave his consent" match the record quoted on the site ("that came from my own MRI", 12 Dec 2026).
- V2: the five layers named (bones, cartilage, menisci, ligaments, tendons) are the site's own (explore/anatomy.js layers).
- V3 and V3v: no anatomy claims beyond the SPL Knee Atlas credit, which matches LICENCES.json. Times and process facts are outside this lane and were not checked.

## Next

The conductor passes V-01 to V-04 to the studio lead. The reviewer reviews V4 when its script is copied in, and the final cuts if they are made available.
