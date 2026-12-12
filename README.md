# MBBS Visual

See medicine, don't just read it. A mobile-first web app that teaches every MBBS subject through 3D models, animations and live simulators. Open the home page, pick a subject, pick a topic.

**Live:** https://imshad18.github.io/medical/

## What's inside

19 subjects across all three professional years, 80+ visual topics.

| Year | Subjects |
|---|---|
| 1st Prof | Anatomy, Physiology, Biochemistry |
| 2nd Prof | Pathology, Pharmacology, Microbiology, Forensic Medicine, Community Medicine |
| 3rd Prof | Ophthalmology, ENT, General Medicine, General Surgery, OBG, Paediatrics, Orthopaedics, Dermatology, Anaesthesiology, Psychiatry |

- **Real 3D anatomy** from BodyParts3D: 930+ structures (every bone, 430+ muscles, brain gyri, heart and great vessels, lungs, gut, kidneys) from MRI scans of a real person, with live blood flow along the real vessels. Peel off systems, explode, isolate, quiz.
- **3D teaching models** (with a 2D toggle): heart with flow through each chamber, brain lobes, eye, ear, kidney, nephron, neuron, synapse, alveoli, skin, long bone, cell, bacterium, virus, DNA, antibody, pregnant uterus. Drag to rotate, pinch to zoom, tap to identify, slide to explode parts apart, isolate one part, or take a tap-the-part quiz.
- **Animated step-throughs**: cardiac cycle, glycolysis, Krebs and urea cycles, DNA to protein, inflammation, atherosclerosis, coagulation cascade, wound healing, ADME, Gram stain, viral life cycle, chain of infection, post-mortem changes, stages of labour, appendicitis signs, fracture healing.
- **Simulators**: live ECG monitor (10 rhythms), heart sounds and murmurs with audio, Hodgkin–Huxley action potential, O₂–Hb curve, lung volumes, menstrual hormones, enzyme kinetics, dosing / half-life, dose–response, epidemic SIR with vaccination, screening test PPV/NPV, refraction errors, visual pathway lesions, acid–base, GCS, APGAR, burns rule of nines with Parkland fluids, fetal growth, developmental milestones.
- **Real-image atlas**: 90+ body parts, images pulled live from Wikipedia / Wikimedia Commons.

## Run locally

No build step. Serve the folder with any static server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tech

Plain HTML, CSS and JavaScript modules. 3D uses [three.js](https://threejs.org) (MIT), bundled in `vendor/`. Real anatomy lives in `assets/body/` as one GLB per body system (reduced from 26M to ~620k triangles for phones), loaded only when that system is switched on. Teaching models and diagrams are generated in code. Installable as a PWA.

## Credits

- 3D anatomy: **BodyParts3D**, © 2008 Database Center for Life Science (DBCLS), licensed under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). Meshes were simplified, re-oriented and grouped by system; the files in `assets/body/` are shared under the same licence. STL source: [Kevin-Mattheus-Moerman/BodyParts3D](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D).

- Real images load at runtime from Wikipedia / Wikimedia Commons and remain under their original licences; each tile links to its source page.
- three.js © three.js authors, MIT licence.

For education only. Not medical advice.
