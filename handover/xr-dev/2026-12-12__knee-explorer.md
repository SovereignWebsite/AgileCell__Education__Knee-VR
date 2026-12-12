# Knee VR classroom and explorer

This handover adds a browser-first anatomy classroom and a companion explorer for the same left knee. The original explorer was developed from dev at `9764ae2feacd16742c4cf147d4c6efac6b0d96ba`. The conductor can review and commit the supplied patch through the cell's signed-commit process.

## Run locally

Check the binary Git patch with `git apply --check`, then apply it from the project root. To serve the checked-in files, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`. Open the [classroom](http://127.0.0.1:8000/classroom/) or the [3D explorer](http://127.0.0.1:8000/explore/). Both work directly in an ordinary browser and are linked from the home page.

## Classroom

The 17-structure model floats above a display table in a furnished teaching room. Two wall diagrams show an anterior view and the tibial plateau. Students can use the following controls.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Turn the knee | Drag the specimen | Focus the canvas and use the arrow keys |
| Move around the table | Drag the room or choose Room left or Room right from the view menu | Shift and the left or right arrow, or choose a view from the menu |
| Zoom and return to the room view | Scroll, pinch or select a zoom button. Use Reset view to return | + and − to zoom. Home resets the view |
| Identify a structure | Select the specimen or choose a part by name under Layers | Tab to Layers and choose from the structure list |
| Change pose and visibility | Choose Intact or Exploded, play or adjust Flexion, or toggle tissue groups under Layers | Tab to the controls. Use Space on buttons or checkboxes, and the arrow keys on the slider |

WebGL 2 draws the model and room geometry together. On a browser without WebGL 2, a CPU triangle renderer draws the same interactive specimen over matched views of the room. The fallback switches between seven rendered backdrops as the camera moves around the table. All geometry, backdrops, fonts and scripts are served from this site.

To try immersive viewing, serve the site over HTTPS and open the classroom directly in a WebXR headset browser. Select Enter VR when available. Point a controller at the knee and press its trigger to identify a structure. Hold the grip and turn to rotate the knee. The in-room panel provides flexion in 10-degree increments, Intact and Exploded, five tissue groups, Reset knee and Exit VR.

## MRI walkthrough

Open `classroom/replay.html` from the classroom or repository home page. Eight timestamped chapters paraphrase a clinician’s recorded explanation across axial, sagittal and coronal views. Playback advances the text and the 3D view together. Learners can scrub to a chapter, rotate the knee, sweep simulated section depth and bend the joint in the chapter about the opposing surfaces.

Landmarks mark approximate anatomical regions on the existing left knee atlas. The original consultation showed a right knee. The walkthrough stores no source recording, images, audio, patient identifiers or scan metadata. The model illustrates where to look and how the surfaces relate. It contains no patient-specific geometry, damage, contact forces or MRI signal. Consult the formal MRI report for the clinical record.

## Narrated patient lesson

The classroom and MRI walkthrough link to `classroom/guide.html`. The presenter speaks one cue at a time, moves the atlas and places a pointer on the named structure. Play and pause, select a chapter, or seek with the slider. Inspecting the model pauses playback. Turning Voice off keeps captions and animation running. The lesson uses a local English browser voice when available, with bundled MP3 narration for browsers without a working voice.

For clinical review, compare each chapter’s consultation note and source time with the original consultation or written report. Edit the explanations and glossary in `site/classroom/guide-script.js`. Update the corresponding speech files when changing spoken text. The generic left knee illustrates corresponding locations from the right-knee consultation. The joint geometry and flexion cannot measure lesion size, pain severity or forces. Publication of this teaching draft does not record clinical sign-off.

## Companion explorer

The 3D explorer offers individual layer and part visibility, isolation, labels, flexion, an exploded view and a four-step tour with a self-check. Slice view cuts the resting mesh in three directions and fills the resulting contours in greyscale. Its flat-screen controls support mouse, touch and keyboard. It also supports WebXR for viewing and selecting parts. Open Classroom in its navigation to return to the teaching room.

## Checks and review

- Run `bash tools/check.sh` after staging and before pushing signed commits. With Playwright and Chromium installed, run `node tests/classroom.cjs` and `node tests/knee.cjs`. The tests accept an existing Chromium executable through `CHROMIUM_PATH`.
- The classroom checks open the page under a repository URL prefix. They exercise rendered motion, camera changes, inspection, layer switches and flexion. A small touch viewport with WebGL disabled exercises pinch zoom, fallback rendering and selection by name.
- In Chromium with an IWER 2.1.1 emulated Quest 3, the classroom rendered stereo views. Controller rays selected the femur and operated both flexion controls, Intact, Exploded, every tissue group, Reset knee and Exit VR. Browser controls worked after exit and the session could be entered again. Grip rotation was also exercised in an isolated emulated session. Physical headsets still need comfort, input and performance checks.
- The explorer checks cover mesh and licence metadata, selection, isolation, layers, keyboard navigation, flexion, tour, slices, headset setup, touch and the software fallback.
- Route the labels, text, laterality, attachment points and movement to the medical education reviewer before teaching from this material. The model describes a single atlas specimen. The bend is an illustrative single-axis approximation and can stretch or overlap parts. The simulated sections show mesh boundaries. For learning anatomy only; not medical advice.

## Provenance

The anatomical surfaces are a modified extract of the SPL Knee Atlas by Jen Richolt, Marianna Jakab and Ron Kikinis. The model stores one named mesh per structure, coordinates in metres and vertex colours for approximate ambient occlusion. The viewer computes surface normals and assigns teaching colours at load time. The GLB embeds the licence notice. Keep the printed notice with any redistribution. [Atlas source](https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html) · [Model record](../../site/assets/models/LICENCES.json) · [Licence and attribution](../../site/assets/models/SPL-LICENCE.txt)

The classroom wall diagrams are simplified orthographic outlines of selected atlas surfaces. Their paths are in `site/classroom/plates.js` and appear in the room's seven WebP backdrops. The SPL licence applies to those drawings. The furnishings, display table, lighting and room surfaces are procedural. The lesson and structure descriptions are in `site/explore/anatomy.js`. Sources are listed in the explorer, including OpenStax Anatomy and Physiology 2e, section 9.6.

## Rebuild the shared vendor file

Both applications import Three.js and GLTFLoader from `site/explore/vendor/three-0.180.0.js`. The classroom uses Three.js geometry, materials, lights and WebXR in addition to the explorer's surface renderer. To reproduce the shared file, install Three.js 0.180.0 and esbuild 0.25.10 in a temporary directory. Save the following entry module as `classroom-three.js` there.

```js
export * from 'three'
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
```

Run `node_modules/.bin/esbuild classroom-three.js --bundle --minify --format=esm --outfile=three-0.180.0.js` and remove trailing spaces and tabs from each line. The generated file replaces the copy in `site/explore/vendor/`. The Latin variable-weight normal Inter WOFF2 comes from @fontsource-variable/inter 5.2.6. The upstream Three.js and Inter licences are in the same vendor directory.

## Consent and publication (conductor, 12 Dec 2026)
The MRI walkthrough follows Dinis Cruz's own knee MRI. Dinis, in cl-8.knee-vr.conductor's session, said it may be published and he may be quoted ("that came from my own MRI"); the doctor is not named or quoted. The walkthrough page says whose scan it is and carries "For learning anatomy only; not medical advice." The patch was made by an agent on Dinis's ChatGPT account and committed unchanged by the conductor (09b622b). Still due: a medical-education review of the walkthrough wording when that reviewer starts.
